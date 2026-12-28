"""Racing, leather, pressure and interceptor equipment built around the tied hair."""
from math import sin,cos,pi
from forms import oval, line, shape
from gear_detail import disc, panel, pivot, buckle, goggles
from gear_trim import seam,rim,stud,piping,ring_studs


def shield(k,high):
    span = 1.53
    h = .562 if high else .245
    def at(i,j):
        a,b = span*i/15,j*pi/24
        return (.035+.687*cos(a)*cos(b),.544*sin(a)*cos(b),4.225+h*sin(b)-.036*abs(sin(a)))
    verts=[at(i,j) for j in range(13) for i in range(-15,16)]
    faces=[(q,q+1,q+32,q+31) for q in range(372) if q%31<30]
    shape(k,None,'bubble' if high else 'smoke',verts,faces)
    line(k,None,'gold',[at(i,0) for i in range(-15,16)],.018)
    line(k,None,'trim',[(x,y,z-.017) for x,y,z in [at(i,0) for i in range(-15,16)]],.008)
    for s in (-1,1):
        line(k,None,'gold',[at(s*15,j) for j in range(13)],.024)
        for i,width in [(6,.023),(7,.006)]:
            line(k,None,'gleam' if high else 'petrolEdge',[(*at(s*(i-j*.24),j),r)
                 for j,r in [(1,.04),(3,.89),(5,.85),(7,.02)]],width)
        pivot(k,s,.083,.548,4.212,.068)


