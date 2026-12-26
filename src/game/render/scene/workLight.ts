import { glow, makeCanvas } from './canvasKit';

type Brush = CanvasRenderingContext2D;

let beam: HTMLCanvasElement | undefined;
const downBeam = () => {
    const { ctx, canvas } = makeCanvas(256, 162);
    const pixels = ctx.createImageData(256, 162);
    for (let y = 0; y < 162; y++) for (let x = 0; x < 256; x++) {
        const i = (256 * y + x) * 4;
        const distance = (x - 128) / (18 + y * .65);
        const intensity = Math.exp(-1.25 * distance ** 4) * (1 - y / 162) ** 2;
        pixels.data[i] = 255;
        pixels.data[i + 1] = 130;
        pixels.data[i + 2] = 33;
        pixels.data[i + 3] = 131 * intensity;
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas;
};

export const poolOfLight = (c: Brush, x: number, y: number, scale: number) => {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.globalCompositeOperation = 'lighter';
    c.drawImage(beam ??= downBeam(), -128, 0);
    glow(c, 0, 2, 55, '#ff8823', .26);
    glow(c, 0, 1, 21, '#ff9e22', .38);
    c.restore();
};
