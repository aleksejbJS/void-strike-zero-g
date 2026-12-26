import { describe, expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import { GameMode, MapId, Team } from '../../../../types';
import { createMockPlayer } from '../../../../test/mocks';
import { createRoomState } from '../../../net/roomSetup';
import { spawnSmoke } from '../../../systems/smoke';
import { LAST_STOP_WIDTH, LAST_STOP_PLATFORMS } from '../../../data/lastStop/layout';
import { layerFrame } from './atmosphere';
import { createLighting, supportAt } from '../surfaceLighting';
import { vents } from './serviceBay';

vi.mock('../bakedTextures', async () => {
    const { Texture } = await import('pixi.js');
    return { bakedTexture: () => Texture.WHITE };
});
vi.mock('../canvasKit', () => ({
    makeCanvas: () => ({
        canvas: {}, ctx: { createRadialGradient: () => ({ addColorStop: vi.fn() }), fillRect: vi.fn() },
    }),
}));

describe('Last Stop depth layers', () => {
    it.each([650, 1440, 1774, 2400, 4800, 5300])('covers both camera limits at width %i', width => {
        const half = Math.min(LAST_STOP_WIDTH, width) / 2;
        for (const x of [half, LAST_STOP_WIDTH / 2, LAST_STOP_WIDTH - half]) {
            for (const [speed, min] of [[.2, 2510], [.64, 3600]]) {
                const frame = layerFrame(x, width, speed, min);
                expect(frame.x).toBeLessThanOrEqual(x - half + .001);
                expect(frame.x + frame.width).toBeGreaterThanOrEqual(x + half - .001);
            }
        }
    });

    it('never draws the animated rotors across real platforms', () => {
        for (const { x, y } of vents) {
            const overlap = LAST_STOP_PLATFORMS.filter(p =>
                x + 28 > p.x && x - 28 < p.x + p.w && y + 28 > p.y && y - 28 < p.y + p.h);
            expect(overlap).toEqual([]);
        }
    });
});

describe('surface lighting', () => {
    it('finds the pavement below a fighter and leaves open shafts dark', () => {
        const { platforms } = createRoomState(GameMode.DEATHMATCH, MapId.LAST_STOP);
        expect(supportAt(platforms, 800, 1133.08, 85)?.y).toBe(1133);
        expect(supportAt(platforms, 800, 1000, 85)).toBeUndefined();
        for (const x of [430, 2400, 4350]) expect(supportAt(platforms, x, 1133, 85)).toBeUndefined();
    });

    it('follows shot changes across clocks, clears old light and hides shadows in smoke', () => {
        const layer = new Container();
        const update = createLighting(layer);
        const state = createRoomState(GameMode.DEATHMATCH, MapId.LAST_STOP);
        const p = createMockPlayer('test', Team.NONE);
        p.pos = { x: 800, y: 1133 };
        state.players.push(p);
        const count = (now: number) => {
            update(state, now, p.pos, 1600, 900);
            return layer.children.filter(child => child.visible).length;
        };
        expect(count(1000)).toBe(1);
        p.lastFired = 123456;
        expect(count(1010)).toBe(2);
        expect(count(1200)).toBe(1);
        spawnSmoke(state, p.pos, 1250);
        expect(count(1300)).toBe(0);
        layer.destroy({ children: true });
    });
});
