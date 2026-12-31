import type { CorpsePoint } from './corpseBody';

/** Add a velocity (units per tick) to a verlet point. */
export const kick = (p: CorpsePoint, vx: number, vy: number) => { p.px -= vx; p.py -= vy; };
