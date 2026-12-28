"""Build the five head kits at the original, unposed sculpt coordinates."""
import sys
from pathlib import Path
from typing import NamedTuple
import bpy
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
from forms import PALETTE, PARTS, merge, material
from gear_paint import finishes
from occlusion import contacts
from helmets import helmet
from visors import visor
from mutant_gear import toxic
from machine_gear import machine, optics
from scout_gear import scout


class Fit(NamedTuple):
    name: str
    eye: float
    temple: float
    brow: float
    occiput: float
    width: float
    crown: float
    lens: float
    span: float
    pad: float


# Blender forward +X, height +Z. Individual forehead, nape and cheek measurements.
FITS = [
    Fit('human', 4.009, -.059, .509, -.567, .487, 4.696, .618, .476, .168),
    Fit('human-female', 4.021, -.081, .487, -.581, .472, 4.664, .564, .471, .153),
    Fit('robot', 4.083, -.069, .54, -.549, .601, 4.652, .707, .679, .196),
    Fit('toxic', 4.114, -.101, .606, -.649, .609, 4.575, .776, .635, .159),
    Fit('cat', 4.094, -.086, .591, -.662, .631, 4.642, .719, .678, .174),
]

PALETTE.update(moss='778c26',ivory='ffe5a0',ochre='bb6321',boneRing='763622',
               crimson='a01228',ember='fc5316',amber='ffc837',reef='139ba3',foam='8bf6c1',
               cream='efdbac', jade='24888e', glass='153449', gleam='a3efff',
               lens='80c8e5', diode='e5fbff', bubble='89dcee', slate='324959')
bpy.ops.wm.read_factory_settings(use_empty=True)
finishes()

dest = Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else ROOT/'public/assets/combat'
dest.mkdir(parents=True,exist_ok=True)


def verify_face(parts):
    trees = {obj.name:BVHTree.FromPolygons([v.co for v in obj.data.vertices],
             [p.vertices[:] for p in obj.data.polygons]) for obj in parts}
    for jaw in parts[:4]:
        for eyes in parts[4:]:
            if trees[jaw.name].overlap(trees[eyes.name]):
                raise ValueError(f'Robot face collision between {jaw.name} and {eyes.name}')


def gallery_lamps(obj):
    # The game drives lens colour dynamically. Show the concept defaults in Blender.
    for slot in obj.material_slots:
        if slot.material.name!='lens':
            continue
        mat=slot.material=slot.material.copy()
        mat.name=obj.name+'_light'
        key={'visor_strip':'amber','visor_glass':'reef','visor_slit':'sunlamp',
             'visor_t':'hotGrill','visor_eyes':'lens'}[obj.name]
        mat.diffuse_color=material(key).diffuse_color
        shader=mat.node_tree.nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value=mat.diffuse_color
        shader.inputs['Emission Color'].default_value=mat.diffuse_color
        shader.inputs['Emission Strength'].default_value=.85


for row, fit in enumerate(FITS):
    parts = []
    crown = {'robot':machine, 'cat':scout, 'toxic':toxic}.get(fit.name, helmet)
    lens = optics if fit.name=='robot' else visor
    for kind, choices, build in [
        ('helmet', ['round', 'box', 'dome', 'angular'], crown),
        ('visor', ['strip', 'glass', 'slit', 't', 'eyes'], lens),
    ]:
        for choice in choices:
            key = kind+'_'+choice
            build(fit, key, choice)
            obj = merge(key)
            PARTS.pop(key)
            contacts([obj])
            parts.append(obj)
    if fit.name=='robot':
        verify_face(parts)
    bpy.ops.object.select_all(action='DESELECT')
    for part in parts:
        part.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(dest/('head-'+fit.name+'.glb')), export_format='GLB',
                              use_selection=True, export_vertex_color='ACTIVE', export_skins=False,
                              export_animations=False, export_image_format='JPEG', export_jpeg_quality=85)
    for column, obj in enumerate(parts):
        if fit.name=='robot' and column>=4:
            gallery_lamps(obj)
        obj.name = fit.name+'_'+obj.name
        obj.location = (column*2.05, 0, -row*1.75)
        if fit.name=='robot':
            obj.rotation_euler.z = -1.05
            if column<4:
                # Linked instances allow paired A-D review and separate editing.
                copy = obj.copy()
                bpy.context.collection.objects.link(copy)
                copy.location.x += 4*2.05
                copy.name = 'Pair_' + obj.name
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space = area.spaces.active
        space.overlay.show_overlays = False
        space.shading.type='MATERIAL'
        space.region_3d.view_distance = 15
        space.region_3d.view_location = (8,0,.58)
        space.region_3d.view_rotation = (.707107,.707107,0,0)
        space.region_3d.view_perspective = 'ORTHO'
bpy.ops.object.select_all(action='SELECT')
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/human-live/Headgear.blend'), compress=True)
