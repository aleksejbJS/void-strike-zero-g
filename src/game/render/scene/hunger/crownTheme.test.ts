import { afterEach, describe, expect, it, vi } from 'vitest';
import { HUNGER_MIN_ZONE } from '../../../../hungerConstants';
import { viewportOf } from '../../viewport';
import { ARENA_AD_PLACES } from '../themes/arenaTheme';
import { crownImages, stadiumFrame } from './assets';
import { crownTheme } from './crownTheme';
import { finale } from './show';

describe('Crown Dome', () => {
    it.each([[844, 390], [1600, 900], [1920, 1200], [3440, 1440], [5120, 1440]])(
        'keeps the dome edges outside the viewport at %i × %i',
        (width, height) => {
            const { w, h } = viewportOf(width, height);
            for (const x of [-3000, 500, 950, 6000]) {
                let previous = 0;
                for (const y of [-2000, -870, -150, 1000, 1400]) {
                    const frame = stadiumFrame(x, y, w, h);
                    expect(frame.top).toBeLessThan(previous);
                    expect(frame.left).toBeLessThan(0);
                    expect(frame.left + frame.sx * 1600).toBeGreaterThan(w);
                    expect(frame.top + frame.sy * 1580).toBeGreaterThan(h);
                    previous = frame.top;
                }
            }
        },
    );

    it('puts the perch against the glass and the ring against the stands', () => {
        const roof = stadiumFrame(950, -870, 1600, 900);
        expect((420 - roof.top) / roof.sy).toBeLessThan(550);
        const flight = stadiumFrame(950, -550, 1600, 900);
        expect(flight.rise).toBe(1);
        expect(-flight.top / flight.sy).toBeLessThan(55);
        const ring = stadiumFrame(500, 1000, 1600, 900);
        expect((650 - ring.top) / ring.sy).toBeGreaterThan(1200);
    });

    it('ramps the light with the shrinking zone and resets between rounds', () => {
        expect(finale(8200)).toBe(0);
        expect(finale(3400)).toBe(.5);
        expect(finale(HUNGER_MIN_ZONE)).toBe(1);
        expect(finale()).toBe(0);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('falls back on malformed models and shares the next load between preview and match', async () => {
        let width = 512;
        const paths: string[] = [];
        vi.stubGlobal('Image', class {
            width = width;
            height = 1024;
            onload?: () => void;
            set src(url: string) {
                paths.push(url);
                this.onload?.();
            }
        });
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        expect(await crownImages.load()).toBeUndefined();
        expect(warn).toHaveBeenCalledOnce();
        expect(crownImages.current()).toBeUndefined();
        width = 1536;
        const retry = crownImages.load();
        expect(crownImages.load()).toBe(retry);
        const art = await retry;
        if (!art) throw new Error('Missing Crown Dome artwork after retry');
        expect(paths).toHaveLength(6);
        const theme = crownTheme(art);
        expect(theme.adPlaces).toEqual(ARENA_AD_PLACES);
        expect(theme.midOccluders).toBeUndefined();
    });
});
