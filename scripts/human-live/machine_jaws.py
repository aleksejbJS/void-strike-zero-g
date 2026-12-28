"""Lower faceplates for the robot, including a common seam below the lamps."""
from forms import box,line
from gear_detail import casing,panel,pivot
from gear_trim import rim,stud


def teeth(k):
    box(k,None,'trim',(.47,0,3.763),(.13,.748,.209),.037)
    box(k,None,'brass',(.512,0,3.855),(.093,.672,.024),.01)
    for i in range(4):
        y=(i-1.5)*.165
        box(k,None,'ivory',(.534,y,3.776),(.109,.143,.143),.024)
        line(k,None,'thread',[(.588,y-.043,3.832),(.588,y+.043,3.832)],.004,6)
    box(k,None,'cream',(.478,0,3.658),(.198,.854,.106),.033)
    for s in (-1,1):
        box(k,None,'cream',(.438,s*.402,3.712),(.212,.108,.198),.039)
        pivot(k,s,.401,.46,3.731,.083)
        stud(k,(.578,s*.339,3.652),.026,0,'brass')
        stud(k,(.578,s*.116,3.652),.014,0,'brass')
        rim(k,'gold',(.401,s*.498,3.731),.067,.006)


def grille(k):
    outline=[(-.411,3.803),(-.346,3.866),(.346,3.866),(.411,3.803),(.276,3.611),(-.276,3.611)]
    for mat,x,r in [('cream',.456,1.08),('trim',.498,1),('steel',.535,.924)]:
        panel(k,mat,[(y*r,3.742+(z-3.742)*r) for y,z in outline],x,.084,0)
    for y in [-.147,0,.147]:
        for mat,x,d in [('gold',.577,.05),('trim',.586,.043),('sunlamp',.593,.025)]:
            panel(k,mat,[(y+t*.05+d*u,3.741+t*.063) for t,u in [(-1,-1),(-1,1),(1,1),(1,-1)]],x,.021,0,.006)
    for s in (-1,1):
        stud(k,(.58,s*.284,3.791),.022,0,'brass')


def grin(k):
    def curve(t,upper):
        return (.411*t,3.768+.091*t*t if upper else 3.628+.231*t*t)
    edge = [curve(i/10,True) for i in range(-10,11)]+[curve(i/10,False) for i in range(9,-10,-1)]
    panel(k,'trim',edge,.47,.104,0,.006)
    for upper in (True,False):
        line(k,None,'brass',[(.512,*curve(i/10,upper)) for i in range(-10,11)],.009,6)
    for i in range(-3,4):
        a,b=i*.234-.099,i*.234+.099
        path=[(y,z+dz) for y,z,dz in [(*curve(a,True),-.012),(*curve(b,True),-.012),
                                      (*curve(b,False),.024),(*curve(a,False),.024)]]
        panel(k,'sunlamp',path,.527,.034,0,.009)
    line(k,None,'gold',[(.549,.225,3.794),(.574,.236,3.733,.81),
                         (.598,.218,3.646,.05)],.05,12)
    for s in (-1,1):
        stud(k,(.442,s*.366,3.694),.023,0,'brass')


def tusks(k):
    box(k,None,'trim',(.479,0,3.744),(.123,.859,.232),.046)
    for s in (-1,1):
        panel(k,'red',[(.243,3.901),(.49,3.857),(.448,3.683),(.266,3.699)],s*.447,.115)
        pivot(k,s,.326,.506,3.809,.033)
        stud(k,(.307,s*.506,3.736),.018)
        box(k,None,'steel',(.524,s*.293,3.659),(.198,.314,.11),.027)
        stud(k,(.626,s*.287,3.663),.024,0,'brass')
        for x in [.424,.549]:
            stud(k,(x,s*.452,3.66),.018)
        rim(k,'brass',(.554,s*.311,3.712),.067,.009,2)
        line(k,None,'ivory',[(.546,s*.311,3.701),(.591,s*.311,3.815,.729),
                              (.65,s*.283,3.862,.027)],.068,16)
    box(k,None,'gold',(.553,0,3.731),(.121,.379,.258),.032)
    box(k,None,'iron',(.601,0,3.731),(.063,.308,.215),.026)
    for s in (-1,1):
        stud(k,(.613,s*.164,3.799),.017,0,'gold')
    for j in range(3):
        box(k,None,'hotGrill',(.634,0,3.674+.056*j),(.026,.151+.036*j,.03),.009)


def machine(f,k,choice):
    dict(round=teeth,box=grille,dome=grin,angular=tusks)[choice](k)
