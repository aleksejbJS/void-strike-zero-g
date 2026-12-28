"""Feline accessories fitted around the base of the upright ears."""
from math import sin,cos,tau
from forms import line,oval,box,shape
from gear_trim import seam,rim,stud,piping,ring_studs
from gear_detail import disc,pivot,buckle,panel,goggles


def band(k,paint,h,w,rise=.12):
    def point(i):
        a=i*tau/32
        return (.013+.578*cos(a),.584*sin(a),h+rise*cos(a))
    line(k,None,paint,[point(i) for i in range(33)],w,10)


def scarf(k):
    # Gathered cloth. The irregular lower seam and folds follow the temples.
    verts,faces=[],[]
    for i in range(48):
        a=i*tau/48
        h=4.244+.118*cos(a)+.018*sin(3*a)
        for j in range(11):
            t=j/10
            r=.621+.032*sin(t*3.14)+.008*sin(t*14+3*a)
            verts.append((.007+r*cos(a),r*sin(a),h+(t-.5)*(.21+.025*cos(5*a))))
            if j:
                q=i*11+j
                faces.append((q-1,(q+10)%528,(q+11)%528,q))
    cloth=shape(k,None,'scarlet',verts,faces)
    if cloth.data.polygons[0].normal.x<0:
        cloth.data.flip_normals()
    for j in (0,10):
        line(k,None,'crimson',verts[j::11]+[verts[j]],.014,6)
    for s in (-1,1):
        line(k,None,'crimson',[(.113,.648*s,4.218,.04),(.434,.491*s,4.266),
                               (.625,.203*s,4.299,.03)],.014,6)
    for i in range(2):
        line(k,None,'gold',[(.091,-.667,4.243+i*.046),(.17,-.654,4.299+i*.046),
                             (.232,-.631,4.267+i*.046)],.022)
    for s in (-1,1):
        oval(k,None,'scarlet',(-.583+s*.047,-.431,4.161),(.084,.114,.131),s*.36)
        line(k,None,'crimson',[(-.456,-.392,4.187),(-.551,-.411,4.184),(-.626,-.489,4.181)],.074)
        edge=[(-.592,4.18),(-.731,4.239),(-.881,4.314),(-1.063,4.311),(-1.171,4.209),
              (-1.057,4.223),(-1.112,4.169),(-.928,4.118),(-.798,4.13),(-.668,4.126)]
        coords=[(x,4.164+s*(z-4.153+(.152 if s>0 else .118)*sin((-x-.59)*3.94))) for x,z in edge]
        panel(k,'scarlet',coords,-.482,.076)
        piping(k,coords[:5],-.519,'crimson',.009)
        line(k,None,'crimson',[(-.621,-.528,4.163,.28),(-.817,-.528,4.161+s*.174),
                                (-1.047,-.528,4.153+s*.222,.035)],.016)
        line(k,None,'edge',[(-.631,-.534,4.164,.11),(-.807,-.531,4.16+s*.229),
                             (-1.013,-.531,4.159+s*.254,.02)],.007)


def headset(k):
    band(k,'trim',4.272,.057,.142)
    band(k,'slate',4.303,.044,.142)
    for s in (-1,1):
        bandpath=[(.013+.623*cos(a),s*.623*sin(a),4.3+.142*cos(a)) for a in [i*.126 for i in range(20)]]
        seam(k,bandpath,'brass',radius=.007)
        rim(k,'gold',(-.187,s*.737,4.115),.125,.009)
        ring_studs(k,s,-.187,.659,4.115,.167,6)
        for y,r,key in [(.546,.202,'iron'),(.608,.183,'slate'),(.661,.153,'gold'),
                        (.709,.122,'trim'),(.728,.099,'sunlamp')]:
            disc(k,key,-.187,y,4.115,r,.066,s,24)
        for i in [-2,-1,0,1,2]:
            box(k,None,'brass',(-.187+.034*i,.765*s,4.114),(.012,.017,.194-.03*abs(i)),.006)
        pivot(k,s,-.108,.709,3.988,.044)
        buckle(k,s,.11,.625,4.31,.102)
    line(k,None,'iron',[(-.291,-.657,4.181),(-.393,-.683,4.532)],.021)
    oval(k,None,'sunlamp',(-.393,-.683,4.532),(.041,)*3)
    line(k,None,'brass',[(-.116,-.706,4.014),(.046,-.741,3.862),
                        (.341,-.598,3.76),(.556,-.4,3.768)],.021)
    oval(k,None,'iron',(.554,-.401,3.767),(.099,.061,.056))
    for x in [.531,.554,.577]:
        rim(k,'trim',(x,-.401,3.767),.056,.006,0,n=12)


def aviator(k):
    band(k,'leather',4.257,.067,.138)
    goggles(k,.421,.226,4.435,.201,'turquoise',-.582)
    for s in (-1,1):
        path=[(-.461,4.106),(-.143,4.284),(.109,4.244),(.043,4.104),
              (-.011,3.737),(-.159,3.674),(-.291,3.76)]
        panel(k,'hide',path,s*.594,.116)
        seam(k,[(x*.874-.022,s*.656,3.984+(z-3.984)*.879) for x,z in path],pitch=.042)
        line(k,None,'leather',[(x,s*.653,z) for x,z in path],.021)
        buckle(k,s,.032,.651,4.253)
        buckle(k,s,-.253,.613,4.217,.107)
        stud(k,(-.103,s*.658,4.226),.017)
        for z in [3.825,4.011]:
            for a in [-1,1]:
                line(k,None,'edge',[(-.196,s*.662,z-.048*a),(-.101,s*.662,z+.048*a)],.013)


def wings(k):
    band(k,'slate',4.242,.077)
    for s in (-1,1):
        for mat,h,r in [('trim',-.062,.033),('slate',.022,.088),('gold',-.041,.018)]:
            line(k,None,mat,[(.67,0,4.301+h),(.537,s*.373,4.415+h),
                             (.279,s*.576,4.392+h),(-.059,s*.625,4.22+h)],r)
        box(k,None,'slate',(-.146,s*.634,3.997),(.081,.061,.434),.022,.19)
        buckle(k,s,-.18,.674,3.806,.116)
        for j in range(2):
            x,z = -.745+j*.095,4.522-j*.171
            edge=[(-.071,4.255-.081*j),(-.356,z-.13),(x,z),
                  (x+.103,z-.118),(-.363,4.182-.063*j),(-.087,4.121-.039*j)]
            panel(k,'brass',edge,s*.684,.073)
            panel(k,'gold',[(a,h+.014) for a,h in edge],s*.72,.034)
            piping(k,edge[:3],s*.738,'ivory',.006)
        pivot(k,s,-.112,.729,4.195,.078)
    panel(k,'gold',[(-.092,4.394),(0,4.495),(.092,4.394),(0,4.3)],.739,.061,0,.026)


def scout(f,k,choice):
    dict(round=scarf,box=headset,dome=aviator,angular=wings)[choice](k)
