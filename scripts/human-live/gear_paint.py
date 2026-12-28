"""Painted enamel, hides, striated keratin and optical glass for the head kits."""
import numpy as np
from forms import PALETTE,material
from paint import grid,field,install,rgb,mix,wash

SHELLS = ('red','sand','cream','petrol','slate','jade','ivory')
ALLOY = ('brass','gold','steel','iron')
ORGANIC = ('ochre','basalt','reef','ember','crimson','quill','hornGold','scute')
FABRIC = ('leather','hide','olive','canvasWrap','scarlet','fleece')
GLASS = ('amberGlass','turquoise','hotGrill','sunlamp','smoke')
PAINTED = SHELLS+ALLOY+ORGANIC+FABRIC+GLASS


def finishes():
    PALETTE.update(sand='dbaa70',petrol='28546b',olive='645328',canvasWrap='988043',
                   smoke='3b2425',sunlamp='ff9802',hotGrill='ee3311',basalt='492e20',
                   auburn='9c4019',copperHair='e97b34',amberGlass='db6706',
                   turquoise='13bbc2',jade='00878a',slate='273849',steel='615044',
                   scarlet='d22614',fleece='ffd991',quill='be2d11',scute='a7480d',
                   hornGold='f5ae36',gold='f6aa43',brass='a75921',iron='362929',
                   petrolEdge='adc2bf',thread='f3b565',reef='169886',ember='fc5116')
    u,v=grid(256,256)
    grain=field(u,v,233,229,13)
    stroke=field(u,v,27,19,21)
    chips=field(u,v,53,64,5)
    broad=field(u,v,7,9,71)
    edge=np.minimum.reduce([u,1-u,v,1-v])
    wear=np.exp(-edge*28)
    scratches=np.zeros_like(u)
    rng=np.random.default_rng(128)
    for _ in range(52):
        x,y=rng.random(2)
        dx=u-x
        dy=v-y-rng.uniform(-1.5,1.5)*dx+.002*chips
        scratches+=wash(dy,0,.0029)*wash(dx,0,rng.uniform(.012,.065))
    damage=.39*stroke+.35*chips+.19*grain+.39*wear+.15*broad+.68*scratches
    fiber=field(u,v,9,117,6)
    for key in PAINTED:
        color=rgb(key)
        mat=material(key)
        shader=mat.node_tree.nodes['Principled BSDF']
        metal,rough=0,.64
        if key in SHELLS or key in ALLOY:
            metal,rough=(.66,.28) if key in ALLOY else (.26,.34)
            base=color*(.94+.08*grain+.14*stroke+.12*broad-.23*wear)[...,None]
            if key in ALLOY:
                base*= (1+.12*fiber+.14*np.cos(11*v+.4*broad))[...,None]
                base=mix(base,'ffe4a0',np.clip(damage-.32,0,.51))
                base=mix(base,'461d11',np.clip((chips+grain-1.08)*1.5,0,.58))
            else:
                base=mix(base,'ffcf83',.72*wash(damage,.38,.042))
                base=mix(base,'802d13',np.clip(19*(damage-.398),0,1))
                base=mix(base,'542523',np.clip(28*(damage-.512),0,1))
                base=mix(base,'be8f5c',np.clip(32*(damage-.608),0,1))
            base=mix(base,'ffdd98',.41*wash(edge,.036,.006))
        elif key in ORGANIC:
            grainline=field(u,v,92,5,39)
            base=color*(.91+.26*grainline+.12*grain+.14*broad+.18*stroke)[...,None]
            if key=='reef':
                cells=np.cos(31*u+2.7*np.sin(23*v))+np.sin(34*v+2*stroke)
                base=mix(base,'89f99d',np.clip(.22*cells+.14*broad,0,.56))
                base=mix(base,'10343e',.64*wash(v,.03,.35))
            else:
                base=mix(base,'ffc870',np.clip((grainline+chips-.74)*.52,0,.49))
                base=mix(base,'36120d',.29*wash(v,.015,.22))
        elif key in FABRIC:
            base=color*(.87+.16*grain+.23*broad+.17*chips+.14*stroke)[...,None]
            if key in ('olive','canvasWrap','scarlet'):
                base*=(1+.14*fiber+.072*np.sin(167*u)*np.cos(154*v))[...,None]
            else:
                base=mix(base,'722f0c',np.clip(.21*wear+.1*fiber,0,1))
                base=mix(base,'ffc479',.35*scratches+.22*wash(edge,.064,.018))
        else:
            rough=.16
            radius=np.hypot(u-.5,v-.49)*2
            base=color*(.32+.81*wash(radius,.23,.65)+.04*grain)[...,None]
            base=mix(base,'ffefaa' if key!='turquoise' else '91ffff',
                     wash(radius,0,.46)*(.86 if key=='sunlamp' else .31))
            base=mix(base,'fff1c8',.39*wash(u+.34*v,.59,.043)*wash(v,.73,.19))
            base=mix(base,'fffce5',.34*wash(radius,.81,.018))
        if key=='smoke':
            base=rgb('2a1825')*(.87+.28*stroke+.34*broad)[...,None]
            base=mix(base,'c7875b',.36*wash(u+.17*v,.38,.032))
            rough=.29
        if key=='iron':
            metal,rough=.39,.45
        shader.inputs['Metallic'].default_value=mat.metallic=metal
        shader.inputs['Roughness'].default_value=mat.roughness=rough
        install(key,base)
    for key,strength in [('sunlamp',.49),('hotGrill',.69),('gleam',.35),('amber',.12)]:
        m=material(key)
        node=m.node_tree.nodes['Principled BSDF']
        node.inputs['Emission Color'].default_value=m.diffuse_color
        node.inputs['Emission Strength'].default_value=strength
    bubble=material('bubble')
    bubble.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.32
    bubble.surface_render_method='DITHERED'
