import { describe, it, expect } from 'vitest';
import { GameMode } from '../../../types';
import { createMockState } from '../../../test/mocks';
import { createCorpse } from './corpseBody';
import { forgetPose, freshPose, Joints, LastPose, POSE_FRESH_MS, rememberPose } from './lastPose';

const joints = (): Joints => {
    const c = createCorpse({ x: 0, y: 0, facing: 1, kind: 'fall' });
    return Object.fromEntries(Object.entries(c.points).map(([id, p]) => [id, { x: p.x, y: p.y }])) as Joints;
};
const pose = (at: number): LastPose => ({ joints: joints(), feet: { x: 5, y: 6 }, facing: 1, at });

describe('lastPose', () => {
    it('gives back the pose of that fighter in that game only', () => {
        const game = createMockState(GameMode.DEATHMATCH), other = createMockState(GameMode.DEATHMATCH);
        const p = pose(1000);
        rememberPose(game, 'a', p);
        expect(freshPose(game, 'a', 1010)).toBe(p);
        expect(freshPose(game, 'b', 1010)).toBeUndefined();
        expect(freshPose(other, 'a', 1010)).toBeUndefined();
    });

    it('a pose older than 150 ms is not used', () => {
        const game = createMockState(GameMode.DEATHMATCH);
        rememberPose(game, 'a', pose(1000));
        expect(POSE_FRESH_MS).toBe(150);
        expect(freshPose(game, 'a', 1150)).toBeDefined();
        expect(freshPose(game, 'a', 1151)).toBeUndefined();
    });

    it('a forgotten pose is gone', () => {
        const game = createMockState(GameMode.DEATHMATCH);
        rememberPose(game, 'a', pose(1000));
        forgetPose(game, 'a');
        expect(freshPose(game, 'a', 1000)).toBeUndefined();
    });

    it('a pose with a broken joint is not remembered, and the older one is dropped', () => {
        const game = createMockState(GameMode.DEATHMATCH);
        rememberPose(game, 'a', pose(1000));
        const broken = pose(1008);
        broken.joints.head.x = NaN;
        rememberPose(game, 'a', broken);
        expect(freshPose(game, 'a', 1008)).toBeUndefined();
    });
});
