"""Warm skin glazes, small asymmetrical freckles and copper brush strokes."""
from math import pi
import numpy as np
from kit import PALETTE
from paint import grid,rgb,field,mix,wash,install


def complexion():
    PALETTE['blush'] = 'ffb478'
    u,v = grid(1536,640)
    angle,z = (u-.5)*pi/.49,3.58+1.02*v
    a = abs(angle)
    grain = field(u,v,1096,491,35)
    base = rgb('ffb77f')*(1+(.029*grain+.032*field(u,v,29,25,11))[...,None])
    base = mix(base,'c26340',.38*wash(a,1.3,.416)+.34*wash(z,3.629,.061))
    base = mix(base,'e55f43',.39*wash(a,.714,.35)*wash(z,3.909,.075))
    base = mix(base,'ffdd98',.47*wash(z,3.945,.025)*wash(a,.732,.314))
    base = mix(base,'85332b',.72*wash(a,.516,.29)*wash(z,4.034+.043*a,.059))
    base = mix(base,'b54c36',.41*wash(a,.162,.09)*wash(z,3.962,.083))
    base = mix(base,'e96e55',.67*wash(z,3.881,.024)*wash(a,0,.236))
    base = mix(base,'ffdb9e',.7*wash(z,3.936,.065)*wash(a,0,.038))
    base = mix(base,'fff1c8',.8*wash(z,3.905,.011)*wash(a,0,.066))
    base = mix(base,'ffc891',.54*wash(a,.111,.193)*wash(z,3.674,.031))
    # Limit freckles to small UV windows, including lighter pigment over the bridge.
    rng = np.random.default_rng(42)
    for s in (-1,1):
        for i in range(31):
            x = s*rng.uniform(.052,.979)
            h = rng.normal(3.913-.008*abs(x),.024)
            r = rng.uniform(.0028,.0055)
            j,k = int((.5+.49*x/pi)*1536),int((h-3.58)*640/1.02)
            area = np.s_[k-10:k+11,j-15:j+16]
            d = np.hypot((angle[area]-x)*.353,z[area]-h)
            alpha = np.clip(1.7-d/r,0,1)*rng.uniform(.49,.91)
            base[area] = mix(base[area],'873e29',alpha*(.54 if abs(x)<.31 else 1))
    # The lip color follows the sculpted profile.
    t = np.clip(a/.36,0,1)
    seam = 3.761+.003*np.cos(2*pi*t)+.002*t
    top = 3.786+.009*wash(t,.28,.181)-.027*t**2
    bottom = 3.732+.028*t**2
    border = np.clip((np.minimum(top-z,z-bottom)+.001)*364,0,1)*(1-t**4)
    base = mix(base,'bf4c34',border)
    base = mix(base,'ff8a5e',border*np.clip((seam-z)*123,0,1))
    base = mix(base,'ffd3a0',wash(z,3.748,.004)*wash(a,.119,.089))
    base = mix(base,'873425',wash(z,3.719,.009)*wash(a,0,.187)*.42)
    base = mix(base,'581b18',wash(z,seam,.0059)*np.clip((.403-a)*16,0,1))
    install('blush',base)


def copper():
    u,v = grid(384,512)
    t = u+.022*np.sin(v*9+u*5)+.011*field(u,v,11,5,21)
    a = np.clip(t,0,.999)
    fiber = field(a,v,157,9,47)
    streak = field(a,v,38,5,12)
    arc = v+.127*(u-.5)+.035*np.sin(15*u)+.018*streak
    gleam = wash(arc,.273,.135)+.64*wash(arc,.728,.119)
    depth = .34+.391*np.cos((t-.433)*5.62)+.224*streak+.09*fiber
    depth += .25*gleam-.179*wash(arc,.526,.1)-.236*wash(v,.01,.101)
    color = mix(rgb('34141a'),'b7471c',depth)
    color = mix(color,'fb832c',np.clip((depth-.626)*1.78,0,1))
    color = mix(color,'ffca69',wash(arc,.267,.049)*wash(t,.358,.258)*(.55+.55*streak))
    color = mix(color,'4e1b14',.68*wash(t,.708,.024)+.56*wash(t,.244,.011))
    color = mix(color,'ffb355',wash(t,.356,.014)*gleam*.94)
    color = mix(color,'541b10',.58*wash(t,.521+.029*np.sin(v*8),.014))
    color = mix(color,'fb8831',wash(t,.464+.027*np.sin(v*9),.032)*.68)
    color = mix(color,'f89032',wash(t,.798-.061*np.sin(v*8),.019)*gleam*.88)
    install('mane',color)
