import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { Vector2, WeaponType } from '../../../types';
import { RIG_SCALE } from '../fighter/fighterPose';
import type { FighterFrame } from '../fighter/fighterView';
import { applyFlip } from '../fighter/fighterFlipPlacement';
import { createMuzzleLight, drawMuzzle, muzzlePoint } from '../fighter/muzzleFlash';
import { flameColors } from '../fighter/parts/flamePalette';
import { glowTexture } from '../effects/glowTextures';
import { drawHurtSparks, hurtBurst } from '../characters/robotHurtSparks';
import { drawFuelTank, drawFuelHose } from '../fighter/fuelTankBack';
import { drawStump, stumpTip } from '../fighter/fighterStump';
import { TILE } from './tile';

function attach(c: Container) {
    const root = new Container();
    root.label = 'combat3D';
    const sprite = new Sprite();
    sprite.anchor.set(TILE.left / TILE.width, TILE.top / TILE.height);
    sprite.scale.set(0.5);
    const jet = new Graphics();
    const glow = new Sprite(glowTexture());
    glow.blendMode = 'add';
    glow.anchor.set(0.5);
    const sparks = new Graphics();
    const gunLayer = new Container();
    const gun = new Sprite();
    const flash = new Graphics();
    const light = createMuzzleLight();
    gunLayer.addChild(gun, light, flash);
    root.addChild(glow, jet, sprite, gunLayer, sparks);
    c.addChildAt(root, 2);
    return { root, jet, glow, sparks, sprite, gunLayer, gun, light, flash };
}
const sprites = new WeakMap<Container, ReturnType<typeof attach>>();

export function hideCombatSprite(c: Container) {
    const view = sprites.get(c);
    if (view) view.root.visible = false;
}

export function showCombatSprite(c: Container, image: Texture, f: FighterFrame, nozzle: Vector2) {
    const view = sprites.get(c) ?? attach(c);
    sprites.set(c, view);
    const { root, sprite, jet, glow, sparks, gun, light, flash } = view;
    const { pose, grip } = f;
    root.visible = true;
    const squash = f.squash ?? 0;
    root.scale.set(f.facing * RIG_SCALE * (1 + 0.18 * squash), RIG_SCALE * (1 - 0.16 * squash));
    sprite.texture = image;
    jet.clear();
    if (f.oneLeg) {
        if (f.look.build.body === 'robot') {
            const tip = stumpTip(pose);
            jet.moveTo(pose.hip.x, pose.hip.y).lineTo(tip.x, tip.y).stroke({ width: 5, color: 0x514539 });
            jet.circle(tip.x, tip.y, 2).fill(0xffaa26);
        } else drawStump(jet, pose, f.look);
    }
    if (f.weaponType === WeaponType.FLAMETHROWER || f.tankLit) drawFuelTank(jet, pose);
    if (f.weaponType === WeaponType.FLAMETHROWER) drawFuelHose(jet, pose, grip);
    const hurt = f.look.build.body === 'robot' && f.expression === 'hurt';
    drawHurtSparks(
        sparks,
        hurt ? hurtBurst([pose.head, pose.hip, pose.frontArm.joint], root.uid, performance.now()) : null
    );
    glow.visible = f.flame;
    if (f.flame) {
        const colors = flameColors(f.look.build.flame);
        const { x, y } = nozzle;
        const length = 11 + 6 * f.flicker;
        glow.position.set(x - 1, y + 4);
        glow.tint = colors.glow;
        glow.width = glow.height = 2.45 * length;
        [colors.outer, colors.mid, colors.core].forEach((color, i) => {
            const width = 3.8 - i * 1.1;
            jet.poly([
                x - width,
                y - 2,
                x - width * 0.7,
                y + 5,
                x - 3 + i,
                y + length * (1 - i * 0.3),
                x + width * 0.6,
                y + 4,
                x + width,
                y - 2,
            ]).fill(color);
        });
    }
    // Keep the gun on its true firing line while the body turns through a double jump.
    gun.visible = !!f.flipAngle;
    if (gun.visible && f.weapon) {
        gun.texture = f.weapon;
        gun.position.copyFrom(pose.gunTopLeft);
        gun.rotation = pose.gunAngle;
        gun.width = grip.length;
        gun.height = grip.height;
    }
    flash.clear();
    if (f.muzzleFlash) drawMuzzle(flash, light, muzzlePoint(pose, grip), pose.gunAngle, f.muzzleFlash, f.weaponType);
    else light.visible = false;
    applyFlip(view, f.flipAngle ?? 0, f.hop ?? 0);
}
