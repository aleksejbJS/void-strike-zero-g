"""Fitted scout eyes with tapered lashes and brushed angular brows."""
from math import sin,pi
import numpy as np
from forms import shape,line
from kit import HEAD,FACE
from paint import grid,rgb,mix,wash,install,unwrap


def iris():
    u,v = grid(320,160)
    arc = np.sin(pi*u)**.637
    x = (u-.363)*.244
    z = 4.018+.032*u+.027*arc-(1-v)*(.092*arc+.002)-4.016
    r = np.hypot(x/.056,z/.063)
    rays = np.arctan2(z,x)
    green = mix(rgb('1c271c'),'a5b456',.27-z*13+.079*np.cos(23*rays))
    green = mix(green,'130e11',np.clip(19*(r-.804),0,1)+np.clip(33*(.628-r),0,1))
    white = mix(rgb('fff5d8'),'cb8560',.67*wash(v,.984,.257)+.21*wash(u,.04,.205))
    eye = white+(green-white)*np.clip(39*(1-r),0,1)[...,None]
    eye = mix(eye,'48211c',wash(v,1,.194)*.46)
    eye = mix(eye,'fffced',np.clip(251*(.012-np.hypot(x-.021,z-.019)),0,1))
    install('gaze',mix(eye,'ffdf8d',wash(x,-.018,.006)*wash(z,-.041,.006)))


def eye(s,surface):
    def patch(key,n,m,point):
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
        obj = shape(FACE,HEAD,key,verts,faces)
        if obj.data.polygons[len(faces)//2].normal.x<0:
            obj.data.flip_normals()
        if key=='gaze':
            unwrap(obj,lambda vertex:uvs[vertex.index])

    def lid(u,v,edge=0):
        arc = sin(pi*u)**.637
        a = .239+.615*u+edge*(u-.5)*.045
        z = 4.018+.032*u+.027*arc-(1-v)*(.092*arc+.002)+edge*(v-.5)*.016
        return a,z,.011+.02*arc+.01*sin(pi*v)*arc-.006*edge

    patch('umber',30,6,lambda u,v:lid(u,v,1))
    patch('gaze',40,12,lid)
    path = []
    for i in range(17):
        u = i/16
        a,z,d = lid(u,1)
        path.append((*surface(s*a,z,d+.002),.073+1.11*sin(pi*u*.759)**.81))
    path.extend([(*surface(s*.907,4.063,.008),.61),(*surface(s*.978,4.079,.004),.007)])
    line(FACE,HEAD,'black',path,.012,8)
    line(FACE,HEAD,'black',[(*surface(s*a,z,.01),w) for a,z,w in
         [(.765,4.038,.13),(.834,4.049,1),(.934,4.052,.011)]],.008)
    def brow(u,v):
        a = .123+.954*u
        rise = 1-((u-.74)/(.77 if u<.74 else .369))**2
        top = 4.083+.061*rise+.004*u
        thick = .036*min(1,.32+14*u,(1-u)*2.98)*(1+.161*sin(2*pi*u))
        return a,top-(1-v)*thick-.013*sin(2*pi*u),.004+.008*sin(pi*v)*sin(pi*u)**.42
    patch('black',34,7,brow)
    glint = []
    for j in range(14):
        a,z,d = brow(.178+.692*j/13,.722)
        glint.append((*surface(s*a,z,d+.001),.01+sin(pi*j/13)))
    line(FACE,HEAD,'umber',glint,.003,6)
