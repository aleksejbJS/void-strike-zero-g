"""Chipped enamel, stamped paint, burnished alloys and incandescent glass."""
import numpy as np
from kit import PALETTE,material
from paint import grid,field,install,rgb,mix,wash,unwrap


def coat(key,base,seed,mark=False):
    u,v = grid(512,512)
    broad = field(u,v,11,13,seed)
    flake = field(u,v,47,51,seed+1)
    fine = field(u,v,131,144,seed+2)
    grain = field(u,v,389,401,seed+3)
    rough = .31*broad+.43*flake+.28*fine+.21*grain
    edge = np.minimum.reduce([u,v,1-u,1-v])
    wear = np.exp(-edge*24)
    colors = rgb(base)*(1+.19*rough+.075*grain-.24*wear)[...,None]
    if mark:
        # Worn red screen print with a ragged edge and downward paint runs.
        runs = .26*wash(u,.466,.015)+.117*wash(u,.587,.019)+.062*wash(u,.352,.024)
        shape = 1-((u-.499)/.259)**4
        depth = .273*shape+runs+.053*field(u,v,65,6,6)+.087*rough
        ink = np.minimum(.262-abs(u-.498)+.052*rough,v-1+depth)
        mask = np.clip(ink*290,0,1)*np.clip((.375-rough)*32,0,1)
        colors = mix(colors,'aa2e17',mask)
        colors = mix(colors,'f16b35',mask*(.28+rough*.59))
        colors = mix(colors,'52281b',mask*wash(ink,.009,.006)*.6)
    rng = np.random.default_rng(seed)
    scratches = np.zeros_like(u)
    for i in range(34):
        x,y = rng.random(2)
        dx = u-x
        dy = v-y-dx*rng.uniform(.38,1.9)
        scratches += wash(dy,0,.0027)*wash(dx,0,rng.uniform(.013,.066))
    corners = wash(edge,.066,.059)*(.48+broad+.35*flake)
    damage = rough+.53*wear+.59*scratches+.22*corners
    if key=='chassis':
        damage += .47*corners+.31*wash(u,.175,.057)*wash(v,.876,.082)
    colors = mix(colors,'934327',np.clip((damage-.475)*7,0,1))
    colors = mix(colors,'48251c',np.clip((damage-.64)*11,0,1))
    colors = mix(colors,'c0733d',np.clip((damage-.745)*9,0,1))
    colors = mix(colors,'ffe6aa',.68*wash(damage,.465,.038)+.56*wash(edge,.042,.005))
    install(key,colors)


def finishes():
    PALETTE.update(chassis='b49170',fascia='ffe6bc',breastplate='f4dbab',
                   bearing='987259',gunmetal='57453d',optic='ffac0c',lacquer='b5331a')
    coat('fascia','f4dbad',52)
    coat('breastplate','ebcca0',37,True)
    coat('chassis','d5b393',21)
    coat('lacquer','ce4023',73)
    u,v = grid(384,384)
    grain = field(u,v,302,299,2)
    patina = field(u,v,31,29,39)
    brush = field(u,v,9,243,87)
    for key,base in [('bearing','a78a6d'),('gunmetal','654938')]:
        colors = rgb(base)*(1+.37*grain+.12*patina+.068*brush)[...,None]
        colors = mix(colors,'ffda93',np.clip(grain+patina-.83,0,1)*.92)
        install(key,colors)
        mat = material(key)
        mat.metallic = .72
        mat.roughness = .33
        shader = mat.node_tree.nodes['Principled BSDF']
        shader.inputs['Metallic'].default_value = mat.metallic
        shader.inputs['Roughness'].default_value = mat.roughness
    # Radial falloff is baked into the curved lens instead of a separate pupil.
    r = np.hypot(u-.5,v-.49)*2
    glass = mix(rgb('a22600'),'ff9000',np.clip((.99-r)*3,0,1))
    glass = mix(glass,'ffde14',wash(r,0,.695))
    glass = mix(glass,'fffac0',1.22*wash(r,0,.367))
    glass = mix(glass,'fff9da',wash(u,.37,.09)*wash(v,.66,.08)*.89)
    install('optic',glass)
    node = material('optic').node_tree.nodes['Principled BSDF']
    node.inputs['Emission Color'].default_value = (1,.155,.001,1)
    node.inputs['Emission Strength'].default_value = .58


def project_paint(obj,axis):
    """Planar panel coordinates, padded to avoid filtering across the seam."""
    points = np.array([v.co[:] for v in obj.data.vertices])
    low = points.min(axis=0)
    extent = np.maximum(.00001,np.ptp(points,axis=0))
    if axis is None:
        mesh = obj.data
        uv = mesh.uv_layers.active or mesh.uv_layers.new(name='UVMap')
        local = .006+.988*(points-low)/extent
        for face in mesh.polygons:
            plane = np.argmax(np.abs(face.normal[:]))
            axes = [(1,2),(0,2),(0,1)][plane]
            for j in face.loop_indices:
                uv.data[j].uv = local[mesh.loops[j].vertex_index,list(axes)]
        return obj
    i,j = [a for a in range(3) if a!=axis]
    unwrap(obj,lambda v:tuple(.006+.988*(v.co[a]-low[a])/extent[a] for a in (i,j)))
    return obj
