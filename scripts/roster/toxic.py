"""Short-legged heavy breacher. Wide crouch, slow descent and biting idle."""
from math import sin,pi
from bones import Bones
from pack_mount import SlidingMount
from kit import HEAD,SIDES,SUIT,PALETTE,foot,shared_gear,box,band
from organic import anatomy,cloth_map,harness,trunk
from kinematics import turn,project,support,hold,sample
from beasts import reptile
from toxic_paint import skin,paint_body
from toxic_armor import enamel,shoulder,straps

LEGS = (.832,.811,.303,.253)
ARMS = (.592,.754,.727)
SH,HIP = 3.195,1.903
MOUNT = SlidingMount(1.131,.10,17,79,.76,9)
MARKS = [(1,'Watch'),(44,'Load knee'),(68,'Lower'),(105,'Dig in'),(136,'Heave'),(223,'Stand')]


def assemble():
    rig = Bones('Toxic')
    rig.axial(['Hips','Spine','Chest','Neck',HEAD],[HIP,HIP+.30,SH-.51,SH+.114,3.669,4.432])
    rig.add('Jaw',(-.144,0,3.782),(.677,0,3.764),HEAD)
    MOUNT.joint(rig.add,SH)
    rig.add('Weapon',(0,0,0),(.68,0,0),'Chest')
    PALETTE.update(canvas='827043',gunmetalRim='493725')
    skin()
    enamel()
    cloth_map('canvas','827043','443826')
    back = [(-.187,0,.187,.412),(-.052,0,.384,.524),(.166,-.021,.38,.55),
            (.373,.021,.347,.479),(.56,.013,.391,.524),(.907,.018,.443,.615),
            (1.134,.034,.446,.66),(1.321,0,.396,.647),(1.445,-.022,.31,.532),
            (1.553,.02,.257,.324),(1.834,.03,.254,.306)]
    anatomy(SH,LEGS,ARMS,back,(.251,.23),('green','canvas','scale','lime','leather'),.558,True)
    harness(SH,.618,.482)
    band(SUIT,'Chest','leather',0,0,3.031,.513,.662,.137)
    for tag,s in SIDES:
        rig.hinge((tag,s),(0,s*LEGS[2],HIP),*LEGS[:2],(0,s*ARMS[0],SH),*ARMS[1:],'Chest')
        foot(tag,s,LEGS[2],'claw')
        band('Shorts','Thigh.'+tag,'olive',0,s*.303,1.437,.299,.282,.146)
        band('Shorts','Thigh.'+tag,'gold',0,s*.303,1.411,.306,.287,.031)
        b = 'Pauldron.'+tag
        rig.add(b,(0,s*.592,SH),(0,s*.592,SH+.29),'Chest')
        shoulder(b,s,SH)
        straps(s)
        box('Shorts','Thigh.'+tag,'hide',(.011,s*.581,1.754),(.245,.083,.281),.042)
    reptile()
    MOUNT.runners(SUIT,SH)
    shared_gear(SH,ARMS,MOUNT.scale,'lime',MOUNT.setback)
    paint_body(SH)
    return rig


KEYS = {
    1:(-16,.592,0,.682,0,0,0,10,19,-31,-.716,12),
    14:(-16,.592,0,.682,0,0,0,9,17,-32,-.69,12),
    32:(19,.328,59,.971,0,0,0,23,36,-21,-.37,5),
    44:(37,0,86,1.021,0,0,0,17,28,-19,-.31,1),
    68:(37,0,86,1.021,0,0,0,17,28,-19,-.31,1),
    79:(18,0,81,.468,47,.125,.318,29,44,-14,-.27,0),
    93:(-37,0,104,-.823,104,.09,.448,57,62,-7,-.165,0),
    105:(-77,0,144,-1.429,129,0,.38,78,79,-4,-.127,0),
    119:(-77,0,144,-1.429,129,0,.38,78,79,-4,-.127,0)}


def motion(frame,soles):
    t = frame if frame<=119 else sample({119:(119,),132:(105,),172:(68,),194:(44,),225:(14,),238:(1,)},frame,False)[0]
    a,l,r,x,p,z,d,h,b,y,w,aim = sample(KEYS,t)
    g,hip = support(soles,LEGS,(a,l,r),(x,p,z,d))
    hr = turn(5-b*.059)@turn(-28,'Z')
    center,cr = trunk(g,hip,SH,HIP,h,b,y,32,3.669,hr)
    q = b/79
    hold(g,center,cr,ARMS,(.456+.123*q,-.164+.127*q,w),aim,[(-.74,-.83,-1),(.12,.25,-1)],.199)
    for tag,s in SIDES:
        g['Pauldron.'+tag] = g['Arm.'+tag][0],turn(b*.51)
    gape = sin(6*pi*(frame-1)/237)**6
    g['Jaw'] = project(g[HEAD][0],hr,(-.144,0,.113)),hr@turn(1+7*gape)
    g['Pack'] = MOUNT.pose(center,cr,b)
    return g
