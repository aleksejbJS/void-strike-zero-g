"""Articulated lower jaw, tusks, nasal folds and spiked reptile crest."""
from math import sin,cos,pi,atan2
from kit import FACE,HEAD,HAT,SIDES,oval,loft,line
from paint import unwrap
from toxic_skull import skull


def horn(points,width):
    mesh = line(HAT,HEAD,'horn',points,width,14)
    last = len(mesh.data.vertices)//14-1
    unwrap(mesh,lambda v:(.04+.92*(v.index%14)/13,.01+.98*(v.index//14)/last))


def crest():
    for _,s in SIDES:
        for i in range(4):
            t = i*.567+.488
            x,y,z = -.069-.454*sin(t),s*.306,4.028+.358*cos(t)
            oval(HAT,HEAD,'moss',(x,y,z),(.11,.097,.097),n=14)
            horn([(x,y,z),(x-.142*sin(t),y*1.16,z+.13*cos(t),.67),
                  (x-.263*sin(t),y*1.255,z+.195*cos(t),.014)],.091)
    for i in range(5):
        t = i*.509-.242
        x,z = -.072-.536*sin(t),4.012+.426*cos(t)
        horn([(x,0,z),(x-.061-.106*sin(t),0,z+.135*cos(t),.65),
              (x-.153-.172*sin(t),0,z+.206*cos(t),.016)],.105)


def jaw():
    # Keep a dark mouth lining between the lip and the moving jaw at full gape.
    mouth = loft(FACE,None,'gum',[(3.7,.263,0,.354,.301),(3.759,.284,0,.372,.38),
                 (3.801,.288,0,.38,.394),(3.856,.294,0,.367,.399)],48,power=.72)
    for key,ids in [('Jaw',range(96)),(HEAD,range(96,192))]:
        mouth.vertex_groups.new(name=key).add(list(ids),1,'REPLACE')
    chin = loft(FACE,'Jaw','throat',[(-.203,0,3.737,.333,.158),(-.081,0,3.702,.413,.177),
         (.072,0,3.674,.453,.158),(.238,0,3.662,.449,.135),(.396,0,3.662,.41,.122),
         (.536,0,3.678,.357,.101),(.619,0,3.704,.283,.073),(.668,0,3.72,.208,.052),
         (.678,0,3.729,.147,.027)],36,axis=0,power=.66)
    for v in chin.data.vertices:
        # Round the underside above the carbine while keeping the bite line.
        v.co.z += .049*max(0,min(1,(3.708-v.co.z)/.103))
        v.co.z += .033*max(0,min(1,(v.co.x+.04)/.41))
    unwrap(chin,lambda v:(atan2(abs(v.co.y),v.co.x+.105)/pi,(v.co.z-3.49)*2.12))
    for _,s in SIDES:
        line(FACE,'Jaw','bone',[(.221,s*.416,3.692,.8),(.228,s*.487,3.779,1),
             (.257,s*.522,3.89,.59),(.292,s*.529,3.979,.012)],.067,16)
        line(FACE,'Jaw','bone',[(.445,s*.36,3.733),(.453,s*.441,3.808,.94),
             (.485,s*.472,3.894,.014)],.048,14)
        line(FACE,HEAD,'bone',[(.589,s*.326,3.833),(.59,s*.346,3.796,.78),
             (.571,s*.354,3.741,.018)],.039,12)


def reptile():
    skull()
    jaw()
    crest()
