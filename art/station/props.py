"""Build the Orbital Dock 03 prop atlas in a fresh Blender background session."""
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
scene.render.resolution_x = 1536
scene.render.resolution_y = 1024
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


iron = material('Gunmetal', (.035, .06, .081), .71, .35)
brass = material('Brass', (.68, .31, .092), .74, .33)
paint = material('Freight orange', (.39, .072, .014), .52, .45)
steel = material('Brushed nickel', (.18, .21, .22), .74, .44)
black = material('Gasket', (.006, .012, .019), .3, .64)
glass = material('Glass', (.017, .065, .088), .76, .13)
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


# Pressure hatch
for name, mat, y, w, h, r in [
    ('Arch', iron, 0, 3.92, 7.84, 1.15), ('Inlay', brass, -.15, 3.73, 7.66, 1.04),
    ('Flange', iron, -.21, 3.68, 7.62, 1), ('Seal', black, -.28, 3.24, 7.21, .81),
    ('Door', steel, -.34, 3.03, 7.02, .72)
]:
    obj = box(name, mat, (-4, y, 0), (w, 2.4, h), r)
    obj.scale.y = .17
for i in range(-5, 6):
    box('Groove', iron, (-4+i*.263, -.55, 0), (.018, .02, 6.59 if abs(i)>4 else 6.96))
for sign in [-1, 1]:
    for j in range(-6, 7):
        disc('Lock stud', steel, -4+sign*1.73, -.44, j*.45, .053, .053)
    for j in [-2.4, -1.86, 2.15]:
        box('Hinge', iron, (-4+sign*1.62, -.61, j), (.43, .23, .26), .057)
for j, mat in enumerate([iron, brass, black, glass]):
    box('Port', mat, (-4.46, -.58-j*.08, 1.28), (1.34-j*.16, .29, 1.2-j*.16), .14)
box('Safety band', brass, (-4, -.568, -.49), (3, .049, .11))
box('Panel', iron, (-2.94, -.61, .22), (.45, .15, .81))
for i in range(3):
    for j in range(2):
        box('Control', brass, (-3.03+j*.18, -.71, .06+i*.14), (.12, .05, .09))
box('Interlock', hot, (-2.94, -.71, .49), (.28, .04, .053))

# Pendant fixture
for z, bottom, top, depth, mat in [
    (3.4,.092,.092,1.12,iron), (2.86,.24,.21,.23,brass), (2.5,.57,.45,.58,iron),
    (2.22,.65,.65,.12,brass), (1.63,1.77,.5,1.08,iron), (1.1,1.84,1.84,.12,brass),
    (.99,1.88,1.88,.12,iron), (.85,1.57,1.69,.2,hot), (.72,1.09,1.49,.1,hot)
]:
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=bottom, radius2=top, depth=depth, location=(0,0,z))
    part('Work lamp', mat, .036)

# Axial impeller
for i in range(9):
    a = i * math.tau/9
    blade = box('Vane', steel, (4+1.05*math.sin(a), -.3, 2+1.05*math.cos(a)), (.68,.13,1.64), .06)
    blade.rotation_euler = (.11, a+.24, -.51)
disc('Hub', iron, 4, -.62, 2, .61, .25)
disc('Bearing', brass, 4, -.78, 2, .32, .12)
disc('Axle', steel, 4, -.9, 2, .19, .18)

# Cargo canister
box('Container', paint, (2,0,-1), (7.77,1.32,1.78), .08)
for i in range(24):
    box('Rib', paint, (-1.57+i*.31,-.68,-1), (.17,.14,1.59), .04)
for sign in [-1, 1]:
    box('Rail', iron, (2,-.81,-1+sign*.82), (7.85,.19,.16))
    for x in [-1.76,.04,3.96,5.76]:
        box('Latch', steel, (x,-.94,-1+sign*.81), (.22,.12,.21))
for x in [-1.76,.04,3.96,5.76]:
    box('Stile', paint, (x,-.84,-1), (.13,.21,1.64))

# Utility tug
box('Spine', iron, (2,0,-3.06), (6.6,.72,.69), .21)
box('Bridge', steel, (4.72,0,-2.86), (1.86,.92,.78), .35)
box('Canopy', glass, (5,-.35,-2.75), (1.22,.32,.38), .15)
for i in range(6):
    box('Tank', steel, (i*.59,0,-3), (.54,1.16,1.11), .15)
for z in [-2.55,-3.51]:
    box('Drive', iron, (-.91,0,z), (1.72,.92,.64), .22)
    box('Nozzle', brass, (-1.63,0,z), (.29,1,.6))
    box('Plume', hot, (-1.81,0,z), (.13,.73,.43))
box('Antenna', iron, (4,0,-2.38), (.055,.11,.62))

def light(pos, color, energy, size):
    bpy.ops.object.light_add(type='AREA', location=pos)
    o = bpy.context.object
    o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    o.data.color, o.data.energy, o.data.size = color, energy, size


light((-5, -4, 5), (1, .55, .28), 1060, 3)
light((1, 2, 4), (1, .43, .14), 1280, 2)
light((4, -4, -2), (.29, .68, 1), 690, 4)
bpy.ops.object.camera_add(location=(0, -18, 0), rotation=(math.pi/2, 0, 0))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 12
scene.render.filepath = '//props.png'
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'props.blend'), compress=True)
bpy.ops.render.render(write_still=True)

