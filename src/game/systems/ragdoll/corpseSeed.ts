// Puts a fresh corpse into the pose its fighter died in: the last one shown on screen, or the stance it had.
// Pure math on the corpse data.

import type { Vector2, WeaponType } from '../../../types';
import type { BodyId } from '../../build/bodyTypes';
import { RIG_SCALE } from '../../render/fighter/fighterPose';
import { CROUCH_HEIGHT, PRONE_HEIGHT } from '../stance';
import { Corpse, CorpsePointId, rigPointsOf } from './corpseBody';
import { HINGES, hingeBend } from './corpseHinge';
import type { Joints, LastPose } from './lastPose';

/** A bone pointing at the camera has almost no length on screen; the links need some to stay stable. */
const MIN_LINK = 3;
/** A fighter drawn farther than this from where it died (a teleport) starts where it died. */
const MAX_LAG = 120;

const distance = (a: Vector2, b: Vector2) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Moves every point of `c` to `joints` around `feet`, at rest. The bones take the lengths they have there. A joint
 * limit tighter than the pose starts at the pose, and a knee or elbow shown bent the wrong way starts loose:
 * a limit enforced at once would throw the body about.
 */
export const seedFromJoints = (c: Corpse, feet: Vector2, joints: Joints): void => {
    for (const id of Object.keys(c.points) as CorpsePointId[]) {
        const x = feet.x + joints[id].x, y = feet.y + joints[id].y;
        Object.assign(c.points[id], { x, y, px: x, py: y });
    }
    for (const link of c.links) {
        const start = distance(c.points[link.a], c.points[link.b]);
        link.len = link.min ? Math.min(link.len, start) : Math.max(MIN_LINK, start);
    }
    c.slack = new Set(HINGES.filter(h => hingeBend(c, h) < 0).map(h => h[1]));
};

/**
 * Seeds `c` with the pose its fighter was last shown in and gives how far from `died` the body starts (online,
 * fighters are drawn a little behind); undefined (and `c` untouched) when that pose has a broken number.
 */
export const seedFromPose = (c: Corpse, pose: LastPose, died: Vector2): Vector2 | undefined => {
    const joints = pose.joints();
    if (![pose.feet, ...Object.values(joints)].every(p => Number.isFinite(p.x) && Number.isFinite(p.y))) return undefined;
    c.facing = pose.facing;
    const feet = distance(pose.feet, died) <= MAX_LAG ? pose.feet : died;
    seedFromJoints(c, feet, joints);
    c.shown = pose.shown;
    return { x: feet.x - died.x, y: feet.y - died.y };
};

/** Seeds `c` with the stance a fighter of this height was in; a standing (or unknown) one is left as it is. */
export const seedFromStance = (c: Corpse, height: number, feet: Vector2, weapon?: WeaponType, body?: BodyId): void => {
    const state = height === CROUCH_HEIGHT ? 'crouch' : height === PRONE_HEIGHT ? 'prone' : undefined;
    if (!state) return;
    const rig = rigPointsOf(weapon, body, state);
    const joints = Object.fromEntries(Object.entries(rig).map(([id, p]) =>
        [id, { x: c.facing * RIG_SCALE * p.x, y: RIG_SCALE * p.y }])) as Joints;
    seedFromJoints(c, feet, joints);
};
