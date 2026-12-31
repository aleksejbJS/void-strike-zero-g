import type { Graphics } from 'pixi.js';
import type { FighterLook } from '../fighter/fighterLook';
import type { FighterPose } from '../fighter/fighterPose';
import { drawStump, stumpTip } from '../fighter/fighterStump';

/** What is left of a leg the railgun took: a bloody stump, or a robot's broken strut. */
export const drawLostLeg = (g: Graphics, pose: FighterPose, look: FighterLook): void => {
    if (look.build.body !== 'robot') { drawStump(g, pose, look); return; }
    const tip = stumpTip(pose);
    g.moveTo(pose.hip.x, pose.hip.y).lineTo(tip.x, tip.y).stroke({ width: 5, color: 0x514539 });
    g.circle(tip.x, tip.y, 2).fill(0xffaa26);
};
