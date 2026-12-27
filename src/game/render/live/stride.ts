import { Quaternion, Vector3 } from 'three';
import type { FighterFrame } from '../fighter/fighterView';
import { bend, hinge, normal, point, Rig, rotateWorld } from './rig';

// Clip time is driven by stance, never by wall time alone. Each fighter has its own cursor.
export interface Step {
    frame: number;
    now: number;
}
export function transition(previous: Step | undefined, state: FighterFrame['pose']['state'], now: number): Step {
    const goal = state === 'prone' ? 105 : state === 'crouch' ? 44 : 1;
    if (!previous || now < previous.now || now - previous.now > 300) return { frame: goal, now };
    const delta = goal - previous.frame;
    const change = Math.min(Math.abs(delta), (now - previous.now) * 0.54);
    return { frame: previous.frame + Math.sign(delta) * change, now };
}

export function stanceAt(frame: number) {
    const down = Math.min(1, Math.max(0, (frame - 14) / 30));
    const flat = Math.min(1, Math.max(0, (frame - 68) / 37));
    return { origin: -3 * down - 12 * flat, scale: 14.5 - 2.45 * down + 0.55 * flat, down, flat };
}

// The simulation changes height immediately. Carry the visible grips and flash with
// the chest for the short interval while the skeleton is still changing stance.
export function carryWeapon(f: FighterFrame, frame: number): FighterFrame {
    const { down, flat } = stanceAt(frame);
    const kneel = down - Number(f.pose.state === 'crouch' || f.pose.state === 'prone');
    const prone = flat - Number(f.pose.state === 'prone');
    if (!kneel && !prone) return f;
    const { x, y } = f.pose.gunTopLeft;
    const gunTopLeft = { x: x + kneel * 1.5 - prone * 7, y: y + kneel * 21 + prone * 12 };
    return { ...f, pose: { ...f.pose, gunTopLeft } };
}

export function stride(rig: Rig, f: FighterFrame, frame: number) {
    const { state } = f.pose;
    const run = state === 'run',
        walking = run || state === 'walk';
    const air = state === 'fly' || state === 'fall';
    const phase = f.phase ?? 0;
    if (rig.Tail0)
        rotateWorld(
            rig.Tail0,
            new Quaternion().setFromAxisAngle(normal, -0.07 * Math.sin(f.parts.tailWave) - 0.1 * (air ? 1 : 0))
        );
    if (frame > 14) {
        if (state === 'prone' && frame >= 102) {
            for (const side of ['R', 'L']) {
                const wiggle = (side === 'R' ? 1 : -1) * Math.sin(phase);
                rotateWorld(rig['Calf' + side], new Quaternion().setFromAxisAngle(normal, -0.1 * (1 + wiggle)));
            }
        }
        return;
    }
    if (!walking && !air) {
        const spine = rig.Spine ?? rig.Piston;
        spine.position.y += (f.pose.lift || 0) * 0.06;
        spine.updateWorldMatrix(false, true);
        return;
    }
    const bob = Math.abs(Math.cos(phase)) * (run ? 0.095 : 0.045);
    if (walking) rig.Hips.position.y -= bob;
    rig.Hips.updateWorldMatrix(false, true);
    const lean = air ? 0.065 : (run ? 0.108 : 0.045) * (f.direction ?? 1);
    rotateWorld(rig.Spine ?? rig.Piston, new Quaternion().setFromAxisAngle(normal, -lean));
    for (const side of ['R', 'L']) {
        const a = rig['Thigh' + side],
            b = rig['Calf' + side],
            foot = rig['Foot' + side];
        const start = point(a),
            middle = point(b),
            dest = point(foot);
        const thigh = start.distanceTo(middle),
            calf = middle.distanceTo(dest);
        const sign = side === 'R' ? 1 : -1;
        const lift = Math.max(0, Math.cos(phase) * (f.direction ?? 1) * sign);
        if (air) {
            dest.x = sign > 0 ? -0.66 : 0.42;
            dest.y += sign > 0 ? 0.19 : state === 'fly' ? 0.55 : 0.39;
        } else {
            dest.x = sign * Math.sin(phase) * (run ? 0.75 : 0.46);
            dest.y += bob + lift * (run ? 0.46 : 0.23);
        }
        const offset = dest.clone().sub(start);
        if (offset.length() > thigh + calf - 0.002) {
            dest.x =
                start.x +
                Math.sign(offset.x) *
                    Math.sqrt(Math.max(0, (thigh + calf - 0.002) ** 2 - offset.y ** 2 - offset.z ** 2));
        }
        const knee = hinge(start, dest, new Vector3(1, 0, 0), thigh, calf);
        const change = bend(a, b, rig['Knee' + side], dest, knee);
        const pitch = air ? (sign > 0 ? -0.56 : -0.16) : -lift * (run ? 0.36 : 0.14);
        const correction = new Quaternion().setFromAxisAngle(normal, pitch).multiply(change.invert());
        rotateWorld(foot, correction);
        if (rig['Cuff' + side]) rotateWorld(rig['Cuff' + side], new Quaternion().slerp(correction, 0.5));
    }
}
