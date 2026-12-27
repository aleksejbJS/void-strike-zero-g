"""Bake small-scale contact shading in rest space for the live renderer."""
from math import sqrt, sin, cos
from mathutils.bvhtree import BVHTree


def contacts(objects):
    points,faces = [],[]
    for obj in objects:
        start = len(points)
        points.extend(v.co.copy() for v in obj.data.vertices)
        faces.extend(tuple(start+i for i in f.vertices) for f in obj.data.polygons)
    surface = BVHTree.FromPolygons(points,faces)
    # Cosine-weighted hemisphere, evaluated with the same directions on each part.
    rays = []
    for i in range(32):
        r = sqrt((i+.5)/32)
        rays.append((r*cos(i*2.39996),r*sin(i*2.39996),sqrt(1-r*r)))
    for obj in objects:
        mesh = obj.data
        colors = mesh.color_attributes.new(name='Contact',type='BYTE_COLOR',domain='POINT')
        mesh.color_attributes.active_color = colors
        for v in mesh.vertices:
            n = v.normal
            u = n.orthogonal().normalized()
            w = n.cross(u)
            origin = v.co+n*.004
            shadow = 0.
            for x,y,z in rays:
                hit = surface.ray_cast(origin,u*x+w*y+n*z,.185)[3]
                if hit is not None:
                    shadow += (1-hit/.185)**1.4
            value = max(.22,1-1.11*shadow/len(rays))
            colors.data[v.index].color = (value,value**1.19,value**1.21,1)


def bake(rig):
    # The gun and both gloves occupy a separate origin until posed.
    def weapon(obj):
        return obj.name.startswith(('09','10'))
    contacts([obj for obj in rig.children if not weapon(obj)])
    contacts([obj for obj in rig.children if weapon(obj)])
