"""Warm skin planes, recessed sockets, beard growth and individual whiskers."""
import numpy as np
from paint import grid, rgb, wash, mix, install, field


def paint_face():
    u,v = grid(1536,768)
    theta,z = (u-.5)*np.pi*2,3.55+1.08*v
    a = abs(theta)
    grain = field(u,v,410,266,42)
    brush = field(u,v,126,82,9)
    base = mix(rgb('f9a665'),'b05030',.18*wash(a,1.3,.46)+.34*wash(z,3.62,.10))
    base = mix(base,'a03622',wash(z,4.059,.091)*wash(a,.62,.49)*.87)
    base = mix(base,'ffce85',wash(z,3.938-.046*a,.049)*wash(a,.72,.36)*.68)
    base = mix(base,'a74329',wash(z,3.83-.046*a,.081)*wash(a,.91,.26)*.46)
    base = mix(base,'73341c',wash(z,4.32,.104)*.46)
    base = mix(base,'ffcd88',wash(z,4.185,.063)*wash(a,.24,.31)*.54)
    base = mix(base,'ad4b2b',wash(z,3.724,.021)*wash(a,0,.28)*.84)
    base = mix(base,'ffc180',wash(z,3.666,.049)*wash(a,0,.28)*.59)
    edge = 3.692+.191*np.clip((a-.35)/.72,0,1)+.078*wash(a,1.25,.25)
    upper = 3.797+.014*wash(a,.02,.38)-.027*(a/.56)**4
    beard = np.maximum(np.clip((edge-z)*36,0,1),wash(z,upper,.032)*(a<.68))
    beard *= np.clip((1.6-a)*4,0,1)
    base = mix(base,'553632',beard*(.317+.085*grain+.1*brush))
    base += (grain*4+brush*3)[...,None]
    # Cast shadows, planar cheek highlight, hairline and fine expression creases.
    def stroke(y,x,span,thick,color,strength):
        nonlocal base
        base = mix(base,color,wash(z,y,thick)*wash(a,x,span)*strength)
    stroke(3.962-.089*(a-.66),.79,.335,.043,'ffc37b',.65)
    stroke(3.92-.226*(a-.8),.9,.188,.024,'a64e2e',.43)
    stroke(4.052+.085*(a-.51),.571,.45,.053,'451d16',.85)
    stroke(4.025+.15*(a-.62),.65,.43,.042,'783211',.63)
    stroke(4.24+.054*np.sin(a*6),.59,.73,.081,'993b19',.43)
    stroke(4.138+.089*(a-.12),.23,.155,.029,'ffc480',.73)
    stroke(3.947+.067*(a-.53),.61,.225,.005,'7b3624',.83)
    stroke(3.91+.036*(a-.82),.9,.136,.005,'c46735',.78)
    stroke(3.865-.161*(a-.29),.39,.143,.011,'a14c2b',.77)
    stroke(3.658,.23,.22,.031,'ffc787',.53)
    base = mix(base,'643122',wash(a,1.182,.16)*wash(z,4.118,.225)*.69)
    rng = np.random.default_rng(42)
    for i in range(2350):
        x,y = rng.integers(342,1192),rng.integers(20,290)
        if beard[y,x]<.42 or abs(theta[y,x])>1.49:
            continue
        length = rng.integers(8,19)
        direction = -1 if x>768 else 1
        for j in range(length):
            px = x+direction*int(j*(.3+.32*abs(theta[y,x])))
            base[y+j,px:px+2] *= .355+.57*abs(2*j/length-1)
    mouth = 3.754-.013*(a/.47)**3+.002*wash(a,.16,.118)
    base = mix(base,'311915',np.clip(wash(z,mouth,.005)*1.7,0,1)*np.clip((.56-a)*16,0,1))
    base = mix(base,'ffd190',wash(z,mouth-.018,.008)*np.clip((.38-a)*9,0,1))
    base = mix(base,'8a3822',wash(z,3.711-.015*a,.008)*np.clip((.36-a)*9,0,1))
    base = mix(base,'963921',wash(z,3.944-.007*np.cos(8*a),.006)*wash(a,.62,.22)*.69)
    base = mix(base,'943a20',wash(z,3.907-.213*a,.008)*wash(a,.416,.113)*.61)
    base = mix(base,'742a12',wash(a,.045+.50*(z-4.1),.019)*wash(z,4.118,.052))
    install('visage',base)
