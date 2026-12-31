import { generateMenuMusic, generateGameMusic, generateIntenseMusic, generateVictoryMusic } from '../sound/musicBuffers';
import { preloadCombat } from '../sound/bank';
import { playSample, spatialChannel } from '../sound/mixer';
import { playSynth, type SoundName } from '../sound/synth';
import type { Mix } from '../sound/space';

let audioCtx: AudioContext | null = null;
let backgroundMusic: AudioBufferSourceNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let gate: GainNode | null = null;
const audioBuffers = new Map<string, AudioBuffer>();


// Background music tracks
const MUSIC_TRACKS = {
  menu: 'menu_theme',
  game: 'game_theme',
  intense: 'intense_theme',
  victory: 'victory_theme'
};

/**
 * Build the context, gains and procedural buffers ahead of time (at match load). Needs no user
 * gesture: the context may start suspended. Creating it is the slow part (~250 ms on macOS),
 * so doing it here keeps that stall off the first shot.
 */
export const prepareAudio = async () => {
  if (!audioCtx) {
    const Ctor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio is not supported in this browser');
    audioCtx = new Ctor();
  }

  if (!sfxGain) {
    sfxGain = audioCtx.createGain();
    gate = audioCtx.createGain();
    gate.connect(audioCtx.destination);
    const limiter = audioCtx.createDynamicsCompressor?.();
    if (limiter) {
      limiter.threshold.value = -9;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = .002;
      limiter.release.value = .14;
      limiter.connect(gate);
    }
    sfxGain.connect(limiter ?? gate);
    sfxGain.gain.value = 0.7;
  }

  if (!musicGain) {
    musicGain = audioCtx.createGain();
    musicGain.connect(audioCtx.destination);
    musicGain.gain.value = 0.3;
  }

  // Generate procedural audio buffers once
  if (!audioBuffers.size) generateProceduralAudio();
  await preloadCombat(audioCtx);
};

/** Wake the audio up; call from a user gesture (click or key), as browsers require. Cheap after prepareAudio. */
export const initAudio = async () => {
  const ready = prepareAudio();
  await Promise.all([ready, audioCtx?.state === 'suspended' ? audioCtx.resume() : undefined]);
};

/** A context that is not running yet would queue sounds on a frozen clock and play them all at once later. */
const running = () => audioCtx !== null && audioCtx.state === 'running';

const generateProceduralAudio = () => {
  if (!audioCtx) return;

  // Build the existing music loops once
  const sampleRate = audioCtx.sampleRate;
  const duration = 1; // 1 second
  const frameCount = sampleRate * duration;

  // Menu music - simple melody
  const menuMusic = generateMenuMusic(frameCount, sampleRate);
  audioBuffers.set('menu_theme', createAudioBuffer(menuMusic));

  // Game music - more intense
  const gameMusic = generateGameMusic(frameCount, sampleRate);
  audioBuffers.set('game_theme', createAudioBuffer(gameMusic));

  // Intense music for combat
  const intenseMusic = generateIntenseMusic(frameCount, sampleRate);
  audioBuffers.set('intense_theme', createAudioBuffer(intenseMusic));

  // Victory music
  const victoryMusic = generateVictoryMusic(frameCount * 0.5, sampleRate);
  audioBuffers.set('victory_theme', createAudioBuffer(victoryMusic));
};

const createAudioBuffer = (audioData: Float32Array): AudioBuffer => {
  if (!audioCtx) throw new Error('Audio context not initialized');
  const buffer = audioCtx.createBuffer(1, audioData.length, audioCtx.sampleRate);
  buffer.copyToChannel(audioData, 0);
  return buffer;
};

export const playBackgroundMusic = (track: keyof typeof MUSIC_TRACKS, isMuted: boolean = false) => {
  if (isMuted || !audioCtx || !musicGain) return;

  // Stop current music
  if (backgroundMusic) {
    backgroundMusic.stop();
    backgroundMusic = null;
  }

  const buffer = audioBuffers.get(MUSIC_TRACKS[track]);
  if (!buffer) return;

  backgroundMusic = audioCtx.createBufferSource();
  backgroundMusic.buffer = buffer;
  backgroundMusic.connect(musicGain);
  backgroundMusic.loop = true;
  backgroundMusic.start();

};

export const stopBackgroundMusic = () => {
  if (backgroundMusic) {
    backgroundMusic.stop();
    backgroundMusic = null;
  }
};

export const setMusicVolume = (volume: number) => {
  if (musicGain) {
    musicGain.gain.value = Math.max(0, Math.min(1, volume));
  }
};

export const setSFXVolume = (volume: number) => {
  if (sfxGain) {
    sfxGain.gain.value = Math.max(0, Math.min(1, volume));
  }
};

/** The sound-effects output for synths in other files (none until the audio runs after a click or key). */
export const sfxOutput = (): { ctx: AudioContext; out: GainNode } | null =>
  audioCtx && sfxGain && running() ? { ctx: audioCtx, out: sfxGain } : null;

export const muteEffects = (muted: boolean) => {
  if (gate && audioCtx) gate.gain.setTargetAtTime(muted ? 0 : 1, audioCtx.currentTime, .005);
};

export const playSound = (type: SoundName, subtype?: string, isMuted = false, mix?: Mix) => {
  const bus = sfxOutput();
  if (isMuted || !bus) return;
  try {
    if (playSample(bus, type, subtype, mix)) return;
    if (mix) {
      const input = bus.ctx.createGain();
      input.connect(spatialChannel(bus, mix, 1).filter);
      playSynth({ ctx: bus.ctx, out: input }, type, subtype);
    } else playSynth(bus, type, subtype);
  } catch (error) {
    console.warn('Audio playback failed', error);
  }
};
