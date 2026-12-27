import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const made: { preload: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> }[] = [];
let load: () => Promise<void> = () => Promise.resolve();
vi.mock('../../../game/render/live/batch', () => ({
    createBatch: () => {
        const batch = { preload: vi.fn(() => load()), dispose: vi.fn() };
        made.push(batch);
        return batch;
    },
}));

const network = (connection: object | undefined) =>
    Object.defineProperty(navigator, 'connection', { value: connection, configurable: true });

describe('openPreviewFighters', () => {
    let open: typeof import('./previewFighters').openPreviewFighters;
    beforeEach(async () => {
        vi.resetModules();
        made.length = 0;
        load = () => Promise.resolve();
        vi.stubGlobal('WebGL2RenderingContext', class {});
        ({ openPreviewFighters: open } = await import('./previewFighters'));
        await import('../../../game/render/live/batch');
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        network(undefined);
    });

    it('reuses one batch across mode switches and frees it after the last preview closes', async () => {
        const first = open(['human']);
        await first.ready;
        first.release();
        const second = open(['robot']);
        await second.ready;
        await vi.advanceTimersByTimeAsync(10_000);
        expect(made).toHaveLength(1);
        expect(second.batch()).toBe(made[0]);
        expect(made[0].dispose).not.toHaveBeenCalled();
        second.release();
        second.release(); // a second release must not count twice
        await vi.advanceTimersByTimeAsync(10_000);
        expect(made[0].dispose).toHaveBeenCalledTimes(1);
    });

    it('lets the scene start illustrated when the models are slow', async () => {
        load = () => new Promise(() => {});
        const fighters = open(['cat']);
        await vi.advanceTimersByTimeAsync(2500);
        await fighters.ready;
        expect(fighters.batch()).toBe(made[0]); // still there, so the fighters turn 3D once loaded
    });

    it('downloads nothing on a slow or metered connection', async () => {
        for (const connection of [{ saveData: true }, { effectiveType: '3g' }]) {
            network(connection);
            const fighters = open(['human']);
            await fighters.ready;
            expect(fighters.batch()).toBeNull();
        }
        expect(made).toHaveLength(0);
    });
});
