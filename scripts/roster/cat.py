"""Light tabby pilot. Low stalking pose, recoil of the tail and fast recovery."""
from bones import Bones
from pack_mount import SlidingMount
from kit import HEAD,SIDES,SUIT,PALETTE,line,foot,shared_gear,box,oval,band,trim
from organic import anatomy,cloth_map,harness,trunk
from kinematics import turn,project,support,hold,sample
from tabby import tail,swish
from cat_face import head
from cat_coat import paws

LEGS = (.863,.842,.24,.209)
ARMS = (.518,.687,.706)
SH,HIP = 3.202,1.965
MOUNT = SlidingMount(.975,.06,23,77,.68,15)
MARKS = [(1,'Stalk'),(38,'Perch'),(72,'Spring'),(99,'Prowl'),(145,'Rise'),(217,'Settle')]


def assemble():
    rig = Bones('Cat')
    rig.axial(['Hips','Spine','Chest','Neck',HEAD],[HIP,HIP+.30,SH-.51,SH+.114,3.669,4.582])
    MOUNT.joint(rig.add,SH)
    rig.add('Weapon',(0,0,0),(.68,0,0),'Chest')
    PALETTE.update(twill='4a4350',flight='bf8541')
    cloth_map('twill','51505a','252333')
    cloth_map('flight','bf8541','804422')
    back = [(-.183,0,.194,.314),(-.071,-.014,.312,.438),(.098,-.017,.347,.461),
            (.263,0,.298,.42),(.331,0,.351,.452),(.53,.018,.346,.43),(.867,.01,.367,.479),
            (1.12,-.008,.364,.514),(1.282,0,.315,.542),(1.377,0,.221,.393),
            (1.485,0,.173,.244),(1.769,.03,.214,.221)]
    anatomy(SH,LEGS,ARMS,back,(.214,.196),('flight','twill','flight','ash','stripe'),.473)
    harness(SH,.537,.387)
    for tag,s in SIDES:
        rig.hinge((tag,s),(0,s*LEGS[2],HIP),*LEGS[:2],(0,s*ARMS[0],SH),*ARMS[1:],'Chest')
        foot(tag,s,LEGS[2],'paw')
        trim(SUIT,'Forearm.'+tag,'tan',(0,s*1.632,SH),1,.164,.134)
        trim(SUIT,'Forearm.'+tag,'leather',(0,s*1.702,SH),1,.165,.044)
        band('Straps','Thigh.'+tag,'leather',0,s*.24,1.691,.268,.252,.106)
        box('Straps','Thigh.'+tag,'gold',(.096,s*.462,1.691),(.141,.054,.127))
    band('Scarf','Neck','cherry',0,0,3.442,.347,.391,.195)
    for k in range(2):
        line('Scarf','Neck','scarf' if k else 'ruby',[(-.302,0,3.519-.061*k),
             (-.094,-.352,3.521-.074*k),(.271,-.304,3.442-.081*k),
             (.392,0,3.37-.065*k),(.202,.32,3.42-.042*k),(-.26,.184,3.514-.061*k)],.082,14)
    rig.add('Knot',(.318,-.121,3.38),(.656,-.118,3.052),'Chest')
    line('Scarf','Knot','scarf',[(.318,-.121,3.38),(.436,-.139,3.183,1.08),
          (.546,-.126,3.085,.85),(.656,-.118,3.052,.008)],.105)
    paws()
    head()
    tail(rig)
    MOUNT.runners(SUIT,SH)
    shared_gear(SH,ARMS,MOUNT.scale,'cream',MOUNT.setback)
    return rig


KEYS = {
    1:(-16,.607,0,.764,0,0,0,7,16,-32,-.628,16,0),
    23:(-16,.607,0,.764,0,0,0,8,18,-32,-.64,17,0),
    30:(6,.413,52,.855,0,0,0,18,29,-26,-.39,3,.12),
    38:(26,0,89,.982,0,0,0,15,23,-19,-.292,0,.11),
    72:(26,0,89,.982,0,0,0,15,23,-19,-.292,0,.11),
    83:(5,0,93,-.137,73,.161,.391,39,49,-13,-.166,1,.56),
    92:(-51,0,122,-1.167,116,.04,.372,66,71,-9,-.112,0,.86),
    99:(-78,0,143,-1.47,133,0,.361,79,77,-6,-.087,0,1),
    119:(-78,0,143,-1.47,133,0,.361,79,77,-6,-.087,0,1)}


def motion(frame,soles):
    t = frame if frame<=119 else sample({119:(119,),133:(99,),161:(72,),188:(38,),210:(23,),238:(1,)},frame,False)[0]
    a,l,r,x,p,z,d,h,b,y,w,aim,q = sample(KEYS,t)
    g,hip = support(soles,LEGS,(a,l,r),(x,p,z,d))
    hr = turn(6-7*q)@turn(-31+7*q,'Z')
    center,cr = trunk(g,hip,SH,HIP,h,b,y,25,3.669,hr)
    hold(g,center,cr,ARMS,(.476+.085*q,-.141+.115*q,w),aim,[(-.56,-.72,-1),(.1,.17,-1)],.164)
    g['Knot'] = project(center,cr,(.318,-.121,.178)),cr@turn(-39*q,'Z')@turn(-34*q)
    swish(g,frame,q,HIP)
    g['Pack'] = MOUNT.pose(center,cr,b)
    return g
