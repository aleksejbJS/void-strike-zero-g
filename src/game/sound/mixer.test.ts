import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { clips, RATE } from './clips';
import { centre } from './space';
import { playSample, stopCombat } from './mixer';
import { weapons } from './cues';

vi.mock('./bank', async original => ({
    ...await original<typeof import('./bank')>(), combatBuffer: () => ({}),
}));

const param = () => ({ value: 0, setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn() });
function setup() {
    const ctx = {
        currentTime: 1, sampleRate: 48000,
        createBiquadFilter: () => ({ connect: vi.fn(), Q: param(), frequency: param() }),
        createGain: () => ({ connect: vi.fn(), gain: param() }),
        createStereoPanner: () => ({ connect: vi.fn(), pan: param() }),
        createBufferSource: vi.fn(() => ({
            context: { currentTime: 1 }, start: vi.fn(), stop: vi.fn(), connect: vi.fn(),
            playbackRate: param(), loop: false, loopStart: 0, loopEnd: 0,
        })),
    };
    return { ctx, bus: { ctx: ctx as unknown as AudioContext, out: {} as GainNode } };
}

afterEach(stopCombat);

describe('combat mixer', () => {
    it('ships a complete mono PCM bank with nine distinct weapon cues', () => {
        const wav = readFileSync('public/assets/sound/combat.wav');
        expect(wav.toString('ascii', 36, 40)).toBe('data');
        expect(wav.readUInt16LE(22)).toBe(1);
        expect(wav.readUInt32LE(24)).toBe(RATE);
        expect(new Set(Object.values(weapons).map(cue => cue.clip)).size).toBe(9);
        let end = 0;
        for (const [start, length, loop] of Object.values(clips)) {
            expect(start).toBeGreaterThanOrEqual(end);
            end = start + length;
            expect(loop * RATE).toBeLessThan(length);
            expect(end * 2 + 44).toBeLessThanOrEqual(wav.length);
            const samples = new Int16Array(wav.buffer, wav.byteOffset + 44 + start * 2, length);
            expect(samples.some(v => Math.abs(v) > 4000)).toBe(true);
        }
    });

    it.each([['flame', 'spray'], ['shoot', 'CHAINSAW']])('sustains %s independently for each fighter and fades on exit', (sound, kind) => {
        const { bus, ctx } = setup();
        for (const emitter of ['a', 'b', 'a']) {
            playSample(bus, sound, kind, { ...centre, emitter });
            ctx.currentTime += .06;
        }
        expect(ctx.createBufferSource).toHaveBeenCalledTimes(2);
        const result = ctx.createBufferSource.mock.results[0];
        if (result.type !== 'return') throw Error('Audio source was not created');
        const loop = result.value;
        expect(loop.loop).toBe(true);
        expect(loop.loopEnd).toBeGreaterThan(loop.loopStart);
        expect(loop.stop).toHaveBeenCalledTimes(2);
        stopCombat();
        expect(loop.stop).toHaveBeenLastCalledWith(1.025);
    });

    it('merges pellets at one location without losing a simultaneous impact on the other side', () => {
        const { bus, ctx } = setup();
        for (let i = 0; i < 6; i++) playSample(bus, 'hit', 'metal', { ...centre, pan: .7 });
        playSample(bus, 'hit', 'metal', { ...centre, pan: -.7 });
        expect(ctx.createBufferSource).toHaveBeenCalledTimes(2);
        ctx.currentTime += .1;
        playSample(bus, 'hit', 'metal', { ...centre, pan: .7 });
        expect(ctx.createBufferSource).toHaveBeenCalledTimes(3);
    });
});
