"""Two-link solvers and foot support geometry, in Blender's X-forward space."""
from math import sin, cos, sqrt, radians
from mathutils import Vector as V, Matrix
from forms import SIDES, PARTS
from motion import turn, mid, along, arm_frame

UP = V((0,0,1))
SIDE = V((0,1,0))


def sample(keys,t,smooth=True):
    a = max(f for f in keys if f<=t)
    b = min(f for f in keys if f>=t)
    if a==b:
        return keys[a]
    f = (t-a)/(b-a)
    if smooth:
        f = f*f*(3-2*f)
    return [l+(r-l)*f for l,r in zip(keys[a],keys[b])]


def chain(a,b,pole,u,v):
    delta = b-a
    length = delta.length
    if length>u+v+.0002 or length<=abs(u-v):
        raise ValueError(f'Unreachable joint {a} -> {b}, need {length}, links {u} {v}')
    unit = delta.normalized()
    d = (length**2+u*u-v*v)/(2*length)
    bend = (pole-unit*unit.dot(pole)).normalized()
    return a+d*unit+sqrt(max(0,u*u-d*d))*bend


def project(p,r,d):
    return p+r@V(d)


class Soles:
    def __init__(self,rig):
        self.edges = {}
        for tag in ('R','L'):
            name = 'Foot.'+tag
            pts = []
            for part in rig.children:
                group = part.vertex_groups.get(name)
                if group:
                    pts.extend((v.co.x,v.co.z-.26) for v in part.data.vertices
                               if any(g.group==group.index for g in v.groups))
            if not pts:
                raise ValueError(name)
            self.edges[tag] = pts

    def floor(self,tag,pitch):
        c,s = cos(radians(pitch)),sin(radians(pitch))
        return max(s*x-c*z for x,z in self.edges[tag])


def support(sole, dims, rear, front, mechanical=False):
    # Rear leg is knee-driven. Lead leg follows a foot path until the knee lands.
    thigh,shin,y,k = dims
    angle,knee_lift,rp = rear
    x,pitch,lift,spread = front
    knee = V((thigh*sin(radians(angle)),-y,k+knee_lift))
    h = knee.z+thigh*cos(radians(angle))
    z = sole.floor('R',rp)
    d = z-knee.z
    if abs(d)>shin:
        raise ValueError(('Shin cannot reach floor',rear))
    ankle = V((knee.x-sqrt(shin*shin-d*d),-y,z))
    poses = {}
    for side,s in SIDES:
        hip = V((0,s*y,h))
        if s>0:
            z = sole.floor('L',pitch)+lift
            def limb(xx):
                end = V((xx,y+spread,z))
                pole = V((h-z,spread*3,xx))
                return chain(hip,end,pole,thigh,shin),end
            knee,ankle = limb(x)
            if knee.z<k:
                a,b = x,-sqrt((thigh+shin)**2-(h-z)**2-spread**2)
                for _ in range(18):
                    m = .5*(a+b)
                    knee,ankle = limb(m)
                    if knee.z<k:
                        a = m
                    else:
                        b = m
        u,v = along(hip,knee,SIDE),along(knee,ankle,SIDE)
        poses['Thigh.'+side] = hip,u
        poses['Calf.'+side] = knee,v
        poses['Foot.'+side] = ankle,turn(rp if s<0 else pitch)
        if not mechanical:
            poses['Knee.'+side] = knee,mid(u,v)
    return poses,V((0,0,h))


def hold(goals,center,chest,dims,offset,pitch,poles,rest,mechanical=False):
    width,upper,lower = dims
    gun = center+V(offset)
    aim = turn(pitch)
    goals['Weapon'] = gun,aim
    for (side,s),pole in zip(SIDES,poles):
        a = center+chest@V((0,s*width,0))
        c = gun+aim@V((-.121 if s<0 else .459,s*.153,-.048))
        b = chain(a,c,V(pole),upper,lower)
        if b.z<rest:
            lo,hi = 0.,1.
            for _ in range(16):
                f = (lo+hi)*.5
                b = chain(a,c,V(pole).lerp(V((0,s,0)),f),upper,lower)
                if b.z<rest:
                    lo = f
                else:
                    hi = f
        ar,fr = arm_frame(a,b,s),arm_frame(b,c,s)
        goals['Arm.'+side] = a,ar
        goals['Forearm.'+side] = b,fr
        if not mechanical:
            goals['Elbow.'+side] = b,mid(ar,fr)
        goals['Palm.'+side] = gun,aim
