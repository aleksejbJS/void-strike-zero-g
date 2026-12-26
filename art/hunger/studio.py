"""Build the Crown Dome prop atlas in a fresh Blender background session."""
import math
from pathlib import Path
import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Run with --background --factory-startup")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = Path(__file__).resolve().parent
scene.render.engine = 'CYCLES'
scene.cycles.samples = 20
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.resolution_x = 1536
scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new("Blue hour")
scene.world.color = (.38, .32, .49)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = 'AgX - Medium High Contrast'


def material(name, color, metal=.62, rough=.26, glow=0):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = glow
    return m



iron = material('Graphite', (.055, .045, .072), .71, .31)
brass = material('Champagne', (.92, .48, .135), .75, .3)
steel = material('Aluminium', (.23, .23, .28), .72, .29)
black = material('Neoprene', (.009, .006, .015), .15, .55)
hot = material('Amber', (1, .32, .047), .1, .2, 8)
white = material('Tungsten', (1, .61, .26), .1, .2, 13)
red = material('Tally', (1, .014, .012), .1, .2, 7)
glass = material('Lens', (.02, .08, .24), .56, .09)


def part(name, mat, radius):
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    if radius:
        bevel = o.modifiers.new("Rolled edge", 'BEVEL')
        bevel.width = radius
        bevel.segments = 4
        o.modifiers.new("Normals", 'WEIGHTED_NORMAL')
    return o


# Orthographic design coordinates. Positive depth faces the viewer.
def point(x, y, d):
    return ((x - 768)/128, -d/128, (512-y)/128)


def box(name, m, x, y, d, w, h, depth, bevel=5, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=point(x, y, d))
    o = bpy.context.object
    o.dimensions = (w/128, depth/128, h/128)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler.y = math.radians(angle)
    return part(name, m, bevel/128)


def lens(m, x, y, d, r, depth=10):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r/128, depth=depth/128,
        location=point(x, y, d), rotation=(math.pi / 2, 0, 0))
    return part('Ring', m, min(4, depth/4)/128)


def plate(name, m, outline, d, depth, bevel=6):
    n = len(outline)
    mesh = bpy.data.meshes.new(name)
    verts = [point(x, y, z) for z in (d-depth, d) for x, y in outline]
    faces = [list(range(n)), list(reversed(range(n, 2*n)))]
    faces += [(i, i+n, (i+1)%n+n, (i+1)%n) for i in range(n)]
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    return part(name, m, bevel/128)


def light(pos, color, energy, size):
    bpy.ops.object.light_add(type='AREA', location=pos)
    o = bpy.context.object
    o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    o.data.color, o.data.energy, o.data.size = color, energy, size


def render():
    light((-5, -4, 5), (1, .7, .39), 980, 4)
    light((1, 2, 4), (1, .43, .14), 1280, 2)
    light((4, -4, -2), (.57, .56, 1), 580, 4)
    light((-1, -3, -5), (1, .58, .24), 370, 2)
    bpy.ops.object.camera_add(location=(0, -18, 0), rotation=(math.pi/2, 0, 0))
    scene.camera = bpy.context.object
    scene.camera.data.type = 'ORTHO'
    scene.camera.data.ortho_scale = 12
    scene.render.filepath = '//props.png'
    bpy.ops.wm.save_as_mainfile(filepath=str(root / 'props.blend'), compress=True)
    bpy.ops.render.render(write_still=True)
