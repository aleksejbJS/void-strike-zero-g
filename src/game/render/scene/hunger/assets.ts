import { mapImages } from '../mapImages';
import { makeCanvas } from '../canvasKit';

export interface CrownArt {
    bowl: HTMLImageElement;
    roof: HTMLImageElement;
    props: HTMLImageElement;
}

export const crownImages = mapImages('hunger', ['bowl', 'roof', 'props'], ([bowl, roof, props]): CrownArt => {
    if (props.width !== 1536 || props.height !== 1024) throw new Error('Invalid Crown Dome model atlas');
    return { bowl, roof, props };
});

const cells = {
    board: [0, 0, 896, 768],
    camera: [896, 0, 640, 384],
    bank: [896, 384, 640, 320],
    fascia: [0, 768, 896, 256],
    shoe: [896, 704, 320, 320],
    lamp: [1216, 704, 320, 320],
} as const;

export const drawModel = (ctx: CanvasRenderingContext2D, art: CrownArt, key: keyof typeof cells,
    x: number, y: number, w: number, h: number) => {
    const [sx, sy, sw, sh] = cells[key];
    ctx.drawImage(art.props, sx, sy, sw, sh, x, y, w, h);
};

// Scroll through one continuous section of the arena rather than switching scenes at a height threshold.
export const stadium = (art: CrownArt) => {
    const { canvas, ctx } = makeCanvas(1600, 1580);
    ctx.drawImage(art.roof, 0, 0, 1600, 900);
    const lower = makeCanvas(1600, 900);
    lower.ctx.drawImage(art.bowl, 0, 0, 1600, 900);
    lower.ctx.globalCompositeOperation = 'destination-in';
    const fade = lower.ctx.createLinearGradient(0, 0, 0, 206);
    fade.addColorStop(0, '#0000');
    fade.addColorStop(.54, '#0007');
    fade.addColorStop(1, '#000');
    lower.ctx.fillStyle = fade;
    lower.ctx.fillRect(0, 0, 1600, 900);
    ctx.drawImage(lower.canvas, 0, 680);
    return canvas;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const stadiumFrame = (x: number, y: number, w: number, h: number) => {
    const sx = w / 1460, sy = h / 879;
    const left = -(4 + 132 * clamp(.5 + (x - 700) / 10400)) * sx;
    // Show the skylight at the normal jetpack ceiling as well as in spectator views.
    const level = clamp((y + 550) / 1550);
    const descent = level * level * (3 - 2 * level);
    const top = -(23 + 100 * clamp((y + 940) / 2010) + 554 * descent) * sy;
    return { sx, sy, left, top, rise: 1 - descent };
};
