"""Layer enamel over brass and steel and burnish the edges of leather goods."""
from math import atan2, tau
import numpy as np
from paint import field, mix, rgb, wash, grid, install


def patina():
    u,v = grid(512,512)
    grain = field(u,v,347,412,40)
    paint = field(u,v,31,37,11)
    nick = field(u,v,146,153,23)
    broad = field(u,v,9,10,8)
    base = mix(rgb('69101a'),'ef3119',.61+.21*paint+.24*broad+.095*grain+.077*nick)
    perimeter = np.minimum.reduce([u,1-u,v,1-v])
    scratch = np.zeros_like(u)
    rng = np.random.default_rng(16)
    for _ in range(35):
        x,y = rng.random(2)
        slope = rng.uniform(-1.6,1.6)
        dx = u-x
        scratch += wash(v-y-slope*dx,0,.0018)*wash(dx,0,rng.uniform(.012,.065))
    damage = .54*paint+.31*nick+.24*grain+.15*broad+.9*scratch
    damage += .44*wash(perimeter,.047,.052)
    base = mix(base,'70211c',np.clip(14*(damage-.414),0,1))
    base = mix(base,'ffc276',np.clip(22*(damage-.494),0,1))
    base = mix(base,'6e6564',np.clip(32*(damage-.574),0,1))
    install('red',base)
    base = mix(rgb('542719'),'bb6730',.46+.31*broad+.17*paint+.132*grain+.16*nick)
    base = mix(base,'de9e54',scratch*.67+wash(perimeter,.079,.03)*.42)
    base = mix(base,'3b1a13',wash(perimeter,.057,.014)*.92)
    base = mix(base,'f4b65f',wash(perimeter,.089,.009)*np.clip(np.sin(141*(u+v))*3,0,1))
    install('hide',base)
    base = mix(rgb('522713'),'df9d42',.58+.22*broad+.12*paint+.164*grain+.21*nick)
    install('leather',base*.67)
    install('gold',base*1.35)
    base = mix(rgb('17232e'),'73848a',.48+.24*nick+.17*grain+.23*broad)
    install('steel',mix(base,'c3a780',scratch*.64+np.clip(damage-.53,0,1)))


def map_surface(obj,key):
    if obj.name.startswith(('visor_', 'helmet_')):
        from gear_paint import PAINTED
        if key not in PAINTED:
            return
    elif key not in ('red','hide','leather','gold','steel'):
        return
    points = np.array([v.co[:] for v in obj.data.vertices])
    extent = np.ptp(points,axis=0)
    # Map the dominant side and top faces separately so the weave wraps the bevels.
    local = (points-points.min(axis=0))/np.maximum(.00001,extent)
    uv = obj.data.uv_layers.active or obj.data.uv_layers.new(name='SurfaceUV')
    if key=='red' and not obj.name.startswith('helmet_'):
        center = (points.min(axis=0)+points.max(axis=0))/2
        for f in obj.data.polygons:
            coords = []
            for j in f.loop_indices:
                idx = obj.data.loops[j].vertex_index
                x,y,_ = points[idx]-center
                coords.append((atan2(y,x)/tau+.5,local[idx,2]))
            seam = max(u for u,v in coords)-min(u for u,v in coords)>.5
            for j,(u,v) in zip(f.loop_indices,coords):
                if seam and u<.5:
                    u += 1
                uv.data[j].uv = u*(2.4 if extent[2]<.5 else 1.65),v
        return
    for f in obj.data.polygons:
        axes = [0,2]
        if abs(f.normal.z)>.85 and key!='red':
            axes = [0,1]
        elif abs(f.normal.x)>.85 and key!='red':
            axes = [1,2]
        for j in f.loop_indices:
            p = local[obj.data.loops[j].vertex_index]
            uv.data[j].uv = p[axes[0]],p[axes[1]]
