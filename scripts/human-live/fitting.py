"""Interchangeable equipment in a common mount space. The valve pivot is the origin."""
from pathlib import Path
import sys
import bpy

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(Path(__file__).parent))
from forms import PALETTE, PARTS, box, line, loft, oval, merge
from carbine import carbine, GUN
from finish import patina
from occlusion import contacts

PALETTE.update(ivory='efd7a1',lit='44e3fc')


def tube(slot, color, x, y, top, bottom, a, b=None):
    b = a if b is None else b
    loft(slot,None,color,[(bottom,x,y,b,b),(top,x,y,a,a)],16)


def mount(slot):
    box(slot,None,'iron',(.134,0,-.52),(.095,.58,.72),.04)
    for s in (-1,1):
        box(slot,None,'steel',(.1,.267*s,-.52),(.11,.06,.74),.021)


def thruster(slot,x,y,r):
    tube(slot,'iron',x,y,-.87,-1.16,r*.66,r)
    tube(slot,'steel',x,y,-1.09,-1.14,r*1.04)
    tube(slot,'brass',x,y,-.88,-.96,r*.87)
    tube(slot,'lit',x,y,-1.15,-1.165,r*.72)


def tanks():
    k = 'tanks'
    mount(k)
    for s in (-1,1):
        y = .255*s
        tube(k,'red',-.062,y,-.18,-.854,.215)
        oval(k,None,'steel',(-.062,y,-.18),(.216,.216,.145))
        tube(k,'brass',-.062,y,.001,-.08,.089)
        for z in (-.18,-.72,-.83):
            tube(k,'gold',-.062,y,z,z-.058,.229)
        for i in range(3):
            box(k,None,'ivory',(-.278,y,-.34-i*.103),(.021,.17,.052),.009)
        thruster(k,-.062,y,.198)
    line(k,None,'iron',[(-.06,-.25,-.01),(-.073,0,.052),(-.06,.25,-.01)],.034)
    box(k,None,'iron',(-.106,0,-.52),(.167,.146,.423),.044)
    box(k,None,'lit',(-.19,0,-.51),(.02,.068,.297),.009)


def rocket():
    k = 'rocket'
    mount(k)
    tube(k,'red',-.118,0,-.228,-.85,.292)
    tube(k,'ivory',-.118,0,.066,-.245,.071,.296)
    tube(k,'red',-.118,0,.139,.034,.014,.101)
    for z in (-.232,-.48,-.77):
        tube(k,'gold',-.118,0,z,z-.056,.303)
    for s in (-1,1):
        line(k,None,'steel',[(-.12,s*.22,-.79),(-.12,s*.48,-1.025)],.049)
        loft(k,None,'red',[(-1.01,-.118,s*.42,.067,.098),
                           (-.84,-.118,s*.36,.064,.137),(-.59,-.118,s*.25,.038,.045)],8)
    tube(k,'steel',-.118,0,-.83,-.93,.268,.185)
    thruster(k,-.118,0,.267)


def wings():
    k = 'wings'
    mount(k)
    box(k,None,'red',(-.067,0,-.497),(.353,.448,.851),.109)
    for s in (-1,1):
        box(k,None,'gold',(-.066,.209*s,-.492),(.297,.062,.64),.027)
        for i in range(3):
            d = .255*i
            loft(k,None,'red' if i!=1 else 'ivory',[
                (-.81+d,-.08,.188*s,.063,.078),
                (-.48+d,-.16,.52*s,.087,.33),
                (-.28+d*.67,-.233,.87*s,.077,.213),
                (-.105+d*.5,-.294,(1.05+d*.39)*s,.022,.04)],8)
        line(k,None,'gold',[(-.135,s*.13,-.29),(-.267,s*.7,-.06),(-.31,s*1.24,.146)],.038)
        thruster(k,-.066,s*.143,.138)
    for i in range(3):
        box(k,None,'lit',(-.245,0,-.34-.127*i),(.023,.213,.047),.01)


def scrap():
    k = 'scrap'
    mount(k)
    box(k,None,'steel',(-.044,0,-.521),(.389,.77,.796),.047)
    box(k,None,'red',(-.249,0,-.47),(.111,.607,.504),.039,.078)
    for s in (-1,1):
        tube(k,'brass',-.036,.38*s,-.072,-.82,.094)
        tube(k,'iron',-.036,.38*s,-.032,-.112,.117)
        for z in (-.27,-.617):
            oval(k,None,'gold',(-.302,.226*s,z),(.032,.039,.037),n=8)
        thruster(k,-.083,.193*s,.183)
    for i in range(4):
        box(k,None,'iron',(-.312,0,-.32-.093*i),(.052,.312,.045),.009)
    line(k,None,'leather',[(-.246,-.32,-.37),(-.35,-.34,-.77),(-.336,.067,-.856),
                          (-.227,.296,-.739)],.035)


if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError('Run in a fresh Blender background session')
bpy.ops.wm.read_factory_settings(use_empty=True)
tanks()
rocket()
wings()
scrap()
carbine()
patina()
items = []
for slot in ['tanks','rocket','wings','scrap',GUN]:
    obj = merge(slot)
    obj.name = 'carbine' if slot == GUN else slot
    contacts([obj])
    items.append(obj)
for o in PARTS['10 • Gloves']:
    bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/assets/combat/fitting.glb'),export_format='GLB',
                          export_vertex_color='ACTIVE',export_skins=False,export_animations=False,
                          export_image_format='JPEG',export_jpeg_quality=87)
for i,obj in enumerate(items):
    obj.location.y = 1.94*(i-2)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/human-live/Fitting.blend'),compress=True)
