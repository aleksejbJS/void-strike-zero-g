"""Report evaluated mesh contacts for the exported action."""
from pathlib import Path
import bpy
import numpy as np
from pack_check import verify_mount


def checks():
    file = Path(__file__).resolve().parents[2]/'art/human-live/Human.blend'
    bpy.ops.wm.open_mainfile(filepath=str(file))
    scene = bpy.context.scene
    deps = bpy.context.evaluated_depsgraph_get()
    meshes = [o for o in scene.objects if o.type=='MESH']
    print('frame | boots R L | knees R L | elbows R L | waist | lowest')
    rig = bpy.data.objects['Human']
    parts = {obj['slot']:obj for obj in rig.children}
    for obj in meshes:
        if not any(layer.active_render for layer in obj.data.uv_layers):
            raise ValueError(f'Missing render UVs on {obj.name}')
    for image in bpy.data.images:
        if image.name.startswith('Human •') and not image.packed_file:
            raise ValueError(f'Unpacked texture {image.name}')
    previous = None
    worst = (1,0)
    largest = (0,0,'')
    for f in range(1,239):
        scene.frame_set(f)
        verify_mount(parts,deps,f,'03 • Harness')
        points = {b.name:b.head.copy() for b in rig.pose.bones}
        if previous:
            largest = max(largest,max(((p-previous[n]).length,f,n) for n,p in points.items()))
        previous = points
        lowest = (99,'')
        marks = {}
        for o in meshes:
            m = o.evaluated_get(deps).data
            xyz = np.empty(len(m.vertices)*3,dtype=np.float32)
            m.vertices.foreach_get('co',xyz)
            x,y,z = xyz.reshape(-1,3).T
            lowest = min((z.min().item(),o.name[:4]),lowest)
            key = o.name[:2]
            if key in ['06','07']:
                marks[key] = [z[y<0].min(),z[y>0].min()]
            if key=='Hu':
                mask = np.array([v.co.z>3 and abs(v.co.y)>.80 for v in o.data.vertices])
                marks[key] = [z[mask&(y<0)].min(),z[mask&(y>0)].min()]
            if key=='04':
                marks[key] = [z.min()]
        if f in (1,44,105,119,173,238):
            contacts = list(marks['06'])
            if f in (44,173):
                contacts.append(marks['07'][0])
            if f in (105,119):
                contacts.extend(marks['07']+marks['Hu'])
            if max(abs(delta) for delta in contacts)>.012:
                raise ValueError(f'Contact missing at {f} {contacts}')
        worst = min(worst,(lowest[0],f))
        if f in (1,32,43,44,75,85,94,100,104,105,106,119,135,196,238):
            print(f,' '.join(' '.join(f'{v:6.3f}' for v in marks[k]) for k in ['06','07','Hu','04']),lowest[1],round(lowest[0],3))
    print('Lowest point and frame',worst,'Largest step',largest)
    if worst[0]<-.015 or largest[0]>.4:
        raise ValueError('Ground or transition tolerance exceeded')


if __name__ == '__main__':
    checks()
