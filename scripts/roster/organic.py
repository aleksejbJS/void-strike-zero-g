"""Continuous skinned anatomy built from each character's own cross sections."""
import bpy
import numpy as np
from math import sin,exp
from forms import SIDES, loft, merge, material
from kit import BODY, JOINTS, BOOTS, BELT, SUIT, band, box, oval
from body import ease,hinge
from paint import grid,field,install,rgb,mix,wash,unwrap


def cloth_map(key,base,shade):
    u,v = grid(384,640)
    x,z = (u-.5)*1.02,v*2.7
    f = field(u,v,13,44,5)
    weave = field(u,v,220,407,6)
    color = rgb(base)*(1+(.15*f+.108*weave+.035*np.cos(800*x+201*z))[...,None])
    seam = x+.046+.022*np.sin(10*z)
    color = mix(color,shade,wash(seam,0,.012)*.92)
    color = mix(color,'dbac6a',wash(seam,.013,.004)*np.clip(7*np.sin(z*244),0,1))
    for h,slope in [(.61,-.3),(.72,.58),(.91,-.44),(1.21,.46),(1.34,.27),(1.84,-.38),(2.03,-.57)]:
        t = z-h-x*slope-.011*f
        color = mix(color,shade,wash(t,0,.017)*.71)
        color = mix(color,'efce9a',wash(t,.034,.023)*.19)
    install(key,color)


def anatomy(chest,legs,arms,back,thickness,paints,hipwidth=.5,cropped=False):
    thigh,shin,y,k = legs
    width,upper,lower = arms
    hip = thigh+shin+.26
    elbow = width+upper
    knee = .26+shin
    r,t = thickness
    loft(BODY,None,paints[0],[(hip+dz,dx,0,a,b) for dz,dx,a,b in back],32)
    for name,s in SIDES:
        rings = [(.235,.56),(.45,.69),(.64,.83),(.78,.93),(knee-.13,.79),(knee,.84),
                 (knee+.17,.94),(hip-.383,1.08),(hip-.21,1.19),(hip+.04,1.12),(hip+.17,.67)]
        loft(BODY,None,paints[1],[(h,-.025 if h<knee else .006,y*s,w*r,w*r*.924) for h,w in rings])
        path = [(width*.65,.83),(width,1.26),(width+.16,1.17),(elbow-.315,1.05),
                (elbow-.168,.99),(elbow,.765),(elbow+.146,.88),(elbow+.313,.81),(elbow+lower,.534)]
        loft(BODY,None,paints[2],[(s*u,.012,chest,t*w,t*w*.957) for u,w in path],axis=1)
        oval(JOINTS,'Knee.'+name,paints[3],(0,s*y,knee),(k,k*.94,k))
        for dz in (-.08,.08):
            oval(JOINTS,'Knee.'+name,'brass',(.112,s*(y+k*.753),knee+dz),(.019,.017,.017),n=10)
        band(BOOTS,'Calf.'+name,paints[4],0,s*y,.47,r*.81,r*.802,.23)
        band(BOOTS,'Calf.'+name,'brass',0,s*y,.58,r*.86,r*.84,.034)
    obj = merge(BODY)
    obj.data.remesh_voxel_size = .029
    bpy.ops.object.voxel_remesh()
    for kind,attrs in [('SMOOTH',dict(factor=.67,iterations=5)),('DECIMATE',dict(ratio=.41))]:
        modifier = obj.modifiers.new(kind,kind)
        for key,val in attrs.items():
            setattr(modifier,key,val)
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    obj.data.materials.clear()
    for p in paints[:3]:
        obj.data.materials.append(material(p))
    for f in obj.data.polygons:
        x,b,z = f.center
        f.use_smooth = True
        f.material_index = 1 if z<hip+.235 else 2 if (abs(b)>width and z>chest-.3 or z>chest+.24) else 0
        if cropped and z<knee+.313:
            f.material_index = 2
    for v in obj.data.vertices:
        x,b,z = v.co
        suffix = '.R' if b<0 else '.L'
        b = abs(b)
        if z<hip+.22:
            w = ease(hip-z,.005,.185)*ease(b,.063,.071) if z>hip-.248 else 1
            g = hinge(knee-z,0,.103,.119,'Thigh'+suffix,'Knee'+suffix,'Calf'+suffix)
            g = {'Hips':1-w,**{j:a*w for j,a in g.items()}}
            v.co += v.normal*(.013*sin(41*z+15*x)*exp(-((z-knee)/.47)**2))
        elif b>width-.145 and z>chest-.34:
            w = ease(b,width,.14)
            g = hinge(b,elbow,.084,.121,'Arm'+suffix,'Elbow'+suffix,'Forearm'+suffix)
            g = {'Chest':1-w,**{j:a*w for j,a in g.items()}}
        elif z>chest:
            w = ease(z,chest+.18,.155)
            g = {'Chest':1-w,'Neck':w}
        else:
            g = hinge(z,hip+.41,.16,.18,'Hips','Spine','Chest')
        for name,value in g.items():
            if value>.0001:
                group = obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name)
                group.add([v.index],value,'REPLACE')
    def garment(v):
        x,y,z = v.co
        if abs(y)>width and z>chest-.3:
            return .5+x/1.02,(abs(y)+.53*(z-chest))/2.7
        return .5+x/1.02,z/2.7
    unwrap(obj,garment)
    band(BELT,'Hips','leather',0,0,hip+.23,hipwidth*.79,hipwidth,.129)
    box(BELT,'Hips','gold',(hipwidth*.79,0,hip+.23),(.054,.167,.14))
    box(BELT,'Hips','trim',(hipwidth*.79+.029,0,hip+.23),(.027,.121,.098))
    box(BELT,'Hips','hide',(-.083,-hipwidth,hip+.12),(.318,.157,.298),.038,-.16)
    box(BELT,'Hips','leather',(-.086,-hipwidth-.068,hip+.183),(.32,.063,.106),.023,-.16)
    oval(BELT,'Hips','gold',(-.066,-hipwidth-.114,hip+.14),(.032,.016,.029))


