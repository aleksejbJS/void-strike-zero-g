import { Container, Sprite } from 'pixi.js';
import type { Platform } from '../../../../types';
import { glow, makeCanvas, rnd, stencil } from '../canvasKit';
import { bakedTexture } from '../bakedTextures';
import { buildBeacons, updateBeacons } from '../stationLights';
import { MineArt, model } from './assets';

export const drillMount = (p: Platform) => p.w === 800 && p.h === 400
    ? { x: p.w / 2, y: 223, radius: 166 } : undefined;

export const drillHousing = (c: CanvasRenderingContext2D, p: Platform) => {
    const pos = drillMount(p);
    if (!pos) return;
    stencil(c, 'D-07', 85, 277, 59, '#e0b588', .76);
    c.save();
    c.translate(pos.x, pos.y);
    for (let i = 0; i < 3; i++) {
        const x = 227 + 24 * i, y = 33 + 23 * i;
        c.beginPath();
        c.moveTo(117, y);
        c.arcTo(x, y, x, -60, 36);
        c.lineTo(x, -49);
        for (const [w, color] of [[17, '#050911'], [12, '#43241d'], [7, '#8e4a2d'], [2, '#d79960']] as const) {
            c.lineWidth = w; c.strokeStyle = color; c.stroke();
        }
    }
    c.fillStyle = '#090c11'; c.fillRect(207, -61, 89, 46);
    c.strokeStyle = '#7d5842'; c.strokeRect(212, -55, 79, 35);
    for (let i = 0; i < 6; i++) {
        c.fillStyle = i === 5 ? '#ff8b38' : '#382c27'; c.fillRect(221 + i * 11, -47, 5, 17);
    }
    c.shadowBlur = 21;
    c.shadowColor = '#000';
    for (const [r, color] of [[176, '#060a10'], [172, '#75452e'], [170, '#15171b'], [167, '#04060b']] as const) {
        c.fillStyle = color;
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    }
    c.restore();
};

const sparks = (layer: Container, radius: number) => {
    const { ctx, canvas } = makeCanvas(48, 48);
    glow(ctx, 24, 24, 24, '#ff6314', .87);
    glow(ctx, 24, 24, 10, '#ffec9a', 1);
    const tex = bakedTexture(canvas);
    const random = rnd(72);
    const spray = Array.from({ length: 2 }, (_, side) => {
        const root = layer.addChild(new Container());
        const a = side ? -.86 : -1.32;
        root.position.set(Math.sin(a) * radius, Math.cos(a) * radius);
        const dot = () => {
            const s = root.addChild(new Sprite(tex));
            s.anchor.set(.5);
            s.blendMode = 'add';
            return s;
        };
        const heat = dot();
        const bits = Array.from({ length: 14 }, () => ({
            s: dot(), delay: random() * .11, vx: -51 - random() * 180, vy: -106 + random() * 166,
        }));
        return (t: number) => {
            const u = (t + side * .56) % 1.72;
            root.visible = u < .54;
            if (!root.visible) return;
            heat.alpha = Math.max(0, 1 - u * 3) * (.8 + .2 * Math.cos(t * 92));
            for (const { s, delay, vx, vy } of bits) {
                const f = u - delay;
                s.visible = f > 0 && f < .4;
                if (!s.visible) continue;
                s.position.set(f * vx, f * (vy + 224 * f));
                s.width = 18; s.height = 4;
                s.rotation = Math.atan2(vy + 448 * f, vx);
                s.alpha = 1 - f / .4;
            }
        };
    });
    return (t: number) => spray.forEach(run => run(t));
};

export const mountCutter = (art: MineArt, p: Platform, layer: Container) => {
    const mount = drillMount(p);
    if (!mount) return undefined;
    const rig = layer.addChild(new Container());
    rig.position.set(p.x + mount.x, p.y + mount.y);
    const wheel = rig.addChild(new Sprite(bakedTexture(model(art, 'rotor', 512, 512))));
    wheel.anchor.set(.5);
    wheel.width = wheel.height = 2 * mount.radius;
    wheel.tint = 0xf3d9bd;
    const grind = sparks(rig, mount.radius);
    const bracket = makeCanvas(58, 22);
    bracket.ctx.fillStyle = '#090e13'; bracket.ctx.fillRect(6, 6, 52, 9);
    bracket.ctx.fillStyle = '#8b5b40'; bracket.ctx.fillRect(6, 6, 52, 1.5);
    bracket.ctx.fillStyle = '#441d1c'; bracket.ctx.fillRect(0, 0, 16, 22);
    const arm = layer.addChild(new Sprite(bakedTexture(bracket.canvas)));
    arm.position.set(p.x - 55, p.y + 75);
    const beacon = buildBeacons(layer, [[arm.x + 7, arm.y + 10]]);
    return (t: number) => {
        wheel.rotation = (t % 32) * Math.PI / 16;
        grind(t);
        updateBeacons(beacon, t);
    };
};
