"""Ringed tail mesh and nine-joint follow-through."""
from math import sin,cos,pi
from kit import loft
from paint import unwrap
from cat_coat import tail_map
from kinematics import project,turn

TAIL = '12 • Tail'
LENGTH = .257
BASE = (-.279,.117,2.073)


def tail(rig):
    for i in range(9):
        x,y,z = BASE
        rig.add('Tail'+str(i),(x-i*LENGTH,y,z),(x-(i+1)*LENGTH,y,z),'Tail'+str(i-1) if i else 'Hips')
    tail_map()
    rings = []
    for j in range(55):
        t = j/6
        r = (.109+.088*sin(t*.246))*min(1,((9-t)*1.71+.0002)**.5)
        rings.append((x-t*LENGTH,y,z,r,r))
    obj = loft(TAIL,None,'rings',rings,16,axis=0)
    unwrap(obj,lambda v:(.005+.99*(v.index//16)/54,.5+(v.co.z-z)*2.44))
    groups = [obj.vertex_groups.new(name='Tail'+str(i)) for i in range(9)]
    for v in obj.data.vertices:
        t = max(0,min(8,(v.index//16)/6-.5))
        i = min(7,int(t))
        groups[i].add([v.index],1+i-t,'REPLACE')
        groups[i+1].add([v.index],t-i,'REPLACE')


def swish(g,frame,low,hip):
    start = project(g['Hips'][0],g['Hips'][1],(BASE[0],BASE[1],BASE[2]-hip))
    for i,(high,flat) in enumerate(zip((-32,-26,-13,13,39,68,95,115,131),(2,9,13,21,32,39,32,14,-13))):
        phase = 6*pi*(frame-1)/237-i*.433
        a = high+(flat-high)*low+(5+i*.77)*sin(phase)
        r = turn(-9-31*low+7*cos(phase),'Z')@turn(a)
        g['Tail'+str(i)] = start,r
        start = project(start,r,(-LENGTH,0,0))
