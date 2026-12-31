export const generateMenuMusic = (frameCount: number, sampleRate: number): Float32Array => {
  const audioData = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    // Simple melody with sine waves
    const freq1 = 220 + Math.sin(t * 2) * 50; // A3 with variation
    const freq2 = 330 + Math.sin(t * 3) * 30; // E4 with variation
    audioData[i] = (Math.sin(2 * Math.PI * freq1 * t) * 0.3 +
      Math.sin(2 * Math.PI * freq2 * t) * 0.2) * Math.exp(-t * 0.5);
  }
  return audioData;
};

export const generateGameMusic = (frameCount: number, sampleRate: number): Float32Array => {
  const audioData = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    const freq1 = 293.66 + Math.sin(t * 4) * 100; // D4 with more variation
    const freq2 = 369.99 + Math.sin(t * 5) * 80;  // F#4
    audioData[i] = (Math.sin(2 * Math.PI * freq1 * t) * 0.4 +
      Math.sin(2 * Math.PI * freq2 * t) * 0.3) * Math.exp(-t * 0.3);
  }
  return audioData;
};

export const generateIntenseMusic = (frameCount: number, sampleRate: number): Float32Array => {
  const audioData = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    const freq1 = 440 + Math.sin(t * 8) * 200; // A4 with fast variation
    const freq2 = 554.37 + Math.sin(t * 6) * 150; // C#5
    audioData[i] = (Math.sin(2 * Math.PI * freq1 * t) * 0.5 +
      Math.sin(2 * Math.PI * freq2 * t) * 0.4 +
      Math.sin(2 * Math.PI * 880 * t) * 0.1) * Math.exp(-t * 0.2);
  }
  return audioData;
};

export const generateVictoryMusic = (frameCount: number, sampleRate: number): Float32Array => {
  const audioData = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    const freq1 = 523.25; // C5
    const freq2 = 659.25; // E5
    const freq3 = 783.99; // G5
    audioData[i] = (Math.sin(2 * Math.PI * freq1 * t) * 0.4 +
      Math.sin(2 * Math.PI * freq2 * t) * 0.3 +
      Math.sin(2 * Math.PI * freq3 * t) * 0.2) * Math.exp(-t * 0.8);
  }
  return audioData;
};
