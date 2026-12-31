// How bodies end up after a plain shot, from the real skeletons: lying down, never sitting or kneeling.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BODY_IDS } from '../../build/bodyTypes';
import { presetBuild } from '../../build/buildPresets';
import { createCorpse } from '../../systems/ragdoll/corpseBody';
import { launchCorpse } from '../../systems/ragdoll/corpseLaunch';
import { seedFromJoints } from '../../systems/ragdoll/corpseSeed';
import { stepCorpse } from '../../systems/ragdoll/corpseStep';
import { CROUCH_HEIGHT, PRONE_HEIGHT } from '../../systems/stance';
import { rigJoints, shownJoints } from './joints';
import { createPoser } from './poser';
import { frameFor, loadSkeleton } from './skeletonTestKit';

const FLOOR = { id: 'floor', x: -2000, y: 500, w: 4000, h: 40, color: '#000' };
const FEET = { x: 0, y: 500 };
/** A lying hip or neck is lower than this over the floor (standing: about 35 and 55, on all fours: 18 to 23). */
const LYING = 17;

afterEach(() => { vi.restoreAllMocks(); });

describe.each(BODY_IDS)('a shot %s', id => {
    it.each([
        ['standing', {}], ['crouching', { isCrouching: true, height: CROUCH_HEIGHT }], ['prone', { isProne: true, height: PRONE_HEIGHT }],
    ])('%s ends lying, shot from the front or in the back', async (_, stance) => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const { scene, animations } = await loadSkeleton(id);
        const poser = createPoser(scene, animations[0]);
        const up: string[] = [];
        for (const aim of [-0.4, 0, 0.4]) for (const x of [60, -60]) {
            const f = frameFor(id, stance, aim);
            const parts = { head: '#fff', torso: '#fff', arm: '#fff', leg: '#fff', build: { ...presetBuild('base-human'), body: id } };
            const c = createCorpse({ ...FEET, facing: 1, kind: 'fall', parts });
            seedFromJoints(c, FEET, shownJoints(rigJoints(poser.rig, f, poser.pose(f, 1)), f));
            launchCorpse(c, { x, y: 460 }, { x: 0, y: 0 }, false);
            for (let t = 0; t < 420; t++) stepCorpse(c, [FLOOR]);
            const hip = FEET.y - c.points.hip.y, neck = FEET.y - c.points.neck.y;
            if (hip > LYING || neck > LYING * 1.5) up.push(`aim ${aim}, shot from ${x}: hip ${hip.toFixed(0)}, neck ${neck.toFixed(0)}`);
        }
        expect(up).toEqual([]);
    });
});
