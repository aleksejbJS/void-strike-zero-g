"""Riveted service automaton. Rigid links, piston stroke and stepped aim."""
from math import sin,pi
from bones import Bones
from pack_mount import SlidingMount
from kit import SIDES,HEAD,SUIT,JOINTS,oval,trim,foot,shared_gear
from robot_paint import finishes
from robot_head import optics
from robot_body import torso,arm,greave,metal_finish
from kinematics import turn,project,support,hold,sample

LEGS = (.83,.88,.253,.207)
ARMS = (.537,.726,.675)
HIP,SH = 1.97,3.246
MOUNT = SlidingMount(.974,.035,19,76,.49,4,'ChestLift',guide_drop=.32)
MARKS = [(1,'Standby'),(44,'Lock knee'),(105,'Stabilize'),(141,'Extend'),(173,'Latch'),(221,'Park')]


def assemble():
    rig = Bones('Robot')
    rig.axial(['Hips','Piston','ChestLift','Neck','Head'],[HIP,2.214,2.549,3.426,3.664,4.46])
    rig.add('Aerial',(-.131,0,4.484),(-.131,0,4.763),HEAD)
    MOUNT.joint(rig.add,SH)
    rig.add('Weapon',(0,0,0),(.68,0,0),'ChestLift')
    finishes()
    optics()
    torso()
    for tag,s in SIDES:
        y = s*LEGS[2]
        rig.hinge((tag,s),(0,y,HIP),*LEGS[:2],(0,s*ARMS[0],SH),*ARMS[1:],'ChestLift',False)
        foot(tag,s,LEGS[2],'robot')
        thigh,calf = 'Thigh.'+tag,'Calf.'+tag
        trim('Struts',thigh,'bearing',(0,y,1.56),2,.12,.868)
        trim('Struts',thigh,'iron',(0,y,1.774),2,.158,.224)
        trim('Struts',calf,'iron',(0,y,.702),2,.117,.87)
        greave(calf,y,s)
        oval('Struts',calf,'steel',(0,y,.285),(.143,.148,.144))
        oval(JOINTS,calf,'bearing',(0,y,1.14),(.207,.207,.207),n=24)
        for key,d,r,l in [('trim',.17,.142,.046),('brass',.194,.126,.024),
                          ('gunmetal',.208,.095,.037),('bearing',.229,.062,.015)]:
            trim(JOINTS,calf,key,(0,y+d*s,1.14),1,r,l)
        arm(tag,s,SH)
    MOUNT.runners(SUIT,SH)
    shared_gear(SH,ARMS,MOUNT.scale,'ivory',MOUNT.setback)
    metal_finish()
    return rig


KEYS = { # thigh pitch, knee lift, toe, lead ankle, lead pitch, lift, spread, trunk, stroke, aim
    1:(-13,.706,0,.723,0,0,0,8,0,13),23:(-13,.706,0,.723,0,0,0,8,0,13),
    34:(17,.454,52,.836,0,0,0,8,-.102,2),42:(27,0,87,.932,0,0,0,19,-.071,0),
    70:(27,0,87,.932,0,0,0,19,-.071,0),82:(9,0,90,.16,39,.117,.271,38,-.1,0),
    92:(-34,0,99,-.899,92,.07,.29,63,-.043,0),
    104:(-79,0,138,-1.615,132,0,.21,76,0,0),119:(-79,0,138,-1.615,132,0,.21,76,0,0)}


def motion(frame,soles):
    t = frame if frame<=119 else sample({119:(119,),138:(104,),169:(73,),191:(42,),210:(23,),238:(1,)},frame,False)[0]
    a,lift,toe,x,p,z,d,lean,stroke,aim = sample(KEYS,t)
    g,hip = support(soles,LEGS,(a,lift,toe),(x,p,z,d),True)
    base = turn(lean*.97)
    piston = project(hip,base,(0,0,.244))
    chest = project(piston,base,(0,0,.335+stroke))
    r = turn(lean)@turn(-25+lean*.24,'Z')
    neck = project(chest,r,(0,0,.877))
    head = project(neck,turn(lean*.38),(0,0,.238))
    hr = turn(6-lean*.105)@turn(-33,'Z')
    g.update(Hips=(hip,base),Piston=(piston,base),ChestLift=(chest,r),
             Neck=(neck,turn(lean*.38)),Head=(head,hr))
    g['Aerial'] = project(head,hr,(-.131,0,.82)),hr@turn(6*sin(8*pi*frame/237))
    q = lean/76
    hold(g,project(chest,r,(0,0,.697)),r,ARMS,(.451+.09*q,-.12+.09*q,-.626+.528*q),
         aim,[(-.55,-.56,-1),(0,.164,-1)],.152,True)
    g['Pack'] = MOUNT.pose(project(chest,r,(0,0,.697)),r,lean)
    return g
