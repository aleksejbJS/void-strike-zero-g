"""Independently bound field gear, boot lasts and flight pack."""
from math import cos, sin, tau
from forms import SIDES, PARTS, loft, line, oval, box
from pack_mount import HUMAN_MOUNT
from body import LATERAL, SH
from hardware import pouch, shoes


def band(slot,bone,color,x,y,z,rx,ry,h):
    return loft(slot,bone,color,[(z+h*k,x,y,rx*r,ry*r) for k,r in
                [(-.5,.96),(-.4,1),(.4,1),(.5,.96)]],24)


def boots(side,s):
    slot,b = '06 • Boots','Foot.'+side
    y = s*LATERAL
    for i in range(7):
        box(slot,b,'rubber',(-.143+.096*i,y,.03),(.084,.322,.06),.012)
    for z,col,sz in [(.071,'rubber',1),(.108,'edge',.99)]:
        loft(slot,b,col,[(z-.03,.136,y,.342*sz,.189*sz),
                         (z+.024,.136,y,.341*sz,.186*sz)],18,power=.53)
    loft(slot,b,'hide',[(.121,.126,y,.334,.18),(.197,.122,y,.336,.182),(.24,.119,y,.315,.174),
                         (.272,.088,y,.261,.162),(.347,.005,y,.189,.156),
                         (.453,-.009,y,.175,.151)],20,power=.65)
    cuff = 'Cuff.'+side
    band(slot,cuff,'hide',0,y,.368,.197,.173,.244)
    band(slot,cuff,'leather',0,y,.469,.210,.193,.077)
    for i in range(3):
        x,z = .302-.04*i,.280+.049*i
        for sign in (-1,1):
            line(slot,b,'gold',[(x-.059,y+.134*sign,z-.028),(x,y,z),
                                (x-.046,y-.134*sign,z+.029)],.016,6)
            oval(slot,b,'brass',(x-.046,y+.127*sign,z),(.022,.02,.02),n=10)
    band(slot,'Calf.'+side,'leather',0,y,.498,.175,.164,.206)
    band(slot,'Calf.'+side,'edge',0,y,.608,.201,.184,.042)
    shoes(side,s,y)
    k = 'Knee.'+side
    for x,col in [(.14,'trim'),(.166,'steel')]:
        oval('07 • Knee guards',k,col,(x,y,1.16),(.087,.196,.195),n=20)
    for z in (1.084,1.23):
        oval('07 • Knee guards',k,'gold',(.201,y+s*.137,z),(.018,.021,.022),n=8)
    band('07 • Knee guards','Thigh.'+side,'leather',.02,y,1.74,.277,.254,.085)


