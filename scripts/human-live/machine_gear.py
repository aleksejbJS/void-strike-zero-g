"""Independent eye mechanisms. All four custom faces share the same jaw clearance."""
from math import sin,cos,tau
from forms import oval,line
from gear_detail import casing,panel
from machine_jaws import machine
from gear_trim import rim,stud


def brow(k,path):
    panel(k,'trim',[(y*1.042,4.212+(z-4.212)*1.14) for y,z in path],.496,.136,axis=0)
    panel(k,'brass',[(y, z-.009) for y,z in path],.567,.114,axis=0)
    panel(k,'cream',path,.591,.132,axis=0,bevel=.024)


def scowl(k,angry):
    for s in (-1,1):
        outline=[(.011,4.104),(.411,4.314),(.429,4.243),(.413,3.963),(.341,3.93),
                 (.161,3.947),(.098,3.993)] if angry else [
                 (.022,4.133),(.414,4.282),(.419,4.006),(.378,3.951),(.092,3.951),(.031,4.006)]
        for mat,x,r,d in [('trim',.49,1.08,.133),('steel',.554,1,.065),
                          ('trim',.585,.86,.036),('lens',.608,.73,.027)]:
            panel(k,mat,[(s*(.225+(y-.225)*r),4.082+(z-4.082)*r) for y,z in outline],x,d,0)
        edge=[(.002,4.028),(.439,4.255),(.369,4.361),(.008,4.178)] if angry else [
              (.012,4.091),(.467,4.242),(.373,4.359),(.014,4.22)]
        brow(k,[(s*y,z) for y,z in edge])
        stud(k,(.66,s*.37,4.286),.027,0,'brass')
        stud(k,(.585,s*.366,3.98),.016,0,'brass')
        stud(k,(.585,s*.143,3.981),.012,0,'brass')


def cyclops(k):
    z=4.17
    for mat,x,r,d in [('trim',.466,.286,.091),('steel',.51,.273,.058),('iron',.556,.257,.088),
                      ('brass',.602,.263,.034),('trim',.633,.239,.045),('lens',.658,.214,.031)]:
        casing(k,mat,x,0,z,r,d,36)
    rim(k,'gold',(.621,0,z),.253,.011,0,36)
    rim(k,'steel',(.659,0,z),.227,.012,0,36)
    for i in range(8):
        a=tau*i/8
        path=[(.076,0),(.125,.34),(.168,.48),(.207,.549),(.207,.631),(.161,.568),(.119,.433)]
        panel(k,'glass',[(r*cos(a+b),z+r*sin(a+b)) for r,b in path],.676,.009,0,.002)
        stud(k,(.555,.268*cos(a),z+.268*sin(a)),.013,0,'brass')
    casing(k,'glass',.68,0,z,.091,.026)
    oval(k,None,'glass',(.695,0,z),(.028,.075,.075))
    rim(k,'jade',(.704,0,z),.076,.007,0)
    oval(k,None,'diode',(.719,-.032,z+.039),(.01,.016,.018),n=10)


def wink(k):
    for s in (-1,1):
        y,z = .224*s,4.13 if s<0 else 4.088
        r = .203 if s<0 else .155
        for mat,x,ratio,d in [('trim',.483,1,.102),('steel',.55,.948,.075),('gold',.589,.849,.023),
                              ('trim',.605,.783,.025)]:
            casing(k,mat,x,y,z,r*ratio,d)
        rim(k,'brass',(.609,y,z),r*.784,.009,0)
        if s<0:
            oval(k,None,'lens',(.61,y,z),(.054,.145,.145),n=28)
            oval(k,None,'diode',(.658,y-.034,z+.064),(.011,.026,.026))
        else:
            oval(k,None,'iron',(.61,y,z),(.03,.111,.111))
            line(k,None,'lens',[(.642,y+i*.023,z+.032-.0038*i*i) for i in range(-4,5)],.018)
    brow(k,[(-.437,4.367),(-.335,4.482),(-.23,4.473),(-.029,4.316),(-.047,4.259),
            (-.238,4.377),(-.33,4.394),(-.414,4.33)])
    brow(k,[(.074,4.227),(.364,4.302),(.323,4.385),(.054,4.305)])
    stud(k,(.66,-.332,4.436),.021,0,'brass')
    stud(k,(.66,.301,4.338),.017,0,'brass')


def optics(f,k,style):
    if style in ('strip','t'):
        scowl(k,style=='t')
    elif style=='glass':
        cyclops(k)
    elif style=='slit':
        wink(k)
    elif style=='eyes':
        for s in (-1,1):
            for mat,x,r,l in [('iron',.508,.207,.173),('brass',.613,.189,.069),
                              ('slate',.67,.161,.064),('lens',.71,.133,.037)]:
                casing(k,mat,x,.216*s,4.106,r,l)
            rim(k,'gold',(.707,.216*s,4.106),.145,.01,0)
            for j in range(6):
                a=tau*j/6
                stud(k,(.639,.216*s+.171*cos(a),4.106+.171*sin(a)),.012,0,'brass')
            oval(k,None,'diode',(.732,.254*s,4.173),(.013,.029,.029))
    else:
        raise ValueError(style)
