import { beforeAll, describe, expect, it } from 'vitest';
import type { Entity, Vector2 } from '../../../types';
import { Team } from '../../../types';
import { BODY_IDS } from '../../build/bodyTypes';
import { createCorpse } from '../../systems/ragdoll/corpseBody';
import type { CorpsePointId } from '../../systems/ragdoll/corpseBody';
import { seedFromJoints } from '../../systems/ragdoll/corpseSeed';
import type { Joints } from '../../systems/ragdoll/lastPose';
import { rigPoints } from '../ragdoll/corpsePose';
import { RIG_SCALE } from '../fighter/fighterPose';
import type { FighterFrame } from '../fighter/fighterView';
import { rigJoints, shownJoints } from './joints';
import type { ShownFighter } from './joints';
import { createPoser } from './poser';
import { point } from './rig';
import { frameFor, loadSkeleton } from './skeletonTestKit';
import { carryWeapon } from './stride';

const BODY_POINTS: CorpsePointId[] = ['hip', 'neck', 'head', 'shF', 'elF', 'haF', 'shB', 'elB', 'haB', 'knF', 'anF', 'knB', 'anB'];
const distance = (a: Vector2, b: Vector2) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a: Vector2, b: Vector2) => Math.atan2(b.y - a.y, b.x - a.x);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

interface Case { extra?: Partial<Entity>; aim?: number; step?: number; frame?: Partial<FighterFrame> }
const CASES: Record<string, Case> = {
    idle: {},
    run: { extra: { vel: { x: 6, y: 0 } } },
    fly: { extra: { isGrounded: false, jetpackOn: true, vel: { x: 4, y: -5 } }, aim: -0.8 },
    crouch: { extra: { isCrouching: true, height: 45 }, step: 44 },
    'half way down': { extra: { isProne: true, height: 26 }, step: 60 },
    prone: { extra: { isProne: true, height: 26 }, step: 105 },
    'half a flip': { extra: { isGrounded: false, vel: { x: 3, y: -4 } }, frame: { flipAngle: 2.6 } },
    'facing left, aiming up': { aim: Math.PI + 1 },
};

describe.each(BODY_IDS)('the skeleton of a dead %s', id => {
    let poser: ReturnType<typeof createPoser>;
    beforeAll(async () => {
        const { scene, animations } = await loadSkeleton(id);
        poser = createPoser(scene, animations[0]);
    });

    const shownAs = ({ extra, aim, step = 1, frame }: Case): ShownFighter =>
        ({ frame: carryWeapon({ ...frameFor(id, extra, aim), ...frame }, step), step, team: Team.NONE });
    const living = (s: ShownFighter) => rigJoints(poser.rig, s.frame, poser.pose(s.frame, s.step));
    /** A corpse seeded from the shown pose, exactly as the game does it. */
    const corpseOf = (s: ShownFighter) => {
        const c = createCorpse({ x: 500, y: 300, facing: s.frame.facing < 0 ? -1 : 1, kind: 'fall' });
        seedFromJoints(c, { x: 500, y: 300 }, shownJoints(living(s), s.frame));
        return c;
    };
    /** The rig's joints around its hip once it is posed as the corpse. */
    const dead = (s: ShownFighter, target: Joints) => {
        const j = rigJoints(poser.rig, s.frame, poser.corpse(s.frame, s.step, target));
        return Object.fromEntries(BODY_POINTS.map(p => [p, { x: j[p].x - j.hip.x, y: j[p].y - j.hip.y }])) as Joints;
    };

    it.each(Object.keys(CASES))('the first corpse frame is the last living frame: %s', name => {
        const s = shownAs(CASES[name]);
        const before = rigPoints(corpseOf(s));
        const after = dead(s, before);
        for (const p of BODY_POINTS) expect(distance(after[p], before[p]) * RIG_SCALE, p).toBeLessThan(1);
    });

    it('follows a body turned upside down with its limbs thrown about', () => {
        const s = shownAs(CASES.run);
        const target = rigPoints(corpseOf(s));
        const turn = (p: Vector2, a: number) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });
        for (const p of BODY_POINTS) target[p] = turn(target[p], 2.4);
        target.haF = { x: target.elF.x + 5, y: target.elF.y - 9 };
        target.anB = { x: target.knB.x - 9, y: target.knB.y + 6 };
        const after = dead(s, target);
        const segments: [CorpsePointId, CorpsePointId][] = [['hip', 'neck'], ['neck', 'head'], ['shF', 'elF'], ['elF', 'haF'],
            ['shB', 'elB'], ['elB', 'haB'], ['hip', 'knF'], ['knF', 'anF'], ['hip', 'knB'], ['knB', 'anB']];
        for (const [a, b] of segments) {
            expect(Math.abs(wrap(angle(after[a], after[b]) - angle(target[a], target[b]))), `${a}-${b}`).toBeLessThan(0.02);
        }
    });

    it('keeps bone lengths, and the palms on their forearms', () => {
        const s = shownAs(CASES.idle);
        const target = rigPoints(corpseOf(s));
        target.haF = { x: target.elF.x - 9, y: target.elF.y - 9 };
        target.haB = { x: target.elB.x - 9, y: target.elB.y + 3 };
        const { rig } = poser;
        const measure = () => ['L', 'R'].map(side => ({
            arm: point(rig['Arm' + side]).distanceTo(point(rig['Forearm' + side])),
            leg: point(rig['Calf' + side]).distanceTo(point(rig['Foot' + side])),
            palm: rig['Forearm' + side].worldToLocal(point(rig['Palm' + side])),
        }));
        poser.pose(s.frame, s.step);
        const before = measure();
        poser.corpse(s.frame, s.step, target);
        measure().forEach((after, i) => {
            expect(after.arm).toBeCloseTo(before[i].arm, 4);
            expect(after.leg).toBeCloseTo(before[i].leg, 4);
            expect(after.palm.distanceTo(before[i].palm)).toBeLessThan(1e-4);
        });
    });

    it('drawing a corpse does not change the next living pose', () => {
        const s = shownAs(CASES.idle), other = shownAs(CASES.run);
        const before = living(s);
        const palm = point(poser.rig.PalmR);
        poser.corpse(other.frame, other.step, rigPoints(corpseOf(shownAs(CASES.prone))));
        const again = living(s);
        for (const p of BODY_POINTS) expect(distance(again[p], before[p])).toBeLessThan(1e-6);
        expect(point(poser.rig.PalmR).distanceTo(palm)).toBeLessThan(1e-6);
    });

    it('a limb pointing at the camera is left alone', () => {
        const s = shownAs(CASES.idle);
        const target = rigPoints(corpseOf(s));
        target.elF = { ...target.shF };
        target.haF = { ...target.shF };
        for (const p of Object.values(dead(s, target))) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    });
});
