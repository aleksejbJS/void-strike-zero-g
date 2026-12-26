import { Container, Sprite } from 'pixi.js';
import { bakedTexture } from '../bakedTextures';
import { glow, makeCanvas } from '../canvasKit';
import { BAY, FAN } from './hull';

export const stationAir = (layer: Container) => {
    const { canvas, ctx } = makeCanvas(64, 64);
    glow(ctx, 32, 32, 32, '#ffffff', 1);
    const texture = bakedTexture(canvas);
    const haze = Array.from({ length: 24 }, (_, i) => {
        const sprite = layer.addChild(new Sprite(texture));
        sprite.anchor.set(.5);
        sprite.blendMode = 'add';
        sprite.tint = i % 8 < 5 ? 0x92bcd1 : 0xff8e32;
        return sprite;
    });
    return (t: number) => haze.forEach((s, i) => {
        const j = Math.floor(i / 8) - 1;
        const u = (t + 10 + j * 2.8 - i % 8 * .24) % 9;
        const steam = i % 8 < 5;
        const progress = u / (steam ? 3.2 : .67);
        s.visible = progress < 1;
        if (!s.visible) return;
        s.alpha = Math.sin(progress * Math.PI) * (steam ? .092 : .85);
        s.width = steam ? 25 + u * 23 : 4;
        s.height = steam ? 12 + u * 17 : 8;
        if (steam) s.position.set(j * BAY + FAN.x + Math.sin(t * 2 + i) * 11 + u * 19, FAN.y - u * 36);
        else s.position.set(j * BAY + 1093 - u * (49 + i % 3 * 44), 181 + 212 * u * u);
    });
};
