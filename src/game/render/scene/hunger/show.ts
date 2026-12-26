import { Container, Sprite, Texture } from 'pixi.js';
import { HUNGER_MIN_ZONE } from '../../../../hungerConstants';
import { bakedTexture } from '../bakedTextures';
import { glow, makeCanvas, rnd } from '../canvasKit';
import { CrownArt, drawModel } from './assets';

const cone = () => {
    const { ctx, canvas } = makeCanvas(256, 512);
    const pixels = ctx.createImageData(256, 512);
    for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) {
        const i = (256 * y + x) * 4;
        const d = (x - 128) / (20 + y * .2);
        pixels.data[i] = 255; pixels.data[i + 1] = 172; pixels.data[i + 2] = 209;
        pixels.data[i + 3] = 143 * Math.exp(-2.1 * d ** 4) * (1 - y / 512) ** 1.07;
    }
    ctx.putImageData(pixels, 0, 0);
    return bakedTexture(canvas);
};

const rig = (art: CrownArt) => {
    const { ctx, canvas } = makeCanvas(380, 560);
    ctx.translate(0, 140);
    for (const x of [140, 240]) {
        ctx.fillStyle = '#171020'; ctx.fillRect(x - 3, -140, 6, 385);
        ctx.fillStyle = '#814d33'; ctx.fillRect(x - 3, -140, 1, 385);
    }
    drawModel(ctx, art, 'bank', 108, 204, 164, 82);
    glow(ctx, 190, 245, 158, '#ff9644', .23);
    for (const x of [135, 190, 245]) glow(ctx, x, 246, 59, '#ff873b', .35);
    return bakedTexture(canvas);
};

export const finale = (zoneWidth?: number) =>
    zoneWidth === undefined ? 0 : Math.min(1, Math.max(0, (5600 - zoneWidth) / (5600 - HUNGER_MIN_ZONE)));

export const lights = (parent: Container, art: CrownArt) => {
    const beam = cone(), bank = rig(art);
    const pairs = [-1, 1].map(side => {
        const lamp = parent.addChild(new Sprite(bank));
        lamp.anchor.set(.5, 385 / 560);
        const shaft = parent.addChild(new Sprite(beam));
        shaft.anchor.set(.5, 0);
        shaft.blendMode = 'add';
        const fill = parent.addChild(new Sprite(beam));
        fill.anchor.set(.5, 0);
        fill.blendMode = 'add';
        return { lamp, shaft, side, fill };
    });
    return (t: number, rise: number, tension: number, pan: number) => {
        for (const { lamp, shaft, side, fill } of pairs) {
            const angle = .4 + .19 * Math.sin(.47 * t + side * .5);
            lamp.position.set(800 + pan + side * (421 + rise * 273), 41 + rise * 230);
            lamp.rotation = -side * .34;
            shaft.position.copyFrom(lamp.position);
            shaft.scale.set(1.22, 1.6 - rise * .28);
            shaft.rotation = side * angle;
            shaft.alpha = .94 + .06 * Math.sin(t * 4);
            fill.position.set(800 + side * 36 + pan, 44);
            fill.rotation = side * (.54 + .15 * Math.cos(t * .62 + side));
            fill.scale.set(.86, 1.75);
            fill.alpha = (.91 + tension * .09) * (1 - rise);
        }
    };
};

const flashTexture = () => {
    const { ctx, canvas } = makeCanvas(64, 64);
    glow(ctx, 32, 32, 32, '#ffb373', .4);
    glow(ctx, 32, 32, 9, '#ffe4ba', 1);
    ctx.fillStyle = '#fff3ce'; ctx.fillRect(30, 30, 4, 4);
    return bakedTexture(canvas);
};

export const audience = (parent: Container) => {
    const rand = rnd(826);
    const flash = flashTexture();
    const cameras = Array.from({ length: 34 }, (_, i) => {
        const s = parent.addChild(new Sprite(flash));
        s.anchor.set(.5);
        const x = rand() * 1540 + 30;
        const curve = ((x - 800) / 800) ** 2;
        s.position.set(x, i < 12 ? 761 - curve * 109 : 940 + (i % 3) * 123 + rand() * 64 - curve * 69);
        return { s, period: 3.2 + rand() * 5, phase: rand() };
    });
    const fans = Array.from({ length: 62 }, () => {
        const s = parent.addChild(new Sprite(Texture.WHITE));
        s.anchor.set(.5, 1);
        s.position.set(rand() * 1600, 1508 + rand() * 39);
        s.tint = 0x190f27;
        return { s, phase: rand() * 6.28 };
    });
    const gold = Array.from({ length: 26 }, () => {
        const s = parent.addChild(new Sprite(Texture.WHITE));
        s.anchor.set(.5); s.tint = 0xffc767;
        return { s, x: rand() * 1600, y: rand() * 1690, speed: 31 + rand() * 53 };
    });
    return (t: number, tension: number) => {
        for (const { s, period, phase } of cameras) {
            const pulse = (t / period + phase) % 1;
            s.alpha = Math.max(0, 1 - pulse * 34) * (.79 + tension * .21);
            s.visible = s.alpha > 0;
        }
        for (const { s, phase } of fans) {
            s.rotation = Math.sin(t * 3 + phase) * .63;
            s.scale.set(4, 22 + Math.sin(t * 4 + phase) * 9);
        }
        for (const { s, x, y, speed } of gold) {
            const spin = t * 1.6 + x;
            s.position.set(x + Math.sin(spin * .67) * 34, (y + t * speed) % 1690 - 57);
            s.rotation = spin;
            s.scale.set(7, 2.8 * Math.cos(spin));
            s.alpha = .48 + .26 * Math.cos(spin) + tension * .2;
        }
    };
};
