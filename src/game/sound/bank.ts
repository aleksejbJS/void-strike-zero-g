import { clips, RATE, type Clip } from './clips';

let loading: Promise<void> | undefined;
let bank: AudioBuffer | undefined;

export const combatBuffer = () => bank;

export const preloadCombat = (ctx: AudioContext): Promise<void> => {
    if (!ctx.decodeAudioData) return Promise.resolve();
    return loading ??= loadBank(ctx).catch(error => {
        console.warn('Combat audio unavailable, using synthesized effects', error);
    });
};

async function loadBank(ctx: AudioContext) {
    const response = await fetch(new URL('assets/sound/combat.wav', document.baseURI));
    if (!response.ok) throw Error('Combat audio HTTP ' + response.status);
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
    if (Object.values(clips).some(([start, length]) => (start + length) / RATE > buffer.duration)) {
        throw Error('Incomplete combat sound bank');
    }
    bank = buffer;
}

export const startClip = (node: AudioBufferSourceNode, clip: Clip, at: number) => {
    const [frame, length, loop] = clips[clip];
    if (loop) {
        node.loop = true;
        node.loopStart = frame / RATE + loop;
        node.loopEnd = (frame + length) / RATE;
        node.start(at, frame / RATE);
    } else {
        node.start(at, frame / RATE, length / RATE);
    }
};
