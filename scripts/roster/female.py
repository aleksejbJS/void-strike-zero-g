"""Light scout with independent braid follow-through and a fast drop to cover."""
from math import sin,pi
from bones import Bones
from pack_mount import SlidingMount
from kit import HEAD,SIDES,SUIT,PALETTE,line,foot,shared_gear,box,loft,band
from organic import anatomy,cloth_map,harness,trunk
from kinematics import turn,project,support,hold,sample
from pilot import portrait

LEGS = (.935,.912,.248,.206)
ARMS = (.483,.69,.677)
SH,HIP = 3.343,2.107
MOUNT = SlidingMount(.91,0,19,78,.66,9,guide_drop=.43,custom_pivot=(-.525,0,.20))
MARKS = [(1,'Scout'),(40,'Sight'),(64,'Step back'),(101,'Brace'),(145,'Push off'),(216,'Recover')]


def assemble():
    rig = Bones('Female Human')
    rig.axial(['Hips','Spine','Chest','Neck',HEAD],[HIP,HIP+.30,SH-.51,SH+.114,3.717,4.522])
    rig.add('Weapon',(0,0,0),(.68,0,0),'Chest')
    MOUNT.joint(rig.add,SH)
    rig.add('Pony',(-.566,0,4.231),(-1,0,4.013),HEAD)
    rig.add('Tress',(-1,0,4.013),(-1.138,0,3.59),'Pony')
    PALETTE['denim'] = '346869'
    cloth_map('denim','346869','spruce')
    back = [(-.183,0,.18,.292),(-.076,-.023,.324,.423),(.081,-.017,.33,.447),
            (.261,0,.284,.394),(.48,0,.254,.337),(.761,.01,.309,.398),(.954,.052,.364,.471),
            (1.14,.026,.327,.487),(1.275,0,.271,.472),(1.379,0,.231,.318),
            (1.447,0,.155,.184),(1.692,.051,.165,.172)]
    anatomy(SH,LEGS,ARMS,back,(.203,.163),('coal','denim','peach','teal','hide'),.441)
    portrait()
    loft(SUIT,'Chest','ivory',[(2.766,.022,0,.287,.396),(2.914,.049,0,.36,.451),
         (3.056,.047,0,.419,.492),(3.196,.036,0,.372,.485),(3.231,.024,0,.334,.46)],32)
    harness(SH,.476,.434)
    MOUNT.runners(SUIT,SH)
    for tag,s in SIDES:
        rig.hinge((tag,s),(0,s*LEGS[2],HIP),*LEGS[:2],(0,s*ARMS[0],SH),*ARMS[1:],'Chest')
        foot(tag,s,LEGS[2],'boot')
        band('Straps','Thigh.'+tag,'leather',0,s*.248,1.814,.25,.23,.095)
        box('Pockets','Thigh.'+tag,'teal',(.022,s*.465,1.717),(.308,.088,.279),.047)
        box('Pockets','Thigh.'+tag,'brass',(.022,s*.51,1.818),(.297,.023,.042))
        line(SUIT,'Chest','brass',[(.386,s*.141,3.221),(.452,s*.147,3.071),
              (.414,s*.145,2.94),(.302,s*.12,2.785)],.009)
    shared_gear(SH,ARMS,MOUNT.scale,'peach',plate_depth=.11)
    return rig


KEYS = { # rear leg, lead foot, pelvis, torso, twist, weapon height, pitch, hair
    1:(-13,.699,0,.737,0,0,0,4,10,-32,-.69,16,2),
    19:(-13,.699,0,.737,0,0,0,4,11,-32,-.676,15,3),
    29:(12,.48,44,.95,0,0,0,12,24,-24,-.401,3,24),
    40:(32,0,86,1.054,0,0,0,12,19,-18,-.265,0,-6),
    66:(32,0,86,1.054,0,0,0,12,19,-18,-.265,0,4),
    76:(19,0,79,.404,51,.142,.25,32,41,-14,-.207,-2,31),
    88:(-22,0,93,-.861,94,.071,.38,52,61,-9,-.15,0,44),
    101:(-81,0,147,-1.62,128,0,.35,78,78,-6,-.083,0,56),
    119:(-81,0,147,-1.62,128,0,.35,78,78,-6,-.083,0,51)}


def motion(frame,soles):
    t = frame if frame<=119 else sample({119:(119,),134:(101,),170:(66,),187:(40,),218:(19,),238:(1,)},frame,False)[0]
    a,l,r,x,p,z,d,h,b,y,w,aim,swing = sample(KEYS,t)
    g,hip = support(soles,LEGS,(a,l,r),(x,p,z,d))
    hr = turn(5-b*.091)@turn(-26,'Z')
    center,cr = trunk(g,hip,SH,HIP,h,b,y,18,3.717,hr)
    # Keep the original fixed position during the quick step to one knee.
    g['Pack'] = MOUNT.pose(center,cr,b if t>=66 else MOUNT.start_lean)
    q = b/78
    hold(g,center,cr,ARMS,(.44+.119*q,-.159+.124*q,w),aim,[(-.63,-.55,-1),(0,.31,-1)],.135)
    start = project(g[HEAD][0],hr,(-.566,0,.514))
    root = turn(swing+4*sin(10*pi*(frame-1)/237))@turn(-21,'Z')
    tip = turn(swing*.79+9*sin(12*pi*(frame-1)/237))@turn(-17,'Z')
    g['Pony'] = start,root
    g['Tress'] = project(start,root,(-.434,0,-.218)),tip
    return g
