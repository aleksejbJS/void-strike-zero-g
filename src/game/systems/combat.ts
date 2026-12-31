import { GameState, Entity, Platform, Vector2, WeaponType } from '../../types';
import { WEAPONS_DATA, PROJECTILE_MAX_LIFE } from '../../constants';
import { gameEvents } from './events';
import { nextId } from '../utils/id';
import { distance, checkPointInRect, segmentRectEntry } from '../utils/math';
import { emitEffect } from './effects';
import { muzzleHeight } from './stance';
import { dropSpawnShield } from './spawnShield';
import { railThroughCover, chainsawCover } from '../cover/coverHits';
import { fireFlame } from './flamethrower';
import { canFire, startReloadIfEmpty } from './reload';
import { emitHitEffect } from './robotHits';
import { hitRect } from './hitZone';
import { applyDamage, isTeammate } from './damage';
export { applyDamage, isTeammate } from './damage';

// --- Raycasting ---

export const castRay = (state: GameState, start: Vector2, dir: Vector2, range: number): Vector2 | null => {
    const c = { x: start.x, y: start.y };
    let d = 0;
    while (d < range) { c.x += dir.x * 10; c.y += dir.y * 10; d += 10; for (const p of state.platforms) if (checkPointInRect(c, p)) return { ...c }; }
    return null;
};

// --- Platform Collision ---

export const resolveCollision = (p: Entity, plat: Platform) => {
    const pLeft = p.pos.x - p.width / 2;
    const pRight = p.pos.x + p.width / 2;
    const pTop = p.pos.y - p.height;
    const pBottom = p.pos.y;

    if (pRight > plat.x && pLeft < plat.x + plat.w && pBottom > plat.y && pTop < plat.y + plat.h) {
        const overlapL = pRight - plat.x;
        const overlapR = (plat.x + plat.w) - pLeft;
        const overlapT = pBottom - plat.y;
        const overlapB = (plat.y + plat.h) - pTop;

        const min = Math.min(overlapL, overlapR, overlapT, overlapB);

        if (min === overlapT && p.vel.y >= 0) {
            p.pos.y = plat.y; p.vel.y = 0; p.isGrounded = true;
        } else if (min === overlapB && p.vel.y < 0) {
            p.pos.y = plat.y + plat.h + p.height; p.vel.y = 0;
        } else if (min === overlapL) {
            p.pos.x = plat.x - p.width / 2; p.vel.x = 0;
        } else if (min === overlapR) {
            p.pos.x = plat.x + plat.w + p.width / 2; p.vel.x = 0;
        }
    }
};

// --- Weapon Firing ---

/** Where a fighter's shots start (crouching and lying lower the gun). */
export const shotOrigin = (p: Entity): Vector2 => ({ x: p.pos.x, y: p.pos.y - muzzleHeight(p) });

