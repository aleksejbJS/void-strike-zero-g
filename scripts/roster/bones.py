"""Armature authoring and animation baking for independent character scenes."""
import bpy
from mathutils import Vector as V, Matrix
from forms import SIDES, PARTS, merge, activate


class Bones:
    def __init__(self, name):
        self.name = name
        self.entries = {}

    def add(self, name, p, q, parent=None):
        if name in self.entries or (parent and parent not in self.entries):
            raise ValueError((name,parent))
        self.entries[name] = V(p),V(q),parent

    def axial(self, names, levels):
        for i,key in enumerate(names):
            self.add(key,(0,0,levels[i]),(0,0,levels[i+1]),names[i-1] if i else None)

    def hinge(self, side, hip, thigh, shin, shoulder, upper, lower, chest, soft=True):
        name,s = side
        suffix = '.'+name
        x,y,h = hip
        a,b,c = (x,y,h),(x,y,h-thigh),(x,y,h-thigh-shin)
        self.add('Thigh'+suffix,a,b,'Hips')
        self.add('Calf'+suffix,b,c,'Thigh'+suffix)
        self.add('Foot'+suffix,c,(.36,y,.123),'Calf'+suffix)
        if soft:
            self.add('Knee'+suffix,b,(.14,y,b[2]),'Thigh'+suffix)
        x,y,z = shoulder
        e = x,y+upper*s,z
        self.add('Arm'+suffix,shoulder,e,chest)
        self.add('Forearm'+suffix,e,(x,e[1]+lower*s,z),'Arm'+suffix)
        if soft:
            self.add('Elbow'+suffix,e,(.129,e[1],z),'Arm'+suffix)
        self.add('Palm'+suffix,(0,0,0),(0,.12*s,0),'Weapon')

    def make(self):
        obj = bpy.data.objects.new(self.name,bpy.data.armatures.new(self.name+' • skeleton'))
        bpy.context.collection.objects.link(obj)
        activate(obj)
        bpy.ops.object.mode_set(mode='EDIT')
        for name,(a,b,parent) in self.entries.items():
            joint = obj.data.edit_bones.new(name)
            joint.head,joint.tail = a,b
            if parent:
                joint.parent = obj.data.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        obj.data.display_type = 'STICK'
        for slot in PARTS:
            mesh = merge(slot)
            for group in mesh.vertex_groups:
                if group.name not in self.entries:
                    raise ValueError(f'{slot} uses missing bone {group.name}')
            if any(not v.groups for v in mesh.data.vertices):
                raise ValueError(f'{slot} contains unweighted vertices')
            mesh.parent = obj
            mesh['slot'] = slot
            mesh.modifiers.new(self.name+' armature','ARMATURE').object = obj
        return obj


def bake_action(rig, motion, marks):
    scene = bpy.context.scene
    scene.render.fps = 30
    scene.frame_start,scene.frame_end = 1,238
    for f,name in marks:
        scene.timeline_markers.new(name,frame=f)
    last = {}
    for frame in range(1,239):
        goals = motion(frame)
        world = {}
        for bone in rig.pose.bones:
            p,r = goals[bone.name]
            b = bone.bone
            world[b.name] = Matrix.Translation(p) @ r.to_4x4() @ Matrix.Translation(-b.head_local) @ b.matrix_local
        for bone in rig.pose.bones:
            b = bone.bone
            basis = b.matrix_local.inverted()
            if b.parent:
                basis = basis @ b.parent.matrix_local @ world[b.parent.name].inverted()
            basis = basis @ world[b.name]
            q = basis.to_quaternion()
            if bone.name in last and last[bone.name].dot(q)<0:
                q.negate()
            last[bone.name] = q
            bone.rotation_quaternion = q
            bone.location = basis.translation
            if bone.name in ('Hips','Weapon','Piston','ChestLift','Pack'):
                bone.keyframe_insert('location',frame=frame,group=b.name)
            elif bone.location.length>.0002:
                raise ValueError((b.name,frame,bone.location))
            bone.keyframe_insert('rotation_quaternion',frame=frame,group=b.name)
    rig.animation_data.action.name = rig.name+' • '+marks[0][1]
    scene.frame_set(1)
