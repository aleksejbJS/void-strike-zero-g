// A dead fighter's 3D picture in the world, with the stump and the fuel tank that are drawn flat under it.

import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Vector2 } from '../../../types';
import { WeaponType } from '../../../types';
import type { Corpse } from '../../systems/ragdoll/corpseBody';
import { RIG_SCALE } from '../fighter/fighterPose';
import type { FighterPose } from '../fighter/fighterPose';
import { drawFuelTank } from '../fighter/fuelTankBack';
import { poseFromCorpse, rigPoints } from '../ragdoll/corpsePose';
import { lookOfCorpse } from '../ragdollView';
import { drawLostLeg } from './lostLeg';

export interface CorpseSprite {
    root: Container; // at the corpse's hip, in rig units
    under: Graphics;
    body: Sprite;
    still?: Texture; // its own copy of its last picture, while it is not drawn in 3D
    neck: Vector2;   // hip → neck when the picture was made: its middle and its angle
}

/** The flat drawings expect the hip this far up the spine from the skeleton's (rig units). */
const HIP_ABOVE = 5;

export const createCorpseSprite = (): CorpseSprite => {
    const root = new Container();
    root.label = 'corpse3D';
    const under = new Graphics(), body = new Sprite();
    body.anchor.set(0.5);
    body.scale.set(0.5); // the 3D canvas has two pixels per unit
    root.addChild(under, body);
    const view: CorpseSprite = { root, under, body, neck: { x: 0, y: -1 } };
    root.once('destroyed', () => freeStill(view));
    return view;
};

const freeStill = (v: CorpseSprite) => {
    v.still?.destroy(true);
    v.still = undefined;
};

/** The corpse's pose with the hip where the flat drawings have it. */
const flatPose = (c: Corpse): FighterPose => {
    const { pose } = poseFromCorpse(c);
    return { ...pose, hip: { x: Math.sin(pose.lean) * HIP_ABOVE, y: -Math.cos(pose.lean) * HIP_ABOVE } };
};

const drawUnder = (g: Graphics, c: Corpse) => {
    g.clear();
    const tank = c.weapon === WeaponType.FLAMETHROWER || c.tankId !== undefined;
    if (!tank && !c.oneLeg) return;
    const pose = flatPose(c);
    if (c.oneLeg) drawLostLeg(g, pose, lookOfCorpse(c.colors));
    if (tank) drawFuelTank(g, pose);
};

const place = (v: CorpseSprite, c: Corpse) => {
    v.root.position.set(c.points.hip.x, c.points.hip.y);
    v.root.scale.set(c.facing * RIG_SCALE, RIG_SCALE);
    drawUnder(v.under, c);
};

/** Shows a picture just drawn for the corpse as it lies now (see corpseTile: centred between hip and neck). */
export const showCorpse = (v: CorpseSprite, c: Corpse, image: Texture): void => {
    v.neck = rigPoints(c).neck;
    v.body.texture = image;
    v.body.position.set(v.neck.x / 2, v.neck.y / 2);
    v.body.rotation = 0;
    freeStill(v);
    place(v, c);
};

/** From now on the corpse shows `still`, a copy of its last picture; the view owns and frees it. */
export const keepStill = (v: CorpseSprite, still: Texture): void => {
    v.body.texture = still;
    freeStill(v);
    v.still = still;
};

/** Carries the kept picture along: it moves with the hip and turns with the torso. */
export const carryStill = (v: CorpseSprite, c: Corpse): void => {
    const { neck } = rigPoints(c);
    const turn = Math.atan2(neck.y, neck.x) - Math.atan2(v.neck.y, v.neck.x);
    const cos = Math.cos(turn), sin = Math.sin(turn), x = v.neck.x / 2, y = v.neck.y / 2;
    v.body.rotation = turn;
    v.body.position.set(x * cos - y * sin, x * sin + y * cos);
    place(v, c);
};
