import { describe, expect, it, vi } from 'vitest';
import type { Texture } from 'pixi.js';
import { createVisualCache, resetVisualCache, VisualCache } from './visualCache';

const view = () => ({ clear: vi.fn() });

describe('visual cache', () => {
    it('picks the flame quality from the device', () => {
        expect(createVisualCache(true).flameQuality).toBe('medium');
        expect(createVisualCache(false).flameQuality).toBe('high');
    });

    it('reset clears every effect view, forgets every entity and keeps the textures', () => {
        const cache = createVisualCache(false);
        const views = { projectileView: view(), particleView: view(), flameFx: view(), beamView: view(), smokeView: view(), coverView: view() };
        Object.assign(cache, views);
        const texture = {} as Texture;
        cache.textures = { crate: texture };
        for (const map of [cache.players, cache.pickups, cache.decals, cache.floatingTexts, cache.corpses] as Map<string, unknown>[]) {
            map.set('x', {});
        }

        resetVisualCache(cache);

        for (const [key, v] of Object.entries(views)) {
            expect(v.clear, key).toHaveBeenCalledOnce();
            expect(cache[key as keyof VisualCache], key).toBeNull();
        }
        expect([cache.players, cache.pickups, cache.decals, cache.floatingTexts, cache.corpses].map(m => m.size)).toEqual([0, 0, 0, 0, 0]);
        expect(cache.textures.crate).toBe(texture);
    });
});
