"""Evaluate the actual deformed mesh at every authored frame."""
import bpy
import numpy as np
from pack_check import verify_mount


def verify(rig,spec):
    scene = bpy.context.scene
    deps = bpy.context.evaluated_depsgraph_get()
    low = (1,0,'')
    largest = (0,0,'')
    previous = None
    samples = []
    parts = {obj['slot']:obj for obj in rig.children}
    for frame in range(1,239):
        scene.frame_set(frame)
        verify_mount(parts,deps,frame)
        points = {b.name:b.head.copy() for b in rig.pose.bones}
        if previous:
            largest = max(largest,max(((p-previous[n]).length,frame,n) for n,p in points.items()))
        previous = points
        marks = {}
        for o in rig.children:
            mesh = o.evaluated_get(deps).data
            xyz = np.empty(len(mesh.vertices)*3,dtype=np.float32)
            mesh.vertices.foreach_get('co',xyz)
            x,y,z = xyz.reshape(-1,3).T
            if not np.isfinite(xyz).all():
                raise ValueError((frame,o.name))
            low = min(low,(float(z.min()),frame,o.name))
            if o.name[:2] in ('06','07'):
                marks[o.name[:2]] = [float(z[y<0].min()),float(z[y>0].min())]
        if frame in (1,44,105,119,173,238):
            contacts = marks['06'][:]
            if frame in (44,173):
                contacts.append(marks['07'][0])
            if frame in (105,119):
                contacts.extend(marks['07'])
            samples.extend(contacts)
            print(frame,'contacts',np.round(contacts,4),'elbows',
                  [round(points['Forearm.'+s].z,3) for s in ('R','L')],flush=True)
    scene.frame_set(1)
    print('Clearance',low,'Largest step',largest,flush=True)
    if low[0]<-.016 or largest[0]>.46 or max(abs(x) for x in samples)>.017:
        raise ValueError(f'Check support or trajectory of {spec.__name__}')
