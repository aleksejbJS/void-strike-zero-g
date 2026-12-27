"""Faded canvas, seam stitching and ribbed cotton drawn in the rest pose."""
import numpy as np
from paint import field, mix, rgb, wash, grid, install


def denim():
    u,v = grid(512,896)
    x,z = (u-.5)*.88,v*2.52
    broad = field(u,v,11,22,10)
    fine = field(u,v,94,206,15)
    fiber = field(u,v,392,832,54)
    seam = -.065+.03*np.sin(5*z)+.011*np.sin(12*z)+.006*broad
    edge = x-seam
    wear = .28+.32*wash(x,.091,.157)+.24*broad+.105*fine+.145*fiber
    wear += .08*np.sin(861*(x-.57*z))+.18*wash(z,1.28,.19)
    base = mix(rgb('1a2530'),'667685',wear)
    # Graduated compression folds around hip, knee and boot.
    for height,slope,center,extent in [
        (2.12,-.36,.2,.26),(2.03,-.57,.196,.24),(1.942,-.49,.032,.24),
        (1.523,-.26,.094,.18),(1.427,.58,.057,.16),(1.336,.45,-.04,.17),
        (1.077,-.61,-.13,.14),(.945,.42,.028,.154),(.815,.75,-.094,.14),
        (.755,-.81,.064,.148),(.676,.32,.003,.164)]:
        t = z-height-slope*x-.018*broad
        width = wash(x,center,extent)
        base = mix(base,'101a24',wash(t,0,.026)*width*.86)
        base = mix(base,'aab4af',wash(t,.034,.019)*width*.27)
    base = mix(base,'131c24',wash(edge,0,.012)*.91)
    base = mix(base,'997854',wash(edge,.009,.0027)*.98)
    stitches = np.clip(np.sin(222*z)*7,0,1)
    base = mix(base,'d2a164',wash(edge,-.009,.0032)*stitches)
    base = mix(base,'17181d',wash(z,1.736,.079)*.52+wash(z,2.3,.092)*.76)
    install('jeans',base)


def cotton():
    u,v = grid(512,512)
    y,z = (u-.5)*1.32,2.26+v*1.52
    wrinkles = field(u,v,11,14,3)
    weave = field(u,v,394,380,2)
    shade = .64+.096*wrinkles+.098*weave+.035*np.cos(520*y)
    shade -= .32*wash(z,2.394,.074)+.24*wash(z,3.083,.112)
    base = mix(rgb('875034'),'fff1c8',shade)
    for h,slope,bend in [(2.444,-.21,.36),(2.519,.22,.52),(2.645,-.36,.27),
                         (2.762,-.067,.55),(2.994,.18,-.21)]:
        t = z-h-slope*y-bend*y*y-.013*wrinkles
        width = wash(y,-slope,.33)
        base = mix(base,'703921',wash(t,0,.023)*width*.62)
        base = mix(base,'fff1cb',wash(t,.035,.025)*width*.97)
    diff = z-(3.294+3.04*y*y)
    base = mix(base,'67341d',.54*wash(abs(y),.30,.079)*wash(z,3.213,.26))
    base = mix(base,'60311c',.68*wash(z,3.10,.086))
    base = mix(base,'fff1c8',.36*wash(z,3.208,.058)*wash(y,0,.2))
    base = mix(base,'704625',.59*wash(diff,-.056,.009))
    base = mix(base,'874426',wash(diff,-.028,.009))
    base = mix(base,'fff3d4',wash(diff,-.015,.014))
    base = mix(base,'562818',wash(diff,.003,.009))
    base = mix(base,'e08b51',np.clip(diff*135,0,1))
    base = mix(base,'87371b',np.clip(diff*18,0,1)*wash(z,3.524,.1)*.84)
    base = mix(base,'7b321c',wash(abs(y),.07+(z-3.316)*.58,.036)*np.clip(diff*18,0,1)*.36)
    base = mix(base,'c67945',np.clip((z-3.547)*15,0,1))
    base = mix(base,'502415',wash(diff,-.041,.006)*.88)
    base = mix(base,'ffdd9e',wash(diff,-.08,.007)*.62)
    install('cloth',base)


def arms():
    u,v = grid(512,256)
    t = u*2.15
    offset = v-.5
    grain = field(u,v,293,151,1)
    stroke = field(u,v,46,87,7)
    base = mix(rgb('ab4f25'),'ffb069',.69+.063*grain+.083*stroke)
    base = mix(base,'733324',.42*wash(t,.62,.19)+.34*wash(t,1.926,.121))
    for height,center,width in [(.91,.03,.23),(1.11,-.14,.085),(1.479,.036,.23)]:
        d = offset-center-.058*np.sin(10*t)
        base = mix(base,'ffcc84',.76*wash(t,height,width)*wash(d,0,.137))
        base = mix(base,'a2401f',.38*wash(t,height,width)*wash(d,.151,.044))
        base = mix(base,'ffe4a3',.57*wash(t,height+.052,.036)*wash(d,.038,.03))
    d = .118-.15*np.cos((t-.97)*10)
    base = mix(base,'913412',wash(offset,d,.034)*wash(t,.96,.192)*.29)
    base = mix(base,'ffd58e',wash(offset,d-.052,.033)*wash(t,.94,.18)*.78)
    base = mix(base,'853518',wash(t,1.18+.08*offset,.017)*wash(offset,.12,.19)*.36)
    base = mix(base,'8d3414',wash(t,.793,.045)*.39)
    for mid,span,offset0,slope in [(.961,.163,.136,-.6),(1.541,.199,.117,.24)]:
        path = offset0+slope*(t-mid)+1.4*(t-mid)**2
        fade = wash(t,mid,span)
        base = mix(base,'973f1a',wash(offset,path,.027)*.38*fade)
        base = mix(base,'ffe195',wash(offset,path-.057,.043)*.49*fade)
    install('arms',base)


def garment_uv(body):
    layer = body.data.uv_layers.new(name='FieldUV')
    for f in body.data.polygons:
        for i in f.loop_indices:
            x,y,z = body.data.vertices[body.data.loops[i].vertex_index].co
            if f.material_index==3:
                uv = abs(y)/2.15,.5+(z-3.34)*.41+1.57*x
            elif f.material_index==1:
                uv = .5+x/.88,z/2.52
            else:
                uv = .5+y/1.32,(z-2.26+min(x,0)*.64)/1.52
            layer.data[i].uv = uv
    denim()
    cotton()
    arms()
