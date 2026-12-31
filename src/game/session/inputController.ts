// Player input for a running match: keyboard and mouse through the player's key bindings, the
// mobile twin sticks, the mouse wheel weapon switch, and a full release when the window loses focus.
// It only writes the shared input state the simulation reads each tick.

import type { Vector2 } from '../../types';
import { initAudio } from '../systems/audio';
import { mouseCode, normalizeCode } from '../input/bindings';
import { applyActionChange, createBindingInput, InputSink } from '../input/bindingInput';
import { loadBindings } from '../input/bindingStorage';
import { createPressLatch, PressLatch } from '../input/pressLatch';
import { AIM_STICK_RADIUS, aimDirection, deflection, isFiring, moveKeys } from '../input/sticks';
import { attachTouchSticks, TouchSticksState } from '../input/touchSticks';
import { attachWheelWeapon, WheelWeaponHooks } from '../input/wheelWeapon';

const NO_MOVE_KEYS = { KeyW: false, KeyS: false, KeyA: false, KeyD: false, Walk: false, KeyZ: false };

/** The input the simulation reads every tick. Refs, because a blur replaces the key map. */
export interface MatchInput {
    keys: { current: Record<string, boolean> };
    /** Pointer position in window pixels. */
    mouse: { current: Vector2 };
    fire: { current: boolean };
    hook: { current: boolean };
}

/** Where the aim stick points (kept when it is centred) and whether it is held. */
export interface TouchAim {
    direction: { current: Vector2 | null };
    aiming: { current: boolean };
}

export interface InputOptions {
    input: MatchInput;
    touchAim: TouchAim;
    canvas: HTMLCanvasElement;
    mobile: boolean;
    onSticks(sticks: TouchSticksState): void;
    loadout: WheelWeaponHooks['getLoadout'];
    selectWeapon(index: number): void;
    /** Game keys around the bindings: `beforeKey` runs first, `afterKey` once the binding is applied. */
    beforeKey?(e: KeyboardEvent): void;
    afterKey?(e: KeyboardEvent): void;
}

export interface InputController {
    /** Keeps a quick Space tap until a tick has read it; the frame loop calls `ticked()`. */
    jumpLatch: PressLatch;
    dispose(): void;
}

const unlockAudio = () => { initAudio().catch(err => console.error('Audio init failed:', err)); };

// Mouse back / forward must not navigate away from a running match
const isNavButton = (button: number) => button === 3 || button === 4;

export const attachInput = (o: InputOptions): InputController => {
    const { input } = o;
    // Only the standard keys reach `keys`: everything goes through the player's bindings (profile → Controls)
    const bound = createBindingInput(loadBindings());
    const jumpTap = createPressLatch();
    const sink: InputSink = {
        setKey: (code, down) => {
            if (code !== 'Space') { input.keys.current[code] = down; return; }
            if (down) jumpTap.down(); else jumpTap.up();
            input.keys.current.Space = jumpTap.held();
        },
        setFire: down => { input.fire.current = down; },
        setHook: down => { input.hook.current = down; },
    };

    const onKeyDown = (e: KeyboardEvent) => {
        unlockAudio(); // browsers unlock audio on a gesture: a key counts too, so sound starts before the first shot
        o.beforeKey?.(e);
        const code = normalizeCode(e.code);
        // A bound key only plays: Tab must not move focus onto the HUD, F5 must not reload the match
        if (bound.isBound(code)) e.preventDefault();
        applyActionChange(bound.press(code), sink);
        o.afterKey?.(e);
    };
    const onKeyUp = (e: KeyboardEvent) => {
        const code = normalizeCode(e.code);
        if (bound.isBound(code)) e.preventDefault(); // e.g. Alt up would open the browser menu on Windows
        applyActionChange(bound.release(code), sink);
    };
    const onMouseMove = (e: MouseEvent) => { input.mouse.current.x = e.clientX; input.mouse.current.y = e.clientY; };
    const onMouseDown = (e: MouseEvent) => {
        unlockAudio();
        const code = mouseCode(e.button);
        // Back / forward never navigate; a bound middle button must not start autoscroll
        if (isNavButton(e.button) || (code && e.button !== 0 && bound.isBound(code))) e.preventDefault();
        if (code) applyActionChange(bound.press(code), sink);
    };
    const onMouseUp = (e: MouseEvent) => {
        if (isNavButton(e.button)) e.preventDefault();
        const code = mouseCode(e.button);
        if (code) applyActionChange(bound.release(code), sink);
    };
    const onContextMenu = (e: Event) => e.preventDefault();
    // Release all inputs when the window loses focus, otherwise keys stay "held"
    const onBlur = () => {
        bound.reset();
        jumpTap.reset();
        input.keys.current = {};
        input.fire.current = false;
        input.hook.current = false;
    };
    const onVisibilityChange = () => { if (document.hidden) onBlur(); };

    // Twin-stick touch controls: the sticks only press the keys / aim / fire a mouse would
    const detachTouch = o.mobile ? attachTouchSticks(o.canvas, sticks => {
        o.onSticks(sticks);
        Object.assign(input.keys.current, sticks.move ? moveKeys(deflection(sticks.move)) : NO_MOVE_KEYS);
        const aim = sticks.aim ? deflection(sticks.aim, AIM_STICK_RADIUS) : null;
        const direction = aim && aimDirection(aim);
        if (direction) o.touchAim.direction.current = direction; // a centred stick keeps the last aim
        o.touchAim.aiming.current = !!aim;
        input.fire.current = !!aim && isFiring(aim);
    }) : null;

    // Mouse wheel cycles through the weapon slots (down = next)
    const detachWheel = attachWheelWeapon(window, { getLoadout: o.loadout, select: index => o.selectWeapon(index) });

    if (o.mobile) window.addEventListener('touchend', unlockAudio);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return {
        jumpLatch: jumpTap,
        dispose: () => {
            window.removeEventListener('touchend', unlockAudio);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('contextmenu', onContextMenu);
            window.removeEventListener('blur', onBlur);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            detachTouch?.();
            detachWheel();
        },
    };
};
