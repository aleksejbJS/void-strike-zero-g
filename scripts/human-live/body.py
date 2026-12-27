"""Connected base surface and deform weights for a T-pose in Blender."""
import bpy
from fabric import garment_uv
from math import sin,exp
from forms import SIDES, loft, oval, merge, material

BODY = 'Human • continuous skin'
HIP = 2.06
SH = 3.34
LEG = .90
ARM = .70
WIDE = .55
LATERAL = .245


def surface():
    loft(BODY,None,'skin',[
        (1.84,-.015,0,.19,.29),(1.96,-.03,0,.345,.438),(2.12,-.035,0,.365,.474),
        (2.31,0,0,.315,.432),(2.53,0,0,.296,.386),(2.69,.01,0,.33,.41),
        (2.96,.008,0,.383,.53),(3.16,.025,0,.404,.58),(3.33,0,0,.348,.574),
        (3.43,-.024,0,.265,.512),(3.51,-.04,0,.228,.337),(3.59,-.02,0,.203,.232),
        (3.84,.045,0,.21,.23)],32)
    for side,s in SIDES:
        y = LATERAL*s
        loft(BODY,None,'jeans',[
            (.20,0,y,.131,.126),(.53,0,y,.155,.143),(.62,-.017,y,.203,.184),
            (.72,-.03,y,.175,.164),(.88,-.037,y,.217,.194),(.99,-.025,y,.196,.165),
            (1.10,0,y,.173,.162),(1.18,.012,y,.195,.18),(1.32,.006,y,.192,.185),
            (1.56,.024,y,.232,.222),(1.78,.005,y,.264,.246),(1.96,-.012,y,.29,.248),
            (2.13,-.02,y,.284,.215),(2.28,0,y,.21,.15)])
        loft(BODY,None,'skin',[(s*axis,x,SH+z,a,b) for axis,x,z,a,b in [
            (.34,0,0,.18,.18),(.56,0,0,.25,.24),(.69,0,0,.239,.23),
            (.785,.005,-.014,.212,.20),(.92,.01,-.01,.215,.206),
            (1.055,.033,-.01,.217,.204),(1.17,0,-.015,.15,.146),
            (1.25,-.015,-.01,.136,.14),(1.36,-.012,-.01,.166,.155),
            (1.45,.002,0,.19,.176),(1.64,.01,0,.143,.132),
            (1.84,0,0,.105,.106),(1.99,0,0,.092,.098)]],axis=1)
        oval(BODY,None,'skin',(.092,s*.944,SH+.015),(.159,.243,.16))
        oval(BODY,None,'skin',(-.087,s*.918,SH-.044),(.135,.234,.153))
    obj = merge(BODY)
    obj.data.remesh_voxel_size = .029
    bpy.ops.object.voxel_remesh()
    for kind, attrs in [('SMOOTH',dict(factor=.7,iterations=5)),('DECIMATE',dict(ratio=.41))]:
        modifier = obj.modifiers.new(kind,kind)
        for key,value in attrs.items():
            setattr(modifier,key,value)
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    return obj


def ease(x,center,width):
    t = min(1,max(0,(x-center)/width*.5+.5))
    return t*t*(3-2*t)


def hinge(t,mid,region,span,a,b,c):
    last = ease(t,mid+region,span)
    first = 1-ease(t,mid-region,span)
    return {a:first,b:1-first-last,c:last}


def weights(x,y,z):
    side = '.R' if y<0 else '.L'
    y = abs(y)
    if z<2.31:
        leg = ease(2.07-z,0,.205) * ease(y,.075,.075)
        if z<1.82:
            leg = 1
        groups = hinge(1.16-z,0,.09,.13,'Thigh'+side,'Knee'+side,'Calf'+side)
        return {'Hips':1-leg,**{k:v*leg for k,v in groups.items()}}
    if y>.385 and z>2.91:
        arm = ease(y,.55,.165)
        groups = hinge(y,WIDE+ARM,.07,.117,'Arm'+side,'Elbow'+side,'Forearm'+side)
        return {'Chest':1-arm,**{k:v*arm for k,v in groups.items()}}
    if z>3.32:
        neck = ease(z,3.54,.18)
        return {'Chest':1-neck,'Neck':neck}
    return hinge(z,2.60,.16,.18,'Hips','Spine','Chest')


def bind_body():
    obj = surface()
    obj.data.materials.clear()
    for key in ['skin','jeans','cloth','arms']:
        obj.data.materials.append(material(key))
    for f in obj.data.polygons:
        x,y,z = f.center
        f.use_smooth = True
        neck = z>3.72
        f.material_index = 1 if z<2.34 else 3 if abs(y)>.563 and z>3.12 else 0 if neck else 2
    # Small shaped folds share skin weights with the surrounding cloth.
    for v in obj.data.vertices:
        x,y,z = v.co
        creases = 0
        if .57<z<1.79:
            creases = .016*exp(-((z-.76)/.19)**2)*sin(45*z+13*x+5*y)
            creases += .014*exp(-((z-1.32)/.17)**2)*sin(43*z-14*x+8*y)
        if 2.385<z<2.82:
            creases = .011*exp(-((z-2.57)/.15)**2)*sin(36*z+12*x-5*y)
        if creases:
            v.co += v.normal*creases
        for name,value in weights(*v.co).items():
            if value>.00001:
                group = obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name)
                group.add([v.index], value,'REPLACE')
    garment_uv(obj)
    return obj