def flight(k,style,p):
    # Short copper fringe confined below the rim. The long hair stays on the rig.
    for s in (-1,1):
        fringe=[(.468,s*.036,4.217,.77),(.439,s*.21,4.196,1.05),
                (.287,s*.388,4.155,.87),(.125,s*.445,4.125,.36),(.108,s*.438,4.057,.03)]
        line(k,None,'auburn',fringe,.054,12)
        line(k,None,'copperHair',[(x+.024*r,y+s*.043*r,z+.014,r) for x,y,z,r in fringe],.015,8)
        line(k,None,'auburn',[(.132,s*.411,4.187),(.093,s*.445,4.089),
                              (.142,s*.432,3.985,.5),(.112,s*.409,3.939,.015)],.038)
    for s in (-1,1):
        if style!='dome':
            line(k,None,'leather',[(-.139,s*.456,3.966),(-.052,s*.37,3.748),
                     (.177,s*.173,3.638),(.248,0,3.644)],.039)
            buckle(k,s,.011,.351,3.723,.114)
        if style=='round':
            for t,mat,r in [(0,'trim',.215),(.047,'gold',.205),(.073,'jade',.182)]:
                disc(k,mat,-.129,.462+t,4.018,r,.082,s,24)
            rim(k,'gold',(-.129,s*.571,4.018),.174,.009)
            for i in range(3):
                x=-.296+.043*i
                z=4.097-.047*i
                edge=[(x,z+.034),(-.094,z+.004),(-.054,z-.045),(x+.043,z-.017)]
                panel(k,'trim',[(a,h-.011) for a,h in edge],s*.584,.033)
                panel(k,'gold',edge,s*.6,.035)
                piping(k,edge[:2],s*.614,'ivory',.004)
            pivot(k,s,-.062,.581,3.988,.041)
            if s<0:
                line(k,None,'iron',[(-.084,-.56,3.917),(.104,-.481,3.786),(.494,-.235,3.743)],.016)
                oval(k,None,'rubber',(.499,-.228,3.752),(.069,.046,.048))
                for i in range(3):
                    rim(k,'iron',(.474+i*.021,-.228,3.752),.043,.005,0,n=12)
        if style=='box':
            path=[(-.41,4.167),(.034,4.26),(.086,4.144),(.016,3.813),(-.083,3.725),(-.311,3.849)]
            panel(k,'hide',path,.454*s,.139,bevel=.029)
            line(k,None,'fleece',[(x,.497*s,z) for x,z in path[1:]],.049)
            for a,b in zip(path[1:],path[2:]):
                for j in range(5):
                    t=j/5
                    oval(k,None,'fleece',(a[0]*(1-t)+b[0]*t,.503*s,a[1]*(1-t)+b[1]*t),
                         (.047,.04,.055),n=8)
            seam(k,[(x*.83-.016,s*.529,4+(z-4)*.84) for x,z in path],pitch=.039)
            line(k,None,'leather',[(x,.528*s,z+.018) for x,z in path[1:]],.023)
            pivot(k,s,-.113,.532,3.872,.035)
            for j in range(4):
                line(k,None,'hide',[p(s*i*.112,1.017-.057*j*j,.067+j*.239) for i in range(29)],.076)
                seam(k,[p(s*i*.112,1.124-.057*j*j,.143+j*.239) for i in range(9,24)],radius=.004)
            line(k,None,'trim',[p(s*i*.13,1.169,0,.147) for i in range(25)],.065)
            buckle(k,s,-.05,.603,4.23,.158)
        if style=='dome':
            path=[(-.409,4.218),(.091,4.236),(.078,3.941),(.219,3.693),
                  (.369,3.65),(.316,3.558),(-.248,3.622),(-.406,3.769)]
            panel(k,'cream',path,.426*s,.144,bevel=.021)
            if s<0:
                piping(k,path[1:5],s*.493,'trim',.021)
                piping(k,path[1:5],s*.513,'gold',.009)
            piping(k,[(-.365,3.827),(-.219,3.795),(-.058,3.776)],s*.499,'red',.023)
            for t,mat,r in [(0,'brass',.176),(.034,'gold',.157),(.074,'red',.122)]:
                disc(k,mat,-.134,.515+t,4.038,r,.069,s)
            rim(k,'brass',(-.134,s*.614,4.038),.126,.011)
            ring_studs(k,s,-.134,.55,4.038,.171)
            stud(k,(.161,s*.496,3.679),.023)
            pivot(k,s,.047,.51,3.775,.085)
            line(k,None,'gold',[(-.354,s*.421,3.637),(.307,s*.457,3.573),(.523,s*.229,3.545),(.581,0,3.556)],.032)
            line(k,None,'cream',[(.251,s*.431,3.621),(.489,s*.239,3.588),(.576,0,3.609)],.05)
            line(k,None,'rubber',[(.047,s*.558,3.765),(.069,s*.556,3.682),(-.073,s*.416,3.583)],.035)
            for j in range(4):
                rim(k,'iron',(.056,.556*s,3.75-.021*j),.037,.006,2,n=10)
        if style=='angular':
            path=[(-.677,4.612),(-.43,4.653),(-.211,4.597),(.039,4.333),
                  (.067,4.047),(.169,3.928),(.133,3.796),(-.244,3.898),(-.359,4.216)]
            panel(k,'red',path,s*.474,.097)
            piping(k,path[:4],s*.514,'gold',.011)
            if s<0:
                piping(k,path[3:8],s*.516,'gold',.012)
            stud(k,(.079,s*.524,3.884),.022)
            for j in range(3):
                x,z=-.528+.086*j,4.533-.134*j
                feather=[(x,z),(-.21,z-.047),(-.064,4.16-.038*j),(-.296,z-.118)]
                panel(k,'gold',feather,s*.53,.046)
                panel(k,'ivory',[(a*.91,h-.011) for a,h in feather],s*.552,.024)
            disc(k,'gold',-.113,.55,4.012,.133,.035,s)
            disc(k,'slate',-.113,.581,4.012,.119,.052,s)
            pivot(k,s,-.113,.608,4.012,.046)
    if style=='box':
        goggles(k,.417,.218,4.439,.169,'amberGlass',-.53)
    if style in ('dome','angular'):
        shield(k,style=='dome')
