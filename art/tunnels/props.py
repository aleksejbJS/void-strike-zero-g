"""Build the Shaft 07 prop atlas in a fresh Blender background session."""
import math
import random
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
scene.render.resolution_x = 1536
scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new("Blue hour")
scene.world.color = (.23, .23, .35)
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


iron = material('Gunmetal', (.035, .06, .081), .71, .35)
brass = material('Brass', (.68, .31, .092), .74, .33)
paint = material('Ochre enamel', (.8, .30, .022), .38, .44)
steel = material('Brushed nickel', (.18, .21, .22), .74, .44)
black = material('Gasket', (.006, .012, .019), .3, .64)
ore = material('Azulite', (.003, .71, .76), .52, .2, .4)
hot = material('Filament', (1, .41, .07), .1, .2, 6)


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


# Cutting wheel centered in the left 1024 square
for i, (mat, r) in enumerate([(iron, 3.94), (brass, 3.84), (iron, 3.79), (black, 3.57),
                              (steel, 3.19), (iron, 3.07), (black, 2.85), (iron, 2.68)]):
    disc('Rotor race', mat, -2, -.06*i, 0, r, .14)


def radial(name, mat, a, r, y, w, h, depth):
    obj = box(name, mat, (-2+r*math.sin(a), y, r*math.cos(a)), (w, depth, h))
    obj.rotation_euler.y = a


for i in range(6):
    a = math.tau*i/6
    radial('Beam', steel, a, 2.04, -.53, .78, 3, .31)
    radial('Painted face', paint, a, 2.03, -.71, .68, 2.28, .14)
    radial('Socket', iron, a, 3.28, -.8, .95, .72, .29)
    radial('Tooth', steel, a, 3.39, -.99, .7, .31, .23)
    radial('Cutting edge', brass, a, 3.5, -1.12, .63, .065, .08)
    for r in [1.73, 2.56]:
        b = a + math.pi/6
        radial('Mount', black, b, r, -.57, .81, .59, .24)
        for ang in [b-.073, b+.073]:
            radial('Roller', steel, ang, r, -.77, .25, .48, .26)
            radial('Roller ridge', brass, ang, r, -.92, .055, .42, .08)
    for r in [1.47, 2.65]:
        for da in [-.09, .09]:
            disc('Bolt', iron, -2+r*math.sin(a+da), -.8, r*math.cos(a+da), .05, .08)
for i, (mat, r) in enumerate([(black, 1.31), (brass, 1.2), (iron, 1.15), (steel, .82),
                              (iron, .72), (black, .32), (brass, .23), (steel, .17)]):
    disc('Hub', mat, -2, -.82-i*.084, 0, r, .18)
for r, n, y in [(1, 16, -1.1), (3.68, 36, -.23)]:
    for i in range(n):
        a = (i+.5)*math.tau/n
        disc('Stud', steel, -2+r*math.sin(a), y, r*math.cos(a), .072, .11)

# Ore tram
rng = random.Random(7)
box('Chassis', iron, (4,0,2.1), (3.46,1.3,.22))
box('Hopper', steel, (4,0,2.69), (3.54,1.34,.97), .09)
box('Upper rail', brass, (4,0,3.15), (3.86,1.62,.12))
for i in range(26):
    x = rng.uniform(-1.51, 1.51)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rng.uniform(.17,.37),
        location=(4+x, rng.uniform(-.4,.4), 3.21+rng.random()*(.44-abs(x)*.25)))
    part('Crystalline ore', ore, 0)
for side in [-1, 1]:
    for j in [1, 2]:
        box('Strap', iron, (4+side*.74*j,-.69,2.67), (.14,.12,.95))
        for z in [2.33, 2.96]:
            disc('Rivet', brass, 4+side*.74*j, -.79, z, .045, .05)
    for i, (r, mat) in enumerate([(.32, iron), (.22, steel), (.1, brass)]):
        disc('Wheel', mat, 4+side*1.14, -.84-i*.1, 1.89, r, .17)

# Caged lamp, hanging bucket and working light
box('Glow', hot, (2.75,0,.24), (1.01,.92,1.62), .39)
for z in [-.57, .99]:
    box('Cap', steel, (2.75,0,z), (1.31,1.18,.32), .14)
for i in range(4):
    box('Guard', iron, (2.21+i*.36,-.5,.18), (.065,.1,1.64))
for z in [-.23, .62]:
    box('Brace', brass, (2.75,-.56,z), (1.23,.1,.07))
box('Cable car', iron, (4.72,0,-.08), (2.22,1.14,1.36), .2)
box('Roof', steel, (4.72,0,.59), (2.35,1.3,.19))
box('Arm', iron, (4.72,0,.94), (.2,.17,.75))
disc('Pulley', steel, 4.72,0,1.22,.19,.28)
for i in range(3):
    box('Window', hot, (4.05+i*.67,-.56,.12), (.45,.1,.35))
for z, bottom, top, depth, mat in [
    (-1.46,.1,.1,.84,iron), (-1.98,.49,.35,.36,brass), (-2.72,1.76,.46,1.13,iron),
    (-3.29,1.81,1.81,.1,brass), (-3.39,1.87,1.87,.13,iron), (-3.54,1.38,1.62,.18,hot)
]:
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=bottom, radius2=top, depth=depth, location=(4,0,z))
    part('Pendant lamp', mat, .036)


def light(pos, color, energy, size):
    bpy.ops.object.light_add(type='AREA', location=pos)
    o = bpy.context.object
    o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    o.data.color, o.data.energy, o.data.size = color, energy, size


light((-5, -4, 5), (1, .55, .28), 780, 4)
light((1, 2, 4), (1, .43, .14), 1280, 2)
light((4, -4, -2), (.62, .76, .9), 410, 4)
bpy.ops.object.camera_add(location=(0, -18, 0), rotation=(math.pi/2, 0, 0))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 12
scene.render.filepath = '//props.png'
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'props.blend'), compress=True)
bpy.ops.render.render(write_still=True)


