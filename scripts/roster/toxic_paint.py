"""Paint lime scales, the lighter throat, amber eyes and graduated horns."""
from math import atan2,pi
import numpy as np
from kit import PALETTE,PARTS,BODY,JOINTS,material
from paint import grid,rgb,field,mix,wash,install,unwrap


def pebbles(u,v,columns,rows):
    # Jittered staggered cells with individual highlights and shaded lower rims.
    x,y = u*columns,v*rows
    i,j = np.floor(x).astype(int),np.floor(y).astype(int)
    rng = np.random.default_rng(216)
    seeds = rng.random((rows,columns,3)).astype(np.float32)
    closest,second = np.full_like(u,9.),np.full_like(u,9.)
    tone = slope = 0.
    for a in (-1,0,1):
        for b in (-1,0,1):
            p,q = (i+a)%columns,(j+b)%rows
            cell = seeds[q,p]
            dx = x-i-a-.25-.5*(q%2)-.37*(cell[...,0]-.5)
            dy = y-j-b-.5-.46*(cell[...,1]-.5)
            d = dx**2+dy**2
            nearer = d<closest
            tone = np.where(nearer,cell[...,2],tone)
            slope = np.where(nearer,dy-.47*dx,slope)
            second = np.minimum(second,np.maximum(closest,d))
            closest = np.minimum(closest,d)
    separation = second-closest
    crease = wash(separation,0,.09)
    glint = wash(separation,.19,.12)*np.clip(2*slope,0,1)
    return .16*(tone-.5)+.095*slope-.15*crease+.19*glint,tone


def skin():
    PALETTE.update(snout='aacc2b',throat='d1dc70',irisGold='ffce15',horn='f1b440',
                   enamelSun='efab22',gum='3e2018',socket='2f350e')
    u,v = grid(768,512)
    relief,tone = pebbles(u,v,31,18)
    clouds = field(u,v,12,8,121)
    pigment = .47+.28*clouds+.07*field(u,v,110,84,66)
    base = mix(rgb('608a21'),'b0d12d',pigment)
    base = mix(base,'f4ab15',np.clip((tone-.89)*12,0,1)*(.64+.33*clouds))
    install('scale',base*(1+relief[...,None]))
    face = mix(rgb('679322'),'b6cf28',pigment+.11)
    # Front center at u=0, temple at u=.5. Leave the muzzle cleaner.
    front = wash(u,0,.32)
    lip = wash(v,.37,.21)*front
    face = mix(face,'c0d836',lip*.87)
    face = mix(face,'e1c136',np.clip((tone-.94)*17,0,1)*(1-front))
    face = mix(face,'425919',wash(v,.61,.104)*wash(u,.239,.102)*.87)
    face = mix(face,'d3e441',wash(v,.8,.079)*wash(u,.22,.17)*.54)
    a,z = (u-.007)*np.pi/.986,3.54+.96*v
    passage = np.hypot((a-.295)/.094,(z-3.991+.073*(a-.295))/.039)
    fold = 4.142+.172*a-.165*np.exp(-((a-1.305)/.31)**2)
    face = mix(face,'4c6914',wash(z,fold+.093,.014)*wash(a,.663,.485)*.75)
    face = mix(face,'cedd3b',wash(z,fold+.041,.031)*wash(a,.631,.51)*.65)
    face = mix(face,'e1df4b',wash(passage,1.31,.27)*.62)
    face = mix(face,'516019',wash(passage,1,.32)*.92)
    face = mix(face,'27150e',np.clip((.99-passage)*9,0,1))
    install('snout',face*(1+(relief*(1-.64*lip))[...,None]))
    throat = wash(u,0,.32)
    chest = mix(base,'d2dc5e',throat*.89)
    folds = np.cos(44*v-3*u*u+.2*clouds)
    chest = mix(chest,'627d1c',np.clip((folds-.67)*2,0,1)*throat*.65)
    install('green',chest*(1+relief[...,None]*.7))
    pale = mix(rgb('93ae30'),'e2e577',.29+.48*v+.12*clouds)
    install('throat',pale*(1+.29*relief[...,None]))
    u,v = grid(256,256)
    r = np.hypot(u-.5,v-.5)*2
    eye = mix(rgb('fc9212'),'ffe52a',wash(r,0,.82))
    eye = mix(eye,'8c420b',wash(r,1,.145)*.76+wash(v,.891,.123)*.44)
    eye = mix(eye,'35170d',np.clip((.072-.046*((v-.5)*2)**2-abs(u-.61))*130,0,1))
    eye = mix(eye,'fffbd4',np.clip((.057-np.hypot(u-.575,v-.65))*168,0,1))
    install('irisGold',eye)
    horn = mix(rgb('9a4f15'),'ffdb69',np.sqrt(v)+.08*field(u,v,33,5,39))
    install('horn',mix(horn,'fff3be',v**4))


def paint_body(sh):
    body = PARTS[BODY][0].data
    uv = body.uv_layers.active
    for face in body.polygons:
        key = body.materials[face.material_index].name
        if key not in ('green','scale'):
            continue
        for index in face.loop_indices:
            x,y,z = body.vertices[body.loops[index].vertex_index].co
            if abs(y)>.56 and z>sh-.34:
                u,v = abs(y)*.726,atan2(abs(z-sh),x-.012)*.71/pi
            elif z<1.46:
                u,v = atan2(abs(abs(y)-.303),x)*.52/pi,z*.88
            else:
                u,v = atan2(abs(y),x)*1.04/pi,(z-2)*.92
            uv.data[index].uv = u,v
    for obj in PARTS[JOINTS]:
        if obj.data.materials[0].name=='lime':
            obj.data.materials[0] = material('scale')
            unwrap(obj,lambda v:(.32+v.co.x*.77,v.co.z*.89))
    for parts in PARTS.values():
        for obj in parts:
            if obj.data.materials[0].name=='green' and obj!=PARTS[BODY][0]:
                unwrap(obj,lambda v:(.38+.49*v.co.x,v.co.z+.29*abs(v.co.y)))
            if obj.data.uv_layers:
                obj.data.uv_layers.active.name = 'UVMap'
