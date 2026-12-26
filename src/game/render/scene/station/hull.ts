import { poolOfLight } from '../workLight';
import { bolts, glow, grimeStreaks, makeCanvas, overlayNoise, stencil } from '../canvasKit';
import { DockArt, model } from './assets';

type Brush = CanvasRenderingContext2D;
export const BAY = 1120;
export const HEADROOM = 840;
export const FAN = { x: 113, y: 381 };
const H = 1900;

const pane = (c: Brush, x: number, y: number, w: number, h: number) => {
    const rim = c.createLinearGradient(x, y, x + w * .27, y + h);
    ['#674332', '#101721', '#72422b', '#151e29', '#cc8747'].forEach((v, i) => rim.addColorStop(i / 4, v));
    const ring = (d: number, fill: string | CanvasGradient) => {
        c.fillStyle = fill;
        c.beginPath();
        c.roundRect(x - d, y - d, w + 2 * d, h + 2 * d, 54 + d);
        c.fill();
    };
    ring(15, '#060c13');
    ring(13, '#1c2731');
    ring(12, '#101925');
    ring(9, rim);
    ring(8, '#161b23');
    ring(6, '#050911');
    ring(2, rim);
    c.globalCompositeOperation = 'destination-out';
    ring(0, '#000');
    c.globalCompositeOperation = 'source-over';
    const glass = c.createLinearGradient(0, y, 0, y + h);
    glass.addColorStop(0, '#02051288');
    glass.addColorStop(.08, '#1019320a');
    glass.addColorStop(.68, '#07102b0d');
    glass.addColorStop(1, '#13253c78');
    ring(0, glass);
    c.save();
    c.clip();
    c.shadowBlur = 16;
    c.shadowColor = '#000';
    c.lineWidth = 6;
    c.strokeStyle = '#01040c85';
    c.stroke();
    c.restore();
    for (const v of [y - 10, y + h + 10]) bolts(c, x + 53, x + w - 42, v, 44);
};

const serviceBay = (c: Brush, art: DockArt) => {
    c.drawImage(art.hull, 0, 157, BAY, 460);
    const depth = c.createLinearGradient(0, 500, 0, 625);
    depth.addColorStop(0, '#050a1200'); depth.addColorStop(1, '#050a12');
    c.fillStyle = depth; c.fillRect(0, 500, BAY, 565);
    c.fillStyle = '#040811';
    c.fillRect(0, 153, BAY, 6);
    c.fillStyle = '#38404a';
    c.fillRect(0, 159, BAY, 1);
    c.fillStyle = '#05090e'; c.fillRect(97, 158, 6, 62);
    c.fillStyle = '#51372a'; c.fillRect(99, 158, 1.5, 52);
    c.drawImage(model(art, 'lamp', 54, 46, .22), 73, 190);
    poolOfLight(c, 100, 227, 1);
    c.fillStyle = '#090c11'; c.fillRect(951, 161, 5, 61);
    c.fillRect(944, 216, 19, 17);
    glow(c, 953, 216, 38, '#ff270e', .51);
    glow(c, 953, 216, 13, '#ff4726', .84);
    glow(c, 953, 216, 7, '#ffcb68', .95);
    for (const [r, color] of [[41, '#05080c'], [39, '#5c4333'], [37, '#14212b'], [34, '#020811'] ] as const) {
        c.fillStyle = color;
        c.beginPath(); c.arc(FAN.x, FAN.y, r, 0, Math.PI * 2); c.fill();
    }
    grimeStreaks(c, BAY, 605, 182, 913);
};

export const airlock = (art: DockArt, id: string) => {
    const { ctx: c, canvas } = makeCanvas(326, 477);
    c.save();
    c.shadowBlur = 15;
    c.shadowColor = '#000';
    c.drawImage(model(art, 'hatch', 194, 303, .68), 49, 90);
    c.restore();
    stencil(c, id, 249, 167, 63, '#ffbc73', .73);
    c.fillStyle = '#05090e'; c.fillRect(143, 0, 6, 62);
    c.fillStyle = '#51372a'; c.fillRect(145, 0, 1.5, 58);
    c.drawImage(model(art, 'lamp', 54, 46, .22), 119, 43);
    poolOfLight(c, 146, 80, 1.12);
    overlayNoise(c, 7, 85, .41);
    return canvas;
};

export const hull = (art: DockArt) => {
    const { ctx: c, canvas } = makeCanvas(BAY, H);
    c.fillStyle = '#0b1520';
    c.fillRect(0, 0, BAY, H);
    c.translate(0, HEADROOM);
    serviceBay(c, art);
    const posts = [0, 280, 560, 750, BAY];
    for (let x = 0; x < BAY; x += 280) {
        const i = x / 280;
        pane(c, posts[i] + 16, -215, posts[i + 1] - posts[i] - 32, 354);
        pane(c, x + 16, -820, 248, 564);
        bolts(c, x + 18, x + 274, -236, 37);
    }
    overlayNoise(c, 17, 98, .23);
    return canvas;
};

export const ribs = () => {
    const { ctx: c, canvas } = makeCanvas(560, 480);
    c.fillStyle = '#080f18';
    c.fillRect(140, 0, 40, 480);
    for (let y = -24; y < 480; y += 24) {
        const d = y % 48 ? 1 : -1;
        c.save();
        c.translate(160, y + 12);
        c.rotate(d * .635);
        c.fillStyle = '#262529'; c.fillRect(-21, -2, 42, 5);
        c.fillStyle = d > 0 ? '#493328' : '#96603a'; c.fillRect(-21, -2, 42, 1);
        c.restore();
    }
    for (const x of [140, 174]) {
        c.fillStyle = '#151d25'; c.fillRect(x, 0, 6, 480);
        c.fillStyle = '#60422e'; c.fillRect(x, 0, 1, 480);
        c.fillStyle = '#070910'; c.fillRect(x + 5, 0, 1, 480);
        for (let y = 12; y < 480; y += 48) bolts(c, x + 3, x + 4, y, 5);
    }
    overlayNoise(c, 12, 9, .52);
    return canvas;
};
