// Pickups drawn before the textures loaded use placeholder graphics: swap in the real sprites.

import { Sprite, Texture } from 'pixi.js';
import { GameState, ItemType, WeaponType } from '../../types';
import { getPickupSpriteScale } from '../systems/renderer';
import type { VisualCache } from './visualCache';

// Shotgun and rocket launcher art reads small at the common pickup scale
const BIG_WEAPON_PICKUPS: ReadonlySet<string> = new Set([WeaponType.SHOTGUN, WeaponType.ROCKET_LAUNCHER]);

export const upgradePickupSprites = (cache: VisualCache, state: GameState, textures: Record<string, Texture>): void => {
    cache.pickups.forEach((container, id) => {
        const pickup = state.pickups.find(p => p.id === id);
        if (!pickup) return;
        let tex: Texture | undefined = textures[pickup.type];
        if (pickup.type === ItemType.WEAPON && pickup.subtype) {
            tex = textures[`weapon_${String(pickup.subtype).toLowerCase()}`] || tex;
        }
        if (container.getChildByLabel('sprite') || !tex) return;

        const oldGraphic = container.getChildByLabel('g');
        if (oldGraphic) { container.removeChild(oldGraphic); oldGraphic.destroy(); }
        const baseScale = getPickupSpriteScale(pickup.type, tex);
        const big = pickup.type === ItemType.WEAPON && !!pickup.subtype && BIG_WEAPON_PICKUPS.has(pickup.subtype);
        const sprite = new Sprite(tex);
        sprite.anchor.set(0.5);
        sprite.scale.set(big ? baseScale * 1.4 : baseScale);
        sprite.label = 'sprite';
        container.addChild(sprite);
    });
};
