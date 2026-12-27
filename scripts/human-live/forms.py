"""Shared modeling tools. Forward is +X, up is +Z, the near side is -Y."""
from math import cos, sin, tau
import bpy
import bmesh
from mathutils import Vector as V, Matrix

PALETTE = {
    'gaze':'fbe9bf', 'mane':'743514', 'visage':'e89b63', 'umber':'48201a', 'arms':'ef9852',
    'skin':'e89352', 'light':'ffbc77', 'flush':'be5a35', 'stubble':'ab6542',
    'hair':'612813', 'lock':'873c18', 'shine':'c06a27', 'black':'241518',
    'lip':'803320', 'eye':'fff1cd', 'iris':'55301b', 'white':'fff9df',
    'cloth':'ead3a3', 'seam':'914e26', 'jeans':'354959', 'fold':'4a5d67',
    'trim':'24191a', 'leather':'663217', 'hide':'93481b', 'edge':'c5762c',
    'gold':'e19a39', 'brass':'a56026', 'red':'c12b1b', 'ruby':'7e211a',
    'steel':'495563', 'iron':'202733', 'glint':'99a5a9', 'rubber':'2c2020'
}
SIDES = (('R', -1), ('L', 1))
MATS = {}
PARTS = {}


def material(key):
    if key not in MATS:
        m = bpy.data.materials.new(key)
        color = bytes.fromhex(PALETTE[key])
        m.diffuse_color = [((c / 255 + .055) / 1.055)**2.4 for c in color] + [1]
        m.metallic = .45 if key in ('gold','brass','iron','steel','glint','red') else 0
        m.roughness = .36 if m.metallic else .68
        m.use_nodes = True
        node = m.node_tree.nodes.get('Principled BSDF')
        node.inputs['Base Color'].default_value = m.diffuse_color
        node.inputs['Roughness'].default_value = m.roughness
        node.inputs['Metallic'].default_value = m.metallic
        MATS[key] = m
    return MATS[key]


def finish(o, paint, slot, bone):
    o.data.materials.append(material(paint))
    for f in o.data.polygons:
        f.use_smooth = True
    if bone:
        group = o.vertex_groups.new(name=bone)
        group.add(list(range(len(o.data.vertices))), 1, 'REPLACE')
    from finish import map_surface
    map_surface(o,paint)
    PARTS.setdefault(slot, []).append(o)
    return o


def shape(slot, bone, paint, verts, faces):
    mesh = bpy.data.meshes.new(slot)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(slot, mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, paint, slot, bone)


def loft(slot, bone, paint, rings, n=20, axis=2, power=1):
    """Cross sections along any major axis. Each tuple holds axis, centers and radii."""
    verts, faces = [], []
    def signed(x):
        return abs(x)**power * (-1 if x < 0 else 1)
    for i, (z, x, y, a, b) in enumerate(rings):
        for j in range(n):
            pair = [x + a*signed(cos(tau*j/n)), y + b*signed(sin(tau*j/n))]
            pair.insert(axis, z)
            verts.append(pair)
            if i:
                k, l = i*n+j, i*n+(j+1)%n
                faces.append((k-n,l-n,l,k))
    faces.extend([tuple(range(n)), tuple(range(len(verts)-n,len(verts)))])
    return shape(slot,bone,paint,verts,faces)


def oval(slot, bone, paint, center, size, angle=0, n=16):
    bm = bmesh.new()
    mat = Matrix.Translation(center) @ Matrix.Rotation(angle,4,'Y') @ Matrix.Diagonal((*size,1))
    bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(6,n//2), radius=1, matrix=mat)
    mesh = bpy.data.meshes.new(slot)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(slot,mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj,paint,slot,bone)


def box(slot, bone, paint, center, size, bevel=.015, angle=0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size,1)))
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel,min(size)*.46),
                        segments=3, affect='EDGES')
    bmesh.ops.transform(bm, verts=list(bm.verts),
                        matrix=Matrix.Translation(center) @ Matrix.Rotation(angle,4,'Y'))
    mesh = bpy.data.meshes.new(slot)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(slot,mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj,paint,slot,bone)
    for f in mesh.polygons:
        f.use_smooth = f.area < bevel**2
    return obj


def line(slot, bone, paint, points, width, resolution=8):
    """Tapered tubes following a smooth cubic spline."""
    pts = [V(p[:3]) for p in points]
    radii = [p[3] if len(p)>3 else 1 for p in points]
    path, verts, faces = [], [], []
    for i in range(len(pts)-1):
        a,b,c,d = pts[max(0,i-1)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
        for t in (0,.333,.667):
            p = b + .5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
            path.append((p,width*(radii[i]*(1-t)+radii[i+1]*t)))
    path.append((pts[-1],width*radii[-1]))
    u = None
    for i,(p,r) in enumerate(path):
        w = (path[min(i+1,len(path)-1)][0]-path[max(i-1,0)][0]).normalized()
        u = (u-w*u.dot(w)).normalized() if u else w.orthogonal().normalized()
        v = w.cross(u)
        for j in range(resolution):
            ang = j*tau/resolution
            verts.append(p + max(.0001,r)*(u*cos(ang)+v*sin(ang)))
            if i:
                k,l = i*resolution+j,i*resolution+(j+1)%resolution
                faces.append((k-resolution,l-resolution,l,k))
    faces.extend([tuple(range(resolution)),tuple(range(len(verts)-resolution,len(verts)))])
    return shape(slot,bone,paint,verts,faces)


def activate(obj):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)


def merge(slot):
    items = PARTS[slot]
    activate(items[0])
    for o in items:
        o.select_set(True)
    if len(items)>1:
        bpy.ops.object.join()
    obj = items[0]
    # A join can leave no active render UV when the first part was untextured.
    layers = obj.data.uv_layers
    if layers:
        layers.active_index = 0
        layers[0].active_render = True
    obj.name = slot
    PARTS[slot] = [obj]
    return obj