def outfit():
    t,b = '03 • Harness','Chest'
    for side,s in SIDES:
        boots(side,s)
        p = [(-.318,s*.256,2.88),(-.305,s*.34,3.312),(-.16,s*.349,3.461),
             (.115,s*.344,3.47),(.315,s*.317,3.284),(.361,s*.292,3.123),
             (.289,s*.232,2.834),(-.065,s*.406,2.861),(-.318,s*.256,2.88)]
        line(t,b,'leather',p,.057)
        line(t,b,'edge',[(x,y+s*.054,z) for x,y,z in p],.011)
        line(t,b,'leather',[(-.299,s*.313,2.875),(-.081,s*.488,2.974),
                           (.089,s*.542,3.015),(.299,s*.421,3.085)],.053)
        line(t,b,'edge',[(-.299,s*.343,2.852),(-.081,s*.516,2.94),
                           (.089,s*.569,2.981),(.296,s*.444,3.051)],.013)
        box(t,b,'gold',(.414,s*.299,3.126),(.061,.155,.161),.015)
        box(t,b,'trim',(.448,s*.299,3.126),(.022,.11,.11))
        box(t,b,'brass',(.461,s*.304,3.129),(.016,.052,.014))
    for height in (3.085,3.14):
        line(t,b,'leather',[(.386,-.31,height),(.445,0,height),(.386,.31,height)],.037)
    line(t,b,'edge',[(.41,-.29,3.158),(.47,0,3.158),(.41,.29,3.158)],.007,6)
    box(t,b,'leather',(.434,0,3.115),(.089,.12,.098),.016)
    box(t,b,'gold',(.463,0,3.115),(.043,.142,.135),.014)
    box(t,b,'trim',(.486,0,3.115),(.017,.102,.091))
    box(t,b,'brass',(.501,.028,3.115),(.014,.053,.013))
    t,b = '04 • Waist','Hips'
    band(t,b,'trim',0,0,2.33,.342,.45,.137)
    band(t,b,'leather',0,0,2.332,.351,.461,.097)
    for i in range(8):
        a = i*tau/8+.32
        oval(t,b,'brass',(.350*cos(a),.46*sin(a),2.33),(.021,.017,.024),n=10)
        oval(t,b,'trim',(.362*cos(a),.472*sin(a),2.33),(.011,.013,.012),n=10)
    box(t,b,'gold',(.353,0,2.33),(.058,.204,.143))
    box(t,b,'trim',(.389,0,2.33),(.019,.148,.085))
    box(t,b,'leather',(-.122,-.477,2.173),(.356,.156,.318),.042,-.13)
    box(t,b,'hide',(-.124,-.551,2.239),(.359,.067,.148),.024,-.13)
    pouch()
    t = '05 • Pauldron'
    b = 'Guard'
    y = -.583
    loft(t,b,'red',[(SH+z,0,y,r,r*.984) for z,r in
                    [(-.052,.318),(.066,.313),(.162,.272),(.246,.195),(.284,.115),(.295,.045)]],28)
    band(t,b,'trim',0,y,SH-.056,.333,.33,.083)
    band(t,b,'gold',0,y,SH-.022,.34,.335,.058)
    for i in range(10):
        a = i*tau/10
        oval(t,b,'brass',(.322*cos(a),y+.322*sin(a),SH+.035),(.021,.021,.021),n=10)
    curve_guard(t,y)
    HUMAN_MOUNT.runners('03 • Harness',SH)
    jetpack(SH,HUMAN_MOUNT.scale,HUMAN_MOUNT.setback)


def curve_guard(t,y):
    from forms import PARTS
    for part in PARTS[t]:
        for v in part.data.vertices:
            x,dy,z = v.co
            v.co.z += (.061-1.11*x*x)*min(1,max(0,(SH+.29-z)/.295))
            v.co.x *= 1.07
            v.co.y = y+(dy-y)*1.055
        part.data.update()


def jetpack(shoulder,scale,setback=0,plate_depth=.095):
    t,b = '08 • Jetpack','Pack'
    box(t,b,'iron',(-.4855+plate_depth/2,0,3.043),(plate_depth,.624,.716),.062)
    for _,s in SIDES:
        y = s*.199
        x = -.577
        oval(t,b,'ruby',(x,y,3.391),(.187,.187,.17))
        band(t,b,'red',x,y,3.046,.202,.202,.779)
        for z in (2.724,3.375):
            band(t,b,'iron',x,y,z,.221,.221,.11)
            band(t,b,'gold',x,y,z,.228,.228,.074)
            for i in range(6):
                a = i*tau/6
                oval(t,b,'brass',(x+.228*cos(a),y+.228*sin(a),z),(.017,.017,.017),n=8)
        band(t,b,'steel',x,y,3.549,.105,.105,.064)
        loft(t,b,'iron',[(2.40,x,y,.197,.197),(2.458,x,y,.194,.194),
                         (2.59,x,y,.139,.139),(2.692,x,y,.149,.149)])
        band(t,b,'steel',x,y,2.435,.207,.207,.042)
    for part in PARTS[t]:
        for v in part.data.vertices:
            v.co.z = shoulder+scale*(v.co.z-3.34)
            v.co.x = scale*v.co.x-setback
