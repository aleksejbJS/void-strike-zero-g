"""Verify the evaluated jetpack against the full set of equipped meshes."""
from mathutils.bvhtree import BVHTree


def guide_surface(harness,deps):
    mesh = harness.evaluated_get(deps).data
    flags = mesh.attributes.get('MountGuide')
    if flags is None:
        raise ValueError('Missing mount guide faces')
    faces = [tuple(f.vertices) for f in mesh.polygons if flags.data[f.index].value]
    return BVHTree.FromPolygons([v.co[:] for v in mesh.vertices],faces)


def verify_mount(parts,deps,frame,harness='03 • Kit'):
    # All parts use the same local armature space.
    pack = parts['08 • Jetpack']
    if 'Pack' not in pack.vertex_groups:
        raise ValueError('Missing Pack attachment')
    tanks = BVHTree.FromObject(pack,deps)
    guides = guide_surface(parts[harness],deps)
    if not tanks.overlap(guides):
        raise ValueError(f'Jetpack lost harness contact on frame {frame}')
    for slot,obj in parts.items():
        if obj==pack or slot==harness:
            continue
        surface = BVHTree.FromObject(obj,deps,epsilon=.003)
        if tanks.overlap(surface):
            raise ValueError(f'Jetpack intersects {slot} on frame {frame}')
        if slot.startswith(('01','02','04','12','Scarf','Antenna')) and guides.overlap(surface):
            raise ValueError(f'Mount guide intersects {slot} on frame {frame}')
