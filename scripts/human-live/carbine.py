"""Carbine and fixed grasp for the first two-hand animation study."""
from hardware import gauntlet
from forms import box, loft, oval, SIDES, line

GUN = '09 • Carbine'
BONE = 'Weapon'


def carbine():
    def block(paint,x,z,w,d,h,angle=0):
        box(GUN,BONE,paint,(x,0,z),(w,d,h),.014,angle)
    block('leather',-.244,.144,.45,.121,.137,-.1)
    block('iron',-.46,.122,.065,.132,.231)
    block('iron',.204,.177,.546,.165,.211)
    block('steel',.215,.218,.545,.17,.086)
    block('glint',.205,.267,.518,.151,.015)
    block('iron',.034,.303,.104,.103,.057)
    block('iron',.008,-.006,.104,.112,.273,.148)
    block('iron',.309,-.055,.173,.133,.322,-.166)
    block('steel',.338,-.21,.193,.149,.046,-.166)
    block('hide',.642,.139,.361,.153,.132)
    block('iron',.875,.17,.105,.169,.183)
    block('steel',.873,.292,.039,.037,.087)
    for x,w,r,c in [(.664,.386,.057,'steel'),(1.02,.244,.056,'iron'),
                    (1.154,.151,.082,'steel'),(1.228,.022,.087,'iron')]:
        loft(GUN,BONE,c,[(x+dx,0,.197,r,r) for dx in (-w/2,w/2)],16,axis=0)
    for _,s in SIDES:
        box(GUN,BONE,'iron',(.276,s*.087,.207),(.229,.011,.05))
        for x in (.02,.396):
            oval(GUN,BONE,'glint',(x,s*.085,.15),(.021,.012,.021),n=10)
        for i in range(3):
            box(GUN,BONE,'steel',(.256+.05*i,s*.068,-.044),(.014,.013,.207),.005,-.166)
    for side,s in SIDES:
        name = '10 • Gloves'
        b = 'Palm.'+side
        x = 0 if s<0 else .58
        y = s*.066
        oval(name,b,'leather',(x-.028,y,0),(.143,.103,.122))
        box(name,b,'hide',(x-.04,y+s*.076,.002),(.149,.061,.14),.027)
        oval(name,b,'hide',(x-.121,s*.153,-.048),(.098,.108,.122))
        gauntlet(side,s,x)
        if s<0:
            for i in range(4):
                z = .063-i*.047
                oval(name,b,'skin',(x+.068+(i==0)*.05,-.055,z),
                     (.081 if i==0 else .053,.064,.03))
        else:
            for i in range(4):
                line(name,b,'skin',[(x-.082+i*.054,.039,-.055),
                     (x-.085+i*.054,-.082,-.006),(x-.092+i*.054,-.086,.096,.76)],.034)
        oval(name,b,'skin',(x-.052,-s*.038,.084),(.084,.049,.043),-.25)
