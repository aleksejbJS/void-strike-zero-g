// Still pictures of bodies: one that came to rest keeps its last 3D picture and costs no 3D drawing.

import { Texture } from 'pixi.js';

export interface Area { x: number; y: number; w: number; h: number }

/** A copy of `area` of the 3D canvas (top-left origin). The caller owns it: destroy(true) frees it. */
export const copyPicture = (stage: HTMLCanvasElement, { x, y, w, h }: Area): Texture => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d');
    if (!context) throw Error('No 2D canvas for the picture of a body');
    context.drawImage(stage, x, y, w, h, 0, 0, w, h);
    return Texture.from(canvas, true); // not in Pixi's cache: every body has its own
};
