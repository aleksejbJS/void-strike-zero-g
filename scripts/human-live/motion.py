"""Grounded stance keys and analytic two-link reach in armature space."""
from math import radians, sqrt
from mathutils import Vector as V, Matrix
from body import SIDES, WIDE, SH, HIP, LATERAL, ARM, LEG
from pack_mount import HUMAN_MOUNT


def turn(a,axis='Y'):
    return Matrix.Rotation(radians(a),3,axis)


def reach(start,end,pole,length):
    delta = end-start
    forward = delta.normalized()
    bend = (pole-forward*pole.dot(forward)).normalized()
    if delta.length>2*length+.001:
        raise ValueError(f'Unreachable target {start} -> {end} ({delta.length})')
    return (start+end)*.5+bend*sqrt(max(0,length**2-delta.length_squared*.25))


def along(a,b,side):
    z = (a-b).normalized()
    x = side.cross(z).normalized()
    return Matrix([x,z.cross(x),z]).transposed()


def arm_frame(a,b,s):
    y = (b-a).normalized()*s
    z = V((1,0,0)).cross(y)
    if z.length<.05:
        z = V((0,0,1))
    z.normalize()
    return Matrix([y.cross(z),y,z]).transposed()


def mid(a,b):
    return a.to_quaternion().slerp(b.to_quaternion(),.5).to_matrix()


# Height, pelvis pitch, chest pitch, front ankle x, rear ankle x, rear boot pitch,
# front boot pitch, front ankle lift, lateral step, weapon pitch, prone fraction.
KEYS = {
    1:(1.817,4,14,.757,-.781,0,0,0,0,9,0),
    21:(1.817,4,14,.757,-.781,0,0,0,0,9,0),
    32:(1.535,13,24,.82,-.557,38,0,0,0,5,0),
    44:(1.007,11,22,1.08,-.344,84,0,0,0,0,0),
    66:(1.007,11,22,1.08,-.344,84,0,0,0,0,0),
    75:(1.055,26,38,.68,-.642,79,24,.09,.19,1,0),
    85:(1.052,42,49,-.305,-1.19,83,79,.115,.39,3,.18),
    94:(.74,58,66,-1.173,-1.604,114,103,.043,.245,2,.61),
    105:(.349,79,76,-1.534,-1.777,145,118,0,.42,0,1),
    134:(.349,79,76,-1.534,-1.777,145,118,0,.42,0,1),
}


def sample(frame):
    if frame>134:
        frame = max(1,239-frame)
    lo = max(f for f in KEYS if f<=frame)
    hi = min(f for f in KEYS if f>=frame)
    if lo==hi:
        return KEYS[lo]
    u = (frame-lo)/(hi-lo)
    u = u*u*(3-2*u)
    return [a+(b-a)*u for a,b in zip(KEYS[lo],KEYS[hi])]


def sole(pitch):
    rot = turn(pitch)
    return -min((rot@V((x,0,z-.26))).z for x,z in
                [(-.185,0),(.466,0),(.475,.022),(.478,.084),(.458,.197),(.434,.24),(.349,.272),(.21,.455),(.18,.50)])


def leg_pose(hip,ankle,pole):
    def solve(x):
        ankle.x = x
        pole.x,pole.z = hip.z-ankle.z,x
        joint = reach(hip,ankle,pole,LEG)
        upper = along(hip,joint,V((0,1,0)))
        lower = along(joint,ankle,V((0,1,0)))
        guard = mid(upper,lower)
        axis = guard[2][0]
        bottom = joint.z+.166*axis-sqrt(.087**2*axis**2+.195**2*(1-axis**2))
        return bottom,joint,upper,lower,guard
    bottom,*result = solve(ankle.x)
    if bottom<.001 and ankle.x<-.8:
        a = ankle.x
        delta = (ankle-hip).yz.length
        b = -sqrt(4*LEG**2-delta**2)
        for _ in range(18):
            x = (a+b)*.5
            bottom,*result = solve(x)
            if bottom<.001:
                a = x
            else:
                b = x
    return result


