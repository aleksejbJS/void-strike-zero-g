import { Container, Sprite } from 'pixi.js';
import { bakedTexture } from '../bakedTextures';
import { glow, makeCanvas, rnd } from '../canvasKit';
import { MineArt, model } from './assets';

const cableY = (u: number) => 12 + 535 * u * (1 - u);

export const cableway = (layer: Container, art: MineArt) => {
    const { ctx: c, canvas } = makeCanvas(1070, 164);
    c.beginPath();
    for (let x = 0; x <= 1070; x += 2) c.lineTo(x, cableY(x / 1070));
    c.strokeStyle = '#07121aa1'; c.lineWidth = 2.2; c.stroke();
    const cable = bakedTexture(canvas);
    const car = makeCanvas(60, 54);
    car.ctx.drawImage(model(art, 'car', 33, 33), 14, 4);
    glow(car.ctx, 30, 20, 18, '#ff7518', .38);
    const tex = bakedTexture(car.canvas);
    const routes = [-1, 0].map(side => {
        const route = layer.addChild(new Container());
        const w = side ? 1000 : 1550;
        route.position.set(side ? -560 : 440, -173);
        route.addChild(new Sprite(cable)).width = w;
        const cars = [0, 1, 2, 3].map(() => {
            const s = route.addChild(new Sprite(tex));
            s.pivot.set(30, 8);
            s.tint = 0xe7a365;
            return s;
        });
        return (t: number) => cars.forEach((s, i) => {
            const u = ((side === 0 ? .63 : .49) - t / 76 + 1 + Math.floor(i / 2) / 2 + i % 2 * .069) % 1;
            s.position.set(u * w, cableY(u));
            s.rotation = Math.sin(t * 1.64 + i) * .052;
            s.alpha = Math.min(.95, u * 11, (1 - u) * 11);
        });
    });
    return (t: number, x: number, y: number) => {
        layer.position.set(x, y);
        routes.forEach(advance => advance(t % 76));
    };
};

export const motes = (layer: Container) => {
    const { canvas, ctx } = makeCanvas(16, 16);
    glow(ctx, 8, 8, 8, '#b8fff6', 1);
    const tex = bakedTexture(canvas);
    const random = rnd(188);
    const specks = Array.from({ length: 60 }, () => {
        const s = layer.addChild(new Sprite(tex));
        s.scale.set(.12 + random() * .28);
        s.blendMode = 'add';
        return { s, x: random(), y: random(), speed: .017 + random() * .025 };
    });
    return (t: number, x: number, y: number) => {
        for (const p of specks) {
            const f = (p.y + t * p.speed) % 1;
            p.s.x = x + p.x * 450 - f * 342 + Math.sin(t + p.y * 22) * 9;
            p.s.y = y + f * 509;
            p.s.alpha = Math.sin(f * Math.PI) * (.36 + .28 * Math.sin(t * 2 + p.x * 85));
        }
    };
};

export const tram = (layer: Container, art: MineArt) => {
    const cart = makeCanvas(172, 92);
    cart.ctx.drawImage(model(art, 'cart', 146, 81), 13, 11);
    glow(cart.ctx, 86, 27, 62, '#00bfb9', .36);
    glow(cart.ctx, 98, 26, 22, '#47fede', .48);
    const tex = bakedTexture(cart.canvas);
    const carts = [[430, 450], [1640, 460]].map(([x, y]) => {
        const s = layer.addChild(new Sprite(tex));
        s.y = y;
        return { s, x };
    });
    return (t: number) => carts.forEach(({ s, x }, i) => {
        s.x = x - 5 - (1 - Math.cos(t * .18 + i * .08)) * 103;
    });
};

export const oreLight = (layer: Container) => {
    const { ctx, canvas } = makeCanvas(160, 160);
    glow(ctx, 80, 80, 80, '#00e1d4', .49);
    const tex = bakedTexture(canvas);
    const lights = [[-377, 343], [1581, 150]].map(([x, y]) => {
        const s = layer.addChild(new Sprite(tex));
        s.anchor.set(.5);
        s.position.set(x, y);
        s.blendMode = 'add';
        return s;
    });
    return (t: number) => lights.forEach((s, i) => { s.alpha = .44 + Math.sin(t * 1.6 + i) * .27; });
};