def harness(height,width,depth):
    for _,s in SIDES:
        y = s*width*.615
        path = [(-depth*.91,y,height-.29),(-.193,y,height+.088),
                (.041,y,height+.158),(depth*.83,y,height-.054),
                (depth*.91,y,height-.318),(depth*.65,y,height-.566)]
        from forms import line
        line(SUIT,'Chest','leather',path,.064,12)
        line(SUIT,'Chest','edge',[(x,y+s*.058,z) for x,y,z in path],.009)
        for key,x,r in [('gold',.059,.144),('trim',.077,.101),('brass',.091,.043)]:
            box(SUIT,'Chest',key,(depth*.915+x,y,height-.154),(.035,r,r),.01)
        line(SUIT,'Chest','leather',[(depth*.81,y,height-.387),(.162,s*width*.932,height-.5),
             (-.099,s*width*.955,height-.456),(-depth*.91,y,height-.29)],.041,12)


def trunk(g,hip,sh,h,tilt,lean,yaw,neck_pitch,head_z,head_rotation):
    # Reconstruct each bone origin by following the local bind offsets.
    from kinematics import project,turn
    pr,sr,cr = turn(tilt),turn(.5*(tilt+lean)),turn(lean)@turn(yaw,'Z')
    spine = project(hip,pr,(0,0,.3))
    chest = project(spine,sr,(0,0,sh-h-.81))
    neck = project(chest,cr,(0,0,.624))
    nr = turn(neck_pitch)
    head = project(neck,nr,(0,0,head_z-sh-.114))
    g.update(Hips=(hip,pr),Spine=(spine,sr),Chest=(chest,cr),
             Neck=(neck,nr),Head=(head,head_rotation))
    return project(chest,cr,(0,0,.51)),cr
