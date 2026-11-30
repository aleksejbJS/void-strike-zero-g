import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Vector2 } from '../../types';
import { attachInput, InputController, MatchInput } from './inputController';

vi.mock('../systems/audio', () => ({ initAudio: vi.fn(() => Promise.resolve()) }));

let controller: InputController | null = null;

const setup = (extra: { beforeKey?: (e: KeyboardEvent) => void; afterKey?: (e: KeyboardEvent) => void } = {}) => {
    const input: MatchInput = {
        keys: { current: {} }, mouse: { current: { x: 0, y: 0 } }, fire: { current: false }, hook: { current: false },
    };
    const selectWeapon = vi.fn();
    controller = attachInput({
        input,
        touchAim: { direction: { current: null as Vector2 | null }, aiming: { current: false } },
        canvas: document.createElement('canvas'),
        mobile: false,
        onSticks: vi.fn(),
        loadout: () => ({ slots: [1, 2, 3], current: 0 }),
        selectWeapon,
        ...extra,
    });
    return { input, selectWeapon };
};

const key = (type: 'keydown' | 'keyup', code: string) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code }));

afterEach(() => { controller?.dispose(); controller = null; });

describe('attachInput', () => {
    it('presses and releases a bound movement key', () => {
        const { input } = setup();
        key('keydown', 'KeyD');
        expect(input.keys.current.KeyD).toBe(true);
        key('keyup', 'KeyD');
        expect(input.keys.current.KeyD).toBe(false);
    });

    it('fires on the left mouse button and tracks the pointer', () => {
        const { input } = setup();
        window.dispatchEvent(new MouseEvent('mousemove', { clientX: 40, clientY: 30 }));
        window.dispatchEvent(new MouseEvent('mousedown', { button: 0 }));
        expect(input.mouse.current).toEqual({ x: 40, y: 30 });
        expect(input.fire.current).toBe(true);
        window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }));
        expect(input.fire.current).toBe(false);
    });

    it('keeps a quick Space tap until a tick has read it', () => {
        const { input } = setup();
        key('keydown', 'Space');
        key('keyup', 'Space');
        expect(input.keys.current.Space).toBe(true);
        controller!.jumpLatch.ticked();
        expect(controller!.jumpLatch.held()).toBe(false);
    });

    it('releases everything when the window loses focus', () => {
        const { input } = setup();
        key('keydown', 'KeyA');
        window.dispatchEvent(new MouseEvent('mousedown', { button: 0 }));
        window.dispatchEvent(new Event('blur'));
        expect(input.keys.current).toEqual({});
        expect(input.fire.current).toBe(false);
    });

    it('runs the game keys around the binding', () => {
        const order: string[] = [];
        const { input } = setup({
            beforeKey: () => order.push(`before:${String(input.keys.current.KeyD ?? false)}`),
            afterKey: () => order.push(`after:${String(input.keys.current.KeyD ?? false)}`),
        });
        key('keydown', 'KeyD');
        expect(order).toEqual(['before:false', 'after:true']);
    });

    it('cycles weapons with the wheel', () => {
        const { selectWeapon } = setup();
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 }));
        expect(selectWeapon).toHaveBeenCalledWith(1);
    });

    it('stops listening after dispose', () => {
        const { input } = setup();
        controller!.dispose();
        controller = null;
        key('keydown', 'KeyD');
        expect(input.keys.current.KeyD).toBeUndefined();
    });
});
