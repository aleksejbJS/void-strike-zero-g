"""Hammered ochre shells with rolled edges and dark liner."""
from math import sin,cos,atan2,pi
import numpy as np
from kit import SUIT,loft,oval,box,band
from paint import grid,rgb,field,mix,wash,install,unwrap


def enamel():
    u,v = grid(512,384)
    tint = field(u,v,17,12,78)
    flecks = field(u,v,85,66,21)
    grain = field(u,v,351,306,96)
    pigment = .33*tint+.37*flecks+.29*grain
    colors = rgb('df8613')*(1+.25*pigment+.08*v)[...,None]
    wear = .68*wash(v,.199,.029)+.39*wash(v,.94,.13)
    rng = np.random.default_rng(59)
    for i in range(64):
        x,y = rng.random(2)
        d = v-y+(u-x)*rng.uniform(.8,2.4)
        wear += wash(d,0,.005)*wash(u,x,rng.uniform(.012,.049))
    damage = pigment+.85*wear+.3*field(u,v,39,28,2)
    colors = mix(colors,'fff09a',np.clip((damage-.34)*8,0,1))
    colors = mix(colors,'854016',np.clip((damage-.446)*17,0,1))
    colors = mix(colors,'392b21',np.clip((damage-.55)*13,0,1))
    colors = mix(colors,'ce9d5a',np.clip((damage-.73)*11,0,1))
    # Two scored seams wrap the outside of the shell. Keep the edging bright.
    a = u+.04*np.sin(4*v)
    linework = wash(a,.293,.003)+wash(a,.727,.003)
    colors = mix(colors,'5a2e19',.77*linework*np.clip((v-.45)*45,0,1))
    colors = mix(colors,'fff1aa',.61*wash(v,.24,.009))
    colors = mix(colors,'873e14',.77*wash(v,.43,.009))
    install('enamelSun',colors)


def shoulder(b,s,sh):
    # Move the shell outboard to clear the moving jaw and tusks.
    sh -= .087
    center = .741
    y = center*s
    for key,profile in [
        ('trim',[(-.101,.27),(-.083,.328),(-.039,.359),(.02,.337),(.11,.287)]),
        ('gunmetalRim',[(-.066,.352),(-.048,.384),(-.007,.385),(.014,.372)]),
        ('brass',[(-.041,.382),(-.03,.394),(-.013,.395),(.001,.379)]),
        ('enamelSun',[(-.004,.378),(.031,.379),(.093,.367),(.166,.344),(.232,.309),
                      (.297,.249),(.342,.184),(.369,.098),(.376,.021)])]:
        m = loft(SUIT,b,key,[(sh+h,0,y,r,r*.984) for h,r in profile],36)
        for v in m.data.vertices:
            v.co.z -= .27*(abs(v.co.y)-center)
        if key=='enamelSun':
            unwrap(m,lambda v:(.01+.98*atan2(abs(v.co.y-y),v.co.x)/pi,
                               (v.co.z-sh+.27*(abs(v.co.y)-center)+.085)*2.1))
    for a in (-.71,.71):
        for key,r,w in [('trim',.289,.035),('brass',.305,.026)]:
            dy = .985*r*cos(a)
            oval(SUIT,b,key,(r*sin(a),s*(center+dy),sh+.247-.27*dy),(w,w,w),n=12)
    for i in range(-2,3):
        a = i*.675
        for key,r,w in [('trim',.365,.04),('gold',.377,.031)]:
            x = r*sin(a)
            dy = .985*r*cos(a)
            oval(SUIT,b,key,(x,s*(center+dy),sh+.081-.27*dy),(w,w,w),n=12)


def straps(s):
    for key,x,r in [('trim',.517,.157),('brass',.533,.134),('leather',.544,.086)]:
        box(SUIT,'Chest',key,(x,s*.38,3.043),(.022,r,r),.008)
    box(SUIT,'Chest','gold',(.559,s*.38,3.044),(.014,.071,.018),.003)
    tag = 'R' if s<0 else 'L'
    y = s*.303
    band('06 • Feet','Calf.'+tag,'trim',0,y,.392,.203,.207,.026)
    band('06 • Feet','Calf.'+tag,'leather',0,y,.473,.207,.201,.115)
    box('06 • Feet','Calf.'+tag,'brass',(.02,y+s*.201,.474),(.119,.03,.099),.012)
    box('06 • Feet','Calf.'+tag,'trim',(.02,y+s*.22,.474),(.077,.015,.056),.005)
