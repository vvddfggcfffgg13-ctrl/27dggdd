import {
  AmbientNocturneEngine,
  playCelebrationChime,
  playCountTick,
  playFireworkSparkSound,
} from '../utils/ambientAudio';

export type AudioSourceMode = 'mp3' | 'ambient';

export interface AudioSnapshot {
  mode: AudioSourceMode;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
}

type Listener = (snapshot: AudioSnapshot) => void;

/**
 * وحدة تحكم صوتية مركزية تعمل خارج دورة إعادة رسم المشاهد
 * لضمان استمرارية الموسيقى دون انقطاع أو إعادة تشغيل عند التنقل بين الشاشات.
 */
export class AudioController {
  private audioEl: HTMLAudioElement | null = null;
  private ambient: AmbientNocturneEngine;
  private mode: AudioSourceMode = 'mp3';
  private src: string;
  private fallbackDuration: number;
  private isPlaying = false;
  private volume = 0.72;
  private isMuted = false;
  private pollTimer: number | null = null;
  private listeners = new Set<Listener>();
  private initialized = false;

  constructor(src: string, fallbackDuration = 176) {
    this.src = src;
    this.fallbackDuration = fallbackDuration;
    this.ambient = new AmbientNocturneEngine(fallbackDuration);
  }

  public init() {
    if (this.initialized) return;
    this.initialized = true;

    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = this.volume;

    audio.addEventListener('loadedmetadata', () => this.emit());
    audio.addEventListener('timeupdate', () => {
      if (this.mode === 'mp3') this.emit();
    });
    audio.addEventListener('play', () => {
      if (this.mode === 'mp3') {
        this.isPlaying = true;
        this.emit();
      }
    });
    audio.addEventListener('pause', () => {
      if (this.mode === 'mp3') {
        this.isPlaying = false;
        this.emit();
      }
    });
    audio.addEventListener('error', () => {
      this.mode = 'ambient';
      if (this.isPlaying) {
        this.ambient.setVolume(this.isMuted ? 0 : this.volume);
        this.ambient.play();
        this.startPoll();
      }
      this.emit();
    });

    this.audioEl = audio;
    void this.probeSource();
  }

  private async probeSource() {
    try {
      const res = await fetch(this.src, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || contentType.includes('text/html')) {
        this.mode = 'ambient';
      } else {
        this.mode = 'mp3';
        if (this.audioEl) {
          this.audioEl.src = this.src;
        }
      }
    } catch {
      this.mode = 'ambient';
    }
    this.emit();
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): AudioSnapshot {
    const duration =
      this.mode === 'mp3' &&
      this.audioEl &&
      Number.isFinite(this.audioEl.duration) &&
      this.audioEl.duration > 0
        ? this.audioEl.duration
        : this.fallbackDuration;

    const currentTime =
      this.mode === 'mp3' && this.audioEl
        ? this.audioEl.currentTime
        : this.ambient.getCurrentTime();

    return {
      mode: this.mode,
      isPlaying: this.isPlaying,
      currentTime,
      duration,
      volume: this.volume,
      isMuted: this.isMuted,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private startPoll() {
    if (this.pollTimer !== null) return;
    this.pollTimer = window.setInterval(() => {
      this.emit();
    }, 250);
  }

  private stopPoll() {
    if (this.pollTimer !== null) {
      window.clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  public async play() {
    this.init();
    const effective = this.isMuted ? 0 : this.volume;

    if (this.mode === 'mp3' && this.audioEl) {
      try {
        if (!this.audioEl.src) this.audioEl.src = this.src;
        this.audioEl.volume = effective;
        await this.audioEl.play();
        this.isPlaying = true;
        this.stopPoll();
        this.emit();
        return;
      } catch {
        this.mode = 'ambient';
      }
    }

    this.ambient.setVolume(effective);
    this.ambient.play();
    this.isPlaying = true;
    this.startPoll();
    this.emit();
  }

  public pause() {
    this.audioEl?.pause();
    this.ambient.pause();
    this.stopPoll();
    this.isPlaying = false;
    this.emit();
  }

  public toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      void this.play();
    }
  }

  public seek(seconds: number) {
    const snap = this.getSnapshot();
    const clamped = Math.max(0, Math.min(snap.duration || 1, seconds));
    if (this.mode === 'mp3' && this.audioEl) {
      this.audioEl.currentTime = clamped;
    } else {
      this.ambient.seek(clamped);
    }
    this.emit();
  }

  public setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
    }
    const effective = this.isMuted ? 0 : this.volume;
    if (this.audioEl) this.audioEl.volume = effective;
    this.ambient.setVolume(effective);
    this.emit();
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    const effective = this.isMuted ? 0 : this.volume;
    if (this.audioEl) this.audioEl.volume = effective;
    this.ambient.setVolume(effective);
    this.emit();
  }

  public playTick(pitch?: number) {
    playCountTick(pitch);
  }

  public playCelebration() {
    playCelebrationChime();
  }

  public playSpark() {
    playFireworkSparkSound();
  }

  public destroy() {
    this.stopPoll();
    this.audioEl?.pause();
    this.ambient.destroy();
    this.listeners.clear();
  }
}
