import { GameState, WeaponType, Projectile, Entity } from '../../types';
import { WEAPONS_DATA, PROJECTILE_MAX_LIFE, ROCKET_MOTOR_TICKS } from '../../constants';
import { gameEvents } from './events';
import { checkPointInRect, distance, segmentIntersectsRect, segmentRectEntry } from '../utils/math';
import { applyDamage, isTeammate } from './combat';
import { createExplosion } from './explosion';
import { projectileCoverHit } from '../cover/coverHits';
import { damageCover } from '../cover/coverDamage';
import { emitEffect } from './effects';
import { spawnSmoke } from './smoke';
import { emitHitEffect } from './robotHits';
import { hitRect } from './hitZone';

// Projectile flight for one tick (also used by clients to extrapolate between snapshots)
export const moveProjectile = (proj: Projectile) => {
    proj.pos.x += proj.vel.x;
    proj.pos.y += proj.vel.y;
    // A rocket flies straight while its motor burns, then drops (age comes from the life it has left)
    const age = PROJECTILE_MAX_LIFE - (proj.life ?? PROJECTILE_MAX_LIFE);
    if (proj.type === WeaponType.ROCKET_LAUNCHER && age >= ROCKET_MOTOR_TICKS) proj.vel.y += 0.1;
    if (proj.type === WeaponType.GRENADE_LAUNCHER || proj.type === WeaponType.SMOKE_LAUNCHER) proj.vel.y += 0.25;
};

export const tickProjectiles = (state: GameState, now: number): void => {
    // Projectiles Update
    state.projectiles.forEach(proj => {
        const prevPos = { ...proj.pos };
        moveProjectile(proj);
        proj.life = (proj.life ?? PROJECTILE_MAX_LIFE) - 1;

        let hit = false;
        let hitFighter = false;
        let impact = proj.pos;
        let target: Entity | null = null;
        const wall = state.platforms.find(plat => checkPointInRect(proj.pos, plat) || segmentIntersectsRect(prevPos, proj.pos, plat));
        const coverHit = projectileCoverHit(state, prevPos, proj.pos); // intact cover is a wall too: the nearer one is hit
        if (wall || coverHit) {
            hit = true;
            impact = prevPos; // explode on the near side of the wall, not inside it
        } else {
            // Only the first player along this tick's path is hit (no piercing)
            const owner = state.players.find(o => o.id === proj.ownerId);
            let nearest = Infinity;
            for (const p of state.players) {
                if (p.id === proj.ownerId || p.dead || (owner && isTeammate(owner, p))) continue;
                const entry = segmentRectEntry(prevPos, proj.pos, hitRect(p)); // the drawn head counts too
                if (entry !== null && entry < nearest) { nearest = entry; target = p; }
            }
            if (target) {
                hit = true;
                hitFighter = true;
                const source = { weapon: proj.type, direct: true, from: prevPos, shooterDist: owner ? distance(owner.pos, target.pos) : undefined };
                applyDamage(state, target, proj.ownerId, WEAPONS_DATA[proj.type].damage, proj.vel, WEAPONS_DATA[proj.type].knockbackForce, source);
            }
        }
        const smokeRound = proj.type === WeaponType.SMOKE_LAUNCHER;
        if ((proj.type === WeaponType.GRENADE_LAUNCHER || smokeRound) && proj.life <= 0) hit = true;
        // Stray projectile ran out of life without hitting anything — remove silently
        if (!hit && proj.life <= 0) proj.active = false;

        if (hit) {
            proj.active = false;
            const explosive = proj.type === WeaponType.ROCKET_LAUNCHER || proj.type === WeaponType.GRENADE_LAUNCHER;
            if (explosive) {
                // A rocket that hit a full-health fighter finishes them with its blast: still a direct hit
                createExplosion(state, impact, proj.ownerId, 150, proj.type, target?.id, { directCoverId: coverHit?.id });
            } else {
                if (smokeRound) spawnSmoke(state, impact, now); // bursts into a cloud: no blast, no damage splash
                else if (coverHit) damageCover(state, coverHit, WEAPONS_DATA[proj.type].damage, proj.ownerId, now);
                // Cover and fighter hits emit their own material-specific feedback.
                if (smokeRound || (!coverHit && !hitFighter)) {
                    gameEvents.emit({ type: 'SOUND', sound: 'hit', subtype: smokeRound ? 'smoke' : 'stone', x: impact.x, y: impact.y });
                }
            }
            // Any weapon hitting a fighter draws blood; a wall hit throws sparks. An explosive keeps its
            // own spark either way (it is part of the blast, not of the hit).
            if (hitFighter && target) emitHitEffect(target, proj.pos.x, proj.pos.y);
            if (explosive || (!hitFighter && !smokeRound)) emitEffect('spark', proj.pos.x, proj.pos.y, WEAPONS_DATA[proj.type].color, 8);
        }
    });
    state.projectiles = state.projectiles.filter(p => p.active);
};