def pose(frame):
    height,tilt,lean,front,rear,rp,fp,lift,out,aim,low = sample(frame)
    # Keep the trailing knee loaded while the leading leg steps out and back.
    t = min(frame,239-frame,105)
    if t>=44:
        u = (t-66)/39 if t>66 else 0
        u = u*u*(3-2*u)
        kx = .542-1.436*u
        floor = .286-.035*u
        for _ in range(5):
            rear = kx-sqrt(LEG**2-(sole(rp)-floor)**2)
            height = floor+sqrt(LEG**2-kx**2)
            axis = rear/sqrt(rear**2+(height-sole(rp))**2)
            floor = .0015-.166*axis+sqrt(.087**2*axis**2+.195**2*(1-axis**2))
    pelvis = V((0,0,height))
    pr = turn(tilt)
    spine = pelvis + pr@V((0,0,.32))
    sr = turn((tilt+lean)*.5)
    ribs = spine + sr@V((0,0,.41))
    ready = max(0, min(1,(height-1.10)/.717))
    cr = turn(lean)@turn(-17+low*11-18*ready,'Z')
    shoulder = ribs + cr@V((0,0,SH-HIP-.73))
    neck = shoulder+cr@V((0,0,.113))
    nr = turn(24-low*3)
    head = neck+nr@V((0,0,.277))
    gun = shoulder+V((.495+.07*low,-.149+.118*low,-.312+.24*low))
    gun += V((-.06,-.041,-.44))*ready
    gr = turn(aim+8*ready)
    targets = {'Hips':(pelvis,pr),'Spine':(spine,sr),'Chest':(ribs,cr),
               'Neck':(neck,nr),'Head':(head,turn(3.2-5*low)@turn(-22,'Z')),
               'Weapon':(gun,gr),'Pack':HUMAN_MOUNT.pose(shoulder,cr,lean)}
    for side,s in SIDES:
        side = '.'+side
        hip = pelvis+V((0,s*LATERAL,0))
        pitch = rp if s<0 else fp
        ankle = V((rear if s<0 else front,s*LATERAL+(out if s>0 else 0),
                   sole(pitch)+(lift if s>0 else 0)))
        pole = V((height-ankle.z,0,ankle.x))
        if s>0:
            pole.y = out*4.6+low**3*1.35
        knee,th,ca,guard = leg_pose(hip,ankle,pole)
        targets['Thigh'+side] = hip,th
        targets['Knee'+side] = knee,guard
        targets['Calf'+side] = knee,ca
        targets['Foot'+side] = ankle,turn(pitch)
        upper = shoulder+cr@V((0,s*WIDE,0))
        hand = gun+gr@V((0 if s<0 else .58,0,0))
        wrist = hand+gr@V((-.121,s*.153,-.048))
        pole = V((-.24-.85*ready,s*(.39+.29*ready),-1))
        pole = pole.lerp(V((-.24,-1.24,-1) if s<0 else (0,0,-1)),low)
        elbow = reach(upper,wrist,pole,ARM)
        # Roll the elbow outwards around the shoulder-wrist axis to clear the floor.
        if elbow.z<.119:
            lo,hi = 0.,1.
            for _ in range(14):
                a = (lo+hi)*.5
                elbow = reach(upper,wrist,pole.lerp(V((0,s,0)),a),ARM)
                if elbow.z<.119:
                    lo = a
                else:
                    hi = a
        ar,fr = arm_frame(upper,elbow,s),arm_frame(elbow,wrist,s)
        if s<0:
            targets['Guard'] = upper,turn(lean*.24)
        targets['Cuff'+side] = ankle,mid(ca,turn(pitch))
        targets['Arm'+side] = upper,ar
        targets['Elbow'+side] = elbow,mid(ar,fr)
        targets['Forearm'+side] = elbow,fr
        targets['Palm'+side] = gun,gr
    return targets
