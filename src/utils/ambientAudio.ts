/**
 * محرك صوتي محلي هادئ (Web Audio API) — يعمل دون أي روابط خارجية:
 * 1) معزوفة ليلية هادئة بديلة عند عدم توفر public/assets/music/song.mp3
 * 2) مؤثرات صوتية احتفالية ناعمة اختيارية للعد التنازلي والألعاب النارية
 */

const CHORD_PROGRESSION: number[][] = [
  [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
  [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
  [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
  [196.0, 246.94, 293.66, 329.63, 440.0],  // G6(add9)
];

const MELODY_NOTES: { step: number; freq: number; duration: number; velocity: number }[] = [
  { step: 0, freq: 523.25, duration: 2.8, velocity: 0.08 },
  { step: 2, freq: 659.25, duration: 2.4, velocity: 0.065 },
  { step: 4, freq: 587.33, duration: 3.1, velocity: 0.07 },
  { step: 7, freq: 493.88, duration: 2.2, velocity: 0.055 },
  { step: 8, freq: 659.25, duration: 2.8, velocity: 0.075 },
  { step: 11, freq: 523.25, duration: 2.5, velocity: 0.06 },
  { step: 12, freq: 440.0, duration: 3.2, velocity: 0.07 },
  { step: 14, freq: 523.25, duration: 2.1, velocity: 0.058 },
  { step: 16, freq: 587.33, duration: 2.6, velocity: 0.07 },
  { step: 19, freq: 783.99, duration: 2.9, velocity: 0.05 },
  { step: 22, freq: 659.25, duration: 2.7, velocity: 0.06 },
  { step: 24, freq: 587.33, duration: 3.0, velocity: 0.065 },
  { step: 27, freq: 493.88, duration: 2.6, velocity: 0.055 },
  { step: 30, freq: 523.25, duration: 3.4, velocity: 0.068 },
];

export class AmbientNocturneEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private isPlaying = false;
  private volume = 0.65;
  private step = 0;
  private elapsedSec = 0;
  private durationSec: number;
  private lastTickTime = 0;

  constructor(durationSec = 176) {
    this.durationSec = durationSec;
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.42;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.6;

      this.masterGain.connect(filter);
      filter.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private playWarmNote(freq: number, duration: number, velocity: number, isPad = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = isPad ? 'sine' : 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * (isPad ? 1.002 : 2), now);

    const mix2 = this.ctx.createGain();
    mix2.gain.value = isPad ? 0.3 : 0.14;

    osc.connect(noteGain);
    osc2.connect(mix2);
    mix2.connect(noteGain);
    noteGain.connect(this.masterGain);

    const attack = isPad ? 1.15 : 0.04;
    const peak = Math.max(0.0001, velocity);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(peak, now + attack);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  private triggerStep() {
    if (!this.isPlaying) return;

    const nowMs = performance.now();
    if (this.lastTickTime > 0) {
      this.elapsedSec += (nowMs - this.lastTickTime) / 1000;
      if (this.elapsedSec >= this.durationSec) {
        this.elapsedSec = this.elapsedSec % this.durationSec;
      }
    }
    this.lastTickTime = nowMs;

    const localStep = this.step % 32;

    if (localStep % 8 === 0) {
      const chordIndex = Math.floor(localStep / 8) % CHORD_PROGRESSION.length;
      const chord = CHORD_PROGRESSION[chordIndex];
      chord.forEach((freq, idx) => {
        this.playWarmNote(freq * 0.5, 6.2, idx === 0 ? 0.09 : 0.048, true);
      });
    }

    const melody = MELODY_NOTES.find((n) => n.step === localStep);
    if (melody) {
      this.playWarmNote(melody.freq, melody.duration, melody.velocity, false);
    }

    this.step += 1;
  }

  play() {
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.lastTickTime = performance.now();
    this.triggerStep();
    this.intervalId = window.setInterval(() => this.triggerStep(), 720);
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.lastTickTime > 0) {
      this.elapsedSec =
        (this.elapsedSec + (performance.now() - this.lastTickTime) / 1000) % this.durationSec;
      this.lastTickTime = 0;
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.04);
    }
  }

  seek(seconds: number) {
    this.elapsedSec = Math.max(0, Math.min(this.durationSec, seconds));
    this.step = Math.floor((this.elapsedSec / 0.72) % 32);
    if (this.isPlaying) {
      this.lastTickTime = performance.now();
    }
  }

  getCurrentTime(): number {
    if (!this.isPlaying || this.lastTickTime === 0) return this.elapsedSec;
    return (this.elapsedSec + (performance.now() - this.lastTickTime) / 1000) % this.durationSec;
  }

  getDuration(): number {
    return this.durationSec;
  }

  destroy() {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

/* ===== Subtle Optional Celebratory SFX Helper ===== */
let fxContext: AudioContext | null = null;

function getFxContext(): AudioContext | null {
  try {
    if (!fxContext) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      fxContext = new AudioCtx();
    }
    if (fxContext.state === 'suspended') {
      void fxContext.resume();
    }
    return fxContext;
  } catch {
    return null;
  }
}

export function playCountTick(pitch = 440) {
  const ctx = getFxContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + 0.18);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.28);
}

export function playCelebrationChime() {
  const ctx = getFxContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const now = ctx.currentTime + i * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.5);
  });
}

export function playFireworkSparkSound() {
  const ctx = getFxContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Soft airy noise burst + subtle warm thump
  const bufferSize = ctx.sampleRate * 0.28;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1100 + Math.random() * 900, now);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.065, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}
