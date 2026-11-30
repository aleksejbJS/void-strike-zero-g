// The match's controls: the player's input plus the game keys around it
// (test range C/K/H/R, weapon slots 1–9, F3 debug overlay, Escape).

import type { Entity } from '../../types';
import { weaponSlotOfKey } from '../../components/hud/weaponSlots';
import { attachInput, InputController, MatchInput, TouchAim } from './inputController';
import type { GameSessionOptions } from './sessionTypes';

export interface ControlsDeps {
    input: MatchInput;
    touchAim: TouchAim;
    canvas: HTMLCanvasElement;
    localFighter(): Entity | undefined;
    selectWeapon(index: number): void;
    /** F3: flips the debug overlay, returns whether it is now visible. */
    toggleDebug(): boolean;
}

export const attachMatchControls = (o: GameSessionOptions, d: ControlsDeps): InputController => attachInput({
    input: d.input, touchAim: d.touchAim, canvas: d.canvas, mobile: o.mobile,
    onSticks: o.hud.touchSticks,
    loadout: () => {
        const local = d.localFighter();
        return local ? { slots: local.inventory, current: local.inventory.findIndex(w => w.type === local.weapon?.type) } : null;
    },
    selectWeapon: d.selectWeapon,
    beforeKey: e => {
        const range = o.range.key(e.code, e.repeat, o.state.current); // C, K, H, R in the test range
        if (range) o.hud.rangeLegend(range);
    },
    afterKey: e => {
        const slot = weaponSlotOfKey(e.key);
        if (slot !== null) d.selectWeapon(slot);
        if (e.code === 'F3') {
            e.preventDefault();
            if (!d.toggleDebug()) o.hud.debugStats(null);
        }
        // Works before joining too (e.g. host unreachable)
        if (e.code === 'Escape') o.hud.escape(d.localFighter()?.score ?? 0);
    },
});
