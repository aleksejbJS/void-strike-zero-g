import { GameState, WeaponType, ItemType, GameMode, Team, PlayerInput } from '../../types';
import { WEAPONS_DATA, ITEM_RESPAWN_TIME } from '../../constants';
import { gameEvents } from './events';
import { nextId } from '../utils/id';
import { pickupRect } from '../utils/pickupRect';
import { updateBotAI } from './bot';
import { checkRectOverlap } from '../utils/math';
import { bumpStat } from '../stats/playerStats';
import { resetFlagToBase } from './gamemodes';
import { applyDamage, fireWeapon } from './combat';
import { healWound } from './wound';
import { emitText } from './effects';
import { emitFlag } from './flagEvents';
import { readControls, updateAim, updateGrapple, applyPlayerMovement, PlayerControls, NO_KEYS } from './playerControl';
import { applyStance, clampProneAim } from './stance';
import { dummyControls } from '../range/dummyControls';
import { isMagazineFed, tickReloads } from './reload';

export const tickPlayers = (state: GameState, now: number, keys: PlayerInput['keys'], mouse: { x: number; y: number },
    hookPressed: boolean, mousePressed: boolean, screenW: number, screenH: number, localPlayerId: string,
    remoteInputs?: Record<string, PlayerInput>): void => {
    // Players Logic
    state.players.forEach(p => {
        if (p.dead) return;
        tickReloads(p, now); // magazines refill before this tick's trigger pull

        let controls: PlayerControls;
        if (p.type === 'player') {
            const isLocal = p.id === localPlayerId;
            const remote = remoteInputs?.[p.id];
            // A human with no input this tick (e.g. a remote player before their first packet) stands still
            const pKeys = remote ? remote.keys : isLocal ? keys : NO_KEYS;
            const pMousePressed = remote ? remote.mousePressed : isLocal && mousePressed;
            const pHookPressed = remote ? remote.hookPressed : isLocal && hookPressed;

            controls = readControls(p, pKeys);
            applyStance(p, controls); // before firing: crouching and lying lower the muzzle

            // Local mouse is in screen coords; remote inputs already carry world coords
            const rawAim = remote
                ? remote.mouse
                : isLocal
                    ? { x: mouse.x - screenW / 2 + state.camera.x, y: mouse.y - screenH / 2 + state.camera.y }
                    : null;
            const aim = rawAim && clampProneAim(p, rawAim);
            if (aim) updateAim(p, aim);

            if (aim && pMousePressed && now - p.lastFired > p.weapon.fireRate) {
                fireWeapon(state, p, aim);
            }
            updateGrapple(state, p, pHookPressed, aim ?? p.pos);

            if (state.mode === GameMode.HOLD_THE_FLAG && p.hasFlag === p.team && (controls.wantsJump || controls.jumpKey) && p.isCrouching) {
                p.jumpHeld = true; // this Space press throws the flag: it must not jump as well (the prediction never throws)
                state.pickups.push({
                    id: nextId('htf_throw_'),
                    type: ItemType.FLAG,
                    team: Team.NONE,
                    pos: { x: p.pos.x + (Math.random() - 0.5) * 20, y: p.pos.y },
                    active: true,
                    respawnTime: 0,
                    value: 0
                });
                p.hasFlag = Team.NONE;
                emitFlag('hold', 'lost', p.team);
            }
        } else if (p.dummy) {
            // A range dummy has no brain: it only holds the stance set on the range
            controls = dummyControls(p, state.range);
            applyStance(p, controls);
        } else {
            // Bots press the same controls a player has
            const bot = updateBotAI(p, state, now, (b, target) => fireWeapon(state, b, target), state.mode);
            updateGrapple(state, p, bot.hook, bot.hookAim ?? p.pos);
            controls = { inputX: bot.inputX, wantsJump: bot.reel, jumpKey: false, wantsDown: !!bot.wantsDown, wantsProne: false, isFlying: bot.isFlying };
            applyStance(p, controls); // crouching behind cover
        }

        // Force Pipeline — unified movement (gravity, input, jetpack, grapple, friction, speed caps)
        applyPlayerMovement(state, p, controls, state);

        // Map Bounds Death (ALL entities)
        if (p.pos.y > 2500) applyDamage(state, p, '', 9999, { x: 0, y: 0 });

        if (state.mode === GameMode.HUNGER_GAMES && state.hungerZone) {
            // Keep players inside zone, but smooth clamp to avoid jitter
            const hz = state.hungerZone;
            const pad = 10;
            if (p.pos.x < hz.x + pad && p.vel.x < 0) p.vel.x = 0;
            if (p.pos.x > hz.x + hz.w - pad && p.vel.x > 0) p.vel.x = 0;
            if (p.pos.y < hz.y + pad && p.vel.y < 0) p.vel.y = 0;
            if (p.pos.y > hz.y + hz.h - pad && p.vel.y > 0) p.vel.y = 0;
        }

        // Item Collection (ALL entities)
        state.pickups.forEach(item => {
            const itemRect = pickupRect(item);
            const playerRect = { x: p.pos.x - 15, y: p.pos.y - p.height, w: 30, h: p.height };

            if (item.active && checkRectOverlap(itemRect, playerRect)) {
                let collected = false;

                // Gun Game: hard-block weapon pickups entirely
                if (state.mode === GameMode.GUN_GAME && item.type === ItemType.WEAPON) {
                    item.active = false;
                    item.respawnTime = Number.MAX_SAFE_INTEGER;
                    return;
                }
                if (p.type === 'bot' && item.subtype === WeaponType.SMOKE_LAUNCHER) return; // bots never pick it up; it stays for humans
                if (item.type === ItemType.HEALTH && p.health < 100) { p.health = Math.min(100, p.health + item.value); healWound(p); collected = true; }
                else if (item.type === ItemType.ARMOR && p.armor < 100) { p.armor = Math.min(100, p.armor + item.value); collected = true; }
                else if (item.type === ItemType.AMMO) { p.inventory.forEach(w => { if (!isMagazineFed(w)) w.ammo = Math.min(w.maxAmmo, w.ammo + item.value); }); collected = true; } // magazines refill only by reloading
                else if (item.type === ItemType.WEAPON) {
                    // Gun Game disables weapon pickups to preserve ladder progression
                    if (state.mode !== GameMode.GUN_GAME) {
                        const has = p.inventory.find(w => w.type === item.subtype);
                        // A second magazine-fed gun adds nothing (its reserve is unlimited): leave it lying
                        if (has && isMagazineFed(has)) return;
                        if (has) has.ammo = Math.min(has.maxAmmo, has.ammo + 10); else if (item.subtype) p.inventory.push({ ...WEAPONS_DATA[item.subtype] });
                        // Don't auto-switch weapon - let player choose
                        collected = true;
                    }
                }
                else if (item.type === ItemType.FUEL) {
                    p.maxFuel = item.value; // Set max fuel to 150
                    p.jetpackFuel = p.maxFuel; // Refill completely
                    collected = true;
                }
                else if (item.type === ItemType.INTEL) {
                    const canGrab = state.mode === GameMode.INFILTRATION && p.team === Team.BLUE && p.hasFlag === Team.NONE;
                    if (canGrab && item.active) {
                        p.hasFlag = Team.RED;
                        collected = true;
                        item.active = false;
                        item.respawnTime = -1;
                        emitText(p.pos.x, p.pos.y - 30, 'GRABBED', '#facc15');
                        gameEvents.emit({ type: 'SOUND', sound: 'pickup', x: p.pos.x, y: p.pos.y });
                        emitFlag('intel', 'grabbed');
                    }
                }
                else if (item.type === ItemType.FLAG) {
                    if (state.mode === GameMode.HOLD_THE_FLAG) {
                        const isNeutralFlag = item.team === Team.NONE;
                        const canPickup = p.team !== Team.NONE && p.hasFlag === Team.NONE;
                        if (isNeutralFlag && canPickup) {
                            p.hasFlag = p.team;
                            collected = true;
                            item.active = false;
                            item.respawnTime = 0;
                            state.lastHTFScore = now;
                            emitFlag('hold', 'grabbed', p.team);
                        }
                    } else if (item.team !== undefined) {
                        if (item.team !== p.team && item.active) {
                            item.active = false;
                            item.respawnTime = 0;
                            p.hasFlag = item.team;
                            gameEvents.emit({ type: 'SOUND', sound: 'pickup', x: p.pos.x, y: p.pos.y });
                            emitFlag('ctf', 'grabbed', item.team);
                        } else if (p.hasFlag !== Team.NONE) {
                            // Capture by returning to base.
                            state.scores[p.team]++;
                            resetFlagToBase(state, p.hasFlag);
                            p.hasFlag = Team.NONE;
                            gameEvents.emit({ type: 'SOUND', sound: 'pickup', x: p.pos.x, y: p.pos.y });
                            emitFlag('ctf', 'captured', p.team);
                            if (p.type === 'player') bumpStat(state, p.id, 'flagCaptures');
                        } else if (!item.active) {
                            // The flag is being carried away.
                        } else if (Math.abs(item.pos.x - (item.team === Team.BLUE ? -350 : 2350)) > 100) {
                            resetFlagToBase(state, item.team);
                            gameEvents.emit({ type: 'SOUND', sound: 'pickup', x: p.pos.x, y: p.pos.y });
                            emitFlag('ctf', 'returned', item.team);
                        }
                    }
                }
                if (collected) {
                    if (item.type !== ItemType.FLAG) {
                        item.active = false;
                        item.respawnTime = Date.now() + ITEM_RESPAWN_TIME;
                    }
                    gameEvents.emit({ type: 'SOUND', sound: 'pickup', x: p.pos.x, y: p.pos.y });
                }

                if (collected && p.type === 'player') bumpStat(state, p.id, 'itemPickups');
            }
        });
    });

};
