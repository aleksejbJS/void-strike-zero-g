import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyPicture } from './restPictures';

afterEach(() => { vi.restoreAllMocks(); });

describe('copyPicture', () => {
    const area = { x: 264, y: 272, w: 264, h: 272 };

    it('copies that part of the canvas into a picture of its own', () => {
        const drawImage = vi.fn();
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as never);
        const stage = document.createElement('canvas');
        const picture = copyPicture(stage, area);
        expect(drawImage).toHaveBeenCalledWith(stage, 264, 272, 264, 272, 0, 0, 264, 272);
        expect([picture.width, picture.height]).toEqual([264, 272]);
        expect(copyPicture(stage, area).source).not.toBe(picture.source);
    });

    it('says so when the browser gives no 2D canvas', () => {
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
        expect(() => copyPicture(document.createElement('canvas'), area)).toThrow(/2D canvas/);
    });
});
