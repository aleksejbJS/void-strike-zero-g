// When a body counts as lying at rest, so its last 3D picture can stand in for it.

import type { Corpse } from '../../systems/ragdoll/corpseBody';

/** A body whose every point stayed within this (world units; lying bodies always creep a little)... */
const STILL = 0.5;
/** ...for this many ticks lies at rest. */
const REST_TICKS = 30;
/** A body at rest moves again once a point is this far from where it came to rest: creep alone must not wake it often. */
const WAKE = 1;

/** Where the points were when the body last moved, its age then, and whether it lay at rest when last asked. */
export interface RestWatch { restAt?: number[]; restSince?: number; resting?: boolean }

/** Is the corpse moving, or not at rest for long enough yet? Asked every frame: it keeps count in `watch`. */
export const isMoving = (watch: RestWatch, c: Corpse): boolean => {
    const { restAt } = watch;
    const at = Object.values(c.points).flatMap(p => [p.x, p.y]);
    const limit = watch.resting ? WAKE : STILL;
    if (!restAt || at.some((n, i) => Math.abs(n - restAt[i]) >= limit)) {
        watch.restAt = at;
        watch.restSince = c.age;
    }
    watch.resting = c.age - (watch.restSince ?? c.age) >= REST_TICKS;
    return !watch.resting;
};
