import { Container, Sprite } from 'pixi.js';
import { STATION_AD_PLACES } from '../adPlaces';
import { bakedTexture } from '../bakedTextures';
import { glow, makeCanvas } from '../canvasKit';
import { createLighting } from '../surfaceLighting';
import { SceneTheme } from '../sceneTheme';
import { DockArt, model } from './assets';
import { dockPlatform } from './deck';
import { airlock, BAY, FAN, HEADROOM, hull, ribs } from './hull';
import { stationAir } from './stationAir';

const sky = (art: DockArt) => {
    const { ctx: c, canvas } = makeCanvas(2048, 1024);
    c.fillStyle = '#041125';
    c.fillRect(0, 0, 2048, 1024);
    c.transform(1, -.076, 0, 1, 0, 120);
    c.drawImage(art.orbit, 0, 100, 2048, 700);
    glow(c, 1575, 314, 105, '#ff6724', .34);
    glow(c, 1575, 314, 42, '#ffae46', .5);
    const shade = c.createLinearGradient(0, 100, 0, 800);
    shade.addColorStop(0, '#041125'); shade.addColorStop(.08, '#04112500');
    shade.addColorStop(.73, '#04112500'); shade.addColorStop(1, '#041125');
    c.fillStyle = shade; c.fillRect(0, 100, 2048, 700);
    return canvas;
};

// Leave enough room on both sides for travel across the full playable width.
export const orbitFrame = (x: number, y: number, w: number, h: number, t: number) => {
    const sx = Math.max(1, (w + 260) / 2048);
    const sy = Math.max(.5, h / 900);
    const drift = Math.sin(t * .048) * 23 - (x - 700) * .039;
    return {
        sx, sy,
        left: Math.min(-3, Math.max(w - 2048 * sx + 3, w / 2 - 1142 * sx + drift)),
        top: h / 2 - 689 * sy + (Math.cos(t * .034) * 6 - (y - 600) * .105) * Math.min(1, sy),
    };
};

const flight = (art: DockArt) => {
    const { ctx: c, canvas } = makeCanvas(128, 48);
    c.drawImage(model(art, 'tug', 83, 16, .6), 22, 16);
    for (const y of [20, 28]) {
        glow(c, 24, y, 13, '#ff6121', .58);
        glow(c, 24, y, 4, '#ffc45b', 1);
    }
    const ship = new Sprite(bakedTexture(canvas));
    ship.anchor.set(.5);
    ship.rotation = -.095;
    return ship;
};

const animateDock = (art: DockArt): NonNullable<SceneTheme['animate']> =>
    ({ backdrop, far, wall, mid, wallDecor, midDecor, lampLayer, preview }) => {
        const tug = backdrop.addChildAt(flight(art), 1);
        const shade = createLighting(lampLayer);
        const rotor = bakedTexture(model(art, 'fan', 66, 66, .72));
        const machines = new Container();
        wallDecor.addChildAt(machines, 0);
        const fans = Array.from({ length: 5 }, (_, i) => {
            const fan = machines.addChild(new Sprite(rotor));
            fan.anchor.set(.5);
            fan.position.set(FAN.x + (i - 2) * BAY, FAN.y);
            return fan;
        });
        const air = stationAir(machines);
        let epoch: number | undefined;
        return (camera, now, width, height, state) => {
            const t = (now - (epoch ??= now)) / 1000;
            const w = preview ? 1600 : width, h = preview ? 900 : height;
            const x = preview ? 690 : camera.x, y = preview ? 604 : camera.y;
            if (preview) {
                backdrop.scale.set(width / w, height / h);
                wallDecor.position.set(558, 239); midDecor.position.set(386, 88);
                for (const layer of [far, wall, mid]) {
                    layer.width = w; layer.height = h;
                }
            }
            const frame = orbitFrame(x, y, w, h, t);
            far.tileScale.set(frame.sx, frame.sy);
            far.tilePosition.set(frame.left, frame.top);
            wall.tilePosition.set(wallDecor.x, wallDecor.y - HEADROOM);
            mid.tilePosition.copyFrom(midDecor.position);
            const u = (.314 + t / 130) % 1;
            tug.position.set(u * (w + 640) - 320 - (x - 700) * .067, h / 2 - (267 + u * 92 + (y - 600) * .12) * frame.sy);
            for (const fan of fans) fan.rotation = t * 1.08;
            air(t);
            if (state) shade(state, now, camera, w, h);
        };
    };

const cargoRack = () => {
    const { ctx: c, canvas } = makeCanvas(409, 174);
    c.fillStyle = '#070e15'; c.fillRect(0, 0, 409, 9);
    c.fillStyle = '#372f29'; c.fillRect(3, 0, 403, 2);
    for (const x of [18, 188, 373]) {
        c.fillStyle = '#10141b'; c.fillRect(x, 8, 14, 166);
        c.fillStyle = '#312728'; c.fillRect(x, 8, 2, 166);
    }
    return canvas;
};

export const cargo = [-1, 0, 1].flatMap(i => [
    { x: 524 + i * BAY, y: 534, w: 184, h: 116, shade: .67 },
    { x: 722 + i * BAY, y: 552, w: 178, h: 98, shade: .63 },
    { x: 546 + i * BAY, y: 465, w: 160, h: 74, shade: .74 },
]);

export const dockTheme = (art: DockArt): SceneTheme => ({
    far: () => sky(art),
    wall: () => hull(art),
    mid: ribs,
    animate: animateDock(art),
    decor: [
        { layer: 'wall', x: -442, y: 158, bake: () => airlock(art, '03') },
        { layer: 'wall', x: 1430, y: 158, bake: () => airlock(art, '04') },
        ...[-1, 0, 1].map(i => ({ layer: 'mid' as const, x: 508 + i * BAY, y: 645, bake: cargoRack })),
        ...cargo.map(({ x, y, w, h, shade }) => ({
            layer: 'mid' as const, x, y, bake: () => model(art, 'cargo', w, h, shade),
        })),
    ],
    platform: (p, seed, res) => dockPlatform(art, p, seed, res),
    beacons: [[-403, 150], [717, 150], [1837, 150]],
    adPlaces: STATION_AD_PLACES,
    midOccluders: { tileW: 560, tileH: 480, rects: [{ x: 140, y: 0, w: 40, h: 480 }] },
});
