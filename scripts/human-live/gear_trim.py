"""Lightweight mechanical edging and leather stitching in local sculpt coordinates."""
from math import cos,sin,tau
from mathutils import Vector
from forms import shape,oval,line


def seam(k,points,mat='thread',pitch=.049,radius=.006):
    """Individual bevelled stitch spans in one mesh, following an arbitrary seam."""
    verts,faces=[],[]
    for start,end in zip(points,points[1:]):
        a,b=Vector(start),Vector(end)
        n=max(1,round((b-a).length/pitch))
        if (b-a).length<radius*3:
            continue
        w=(b-a).normalized()
        u=w.orthogonal().normalized()*radius
        v=w.cross(u)
        for i in range(n):
            first=len(verts)
            for t,scale in [(.085,.45),(.19,1),(.66,1),(.78,.45)]:
                p=a.lerp(b,(i+t)/n)
                for j in range(5):
                    ang=j*tau/5
                    verts.append(p+(u*cos(ang)+v*sin(ang))*scale)
            for j in range(15):
                q=first+j
                t=q+1 if j%5<4 else q-4
                faces.append((q,t,t+5,q+5))
            faces.extend([tuple(range(first,first+5)),tuple(range(first+15,first+20))])
    if faces:
        shape(k,None,mat,verts,faces)


def rim(k,mat,center,r,wire=.008,axis=1,n=24):
    """A closed turned bead with no cap seam and a brushed edge."""
    verts,faces=[],[]
    for j in range(n):
        a=tau*j/n
        for i in range(6):
            b=tau*i/6
            radius=r+wire*cos(b)
            p=[radius*cos(a),radius*sin(a)]
            p.insert(axis,wire*sin(b))
            verts.append(Vector(center)+Vector(p))
            q=j*6+i
            t=j*6+(i+1)%6
            faces.append((q,t,(t+6)%(n*6),(q+6)%(n*6)))
    return shape(k,None,mat,verts,faces)


def stud(k,center,r,axis=1,mat='gold'):
    size=[r,r,r]
    size[axis]*=.58
    oval(k,None,'trim',center,size,n=8)
    pos=list(center)
    sign=-1 if center[axis]<0 else 1
    pos[axis]+=sign*r*.4
    oval(k,None,mat,pos,[d*.76 for d in size],n=8)


def piping(k,path,y,mat='gold',radius=.011):
    line(k,None,mat,[(x,y,z) for x,z in path],radius,6)


def ring_studs(k,s,x,y,z,r,n=5):
    for i in range(n):
        a=i*tau/n+.3
        stud(k,(x+r*cos(a),s*y,z+r*sin(a)),.015,mat='brass')
