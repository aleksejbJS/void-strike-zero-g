// A dead body goes limp: legs folded under it slide out until the hip lies down. Without this many bodies
// come to rest kneeling or on all fours, propped up by the joint limits. Pure math on the corpse data.

import type { Corpse, CorpsePoint, CorpsePointId } from './corpseBody';
import { kick } from './corpseKick';

/** Ages in ticks: first the fall itself plays out, and in the end the body has to come to rest. */
const FROM = 20, UNTIL = 240;
/** Push per tick on each leg point on the ground (units per tick) while the hip is well up. */
const PUSH = 0.5;
/** A hip this much above the lowest leg point lies; the push grows to full over the next FULL_OVER units. */
const LYING = 6, FULL_OVER = 10;

const LEGS: readonly CorpsePointId[] = ['knF', 'knB', 'anF', 'anB'];

/** Pushes the legs of a whole body away from its chest, and the trunk the other way; `landed`: its points on the ground. */
export const slump = (c: Corpse, landed: ReadonlySet<CorpsePoint>): void => {
    if ((c.kind !== 'fall' && c.kind !== 'thrown') || c.age < FROM || c.age > UNTIL) return;
    const legs = LEGS.map(id => c.points[id]);
    if (!legs.some(p => landed.has(p))) return;
    const { hip, neck } = c.points;
    const raised = Math.min(1, (Math.max(...legs.map(p => p.y)) - hip.y - LYING) / FULL_OVER);
    if (raised <= 0) return;
    const push = (hip.x >= neck.x ? PUSH : -PUSH) * raised;
    // Only the points on the ground slide: pushing a free shin as well makes the body kick out like a mule
    for (const p of legs) if (landed.has(p)) kick(p, push, 0);
    kick(hip, -push, 0);
    kick(neck, -push, 0);
};
