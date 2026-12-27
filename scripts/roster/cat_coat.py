"""Directional pigment maps for the tabby face, paws and tail."""
from math import pi
import numpy as np
from kit import PALETTE,PARTS,BOOTS,material
from paint import grid,rgb,field,mix,wash,install,unwrap


def mask(distance,soft=.008):
    return np.clip(.5+distance/soft,0,1)


def face_map():
    PALETTE['fur'] = 'a39992'
    u,v = grid(1024,768)
    a,z = (u-.007)*pi/.986,3.55+1.04*v
    # Change brush direction from the crown to the swept cheek hair.
    sweep = np.clip(v-.049*u-.027*np.sin(u*6+v*5),0,.999)
    crown = np.clip(u+.091*v-.033*np.cos(6*u-3*v),0,.999)
    side = field(u,sweep,38,413,37)+.51*field(u,sweep,78,653,51)
    top = field(crown,v,501,24,64)+.51*field(crown,v,831,66,21)
    fiber = side+(top-side)*mask(z-4.237,.146)
    grain = field(u,v,613,491,18)
    depth = .17+.31*wash(z,3.714,.165)+.245*wash(a,2.4,.74)
    coat = mix(rgb('b1a39e'),'584d50',depth+.081*field(u,v,26,19,37))
    # Three tapered bands fan out from the bridge toward the ears.
    for i,(angle,h) in enumerate([(0,4.259),(.369,4.285),(.761,4.335)]):
        t = np.clip((z-h)/.233,0,1.3)
        center = angle*(1+.47*t)
        edge = (.18+.041*i)*t**.86-abs(a-center)+.018*fiber
        coat = mix(coat,'41343a',mask(edge,.018)*mask(z-h,.012))
    for h in (3.761,3.917,4.071):
        t = np.clip((a-1.11)/1.21,0,1)
        mid = h+.146*t+.05*np.sin(pi*t)
        cut = mid-z+.006*fiber
        stripe = mask(cut)*mask(.087*t**.75-cut)*mask(2.48-a,.44)
        coat = mix(coat,'44363b',stripe)
        coat = mix(coat,'e4cbb3',.49*wash(cut,-.013,.014)*t)
    # Light brow and a continuous cream bib with jagged whisker tips.
    arc = 4.172+.087*a+.042*np.sin(3.21*a)
    coat = mix(coat,'f3dcc3',wash(z-arc-.009*fiber,.015,.066)*wash(a,.65,.49))
    socket = wash(z,4.086+.074*a,.151)*wash(a,.58,.539)
    coat = mix(coat,'512e2c',.66*socket)
    edge = 3.956-.014*a-.017*a**3+.007*side+.006*np.cos(a*47)
    bib = mask(edge-z,.019)*mask(1.385+.101*wash(z,3.825,.092)-.106*np.cos(z*103)-a+.048*side,.052)
    coat = mix(coat,'ffe7cb',bib)
    coat = mix(coat,'c5937b',bib*.12*wash(z,3.626,.091))
    coat = mix(coat,'fff7e5',.62*bib*wash(z,3.901,.031))
    coat = mix(coat,'9e6d5f',.36*wash(z,3.779,.02)*wash(a,.311,.212))
    install('fur',coat*(1+.147*fiber+.062*grain)[...,None])


def paws():
    PALETTE['socks'] = 'a2968c'
    u,v = grid(384,320)
    x,z = u*.86-.302,v*.748-.08
    hair = field(np.clip(u+.041*np.sin(9*v),0,.999),v,215,23,14)
    stripe = wash(z-.011*hair,.288+.037*np.sin(14*x),.046)
    stripe += wash(z-.011*hair,.505+.028*np.cos(12*x),.05)
    paint = mix(rgb('aaa099'),'473a40',mask(stripe-.34,.2))
    white = mask(.157+.39*x+.012*hair-z,.03)
    paint = mix(paint,'ffe6cb',white)
    install('socks',paint*(1+.144*hair+.061*field(u,v,280,311,5))[...,None])
    for part in PARTS[BOOTS]:
        if part.vertex_groups[0].name.startswith('Foot.') or part.data.materials[0].name=='stripe':
            part.data.materials[0] = material('socks')
            unwrap(part,lambda v:((v.co.x+.302)/.86,(v.co.z+.08)/.748))


def tail_map():
    PALETTE['rings'] = '978b84'
    u,v = grid(768,256)
    arc = np.clip(v+.046*np.sin(22*u+4*v),0,.999)
    hair = field(u,arc,32,211,91)+.54*field(u,arc,74,321,72)
    t = u*9+.047*hair+.078*np.sin(13*v+4*u)
    colors = mix(rgb('aa9a91'),'45393c',mask(np.cos(3.21*t),.186))
    colors = mix(colors,'ffe6c8',mask(t-7.38,.058))
    install('rings',colors*(1+.143*hair+.054*field(u,v,418,174,94))[...,None])