export const fireWeapon = (state: GameState, p: Entity, target: Vector2) => {
    if (!canFire(p.weapon)) return; // empty, or the magazine is being reloaded
    p.weapon.ammo--;
    p.lastFired = Date.now();
    startReloadIfEmpty(p.weapon, p.lastFired, p); // the last round of a magazine starts the reload
    dropSpawnShield(p); // shooting ends spawn protection

    const origin = shotOrigin(p);

    const angle = Math.atan2(target.y - origin.y, target.x - origin.x);
    const dir = { x: Math.cos(angle), y: Math.sin(angle) };

    p.vel.x -= dir.x * p.weapon.recoil;
    p.vel.y -= dir.y * p.weapon.recoil;

    if (p.weapon.type === WeaponType.FLAMETHROWER) {
        fireFlame(state, p, origin, dir, Date.now());
        return;
    }

    gameEvents.emit({ type: 'SOUND', sound: 'shoot', subtype: p.weapon.type, ...origin, emitter: p.id });
    if (p.weapon.type === WeaponType.RAILGUN) {
        const range = 2200;
        const end = { x: origin.x + dir.x * range, y: origin.y + dir.y * range };
        // Closest hit along the beam, as a fraction of its length
        let closestT = 1;
        let hitPlayer: Entity | null = null;

        state.players.forEach(tgt => {
            if (tgt.id === p.id || tgt.dead || isTeammate(p, tgt)) return;
            const t = segmentRectEntry(origin, end, hitRect(tgt)); // the drawn head counts too
            if (t !== null && t < closestT) { closestT = t; hitPlayer = tgt; }
        });

        state.platforms.forEach(plat => {
            const t = segmentRectEntry(origin, end, plat);
            if (t !== null && t < closestT) { closestT = t; hitPlayer = null; }
        });

        // Metal and barrels stop the beam in front of whoever stands behind; wood and glass break and let it pass
        const stopT = railThroughCover(state, origin, end, closestT, p.id, Date.now());
        const stoppedByCover = stopT < closestT;
        if (stoppedByCover) { closestT = stopT; hitPlayer = null; }

        const hitPos = { x: origin.x + dir.x * range * closestT, y: origin.y + dir.y * range * closestT };

        if (hitPlayer) {
            applyDamage(state, hitPlayer, p.id, WEAPONS_DATA[WeaponType.RAILGUN].damage, dir, WEAPONS_DATA[WeaponType.RAILGUN].knockbackForce,
                { weapon: WeaponType.RAILGUN, from: origin });
        }

        // Blood where the beam enters a fighter, blue sparks where it stops at a wall
        if (hitPlayer) emitHitEffect(hitPlayer, hitPos.x, hitPos.y);
        else {
            emitEffect('spark', hitPos.x, hitPos.y, '#38bdf8', 10);
            if (closestT < 1 && !stoppedByCover) gameEvents.emit({ type: 'SOUND', sound: 'hit', ...hitPos });
        }

        if (!state.beams) state.beams = [];
        state.beams.push({
            id: nextId('beam_'),
            start: { x: origin.x, y: origin.y },
            end: { x: hitPos.x, y: hitPos.y },
            color: '#60a5fa',
            life: 1.0,
            width: 4
        });
        return;
    }

    if (p.weapon.type === WeaponType.CHAINSAW) {
        const reach = 70;
        const attackPos = { x: origin.x + dir.x * reach, y: origin.y + dir.y * reach };
        state.players.forEach(tgt => {
            if (tgt.id === p.id || tgt.dead || isTeammate(p, tgt)) return;
            const dist = distance(attackPos, tgt.pos);
            if (dist < 60) {
                applyDamage(state, tgt, p.id, WEAPONS_DATA[WeaponType.CHAINSAW].damage, dir, WEAPONS_DATA[WeaponType.CHAINSAW].knockbackForce,
                    { weapon: WeaponType.CHAINSAW, from: origin });
                emitHitEffect(tgt, tgt.pos.x, tgt.pos.y - 20);
            }
        });
        chainsawCover(state, attackPos, p.id, Date.now());
        emitEffect('spark', attackPos.x, attackPos.y, '#ef4444', 8);
        return;
    }

    const createProj = (spread = 0) => {
        const a = angle + spread;
        state.projectiles.push({
            id: nextId('proj_'), ownerId: p.id,
            pos: { x: origin.x + dir.x * 20, y: origin.y + dir.y * 20 },
            vel: { x: Math.cos(a) * p.weapon.speed, y: Math.sin(a) * p.weapon.speed },
            type: p.weapon.type, radius: 4, active: true,
            life: p.weapon.type === WeaponType.GRENADE_LAUNCHER || p.weapon.type === WeaponType.SMOKE_LAUNCHER ? 60 : PROJECTILE_MAX_LIFE
        });
    }

    if (p.weapon.type === WeaponType.PLASMA_GUN) {
        createProj(0);
        return;
    }

    if (p.weapon.type === WeaponType.SHOTGUN) {
        for (let i = 0; i < 6; i++) createProj((Math.random() - 0.5) * 0.3);
    } else {
        createProj(0);
    }

    emitEffect('shell', origin.x, origin.y);
};
