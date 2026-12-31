// The tempo of a body: how fast its time runs. A slower one flies the same arcs, only longer, so it looks heavier.

import type { Corpse } from './corpseBody';

/** Ticks (0.1 s) in which a fresh body eases from full speed to its tempo, so nobody stops short at death. */
const EASE_TICKS = 12;

/** How much of a tick passes for the body in this tick: 1 is real time. */
export const tickShare = (c: Corpse): number => {
    const tempo = c.tempo ?? 1;
    return tempo + (1 - tempo) * Math.max(0, 1 - c.age / EASE_TICKS);
};
