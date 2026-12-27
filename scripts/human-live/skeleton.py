"""Shared armature, skin modifiers, socket names and editable animation."""
import bpy
from mathutils import Vector as V, Matrix
from body import SIDES, WIDE, ARM, LATERAL, SH, HIP
from forms import PARTS, activate, merge
from motion import pose
from pack_mount import HUMAN_MOUNT


def skeleton():
    rig = bpy.data.objects.new('Human',bpy.data.armatures.new('Human'))
    bpy.context.collection.objects.link(rig)
    activate(rig)
    bpy.ops.object.mode_set(mode='EDIT')

    def joint(name,start,end,parent=None):
        b = rig.data.edit_bones.new(name)
        b.head,b.tail = start,end
        if parent:
            b.parent = rig.data.edit_bones[parent]

    def vertical(name,a,b,parent=None):
        joint(name,(0,0,a),(0,0,b),parent)

    vertical('Hips',HIP,HIP+.32)
    vertical('Spine',HIP+.32,HIP+.73,'Hips')
    vertical('Chest',HIP+.73,SH+.113,'Spine')
    vertical('Neck',SH+.113,SH+.39,'Chest')
    vertical('Head',SH+.39,4.59,'Neck')
    joint('Guard',(0,-WIDE,SH),(0,-WIDE,SH+.24),'Chest')
    joint('Weapon',(0,0,0),(.72,0,0),'Chest')
    HUMAN_MOUNT.joint(joint,SH)
    for sname,s in SIDES:
        side = '.'+sname
        y = s*LATERAL
        joint('Thigh'+side,(0,y,HIP),(0,y,1.16),'Hips')
        joint('Knee'+side,(0,y,1.16),(.128,y,1.16),'Thigh'+side)
        joint('Calf'+side,(0,y,1.16),(0,y,.26),'Thigh'+side)
        joint('Cuff'+side,(0,y,.26),(0,y,.52),'Calf'+side)
        joint('Foot'+side,(0,y,.26),(.369,y,.117),'Calf'+side)
        a,b,c = [(0,s*(WIDE+i*ARM),SH) for i in range(3)]
        joint('Arm'+side,a,b,'Chest')
        joint('Elbow'+side,b,(.116,b[1],SH),'Arm'+side)
        joint('Forearm'+side,b,c,'Arm'+side)
        joint('Palm'+side,(0,0,0),(0,s*.14,0),'Weapon')
    bpy.ops.object.mode_set(mode='OBJECT')
    rig.data.display_type = 'STICK'
    for slot in PARTS:
        obj = merge(slot)
        for group in obj.vertex_groups:
            if group.name not in rig.data.bones:
                raise ValueError(group.name)
        obj.parent = rig
        obj['slot'] = slot
        obj.modifiers.new('Human skeleton','ARMATURE').object = rig
    return rig


def animate(rig):
    scene = bpy.context.scene
    scene.render.fps = 30
    scene.frame_start,scene.frame_end = 1,238
    for frame,label in [(1,'Ready'),(44,'Kneel'),(105,'Prone'),(135,'Recover'),
                        (173,'Kneel'),(218,'Ready')]:
        scene.timeline_markers.new(label,frame=frame)
    last = {}
    for frame in range(1,239):
        goals = pose(frame)
        world = {}
        for bone in rig.pose.bones:
            b = bone.bone
            loc,rot = goals[b.name]
            world[b.name] = Matrix.Translation(loc) @ rot.to_4x4() @ Matrix.Translation(-b.head_local) @ b.matrix_local
        for bone in rig.pose.bones:
            b = bone.bone
            mat = b.matrix_local.inverted()
            if b.parent:
                mat = mat @ b.parent.matrix_local @ world[b.parent.name].inverted()
            basis = mat @ world[b.name]
            q = basis.to_quaternion()
            if b.name in last and last[b.name].dot(q)<0:
                q.negate()
            last[b.name] = q
            bone.rotation_quaternion = q
            bone.location = basis.translation
            if b.name in ['Hips','Weapon','Pack']:
                bone.keyframe_insert('location',frame=frame,group=b.name)
            elif bone.location.length>.0001:
                raise ValueError((b.name,frame,bone.location))
            bone.keyframe_insert('rotation_quaternion',frame=frame,group=b.name)
    rig.animation_data.action.name = 'Human • Ready to prone'
    scene.frame_set(1)
