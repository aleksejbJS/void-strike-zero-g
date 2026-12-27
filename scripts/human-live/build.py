"""Build the standalone rig, edit file and real-time GLB in a fresh Blender process."""
from pathlib import Path
import sys
import bpy
from mathutils import Vector as V

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from body import bind_body
from portrait import head
from outfit import outfit
from carbine import carbine
from skeleton import skeleton, animate
from forms import activate
from motion import pose
from finish import patina
from occlusion import bake

OUTPUT = HERE.parents[1] / 'art' / 'human-live'


def studio():
    scene = bpy.context.scene
    bpy.ops.object.camera_add(location=(1.68,-12,2.77))
    cam = scene.camera = bpy.context.object
    cam.rotation_euler = (V((.28,0,2.3))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 6.4
    for p,w,color in [((4,-4,7),720,(1,.76,.53)),((-4,2,6),1030,(.14,.79,1)),
                      ((-2,-4,2),164,(.66,.79,1)),((3,2,5),550,(1,.55,.215))]:
        bpy.ops.object.light_add(type='AREA',location=p)
        light = bpy.context.object
        light.rotation_euler = (V((0,0,2))-light.location).to_track_quat('-Z','Y').to_euler()
        light.data.energy = w*.52
        light.data.color = color
        light.data.shape = 'DISK'
        light.data.size = 3
    scene.world = bpy.data.worlds.new('Midnight')
    scene.world.color = (.015,.034,.048)
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.013,.028,.039,1)
    scene.view_settings.view_transform = 'Standard'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 10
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
            view.shading.show_cavity = True
            view.region_3d.view_perspective = 'CAMERA'


def build():
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError('Start from factory settings in background mode.')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for frame in range(1,239):
        pose(frame)
    bind_body()
    head()
    outfit()
    carbine()
    patina()
    rig = skeleton()
    bake(rig)
    animate(rig)
    studio()
    activate(rig)
    for o in rig.children:
        o.select_set(True)
    bpy.context.preferences.filepaths.save_version = 0
    # Keep the source ready for inspection in the camera without rig overlays.
    bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT/'Human.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT/'Human.glb'),export_format='GLB',
                              use_selection=True,export_extras=True,export_animation_mode='SCENE',
                              export_vertex_color='ACTIVE',export_force_sampling=True,export_skins=True)


build()

if '--check' in sys.argv:
    from contacts import checks
    checks()
