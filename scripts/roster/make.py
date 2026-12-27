"""Run in a separate factory Blender process. No active document is modified."""
import sys
import importlib
from pathlib import Path
import bpy
from mathutils import Vector as V

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE),str(HERE.parent/'human-live')]
from forms import MATS,PARTS,activate
from bones import bake_action
from kinematics import Soles
from kit import painted_alloy
from finish import patina
from occlusion import bake
from verify import verify

OUT = HERE.parents[1]/'art'/'human-live'/'roster'


def studio():
    scene = bpy.context.scene
    bpy.ops.object.camera_add(location=(1.68,-12,2.77))
    cam = scene.camera = bpy.context.object
    cam.rotation_euler = (V((.28,0,2.3))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 6.4
    for p,w,color in [((4,-4,7),415,(1,.76,.53)),((-4,2,6),520,(.14,.79,1)),
                      ((-2,-4,2),91,(.66,.79,1)),((3,2,5),314,(1,.55,.215))]:
        bpy.ops.object.light_add(type='AREA',location=p)
        light = bpy.context.object
        light.rotation_euler = (V((0,0,2))-light.location).to_track_quat('-Z','Y').to_euler()
        light.data.energy = w
        light.data.color = color
        light.data.shape = 'DISK'
        light.data.size = 3
    scene.world = bpy.data.worlds.new('Midnight')
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.013,.028,.039,1)
    scene.view_settings.view_transform = 'Standard'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 8
    scene.render.resolution_x = 1100
    scene.render.resolution_y = 940
    scene.render.resolution_percentage = 100
    for ob in scene.objects:
        if ob.type in ('CAMERA','LIGHT'):
            ob.hide_set(True)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view = area.spaces.active
            view.overlay.show_overlays = False
            view.shading.type = 'MATERIAL'
            view.shading.use_scene_lights = True
            view.shading.use_scene_world = True
            view.region_3d.view_perspective = 'CAMERA'


def make(key):
    if key not in ('female','robot','toxic','cat'):
        raise ValueError(key)
    MATS.clear()
    PARTS.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    spec = importlib.import_module(key)
    print('Building',key,flush=True)
    structure = spec.assemble()
    patina()
    painted_alloy()
    rig = structure.make()
    soles = Soles(rig)
    bake_action(rig,lambda f:spec.motion(f,soles),spec.MARKS)
    verify(rig,spec)
    bake(rig)
    studio()
    activate(rig)
    for obj in rig.children:
        obj.select_set(True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(key+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(key+'.glb')),export_format='GLB',use_selection=True,
                              export_extras=True,export_animation_mode='SCENE',export_vertex_color='ACTIVE',
                              export_force_sampling=True,export_skins=True)
    print('Verified and exported',key,len(rig.data.bones),flush=True)


if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError('Use background Blender with factory startup.')
for fighter in sys.argv[sys.argv.index('--')+1:]:
    make(fighter)
