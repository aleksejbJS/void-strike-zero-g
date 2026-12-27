"""Shared modeling tools for equipment and individually fitted attachments."""
from math import cos,sin,tau
from mathutils import Vector as V
from forms import SIDES,PARTS,PALETTE,line,loft,oval,box,material
from outfit import band,jetpack
from carbine import carbine
from paint import grid,field,install,mix,rgb,unwrap
import numpy as np

FACE = '01 • Portrait'
HEAD = 'Head'
BOOTS = '06 • Feet'
JOINTS = '07 • Knees'
SUIT = '03 • Kit'
BELT = '04 • Waist'
HAT = '02 • Crest'
BODY = '11 • Body'
PALETTE.update({
    'ivory':'f4e3bf','porcelain':'f8e9c9','sun':'ffbd39','lamp':'fff19c','copper':'af4b20',
    'oxide':'7e3521','teal':'226266','spruce':'16414a','mint':'51b4ac','ash':'514338',
    'lime':'9cb831','green':'76952b','moss':'486a1c','spot':'eb7621','belly':'c5d666',
    'scale':'8eb72f','bone':'fff2bf','olive':'5e5d35','ochre':'c98823','coal':'192130',
    'tabby':'8b8680','stripe':'393339','cream':'f7e0b0','pink':'c76c62','scarf':'c3261c',
    'tan':'c1884b','wool':'ac7136','cherry':'99281e','auburn':'963617','ginger':'dd5919',
    'brow':'70261a','freckles':'a84c2a','jade':'286449','peach':'ffa568','rose':'cd5040'
})


def rod(slot,bone,key,a,b,r,n=16):
    return line(slot,bone,key,[a,b],r,n)


def trim(slot,bone,key,center,axis,r,l):
    c = list(center)
    p = c.pop(axis)
    return loft(slot,bone,key,[(p+l*t,*c,r*k,r*k) for t,k in
                                [(-.5,.9),(-.42,1),(.42,1),(.5,.9)]],24,axis=axis)


def foot(side,s,y,style):
    b = 'Foot.'+side
    cy = s*y
    if style=='paw' or style=='claw':
        fur = style=='paw'
        tone = 'tabby' if fur else 'green'
        oval(BOOTS,b,tone,(0,cy,.214),(.211,.183,.212))
        oval(BOOTS,b,tone,(.141,cy,.132),(.293,.198,.131))
        for j in range(-1,2):
            x = .325-abs(j)*.048
            oval(BOOTS,b,'cream' if fur else 'lime',(x,cy+j*.134,.112),(.143,.086,.112))
            if not fur:
                line(BOOTS,b,'bone',[(x+.054,cy+j*.134,.11),(x+.142,cy+j*.137,.113,.72),
                       (x+.222,cy+j*.146,.047,.025)],.065)
        return
    robot = style=='robot'
    for z,col,w,d,h in [(.05,'rubber',.68,.388,.10),(.108,'red' if robot else 'edge',.69,.39,.042)]:
        box(BOOTS,b,col,(.133,cy,z),(w,d,h),.028)
    loft(BOOTS,b,'ivory' if robot else 'hide',[(.122,.132,cy,.339,.188),
        (.197,.125,cy,.34,.19),(.249,.105,cy,.323,.174),(.287,.056,cy,.266,.165),
        (.329,.012,cy,.204,.161),(.41,-.016,cy,.177,.155)],20,power=.61)
    band(BOOTS,b,'steel' if robot else 'leather',0,cy,.398,.198,.179,.093)
    if robot:
        box(BOOTS,b,'red',(.21,cy+s*.182,.187),(.192,.027,.064))
    else:
        for i in range(3):
            x = .269-.042*i
            for sign in (-1,1):
                line(BOOTS,b,'gold',[(x-.065,cy+sign*.137,.259+i*.045),
                     (x+.021,cy,.294+i*.045),(x-.074,cy-sign*.137,.311+i*.045)],.012,6)


def shared_gear(shoulder,arm,pack_scale,skin,setback=0,plate_depth=.095):
    jetpack(shoulder,pack_scale,setback,plate_depth)
    carbine()
    for part in PARTS['10 • Gloves']:
        if part.vertex_groups[0].name.startswith('Forearm'):
            for v in part.data.vertices:
                v.co.z += shoulder-3.34
                v.co.y += (sum(arm)-1.95)*(1 if v.co.y>0 else -1)
        if part.data.materials[0].name=='skin':
            part.data.materials[0] = material(skin)


def painted_alloy():
    u,v = grid(384,384)
    grain = field(u,v,298,321,7)
    stains = field(u,v,29,25,11)
    value = field(u,v,103,127,11)*.4+stains*.55+grain*.32
    for key in ('ivory','ochre'):
        panel = rgb(key)*(1+.11*value[...,None])
        panel = mix(panel,'522f1f',np.clip((value-.595)*9,0,1))
        install(key,panel)
    for parts in PARTS.values():
        for obj in parts:
            if obj.data.materials[0].name in ('ivory','ochre'):
                unwrap(obj,lambda v:(v.co.x+v.co.y*.53+.21,v.co.z+v.co.y*.24))
