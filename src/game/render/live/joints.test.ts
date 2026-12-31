import { Container, Texture } from 'pixi.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockPlayer, createMockState } from '../../../test/mocks';
import { GameMode, Team } from '../../../types';
import type { Vector2 } from '../../../types';
import { BODY_IDS } from '../../build/bodyTypes';
import type { BodyId } from '../../build/bodyTypes';
import { freshPose } from '../../systems/ragdoll/lastPose';
import type { Joints } from '../../systems/ragdoll/lastPose';
import type { FighterFrame } from '../fighter/fighterView';
import { RIG_SCALE } from '../fighter/fighterPose';
import { rigJoints, shownJoints } from './joints';
import { beginSharedCombatFrame, drawCombatant } from './layer';
import type { CombatBatch } from './layer';
import { createPoser } from './poser';
import { frameFor, loadSkeleton } from './skeletonTestKit';

vi.mock('../effects/glowTextures', async () => {
    const { Texture: Pixi } = await import('pixi.js');
    return { glowTexture: () => Pixi.WHITE };
});

const poserOf = async (id: BodyId) => {
    const { scene, animations } = await loadSkeleton(id);
    return createPoser(scene, animations[0]);
};
const jointsOf = async (id: BodyId, f: FighterFrame, step = 1) => {
    const poser = await poserOf(id);
    return rigJoints(poser.rig, f, poser.pose(f, step));
};
const near = (a: Vector2, b: Vector2) => Math.hypot(a.x - b.x, a.y - b.y);

describe.each(BODY_IDS)('joints of %s', id => {
    it('head is above the neck, the neck above the hip, ankles below the knees when standing', async () => {
        const j = await jointsOf(id, frameFor(id));
        expect(j.head.y).toBeLessThan(j.neck.y - 5);
        expect(j.neck.y).toBeLessThan(j.hip.y - 10);
        expect(j.hip.y).toBeLessThan(j.knF.y);
        expect(j.knF.y).toBeLessThan(j.anF.y);
        expect(j.knB.y).toBeLessThan(j.anB.y);
        expect(j.anF.y).toBeLessThan(0);
        expect(j.head.y).toBeGreaterThan(-75);
    });

    it('the hands are at the gun', async () => {
        const f = frameFor(id);
        const j = await jointsOf(id, f);
        const grip = { x: (j.gunA.x + j.gunB.x) / 2, y: (j.gunA.y + j.gunB.y) / 2 };
        expect(near(j.haF, grip)).toBeLessThan(f.grip.length);
        expect(near(j.gunA, j.gunB)).toBeCloseTo(f.grip.length);
    });
});

describe('shownJoints', () => {
    it('facing left mirrors every joint but keeps heights', async () => {
        const f = frameFor('human');
        const rig = await jointsOf('human', f);
        const right = shownJoints(rig, f), left = shownJoints(rig, { ...f, facing: -1 });
        for (const id of Object.keys(rig) as (keyof Joints)[]) {
            expect(right[id].x).toBeCloseTo(rig[id].x * RIG_SCALE);
            expect(left[id].x).toBeCloseTo(-right[id].x);
            expect(left[id].y).toBeCloseTo(right[id].y);
        }
    });

    it('half a flip puts the head below the hip, but leaves the gun', async () => {
        const f = frameFor('human');
        const rig = await jointsOf('human', f);
        const still = shownJoints(rig, f), flipped = shownJoints(rig, { ...f, flipAngle: Math.PI });
        expect(flipped.head.y).toBeGreaterThan(flipped.hip.y);
        expect(flipped.gunA).toEqual(still.gunA);
        // About the body's middle, 36 px above the feet
        expect((flipped.head.y + still.head.y) / 2).toBeCloseTo(-36);
    });

    it('a one-legged hop lifts every joint', async () => {
        const f = frameFor('human');
        const rig = await jointsOf('human', f);
        expect(shownJoints(rig, { ...f, hop: 5 }).hip.y).toBeCloseTo(shownJoints(rig, f).hip.y - 5);
    });
});

describe('drawCombatant remembers the pose', () => {
    const NOW = 5000;
    const draw = (image: boolean, setup: (c: Container) => void = () => undefined) => {
        const game = createMockState(GameMode.DEATHMATCH), p = createMockPlayer('a', Team.RED);
        p.pos = { x: 40, y: 90 };
        const layer = new Container(), c = new Container();
        c.addChild(new Container(), new Container());
        layer.addChild(c);
        setup(c);
        const joints = { hip: { x: 1, y: -30 } } as Joints;
        const batch = {
            begin: vi.fn(), dispose: vi.fn(),
            draw: (_c: Container, _id: BodyId, f: FighterFrame) =>
                (image ? { texture: Texture.WHITE, nozzle: { x: 0, y: 0 }, carried: f, joints: () => joints, step: 7 } : undefined),
        } as unknown as CombatBatch;
        beginSharedCombatFrame(layer, batch);
        const f = frameFor('human');
        drawCombatant(c, f, NOW, p, game, false);
        return { pose: freshPose(game, 'a', NOW), f };
    };
    beforeEach(() => { vi.restoreAllMocks(); });

    it('is remembered when the 3D picture was drawn', () => {
        const { pose, f } = draw(true);
        expect(pose).toMatchObject({ feet: { x: 40, y: 90 }, facing: 1, at: NOW, shown: { step: 7, team: Team.RED } });
        expect((pose!.shown as { frame: FighterFrame }).frame).toBe(f);
        expect(pose!.joints().hip.x).toBeCloseTo(RIG_SCALE);
    });

    it('is not remembered when it was not', () => {
        expect(draw(false).pose).toBeUndefined();
        expect(draw(true, c => { c.removeFromParent(); }).pose).toBeUndefined();
    });
});
