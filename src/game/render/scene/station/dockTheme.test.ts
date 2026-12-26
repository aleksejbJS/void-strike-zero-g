import { afterEach, describe, expect, it, vi } from 'vitest';
import { orbitFrame } from './dockTheme';
import { dockArt, loadDock } from './assets';
import { viewportOf } from '../../viewport';

describe('Orbital Dock panorama', () => {
    it.each([[844, 390], [1600, 900], [1920, 1200], [3440, 1440], [5120, 1440]])(
        'keeps one continuous horizon at %i by %i',
        (width, height) => {
            const { w, h } = viewportOf(width, height);
            for (const x of [-2000, 690, 4000]) for (const y of [-1000, 604, 900]) {
                for (const t of [0, 32, 98]) {
                    const { left, sx, top, sy } = orbitFrame(x, y, w, h, t);
                    expect(left).toBeLessThan(0);
                    expect(left + 2048 * sx).toBeGreaterThan(w);
                    expect(top).toBeLessThan(0);
                    // The hull is opaque below the bottom row of observation windows.
                    expect(top + 1024 * sy).toBeGreaterThan(Math.min(h, h / 2 - .35 * y + 139));
                }
            }
        },
    );

    it('shows the sunrise above the high deck in the reference view', () => {
        const { left, top } = orbitFrame(690, 604, 1600, 900, 0);
        const sun = { x: left + 1575, y: top + 314 };
        expect(sun.x).toBeGreaterThan(1150);
        expect(sun.x).toBeLessThan(1290);
        expect(sun.y).toBeGreaterThan(24);
        expect(sun.y).toBeLessThan(96);
    });
});

describe('Orbital Dock art', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('shares in-flight work, falls back on a bad sheet and lets the next round retry', async () => {
        let width = 32;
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
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        const first = loadDock();
        expect(loadDock()).toBe(first);
        expect(await first).toBeUndefined();
        expect(dockArt()).toBeUndefined();
        expect(warning).toHaveBeenCalledOnce();
        width = 1536;
        const next = await loadDock();
        expect(next?.props.width).toBe(1536);
        expect(dockArt()).toBe(next);
        expect(await loadDock()).toBe(next);
        expect(paths).toHaveLength(6);
    });
});
