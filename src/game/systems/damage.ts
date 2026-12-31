import { GameState, Entity, Vector2, ItemType, GameMode, Team } from '../../types';
import { RESPAWN_DELAY, SELF_DAMAGE_MULT, SELF_KNOCKBACK_MULT, KNOCKBACK_AIR_MULT } from '../../constants';
import { gameEvents } from './events';
import { nextId } from '../utils/id';
import { resetFlagToBase, handleGunGameKill, handleGunGameDeath, scheduleHungerZoneShrink } from './gamemodes';
import { creditKill } from '../stats/creditKill';
import { emitDamage, emitDeath, emitLimb } from './effects';
import { deathKind, DamageSource, isHazardBlast, isOwnTankBlast, isSplash } from './deathKind';
import { shouldWound, inflictWound, killCredit } from './wound';
import { absorbArmor } from './armor';
import { emitFlag } from './flagEvents';
import { hungerShieldLeft } from './hungerRound';
import { spawnShieldLeft } from './spawnShield';
import { killAchievementWeapon, killWeaponName } from './killWeaponName';
import { extinguish } from './burning';
import { rollTankIgnition } from './fuelTank';
import { dropLitTank } from './fuelTankBlast';

// --- Teams ---

// True when both entities are on the same real team (free-for-all players are never teammates)
export const isTeammate = (a: Entity, b: Entity) =>
    a.id !== b.id && a.team !== Team.NONE && a.team === b.team;

// --- Damage ---

/** `source`: what hurt the target (weapon, direct hit, origin); zone and fall damage pass none. */
export const applyDamage = (state: GameState, target: Entity, attackerId: string, amount: number, knockback: Vector2, knockbackForce?: number, source: DamageSource = {}) => {
    if (target.dead) return;
    // Falling out of the map still kills; everything else waits for the round-start shield
    if (amount < 9999 && hungerShieldLeft(state, Date.now()) > 0) return;
    if (amount < 9999 && spawnShieldLeft(target, Date.now()) > 0) return; // just respawned

    // Self-damage multiplier (rocket-jump)
    const isSelf = attackerId === target.id && !isHazardBlast(source); // a barrel or tank blast hurts its author like anyone else
    const dmgMult = isSelf ? SELF_DAMAGE_MULT : 1;
    const kbMult = isSelf ? SELF_KNOCKBACK_MULT : 1;

    // Directional knockback using weapon's knockbackForce
    const push = () => {
        const len = Math.sqrt(knockback.x * knockback.x + knockback.y * knockback.y) || 1;
        const airMult = target.isGrounded ? 1 : KNOCKBACK_AIR_MULT;
        const force = (knockbackForce ?? amount / 10) * kbMult * airMult; // 0 is a real value: no push
        target.vel.x += (knockback.x / len) * force;
        target.vel.y += (knockback.y / len) * force;
    };

    if (target.invulnerable) { push(); return; } // test range: knockback only, no damage, wound or burning tank
    rollTankIgnition(target, attackerId, source, Date.now()); // before the wound and the death check: any hit can light the tank

    // A railgun beam through armor wounds instead of killing: the target lives (no death, no kill feed line)
    if (shouldWound(target, source)) {
        const hadLeg = !target.wound; // re-wounded through new armor: the leg is already gone
        const lost = inflictWound(target, attackerId);
        if (hadLeg) emitLimb(target, source.from);
        push();
        if (lost > 0) emitDamage(target.pos.x, target.pos.y - 40, lost);
        return;
    }

    // Bleeding and burning are plain health loss: no flag bonus, armor, knockback or damage number
    const plainLoss = !!source.bleed || !!source.burn;
    const holdingHTF = !plainLoss && state.mode === GameMode.HOLD_THE_FLAG && target.hasFlag === target.team;
    let dmg = (holdingHTF ? amount * 1.1 : amount) * dmgMult;
    if (!plainLoss) dmg = absorbArmor(target, dmg);
    const overkill = dmg - target.health; // after armor, against the health right before this hit
    target.health -= dmg;

    if (!plainLoss && !isOwnTankBlast(source)) { // a carrier torn apart by their own tank: no "9999" over them
        push();
        emitDamage(target.pos.x, target.pos.y - 40, dmg);
    }

    if (target.health <= 0) {
        // A wounded fighter's frag goes to the railgun shooter: decided before the wound is cleared
        const credit = killCredit(target, attackerId, source);
        target.dead = true;
        target.respawnTimer = state.mode === GameMode.HUNGER_GAMES ? Number.MAX_SAFE_INTEGER : (Date.now() + RESPAWN_DELAY);
        // Blood, decal and ragdoll: the kind says how the body falls; a lit tank stays on the corpse, which just drops
        const tankId = dropLitTank(state, target);
        emitDeath(target, tankId ? 'fall' : deathKind(source, overkill), source.from, !tankId && isSplash(source), tankId);
        target.wound = undefined; // after the event: it says oneLeg
        extinguish(target); // the dead burn no more

        // Hunger Games: shrink zone on each death (executed by tickHungerZoneShrink)
        if (state.mode === GameMode.HUNGER_GAMES) {
            scheduleHungerZoneShrink(state, Date.now());
        }

        if (state.mode === GameMode.GUN_GAME) {
            handleGunGameDeath(target);
        }

        // Return or drop the flag when its carrier dies.
        if (target.hasFlag !== Team.NONE) {
            if (state.mode === GameMode.HOLD_THE_FLAG && target.hasFlag === target.team) {
                const dropId = nextId('htf_drop_');
                state.pickups.push({
                    id: dropId,
                    type: ItemType.FLAG,
                    team: Team.NONE,
                    pos: { x: target.pos.x + (Math.random() - 0.5) * 20, y: target.pos.y },
                    active: true,
                    respawnTime: 0,
                    value: 0
                });
                emitFlag('hold', 'lost', target.team);
            } else if (state.mode === GameMode.INFILTRATION && target.hasFlag === Team.RED) {
                state.pickups.push({
                    id: nextId('intel_drop_'),
                    type: ItemType.INTEL,
                    team: Team.RED,
                    pos: { x: target.pos.x, y: target.pos.y },
                    active: true,
                    respawnTime: -1,
                    value: 1000
                });
                emitFlag('intel', 'lost');
            } else {
                // CTF: a flag goes home the moment its carrier dies
                resetFlagToBase(state, target.hasFlag);
                emitFlag('ctf', 'lost', target.hasFlag);
            }
            target.hasFlag = Team.NONE;
        }

        if (credit.attackerId) {
            const killer = state.players.find(p => p.id === credit.attackerId);
            gameEvents.emit({
                type: 'KILL',
                killer: killer ? killer.name : 'World',
                killerColor: killer ? killer.color : '#ffffff',
                weapon: killWeaponName(killer, credit.weapon, source),
                victim: target.name,
                victimColor: target.color
            });
            // Award score (suicide and killing a teammate give nothing)
            if (killer && killer.id !== target.id && !isTeammate(killer, target)) {
                if (state.mode !== GameMode.CTF) {
                    killer.score++;
                } else if (killer.team !== target.team) {
                    killer.score += 100;
                }

                // A barrel or tank kill scores but does not move the Gun Game ladder
                if (state.mode === GameMode.GUN_GAME && !isHazardBlast(source)) {
                    handleGunGameKill(state, killer);
                }

                // Stats count only human kills (creditKill checks); a burn counts for the flamethrower, a hazard blast for no weapon
                creditKill(state, killer, target, killAchievementWeapon(killer, credit.weapon, source));
            }
        }
    }
};
