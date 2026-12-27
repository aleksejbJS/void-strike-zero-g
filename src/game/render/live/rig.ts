import { Bone, Object3D, Quaternion, Vector3 } from 'three';

export type Rig = Record<string, Bone>;
export const up = new Vector3(0, 1, 0);
export const normal = new Vector3(0, 0, 1);
export const point = (b: Object3D) => b.getWorldPosition(new Vector3());
const rotation = (b: Object3D) => b.getWorldQuaternion(new Quaternion());

export function collectBones(root: Object3D): Rig {
    const bones: Rig = {};
    root.traverse(node => {
        if (node instanceof Bone) bones[node.name] = node as Bone;
    });
    for (const key of ['Hips', 'Pack', 'Head', 'Weapon', 'Arm', 'Forearm', 'Palm', 'Thigh', 'Calf', 'Foot']) {
        for (const side of ['Hips', 'Pack', 'Head', 'Weapon'].includes(key) ? [''] : ['L', 'R']) {
            if (!bones[key + side]) throw Error('Missing combat bone ' + key + side);
        }
    }
    return bones;
}

// Preserve each sculpt's original roll while changing a joint in world space.
export function rotateWorld(bone: Bone, change: Quaternion) {
    if (!bone.parent) throw Error('Detached joint ' + bone.name);
    const q = change.clone().multiply(rotation(bone));
    bone.quaternion.copy(rotation(bone.parent).invert().multiply(q));
    bone.updateWorldMatrix(false, true);
}

export function moveWorld(bone: Bone, target: Vector3) {
    if (!bone.parent) throw Error('Detached joint ' + bone.name);
    bone.position.copy(bone.parent.worldToLocal(target.clone()));
    bone.updateWorldMatrix(false, true);
}

export function axis(bone: Bone) {
    return up.clone().applyQuaternion(rotation(bone));
}

// Two spheres meet on a circle. Project the preferred knee/elbow direction onto it.
export function hinge(start: Vector3, end: Vector3, pole: Vector3, a: number, b: number) {
    const d = end.clone().sub(start);
    const length = Math.max(0.001, d.length());
    d.normalize();
    const along = Math.max(0, Math.min(length, (length * length + a * a - b * b) / (2 * length)));
    const radius = Math.sqrt(Math.max(0, a * a - along * along));
    const bend = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    return start.clone().addScaledVector(d, along).addScaledVector(bend, radius);
}

export function bend(upper: Bone, lower: Bone, cap: Bone | undefined, end: Vector3, joint: Vector3) {
    const start = point(upper);
    const first = new Quaternion().setFromUnitVectors(axis(upper), joint.clone().sub(start).normalize());
    const second = new Quaternion().setFromUnitVectors(axis(lower), end.clone().sub(joint).normalize());
    const relative = second.clone().multiply(first.clone().invert());
    rotateWorld(upper, first);
    rotateWorld(lower, relative);
    if (cap) rotateWorld(cap, new Quaternion().slerp(relative, 0.5));
    return second;
}
