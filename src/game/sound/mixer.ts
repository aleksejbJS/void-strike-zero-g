import { combatBuffer, startClip } from './bank';
import { type Clip, clips } from './clips';
import { cueFor } from './cues';
import { centre, type Mix } from './space';

export interface Bus { ctx: AudioContext; out: GainNode }
interface Voice {
    source: AudioBufferSourceNode;
    level: GainNode;
    filter: BiquadFilterNode;
    pan?: StereoPannerNode;
    priority: number;
    last: number;
    key?: string;
}

const active = new Set<Voice>();
const held = new Map<string, Voice>();
const impacts = new Map<string, number>();
let alternate = false;

export const spatialChannel = ({ ctx, out }: Bus, mix: Mix, level: number) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = -3;
    filter.frequency.value = Math.min(ctx.sampleRate * .48, mix.cutoff);
    const volume = ctx.createGain();
    volume.gain.value = mix.gain * level;
    filter.connect(volume);
    const pan = ctx.createStereoPanner?.();
    if (pan) {
        pan.pan.value = mix.pan;
        volume.connect(pan);
        pan.connect(out);
    } else volume.connect(out);
    return { level: volume, pan, filter };
};

// Reflections use the same source. Their low level keeps the direct shot easy to locate.
function reflections(bus: Bus, voice: Voice) {
    for (const [seconds, gain] of [[.049, .18], [.114, .095]]) {
        const tap = bus.ctx.createDelay(.15);
        tap.delayTime.value = seconds;
        const wall = bus.ctx.createBiquadFilter();
        wall.frequency.value = 3000;
        const wet = bus.ctx.createGain();
        wet.gain.value = gain;
        (voice.pan ?? voice.level).connect(tap);
        tap.connect(wall);
        wall.connect(wet);
        wet.connect(bus.out);
    }
}

function release(v: Voice) {
    active.delete(v);
    if (v.key && held.get(v.key) === v) held.delete(v.key);
}

function stop(v: Voice) {
    const t = v.source.context.currentTime;
    v.level.gain.cancelScheduledValues(t);
    v.level.gain.setTargetAtTime(0, t, .005);
    v.source.stop(t + .025);
    release(v);
}

export const stopCombat = () => {
    for (const voice of active) stop(voice);
    impacts.clear();
};

// A new tick moves and extends just this shooter's loop. Missed ticks and disconnects fade by themselves.
function sustain(v: Voice, mix: Mix, level: number, t: number, clip: Clip) {
    v.last = t;
    v.priority = mix.gain * level;
    v.pan?.pan.setTargetAtTime(mix.pan, t, .032);
    v.filter.frequency.setTargetAtTime(mix.cutoff, t, .032);
    const gain = v.level.gain;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(mix.gain * level, t, .025);
    const end = t + (clip === 'saw' ? .195 : .155);
    gain.setTargetAtTime(0, end, .034);
    v.source.stop(end + .16);
}

function play(bus: Bus, mix: Mix, clip: Clip, level: number, delay: number, reflect: boolean) {
    const { ctx } = bus;
    const t = ctx.currentTime;
    const key = clips[clip][2] ? clip + ':' + (mix.emitter ?? 'legacy') : undefined;
    const live = key && held.get(key);
    if (live && t - live.last < .29) {
        sustain(live, mix, level, t, clip);
        return;
    }
    const priority = mix.gain * level;
    if (active.size >= 48) {
        let quietest: Voice | undefined;
        for (const v of active) if (!quietest || v.priority < quietest.priority) quietest = v;
        if (!quietest || quietest.priority > priority) return;
        stop(quietest);
    }
    const source = ctx.createBufferSource();
    source.buffer = combatBuffer() ?? null;
    const voice: Voice = { source, ...spatialChannel(bus, mix, level), priority, last: t, key };
    source.connect(voice.filter);
    source.onended = () => release(voice);
    if (reflect && mix.tunnel) reflections(bus, voice);
    if (!key && clip !== 'reload') source.playbackRate.value = .962 + Math.random() * .076;
    startClip(source, clip, t + delay);
    active.add(voice);
    if (key) {
        held.set(key, voice);
        sustain(voice, mix, level, t, clip);
    }
}

export function playSample(bus: Bus, sound: string, subtype?: string, mix: Mix = centre): boolean {
    const cue = cueFor(sound, subtype);
    if (!cue || !combatBuffer()) return false;
    if (mix.gain < .022) return true;
    if (sound === 'cover' || sound === 'hit') {
        // Merge a shotgun's pellets locally without swallowing hits on the other side of the screen.
        const group = cue.clip + Math.round(mix.pan * 5);
        const now = bus.ctx.currentTime;
        if (now - (impacts.get(group) ?? -1) < .043) return true;
        impacts.set(group, now);
    }
    let { clip } = cue;
    if (clip === 'rifleA') {
        alternate = !alternate;
        if (!alternate) clip = 'rifleB';
    }
    const report = sound === 'shoot' || sound === 'explosion';
    play(bus, mix, clip, cue.level, mix.delay, report && !clips[clip][2]);
    if ((clip === 'rifleA' || clip === 'rifleB') && mix.gain > .52) {
        play(bus, mix, 'brass', .048, .23 + Math.random() * .065, false);
    }
    return true;
}
