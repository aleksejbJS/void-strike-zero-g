import { Container, Sprite } from 'pixi.js';
import { ARENA_AD_PLACES } from '../themes/arenaTheme';
import { bakedTexture } from '../bakedTextures';
import { glow, makeCanvas } from '../canvasKit';
import { CrownArt, drawModel } from './assets';

const crown = (c: CanvasRenderingContext2D, x: number, y: number, scale = 1) => {
    c.save();
    c.translate(x, y); c.scale(scale, scale);
    c.fillStyle = '#e9a648';
    c.fill(new Path2D('M-16 -9 L-6 0 L0 -14 L6 0 L16 -9 L11 8 L-11 8 Z'));
    c.fillRect(-10, 10, 20, 2);
    c.restore();
};

const pennant = () => {
    const { ctx, canvas } = makeCanvas(88, 244);
    const fabric = ctx.createLinearGradient(10, 0, 80, 0);
    ['#311836', '#552458', '#34163c', '#512154', '#311636'].forEach((color, i) => fabric.addColorStop(i / 4, color));
    ctx.fillStyle = fabric;
    const shape = new Path2D('M10 15 H78 V235 L44 197 L10 235 Z');
    ctx.fill(shape);
    ctx.strokeStyle = '#b97741'; ctx.lineWidth = 2; ctx.stroke(shape);
    ctx.fillStyle = '#171122'; ctx.fillRect(0, 9, 88, 10);
    ctx.fillStyle = '#9e6643'; ctx.fillRect(0, 9, 88, 2);
    crown(ctx, 44, 115, 1.15);
    return bakedTexture(canvas);
};

const display = (art: CrownArt, preview: boolean) => {
    const { ctx, canvas } = makeCanvas(700, 650);
    ctx.translate(350, 462);
    ctx.strokeStyle = '#18111f';
    ctx.lineWidth = 6;
    ctx.stroke(new Path2D('M-279 -158 Q0 -236 279 -158'));
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#9b624b';
    ctx.stroke(new Path2D('M-279 -161 Q0 -239 279 -161'));
    for (const x of [-93, 93]) {
        ctx.save();
        ctx.translate(x, -138);
        ctx.rotate(Math.sign(x) * .68);
        const wire = ctx.createLinearGradient(0, -367, 0, 0);
        wire.addColorStop(0, '#0c091500'); wire.addColorStop(.85, '#0c0915e0');
        ctx.fillStyle = wire; ctx.fillRect(-3, -368, 6, 378);
        ctx.fillStyle = '#89534b'; ctx.fillRect(2, -145, 1, 150);
        for (let y = -24; y > -193; y -= 70) {
            ctx.globalAlpha = 1 + y / 221;
            ctx.fillStyle = '#231824'; ctx.fillRect(-6, y, 12, 14);
            ctx.fillStyle = '#9b663d'; ctx.fillRect(-4, y, 8, 2);
        }
        ctx.restore();
    }
    drawModel(ctx, art, 'board', -175, -146, 350, 292);
    for (const dx of [-134, -71, 0, 71, 134]) {
        for (const s of [-1, 1]) glow(ctx, dx, s * (Math.abs(dx) > 80 ? 100 : 111), 33, '#ff7620', .47);
    }
    glow(ctx, 0, 116, 92, '#ff8220', .17);
    ctx.fillStyle = '#25162e'; ctx.fillRect(-100, -84, 200, 168);
    if (preview) {
        glow(ctx, 0, 0, 104, '#9b349e', .32);
        crown(ctx, 0, 0, 3.2);
    }
    return bakedTexture(canvas);
};

export const broadcast = (layer: Container, stage: Container, art: CrownArt, preview: boolean) => {
    const housing = display(art, preview);
    const flag = pennant();
    const flags: Sprite[] = [];
    for (const screen of ARENA_AD_PLACES) {
        if (screen.layer !== 'wall') continue;
        const x = screen.x + screen.w / 2, y = screen.y + screen.h / 2;
        const unit = layer.addChild(new Sprite(housing));
        unit.position.set(x - 350, y - 462);
        for (const s of [-1, 1]) {
            const f = layer.addChild(new Sprite(flag));
            f.anchor.set(.5, 0);
            f.position.set(x + s * 276, y - 173);
            flags.push(f);
        }
    }
    const rafters = [-1, 1].map(side => {
        const f = stage.addChildAt(new Sprite(flag), 0);
        f.anchor.set(.5, 0);
        flags.push(f);
        return { f, side };
    });
    return (t: number, rise: number, pan: number) => {
        for (const { f, side } of rafters) {
            f.position.set(800 + pan + side * (421 + rise * 273), 41 + rise * 230);
            f.alpha = Math.max(0, (rise - .49) / .51);
        }
        flags.forEach((f, i) => { f.skew.x = .023 * Math.sin(t * 1.7 + i * 1.4); });
    };
};

export const cableCamera = (layer: Container, art: CrownArt) => {
    const wire = makeCanvas(1000, 7);
    wire.ctx.fillStyle = '#120e1c'; wire.ctx.fillRect(0, 0, 1000, 5);
    wire.ctx.fillStyle = '#a57252'; wire.ctx.fillRect(0, 1, 1000, 1);
    const track = layer.addChild(new Container());
    track.position.set(804, -576);
    track.rotation = -.138;
    const cable = track.addChild(new Sprite(bakedTexture(wire.canvas)));
    cable.anchor.set(.5);
    cable.width = 9200; cable.alpha = .71;
    const { ctx, canvas } = makeCanvas(190, 132);
    drawModel(ctx, art, 'camera', 15, 17, 160, 96);
    glow(ctx, 116, 29, 25, '#ff1810', .9);
    const camera = track.addChild(new Sprite(bakedTexture(canvas)));
    camera.anchor.set(116 / 190, 30 / 132);
    return (t: number, y: number) => {
        // The cable is farther away than the scoreboard.
        track.y = -576 + .23 * Math.max(0, Math.min(420, y + 870));
        camera.x = 35 + 149 * Math.sin(t * .22);
    };
};
