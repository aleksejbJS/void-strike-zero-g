import { makeCanvas, overlayNoise, rnd, stencil } from '../canvasKit';
import { poolOfLight } from '../workLight';
import { MineArt, model } from './assets';

// One isolated outcrop per bend in the mine. Trace the silhouette of the ore in the atlas.
export const outcrop = (art: MineArt, right: boolean) => {
    const { canvas, ctx: c } = makeCanvas(534, 641);
    if (!right) { c.translate(534, 0); c.scale(-1, 1); }
    c.beginPath();
    const outline = [[0, 539], [22, 428], [76, 400], [91, 360], [131, 344], [138, 299],
        [162, 282], [163, 247], [194, 270], [220, 247], [236, 186], [263, 151], [275, 157],
        [310, 71], [349, 27], [413, 82], [407, 153], [450, 138], [474, 92], [534, 30],
        [530, 524], [404, 613], [120, 640]];
    for (const [x, y] of outline) c.lineTo(x, y);
    c.closePath(); c.clip();
    c.globalAlpha = .82;
    const half = art.strata.width / 2;
    c.drawImage(art.strata, half, half + 2, half - 2, half - 2, 0, 0, 534, 641);
    c.globalAlpha = 1;
    const fade = c.createRadialGradient(320, 236, 72, 320, 236, 343);
    fade.addColorStop(0, '#fff'); fade.addColorStop(.58, '#fffffffa'); fade.addColorStop(1, '#ffffff00');
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = fade; c.fillRect(0, 0, 534, 641);
    return canvas;
};

export const shaftRock = (art: MineArt, number: string) => {
    const { canvas, ctx: c } = makeCanvas(444, 1320);
    const rand = rnd(89);
    c.beginPath();
    for (let y = 0; y <= 1320; y += 10) c.lineTo(40 + rand() * 17 + Math.sin(y / 109) * 40 + Math.sin(y / 20) * 11, y);
    for (let y = 1320; y >= 0; y -= 10) c.lineTo(354 + rand() * 17 + Math.sin(y / 94) * 34 + Math.sin(y / 23) * 17, y);
    c.closePath(); c.clip();
    for (let i = 0; i < 3; i++) {
        c.save(); c.translate(0, i === 1 ? 880 : i * 440);
        if (i === 1) c.scale(1, -1);
        c.drawImage(art.strata, 0, 0, 604, 605, 0, 0, 444, 440); c.restore();
    }
    c.fillStyle = '#080e17a1'; c.fillRect(0, 0, 444, 1320);
    stencil(c, number, 136, 770, 91, '#ffdeb0', .65);
    c.fillStyle = '#080d1461';
    for (let i = 0; i < 732; i++) c.fillRect(131 + rand() * 94, 696 + rand() * 76, rand() * 3, 1.4);
    const fade = c.createLinearGradient(0, 0, 0, 1320);
    fade.addColorStop(0, '#ffffff00'); fade.addColorStop(.2, '#fff');
    fade.addColorStop(.73, '#fff'); fade.addColorStop(1, '#ffffff00');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = fade; c.fillRect(0, 0, 444, 1320);
    return canvas;
};

export const hangingLights = (art: MineArt) => {
    const { canvas, ctx: c } = makeCanvas(1450, 900);
    const lamp = model(art, 'pendant', 54, 41);
    for (const [x, y] of [[152, 616], [1196, 452], [1298, 557]]) {
        c.fillStyle = '#080c10'; c.fillRect(x - 3, 0, 6, y - 28);
        c.fillStyle = '#554338'; c.fillRect(x + 1, 0, 1, y - 28);
        c.drawImage(lamp, x - 27, y - 31);
        poolOfLight(c, x, y + 3, 1.23);
    }
    for (let i = 0; i < 3; i++) {
        c.beginPath(); c.moveTo(890, 0);
        c.quadraticCurveTo(1007 + 103 * i, 788 + i * 90, 1450, 0);
        c.strokeStyle = '#070d12'; c.lineWidth = 9 - i * 2; c.stroke();
        c.strokeStyle = '#6e4226'; c.lineWidth = 1.1; c.stroke();
    }
    return canvas;
};

export const track = (art: MineArt, entrance: boolean) => {
    const { canvas, ctx: c } = makeCanvas(1030, 369);
    c.save();
    const rand = rnd(431);
    c.beginPath(); c.moveTo(0, 194);
    for (let x = 0; x < canvas.width; x += 16) c.lineTo(x, 199 + rand() * 8);
    c.lineTo(1030, 369); c.lineTo(0, 369);
    c.closePath(); c.clip();
    c.drawImage(art.strata, 0, 1, art.strata.width, 249, 0, 173, 1030, 208);
    c.fillStyle = '#08122273'; c.fillRect(0, 194, 1030, 175); c.restore();

    const end = entrance ? 751 : 1030;
    for (let x = 0; x < end; x += 19) {
        c.fillStyle = '#543823'; c.fillRect(x, 197, 12, 6);
    }
    c.fillStyle = '#101419'; c.fillRect(0, 193, end, 5);
    c.fillStyle = '#855834'; c.fillRect(0, 193, end, 1);
    if (entrance) {
        const portal = makeCanvas(344, 216);
        portal.ctx.drawImage(art.portal, 0, 0, 344, 216);
        const falloff = portal.ctx.createRadialGradient(171, 116, 95, 171, 116, 180);
        falloff.addColorStop(0, '#fff'); falloff.addColorStop(.64, '#fffe'); falloff.addColorStop(1, '#fff0');
        portal.ctx.globalCompositeOperation = 'destination-in';
        const blend = portal.ctx.createLinearGradient(0, 0, 0, 216);
        blend.addColorStop(0, '#fff0'); blend.addColorStop(.13, '#fff');
        blend.addColorStop(.9, '#fff'); blend.addColorStop(1, '#fff0');
        portal.ctx.fillStyle = blend; portal.ctx.fillRect(0, 0, 344, 216);
        portal.ctx.fillStyle = falloff; portal.ctx.fillRect(0, 0, 344, 216);
        c.drawImage(portal.canvas, 657, 3);
    }
    overlayNoise(c, 11, 92, .4);
    c.globalCompositeOperation = 'destination-in';
    const fade = c.createLinearGradient(0, 0, 1030, 0);
    fade.addColorStop(0, '#fff0'); fade.addColorStop(.28, '#fff');
    fade.addColorStop(entrance ? .91 : .74, '#fff'); fade.addColorStop(1, '#fff0');
    c.fillStyle = fade; c.fillRect(0, 0, 1030, 369);
    const depth = c.createLinearGradient(0, 0, 0, 369);
    depth.addColorStop(0, '#fff0'); depth.addColorStop(.12, '#fff');
    depth.addColorStop(.69, '#fff'); depth.addColorStop(1, '#fff0');
    c.fillStyle = depth; c.fillRect(0, 0, 1030, 369);
    return canvas;
};
