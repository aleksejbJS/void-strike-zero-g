"""Build the Last Stop prop atlas in a fresh Blender background session."""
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
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.resolution_x = 768
scene.render.resolution_y = 512
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new("Blue hour")
scene.world.color = (.23, .23, .35)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = 'AgX - Medium High Contrast'


def material(name, color, metal=.62, rough=.26, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = glow
    return m


red = material('Cherry enamel', (.65, .025, .009), .4)
gold = material('Brass', (.83, .4, .11))
rubber = material('Black hose', (.012, .009, .013), .1, .52)
ivory = material('Backlit porcelain', (1, .65, .26), .15, .31, .75)
steel = material('Blued steel', (.028, .077, .105), .72)
aqua = material('Turquoise', (.025, .24, .38), .5, .32, .26)
blue = material('Vent light', (.009, .12, .19), .1, .5, .47)


def part(name, mat, radius):
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    if radius:
        bevel = o.modifiers.new("Rolled edge", 'BEVEL')
        bevel.width = radius
        bevel.segments = 6
        o.modifiers.new("Normals", 'WEIGHTED_NORMAL')
    return o


def box(name, mat, pos, size, radius=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    bpy.context.object.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return part(name, mat, radius)


def disc(name, mat, x, y, z, radius, depth):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=depth,
        location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    return part(name, mat, min(.034, depth * .21))


# The left 256 x 512 cell contains the live explosive pump.
x = -2.13
box('Enamel tank', red, (x, 0, 0), (1.49, 1.15, 3.42), .29)
box('Plinth', rubber, (x, 0, -1.73), (1.74, 1.23, .25), .09)
box('Base trim', gold, (x, 0, -1.62), (1.69, 1.19, .09))
box('Gauge bezel', gold, (x, -.55, .74), (1.24, .18, 1.53), .087)
box('Porcelain', ivory, (x, -.62, .74), (1.13, .15, 1.4), .07)
disc('Dial', rubber, x, -.72, .89, .45, .08)
disc('Indicator', gold, x, -.78, .89, .065, .04)
for i in range(-4, 5):
    a = i * .45
    mark = box('Tick', ivory, (x+.36*math.sin(a), -.767, .89+.36*math.cos(a)), (.024, .012, .078))
    mark.rotation_euler.y = a
box('Needle', ivory, (x+.1, -.79, .99), (.045, .04, .31)).rotation_euler.y = .79
box('Counter', rubber, (x, -.71, .24), (.67, .06, .16))
for i in range(5):
    box('Roller', ivory, (x-.24+i*.12, -.75, .24), (.069, .02, .09))
disc('Crown rim', gold, x, 0, 1.76, .23, .24)
disc('Crown lens', red, x, -.12, 1.76, .191, .15)
for side in [-1, 1]:
    box('Pinstripe', gold, (x+side*.54, -.56, -.76), (.036, .04, 1.34))
for i in range(4):
    box('Intake', rubber, (x, -.58, -1.31+i*.09), (.54, .04, .046))
curve = bpy.data.curves.new('Fuel hose', 'CURVE')
curve.dimensions = '3D'
curve.bevel_depth = .061
s = curve.splines.new('BEZIER')
s.bezier_points.add(4)
for point, (u, v) in zip(s.bezier_points, [(.7,1.12),(1.01,.92),(1.04,-1.34),(.83,-1.36),(.82,.43)]):
    point.co = (x+u, -.21, v)
    point.handle_left_type = point.handle_right_type = 'AUTO'
scene.collection.objects.link(bpy.data.objects.new('Hose', curve))
curve.materials.append(rubber)
box('Nozzle', gold, (x+.8, -.32, .53), (.2, .22, .45))

for obj in scene.objects:
    obj.location.x = -2 + (obj.location.x + 2.01) * .88
    obj.scale.x *= .88

# Right 512 x 512 cell. The impeller turns around the cell center in Pixi.
disc('Shroud', steel, 1, 0, 0, 1.96, .3)
disc('Light well', blue, 1, -.16, 0, 1.76, .08)
for i in range(7):
    a = i * math.tau / 7
    blade = box('Rotor', aqua, (1+math.sin(a), -.39, math.cos(a)), (.73, .13, 1.37), .064)
    blade.rotation_euler = (.04, a+.28, -.41)
disc('Hub', steel, 1, -.61, 0, .48, .24)
disc('Axle', aqua, 1, -.75, 0, .27, .11)
disc('Nut', steel, 1, -.83, 0, .16, .08)


def light(pos, color, energy, size):
    bpy.ops.object.light_add(type='AREA', location=pos)
    o = bpy.context.object
    o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    o.data.color, o.data.energy, o.data.size = color, energy, size


light((-5, -4, 5), (1, .55, .28), 760, 3)
light((1, 2, 4), (1, .43, .14), 1280, 2)
light((4, -4, -2), (.29, .68, 1), 420, 4)
bpy.ops.object.camera_add(location=(0, -12, 0), rotation=(math.pi/2, 0, 0))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 6
scene.render.filepath = '//props.png'
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'props.blend'), compress=True)
bpy.ops.render.render(write_still=True)
