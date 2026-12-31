// How the 3D stage poses a corpse before turning its bones: as the fighter was last shown, or standing if it never was.

import { Team, WeaponType } from '../../../types';
import type { Corpse } from '../../systems/ragdoll/corpseBody';
import { solvePose } from '../fighter/fighterPose';
import { IDLE_PARTS } from '../fighter/parts/partMotionFrame';
import { gripPoints } from '../fighter/weaponGrips';
import type { ShownFighter } from '../live/joints';
import { lookOfCorpse } from '../ragdollView';

const GUN_ASPECT = 0.23; // as in corpseBody.ts
const made = new WeakMap<Corpse, ShownFighter>();

const standing = (c: Corpse): ShownFighter => {
    const weaponType = c.weapon ?? WeaponType.MACHINE_GUN, grip = gripPoints(weaponType, GUN_ASPECT);
    const look = lookOfCorpse(c.colors);
    const pose = solvePose({ state: 'idle', aim: 0, t: 0, phase: 0, moveDir: 1, recoil: 0, grip, body: look.build.body });
    return {
        frame: { pose, look, facing: c.facing, grip, weaponType, flame: false, flicker: 0, parts: IDLE_PARTS, muzzleFlash: 0, oneLeg: c.oneLeg },
        step: 1, team: c.team ?? Team.NONE,
    };
};

/** `shown` is written only by the 3D stage (layer.ts), so whatever is there is a ShownFighter. */
export const shownOf = (c: Corpse): ShownFighter => {
    let shown = (c.shown as ShownFighter | undefined) ?? made.get(c);
    if (!shown) made.set(c, shown = standing(c));
    return shown;
};
