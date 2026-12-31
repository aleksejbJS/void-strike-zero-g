// Makes a posed 3D skeleton follow a corpse's points. Every segment only turns in the picture plane, so its
// depth, its sculpted roll and its length on screen stay as they were when the fighter was last alive.

import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Bone } from 'three';
import type { Vector2 } from '../../../types';
import type { Joints } from '../../systems/ragdoll/lastPose';
import { ARM_SIDE, LEG_SIDE } from './joints';
import { normal, rotateWorld } from './rig';
import type { Rig } from './rig';

/** A segment shorter than this on screen (rig units) points at the camera and has no direction to turn to. */
const MIN_SEGMENT = 0.5;

/** Turns `bone` by `angle` in the picture plane (rig units have y down, the skeleton y up). */
const turn = (bone: Bone, angle: number) => rotateWorld(bone, new Quaternion().setFromAxisAngle(normal, -angle));

/** The angle that brings the segment a → b onto c → d; 0 when either is too short to have a direction. */
const between = (a: Vector2, b: Vector2, c: Vector2, d: Vector2): number => {
    const x = b.x - a.x, y = b.y - a.y, u = d.x - c.x, v = d.y - c.y;
    if (Math.hypot(x, y) < MIN_SEGMENT || Math.hypot(u, v) < MIN_SEGMENT) return 0;
    return Math.atan2(x * v - y * u, x * u + y * v);
};

/** Where a palm sits on its forearm: it hangs from the weapon in the rig, so it has to be carried along. */
const palmHold = (rig: Rig, side: string) => {
    const palm = rig['Palm' + side], forearm = rig['Forearm' + side];
    const held = new Matrix4().copy(forearm.matrixWorld).invert().multiply(palm.matrixWorld);
    return () => {
        if (!palm.parent) throw Error('Detached joint ' + palm.name);
        new Matrix4().copy(palm.parent.matrixWorld).invert().multiply(forearm.matrixWorld).multiply(held)
            .decompose(palm.position, palm.quaternion, new Vector3()); // no scale: the clip does not restore it
        palm.updateWorldMatrix(false, true);
    };
};

/**
 * Turns the rig, posed as the fighter was last shown, onto `target` (rig units, facing right, y down), parents
 * first. `read` gives the rig's joints as they are now.
 */
export const poseCorpseRig = (rig: Rig, target: Joints, read: () => Joints): void => {
    const palms = ['L', 'R'].map(side => palmHold(rig, side));
    let now = read();
    turn(rig.Hips, between(now.hip, now.neck, target.hip, target.neck));
    now = read();
    turn(rig.Neck, between(now.neck, now.head, target.neck, target.head));
    for (const s of ['F', 'B'] as const) {
        const limbs = [
            { bones: ['Thigh', 'Calf', 'Knee'], side: LEG_SIDE[s], points: ['hip', `kn${s}`, `an${s}`] },
            { bones: ['Arm', 'Forearm', 'Elbow'], side: ARM_SIDE[s], points: [`sh${s}`, `el${s}`, `ha${s}`] },
        ] as const;
        for (const { bones, side, points: [root, joint, end] } of limbs) {
            const [upper, lower, cap] = bones.map(name => rig[name + side] as Bone | undefined);
            if (!upper || !lower) throw Error('Missing limb ' + bones[0] + side);
            now = read();
            turn(upper, between(now[root], now[joint], target[root], target[joint]));
            now = read();
            const bend = between(now[joint], now[end], target[joint], target[end]);
            turn(lower, bend);
            if (cap) turn(cap, bend / 2); // a knee or elbow pad sits halfway into the bend
        }
    }
    palms.forEach(place => place());
};
