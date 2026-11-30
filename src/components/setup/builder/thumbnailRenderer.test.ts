import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// A fake Pixi app whose PNG encoding takes 600 ms per picture and whose renderer is gone once destroyed
const destroyed = vi.fn();
vi.mock('pixi.js', () => {
    class Application {
        renderer: { extract: { base64: () => Promise<string> } } | null = {
            extract: { base64: () => new Promise(resolve => setTimeout(() => resolve('data:png'), 600)) },
        };
        ticker = { stop: vi.fn() };
        init() { return Promise.resolve(); }
        destroy() { this.renderer = null; destroyed(); }
    }
    return { Application, Rectangle: class {}, Texture: class {} };
});
vi.mock('../../../game/systems/assets', () => ({ generateAssets: () => Promise.resolve({}) }));
vi.mock('./partThumbnails', () => ({ thumbnailBuilds: () => [{ id: 'a', build: {} }, { id: 'b', build: {} }, { id: 'c', build: {} }] }));
vi.mock('./thumbnailArt', () => ({ THUMB_SIZE: 64, thumbnailArt: () => ({ destroy: vi.fn() }) }));

const { acquireThumbnails, releaseThumbnails, renderThumbnails } = await import('./thumbnailRenderer');
const colors = { head: '#fff', torso: '#fff', arms: '#fff', legs: '#fff', jetpack: '#fff' };

beforeEach(() => { vi.useFakeTimers(); destroyed.mockClear(); });
afterEach(() => { vi.useRealTimers(); });

describe('thumbnail renderer', () => {
    it('finishes a render whose tile list left mid-way, then lets the renderer go', async () => {
        acquireThumbnails();
        const render = renderThumbnails('helmet' as never, {} as never, colors as never);
        releaseThumbnails(); // Start match: the setup screen unmounts while three pictures are still encoding

        await vi.advanceTimersByTimeAsync(1_900); // past the 1 s release delay, all three pictures done
        await expect(render).resolves.toEqual({ a: 'data:png', b: 'data:png', c: 'data:png' });
        expect(destroyed).not.toHaveBeenCalled(); // never torn down under a running render

        await vi.advanceTimersByTimeAsync(1_000);
        expect(destroyed).toHaveBeenCalledOnce(); // released a moment after the render ended
    });
});
