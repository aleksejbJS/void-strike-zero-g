// Reads the corpse's points off a posed 3D skeleton, so a body can fall from the pose on screen.

import { Vector3 } from 'three';
import type { Object3D } from 'three';
import type { Team, Vector2 } from '../../../types';
import type { CorpsePointId } from '../../systems/ragdoll/corpseBody';
import type { Joints } from '../../systems/ragdoll/lastPose';
import { FLIP_CENTER_PX } from '../fighter/fighterFlipPlacement';
import { RIG_SCALE } from '../fighter/fighterPose';
import type { FighterFrame } from '../fighter/fighterView';
import type { Basis } from './poser';
import type { Rig } from './rig';

/** What it takes to pose the model again exactly as it was last drawn (LastPose.shown). */
export interface ShownFighter { frame: FighterFrame; step: number; team: Team }

/** The Head bone sits at the base of the skull; the corpse's head point is the middle of the head, this much higher (rig units). */
const HEAD_MIDDLE = 8;

/** Rig sides of the corpse's limbs. The rig's right leg is the back one: it is the leg a railgun wound takes. */
export const ARM_SIDE = { F: 'R', B: 'L' } as const;
export const LEG_SIDE = { F: 'L', B: 'R' } as const;

// Posing keeps every bone's world matrix up to date (rotateWorld, moveWorld), so nothing is recomputed here
const at = (b: Object3D) => new Vector3().setFromMatrixPosition(b.matrixWorld);
const axis = (b: Object3D) => new Vector3().setFromMatrixColumn(b.matrixWorld, 1).normalize();

/** The rig's joints one by one, in rig units: facing right, y down, feet on 0, before the mirror and the flip. */
export const jointReader = (rig: Rig, basis: Basis) => {
    const flat = (p: Vector3): Vector2 => ({ x: basis.origin + p.x * basis.scale, y: -p.y * basis.scale });
    // The wrist: the forearm is as long as the upper arm (see aim)
    const hand = (side: string) => {
        const lower = rig['Forearm' + side], elbow = at(lower);
        return flat(axis(lower).multiplyScalar(at(rig['Arm' + side]).distanceTo(elbow)).add(elbow));
    };
    const read = {
        hip: () => flat(at(rig.Hips)),
        neck: () => flat(at(rig.Neck)),
        head: () => flat(axis(rig.Head).multiplyScalar(HEAD_MIDDLE / basis.scale).add(at(rig.Head))),
        shF: () => flat(at(rig['Arm' + ARM_SIDE.F])), elF: () => flat(at(rig['Forearm' + ARM_SIDE.F])), haF: () => hand(ARM_SIDE.F),
        shB: () => flat(at(rig['Arm' + ARM_SIDE.B])), elB: () => flat(at(rig['Forearm' + ARM_SIDE.B])), haB: () => hand(ARM_SIDE.B),
        knF: () => flat(at(rig['Calf' + LEG_SIDE.F])), anF: () => flat(at(rig['Foot' + LEG_SIDE.F])),
        knB: () => flat(at(rig['Calf' + LEG_SIDE.B])), anB: () => flat(at(rig['Foot' + LEG_SIDE.B])),
    };
    return (id: keyof typeof read): Vector2 => read[id]();
};
export type JointReader = ReturnType<typeof jointReader>;

/** Every corpse point of the posed rig, and the two ends of the gun `f` holds. */
export const rigJoints = (rig: Rig, f: FighterFrame, basis: Basis): Joints => {
    const read = jointReader(rig, basis);
    const { gunTopLeft, gunAngle } = f.pose;
    return {
        hip: read('hip'), neck: read('neck'), head: read('head'),
        shF: read('shF'), elF: read('elF'), haF: read('haF'), shB: read('shB'), elB: read('elB'), haB: read('haB'),
        knF: read('knF'), anF: read('anF'), knB: read('knB'), anB: read('anB'),
        gunA: { ...gunTopLeft },
        gunB: { x: gunTopLeft.x + Math.cos(gunAngle) * f.grip.length, y: gunTopLeft.y + Math.sin(gunAngle) * f.grip.length },
    };
};

/** Rig points where they are on screen, relative to the feet: mirrored, scaled, lifted by a hop, turned by a flip (all but the gun). */
export const shownJoints = (rig: Joints, f: FighterFrame): Joints => {
    const angle = f.flipAngle ?? 0, cos = Math.cos(angle), sin = Math.sin(angle), hop = f.hop ?? 0;
    const place = ([id, p]: [string, Vector2]): [CorpsePointId, Vector2] => {
        const x = p.x * f.facing * RIG_SCALE, y = p.y * RIG_SCALE;
        const name = id as CorpsePointId;
        if (name === 'gunA' || name === 'gunB') return [name, { x, y: y - hop }];
        const up = y + FLIP_CENTER_PX;
        return [name, { x: x * cos - up * sin, y: x * sin + up * cos - FLIP_CENTER_PX - hop }];
    };
    return Object.fromEntries(Object.entries(rig).map(place)) as Joints;
};
