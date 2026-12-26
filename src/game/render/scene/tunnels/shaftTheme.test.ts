import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameMode, MapId } from '../../../../types';
import { getPlatforms } from '../../../data/level';
import { viewportOf } from '../../viewport';
import { MINE_AD_PLACES } from '../themes/mineTheme';
import { shaftImages } from './assets';
import { drillMount } from './drill';
import { caveFrame, shaftTheme } from './shaftTheme';

describe('Shaft 07', () => {
    it('mounts one rotating cutter fully inside the solid block, behind the intersecting walkway', () => {
        const platforms = getPlatforms(GameMode.DEATHMATCH, MapId.TUNNELS);
        const hosts = platforms.filter(p => drillMount(p));
        expect(hosts).toHaveLength(1);
        const [p] = hosts;
        const mount = drillMount(p);
        if (!mount) throw new Error('Missing cutter');
        const { x, y, radius } = mount;
        expect(Math.min(x, p.w - x, y, p.h - y)).toBeGreaterThan(radius);
        const crossing = platforms.find(q => q.y > p.y && q.y < p.y + p.h && q.x < p.x && q.w > p.w);
        if (!crossing) throw new Error('Missing crossing');
        expect(platforms.indexOf(crossing)).toBeGreaterThan(platforms.indexOf(p));
        expect(crossing.y).toBeGreaterThan(p.y + y - radius);
        expect(crossing.y + crossing.h).toBeLessThan(p.y + y);
    });

    it.each([[844, 390], [1600, 900], [1920, 1200], [3440, 1440], [5120, 1440]])(
        'covers the camera at %i × %i with no wraparound',
        (width, height) => {
            const { w, h } = viewportOf(width, height);
            for (const x of [-2000, 660, 2490, 4000]) for (const y of [-1000, 369, 420, 900]) {
                const frame = caveFrame(x, y, w, h);
                expect(frame.left).toBeLessThan(0);
                expect(frame.top).toBeLessThan(0);
                expect(frame.left + frame.sx * 2048).toBeGreaterThan(w);
                expect(frame.top + frame.sy * 1152).toBeGreaterThan(h);
            }
        },
    );

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('retries incomplete artwork and keeps all ad places without the legacy pipe mask', async () => {
        let offline = true;
        const paths: string[] = [];
        vi.stubGlobal('Image', class {
            width = 1536;
            height = 1024;
            onload?: () => void;
            onerror?: () => void;
            set src(path: string) {
                paths.push(path);
                if (path.endsWith('strata.webp')) this.height = this.width;
                if (offline && path.endsWith('portal.webp')) this.onerror?.();
                else this.onload?.();
            }
        });
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        expect(await shaftImages.load()).toBeUndefined();
        expect(warn).toHaveBeenCalledOnce();
        expect(shaftImages.current()).toBeUndefined();
        offline = false;
        const retry = shaftImages.load();
        expect(shaftImages.load()).toBe(retry);
        const art = await retry;
        if (!art) throw new Error('No art after retry');
        expect(paths).toHaveLength(8);
        expect(shaftImages.current()).toBe(art);
        const theme = shaftTheme(art);
        expect(theme.adPlaces).toEqual(MINE_AD_PLACES);
        expect(theme.midOccluders).toBeUndefined();
    });
});
