"""Sculpted ear shells with a rounded rim and recessed, brushed lining."""
import numpy as np
from forms import shape
from kit import PALETTE,HEAD,HAT
from paint import grid,rgb,field,mix,wash,install,unwrap


def ear_map():
    PALETTE['earFur'] = 'ae958c'
    u,v = grid(256,384)
    grain = field(u,v,182,32,49)
    color = mix(rgb('f99c86'),'922e38',.16+.63*v+.12*grain)
    color = mix(color,'421c23',np.clip(64*(v+.022*grain-.579),0,1))
    color = mix(color,'f0d7b6',np.clip(65*(v+.012*grain-.658),0,1))
    color = mix(color,'998581',np.clip(38*(v+.014*grain-.763),0,1))
    color = mix(color,'42323b',.79*wash(v,.926,.075))
    install('earFur',color*(1+.133*grain)[...,None])


def ear(s):
    # Horizontal coordinates run from the crown toward the outside of each ear.
    outline = [(-.287,4.257),(-.239,4.436),(-.148,4.594),(-.015,4.763),
               (.16,4.882),(.23,4.929),(.267,4.964),(.272,4.907),
               (.292,4.782),(.323,4.611),(.321,4.453),(.278,4.319),
               (.168,4.208),(.035,4.162),(-.173,4.15)]
    n = len(outline)
    rings = [(.013,.029,.01),(.35,.052,.273),(.685,.117,.562),(.726,.127,.609),
             (.774,.14,.692),(.865,.129,.743),(.962,.092,.806),
             (1,.038,.876),(.93,-.044,.958),(.648,-.119,.978),(.041,-.146,.987)]

    def local(horizontal,z,d):
        lift = min(1,max(0,(z-4.46)/.51))
        d *= 1-.908*lift**1.5
        return (-.199-(.32-.159*lift)*horizontal+.95*d,
                s*(.416+.956*horizontal+.312*d+.042*lift),z)

    verts,faces,uvs = [],[],[]
    for i,(r,d,v) in enumerate(rings):
        for j,(a,h) in enumerate(outline):
            t = .058+r*(a-.058)
            z = 4.528+r*(h-4.528)
            verts.append(local(t,z,d*.832-.046*(z-4.42)))
            uvs.append((.477+t*1.41,v))
            if i:
                k,l = i*n+j,i*n+(j+1)%n
                faces.append((k-n,l-n,l,k))
    faces.extend((tuple(range(n)),tuple(range(len(verts)-n,len(verts)))))
    shell = shape(HAT,HEAD,'earFur',verts,faces)
    unwrap(shell,lambda v:uvs[v.index])
    # A single jagged tuft follows the inside lip, with no loose spike meshes.
    edge = [(-.162,4.333),(-.084,4.456),(.101,4.531),(.034,4.451),(.195,4.493),
            (.076,4.378),(.223,4.412),(.095,4.297),(-.063,4.284)]
    for key,scale,depth in [('stripe',1,.126),('tabby',.747,.136)]:
        points = [local((a+.031)*scale-.031,4.326+(z-4.326)*scale,depth) for a,z in edge]
        points.append(local(.006,4.36,depth+.009))
        shapes = [(i,(i+1)%len(edge),len(edge)) for i in range(len(edge))]
        tuft = shape(HAT,HEAD,key,points,shapes)
        if tuft.data.polygons[0].normal.x<0:
            tuft.data.flip_normals()
