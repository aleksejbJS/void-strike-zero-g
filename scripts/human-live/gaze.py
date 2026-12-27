"""Fitted lid margins, brows and an iris cropped to the opening of each eye."""
from math import sin, pi
import numpy as np
from forms import shape, line
from paint import grid, install, mix, rgb, wash, unwrap

FACE = '01 • Portrait'


def iris():
    u,v = grid(256,128)
    # Reconstruct the visible arc under the lid before painting a round pupil.
    x = (u-.352)*2.28
    z = (v-.55)*np.sin(pi*u)**.66+.23*(u-.4)
    r = np.hypot(x,z)
    a = np.arctan2(z,x)
    sclera = mix(rgb('fff0cd'),'b16c46',.55*wash(v,.98,.3)+.3*wash(u,.02,.22))
    color = mix(rgb('321a13'),'ae5e25',np.clip(-1.65*z+.11*np.sin(a*21),0,1))
    color = mix(color,'180f11',np.clip(31*(r-.397),0,1))
    color = mix(color,'0d090e',np.clip(40*(.348-r),0,1))
    base = sclera+(color-sclera)*np.clip(55*(.47-r),0,1)[...,None]
    base = mix(base,'492221',.42*wash(v,1,.28))
    base = mix(base,'fffce9',np.clip(60*(.101-np.hypot(x-.128,z-.144)),0,1))
    base = mix(base,'f6aa5d',wash(x,-.188,.044)*wash(z,-.281,.045))
    install('gaze',base)


def fit(s,surface):
    def patch(name,n,m,point,texture=False):
        verts,uvs,faces = [],[],[]
        for i in range(n+1):
            for j in range(m+1):
                u,v = i/n,j/m
                a,z,d = point(u,v)
                verts.append(surface(s*a,z,d))
                uvs.append((u,v))
                if i*j:
                    k = i*(m+1)+j
                    faces.append((k-m-2,k-1,k,k-m-1))
        obj = shape(FACE,'Head',name,verts,faces)
        if obj.data.polygons[len(faces)//2].normal.x<0:
            obj.data.flip_normals()
        if texture:
            unwrap(obj,lambda vertex:uvs[vertex.index])

    def lid(u,v,edge=0):
        arc = sin(pi*u)**.66
        a = .261+.553*u+edge*(u-.5)*.043
        top = 4.023+.026*u+.009*arc+edge*.008
        z = top-(1-v)*(.078*arc+.002+edge*.018)
        return a,z,.014+.021*arc*(1-(v-.5)**2)-edge*.009

    patch('umber',30,5,lambda u,v:lid(u,v,1))
    patch('gaze',32,8,lid,True)
    rim = []
    for i in range(13):
        u = i/12
        a,z,d = lid(u,1)
        rim.append((*surface(s*a,z,d+.003),.2+sin(pi*u)**.5))
    rim.append((*surface(s*.915,4.036,.011),.02))
    line(FACE,'Head','black',rim,.012,7)
    # Brow rises to a hard outer corner and tapers into the temple.
    def brow(u,v):
        a = .098+u*.936
        peak = .082*min(u/.617,(1-u)/.383)
        high = 4.106+peak*.78+.01*u
        width = .099*min(1,(u+.004)**.43*2.4,(1-u)*2.59)
        z = high-width*(1-v)-.009*sin(u*2*pi)
        depth = .007+.03*sin(pi*v)*sin(pi*u)**.45+.006*(1-v)
        return a,z,depth
    patch('black',33,6,brow)
    streak = []
    for i in range(10):
        u = .16+.69*i/9
        a,z,d = brow(u,.74)
        streak.append((*surface(s*a,z,d+.002),.05+sin(i*pi/9)))
    line(FACE,'Head','umber',streak,.004,5)
