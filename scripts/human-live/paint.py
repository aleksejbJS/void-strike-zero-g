"""Shared packed color maps for the Blender file and glTF viewer."""
import bpy
import numpy as np
from forms import material, PALETTE


def rgb(code):
    return np.array(tuple(bytes.fromhex(PALETTE.get(code, code))), dtype=np.float32)


def grid(w, h):
    y,x = np.mgrid[0:h,0:w].astype(np.float32)
    return (x+.5)/w, (y+.5)/h


def field(u,v,n,m,seed):
    """Smoothed multiscale pigment variation in brush space."""
    r = np.random.default_rng(seed).uniform(-1,1,(m+1,n+1)).astype(np.float32)
    x,y = u*n,v*m
    i,j = x.astype(int), y.astype(int)
    a,b = x-i,y-j
    a,b = a*a*(3-2*a),b*b*(3-2*b)
    return ((1-a)*r[j,i]+a*r[j,i+1])*(1-b)+((1-a)*r[j+1,i]+a*r[j+1,i+1])*b


def mix(base,color,amount):
    return base+(rgb(color)-base)*np.clip(amount,0,1)[...,None]


def wash(x,center,width):
    return np.exp(-((x-center)/width)**2)


def install(key, colors):
    h,w,_ = colors.shape
    im = bpy.data.images.new('Human • '+key,w,h,alpha=False)
    buf = np.ones((h,w,4),dtype=np.float32)
    buf[:,:,:3] = np.clip(colors/255,0,1)
    im.pixels.foreach_set(buf.ravel())
    im.update()
    im.pack()
    tree = material(key).node_tree
    tex = tree.nodes.new('ShaderNodeTexImage')
    tex.image = im
    tex.location = (-600,320)
    shader = tree.nodes.get('Principled BSDF')
    tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])


def unwrap(obj,project):
    mesh = obj.data
    layer = mesh.uv_layers.active or mesh.uv_layers.new(name='UVMap')
    uvs = [project(v) for v in mesh.vertices]
    coords = np.array([uvs[loop.vertex_index] for loop in mesh.loops],dtype=np.float32)
    layer.data.foreach_set('uv',coords.ravel())


def hair_paint():
    u,v = grid(256,512)
    u = u+.012*np.sin(10*v+u*6)+.012*field(u,v,8,6,12)
    streak = field(np.clip(u,0,.999),v,76,5,21)
    fiber = field(np.clip(u,0,.999),v,148,17,6)
    arch = v+.14*(u-.5)+.043*np.sin(13*u)
    light = .43+.39*np.cos((u-.39)*4.7)+.22*streak+.09*fiber
    light += .23*wash(arch,.25,.16)-.36*wash(arch,.58,.12)+.19*wash(arch,.76,.14)
    base = mix(rgb('251317'),'a54b1e',light)
    base = mix(base,'f29b41',np.maximum(0,light-.63)*1.5)
    glint = wash(arch+.022*streak,.29,.04)+.64*wash(arch,.745,.03)
    base = mix(base,'ffce75',glint*(.48+.65*streak)*wash(u,.38,.28))
    base = mix(base,'421c14',wash(u,.717+.051*np.sin(10*v),.014)*.75)
    base = mix(base,'ffb355',wash(u,.32+.029*np.sin(12*v),.012)*wash(v,.32,.23)*.64)
    # Large directional shapes remain visible in the small gameplay silhouette.
    channel = u+.043*np.sin(v*11+.5)
    base = mix(base,'361811',wash(channel,.805,.045)*.68)
    base = mix(base,'351714',wash(channel,.565,.016)*wash(v,.59,.325)*.72)
    base = mix(base,'f19837',wash(channel,.417,.027)*wash(v,.35,.237)*.69)
    base = mix(base,'ffc874',wash(channel,.233,.018)*wash(v,.49,.224)*.74)
    install('mane',base)
