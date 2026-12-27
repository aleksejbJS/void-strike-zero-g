"""Curved almond openings with a cropped amber iris and a continuous upper lid."""
from math import sin,pi
import numpy as np
from forms import shape,line
from kit import FACE,HEAD
from paint import grid,rgb,mix,wash,install,unwrap


def iris_map():
    u,v = grid(512,256)
    arch = np.sin(pi*u)**.46
    height = .198*arch+.004
    z = 4.131+.088*u+.016*arch-(1-v)*height
    x,y = (u-.326)*.511,z-4.083
    r = np.hypot(x/.115,y/.151)
    rays = np.arctan2(y,x)
    light = .81-.9*(y/.15)+.09*np.cos(37*rays)+.055*np.sin(71*rays)
    amber = mix(rgb('77320e'),'ffb00e',light)
    amber = mix(amber,'ffdf4f',wash(r,.753,.176)*wash(y,-.104,.065))
    amber = mix(amber,'47200f',np.clip(13*(r-.804),0,1))
    white = mix(rgb('fff4d8'),'c38964',.58*wash(v,.98,.27)+.4*wash(u,.029,.21))
    painted = mix(amber,'150e13',np.clip(28*(1-np.hypot(x/.039,(y-.026)/.114)),0,1))
    painted += (white-painted)*np.clip(33*(r-1),0,1)[...,None]
    painted = mix(painted,'421c19',.55*wash(v,1,.208))
    painted = mix(painted,'fffdea',np.clip(85*(.018-np.hypot(x-.039,y-.029)),0,1))
    painted = mix(painted,'fff8c0',wash(x,-.047,.008)*wash(y,-.068,.011)*.89)
    install('gaze',painted)


def eye(s,surface):
    def fit(u,v,rim=0):
        arc = sin(pi*u)**.46
        a = .146+.891*u+rim*.04*(2*u-1)
        z = 4.131+.088*u+.016*arc-(1-v)*(.198*arc+.004)+rim*.014*(2*v-1)
        depth = .011+arc*(.014+.021*sin(pi*v))-.007*rim
        return surface(s*a,z,depth)

    for name,rim in [('black',1),('gaze',0)]:
        verts,uvs,faces = [],[],[]
        for i in range(37):
            for j in range(13):
                u,v = i/36,j/12
                verts.append(fit(u,v,rim))
                uvs.append((u,v))
                if i*j:
                    k = i*13+j
                    faces.append((k-14,k-1,k,k-13))
        obj = shape(FACE,HEAD,name,verts,faces)
        if obj.data.polygons[len(faces)//2].normal.x<0:
            obj.data.flip_normals()
        if not rim:
            unwrap(obj,lambda v:uvs[v.index])
    # Taper the ends into the fur. A slight lift at the temple gives the smirk.
    path = [(*surface(.098*s,4.151,.003),.09)]
    for i in range(17):
        u = i/16
        pt = fit(u,1)
        path.append((pt[0],pt[1],pt[2]+.01,.55+.64*sin(pi*u)**.58))
    path.extend([(*surface(1.134*s,4.235,.014),.51),(*surface(1.291*s,4.264,.007),.012)])
    line(FACE,HEAD,'black',path,.027,12)
    line(FACE,HEAD,'black',[(*surface(s*a,z,.011),r) for a,z,r in
         [(.967,4.214,.75),(1.092,4.218,.61),(1.208,4.242,.003)]],.023)
