import confetti from 'canvas-confetti';

export interface LoopRange {
  start: number;
  end: number;
}

export interface AudioSnapshot {
  activeId: string | null;
  loopId: string | null;
  loopRange: LoopRange | null;
  speed: number;
  isPlaying: boolean;
  isTts: boolean;
}

type Listener = (snap: AudioSnapshot) => void;

class DualVoiceAudioEngine {
  private el: HTMLAudioElement;
  private activeId: string | null = null;
  private loopId: string | null = null;
  private loopRange: LoopRange | null = null;
  private loopRangeAudioId: string | null = null;
  private isPlaying = false;
  private isTts = false;
  private ttsStartedAt = 0;
  private ttsEstimatedDuration = 2.0;
  private snapshot: AudioSnapshot = {
    activeId: null,
    loopId: null,
    loopRange: null,
    speed: 0.9,
    isPlaying: false,
    isTts: false,
  };
  private loopTimer: number | null = null;
  private abPauseTimer: number | null = null;
  private abPaused = false;
  private speed = 0.9;
  private listeners = new Set<Listener>();
  private onPlayedCb: ((audioId: string) => void) | null = null;

  constructor() {
    this.el = new Audio();
    this.el.preload = 'none';
    this.el.addEventListener('timeupdate', () => this.handleTimeUpdate());
    this.el.addEventListener('play', () => {
      this.isPlaying = true;
      this.emit();
    });
    this.el.addEventListener('pause', () => {
      if (!this.abPaused) {
        this.isPlaying = false;
        this.emit();
      }
    });
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getSnapshot(): AudioSnapshot {
    return this.snapshot;
  }

  getAudioEl(): HTMLAudioElement {
    return this.el;
  }

  getSpeed(): number {
    return this.speed;
  }

  getTime(): number {
    if (this.isTts && this.isPlaying) {
      return Math.min(this.ttsEstimatedDuration, (performance.now() - this.ttsStartedAt) / 1000);
    }
    return Number.isFinite(this.el.currentTime) ? this.el.currentTime : 0;
  }

  getDuration(): number {
    if (this.isTts) return this.ttsEstimatedDuration;
    return Number.isFinite(this.el.duration) && this.el.duration > 0 ? this.el.duration : 0;
  }

  setOnPlayed(cb: (audioId: string) => void) {
    this.onPlayedCb = cb;
  }

  setSpeed(speed: number) {
    this.speed = speed;
    this.el.playbackRate = speed;
    this.emit();
  }

  setLoopRange(audioId: string, startSec: number, endSec: number) {
    const start = Math.max(0, Math.min(startSec, endSec));
    const end = Math.max(start + 0.15, Math.max(startSec, endSec));
    this.loopRangeAudioId = audioId;
    this.loopRange = { start, end };
    if (this.activeId === audioId && !this.isTts) {
      const cur = this.el.currentTime;
      if (cur < start || cur > end) {
        this.el.currentTime = start;
      }
    }
    this.emit();
  }

  clearLoopRange() {
    if (this.abPauseTimer !== null) {
      window.clearTimeout(this.abPauseTimer);
      this.abPauseTimer = null;
    }
    this.abPaused = false;
    this.loopRange = null;
    this.loopRangeAudioId = null;
    this.emit();
  }

  getLoopRangeFor(audioId: string): LoopRange | null {
    return this.loopRangeAudioId === audioId ? this.loopRange : null;
  }

  seek(sec: number, audioId?: string, fallbackText = '') {
    const target = Math.max(0, sec);
    if (audioId && this.activeId !== audioId) {
      this.playFrom(audioId, target, fallbackText);
      return;
    }
    if (!this.isTts) {
      const dur = this.getDuration();
      this.el.currentTime = dur > 0 ? Math.min(target, Math.max(0, dur - 0.05)) : target;
      if (this.el.paused && this.activeId) {
        this.el.playbackRate = this.speed;
        this.el.play().catch(() => {});
      }
    }
  }

  private handleTimeUpdate() {
    if (
      !this.activeId ||
      this.isTts ||
      this.abPaused ||
      !this.loopRange ||
      this.loopRangeAudioId !== this.activeId
    ) {
      return;
    }
    if (this.el.currentTime >= this.loopRange.end - 0.02) {
      this.abPaused = true;
      this.el.pause();
      const rangeStart = this.loopRange.start;
      const targetId = this.activeId;
      this.abPauseTimer = window.setTimeout(() => {
        this.abPauseTimer = null;
        if (this.activeId === targetId && this.loopRange && this.loopRangeAudioId === targetId) {
          this.abPaused = false;
          this.el.currentTime = rangeStart;
          this.el.playbackRate = this.speed;
          this.el.play().catch(() => this.stop());
        } else {
          this.abPaused = false;
        }
      }, 450);
    }
  }

  private emit() {
    this.snapshot = {
      activeId: this.activeId,
      loopId: this.loopId,
      loopRange: this.loopRange,
      speed: this.speed,
      isPlaying: this.isPlaying,
      isTts: this.isTts,
    };
    this.listeners.forEach((fn) => fn(this.snapshot));
  }

  stop(keepLoopRange = false) {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.abPauseTimer !== null) {
      window.clearTimeout(this.abPauseTimer);
      this.abPauseTimer = null;
    }
    this.abPaused = false;
    this.loopId = null;
    if (!keepLoopRange) {
      this.loopRange = null;
      this.loopRangeAudioId = null;
    }
    this.el.pause();
    try {
      this.el.currentTime = 0;
    } catch {
      // ignore before metadata loaded
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.activeId = null;
    this.isPlaying = false;
    this.isTts = false;
    this.emit();
  }

  speakText(text: string, customActiveId?: string) {
    this.stop();
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.activeId = customActiveId || `__tts_${text}`;
    this.isTts = true;
    this.isPlaying = true;
    this.ttsStartedAt = performance.now();
    const wordsCount = text.trim().split(/\s+/).filter(Boolean).length;
    this.ttsEstimatedDuration = Math.max(1.1, (wordsCount * 0.42) / Math.max(0.5, this.speed));
    this.emit();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = this.speed;
    u.onend = () => {
      this.activeId = null;
      this.isPlaying = false;
      this.isTts = false;
      this.emit();
    };
    u.onerror = () => {
      this.activeId = null;
      this.isPlaying = false;
      this.isTts = false;
      this.emit();
    };
    window.speechSynthesis.speak(u);
  }

  playFrom(audioId: string, startSec: number, fallbackText = '') {
    const keepRange = this.loopRangeAudioId === audioId;
    this.stop(keepRange);
    this.activeId = audioId;
    this.isTts = false;
    this.emit();

    const src = `./audio/mp3/${encodeURIComponent(audioId)}.mp3`;
    this.el.src = src;
    this.el.playbackRate = this.speed;
    (this.el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;

    const applySeekAndPlay = () => {
      try {
        const dur = this.getDuration();
        this.el.currentTime = dur > 0 ? Math.min(startSec, Math.max(0, dur - 0.05)) : Math.max(0, startSec);
      } catch {
        // ignore
      }
      this.el.playbackRate = this.speed;
      this.el
        .play()
        .then(() => {
          this.isPlaying = true;
          this.emit();
          this.onPlayedCb?.(audioId);
        })
        .catch(() => {
          if (fallbackText) this.speakText(fallbackText, audioId);
          else this.stop();
        });
    };

    this.el.onended = () => {
      if (this.loopRange && this.loopRangeAudioId === audioId) {
        this.abPaused = true;
        const rangeStart = this.loopRange.start;
        this.abPauseTimer = window.setTimeout(() => {
          this.abPauseTimer = null;
          if (this.activeId === audioId && this.loopRange && this.loopRangeAudioId === audioId) {
            this.abPaused = false;
            this.el.currentTime = rangeStart;
            this.el.playbackRate = this.speed;
            this.el.play().catch(() => this.stop());
          } else {
            this.abPaused = false;
          }
        }, 450);
        return;
      }
      this.activeId = null;
      this.isPlaying = false;
      this.emit();
    };

    this.el.onerror = () => {
      if (fallbackText) this.speakText(fallbackText, audioId);
      else this.stop();
    };

    if (this.el.readyState >= 1) {
      applySeekAndPlay();
    } else {
      const onLoaded = () => {
        this.el.removeEventListener('loadedmetadata', onLoaded);
        if (this.activeId === audioId) applySeekAndPlay();
      };
      this.el.addEventListener('loadedmetadata', onLoaded, { once: true });
      this.el.load();
    }
  }

  play(audioId: string, fallbackText = '', loop = false) {
    const wasSame = this.activeId === audioId && !loop;
    const wasSameLoop = this.loopId === audioId && loop;
    const keepRange = this.loopRangeAudioId === audioId;
    this.stop(keepRange);
    if (wasSame || wasSameLoop) return;

    this.activeId = audioId;
    this.isTts = false;
    if (loop) this.loopId = audioId;
    this.emit();

    this.el.src = `./audio/mp3/${encodeURIComponent(audioId)}.mp3`;
    this.el.playbackRate = this.speed;
    (this.el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;

    const startOffset = keepRange && this.loopRange ? this.loopRange.start : 0;

    this.el.onended = () => {
      if (this.loopRange && this.loopRangeAudioId === audioId) {
        this.abPaused = true;
        const rangeStart = this.loopRange.start;
        this.abPauseTimer = window.setTimeout(() => {
          this.abPauseTimer = null;
          if (this.activeId === audioId && this.loopRange && this.loopRangeAudioId === audioId) {
            this.abPaused = false;
            this.el.currentTime = rangeStart;
            this.el.playbackRate = this.speed;
            this.el.play().catch(() => this.stop());
          } else {
            this.abPaused = false;
          }
        }, 450);
        return;
      }
      if (this.loopId === audioId) {
        this.loopTimer = window.setTimeout(() => {
          if (this.loopId === audioId) {
            this.el.currentTime = 0;
            this.el.playbackRate = this.speed;
            this.el.play().catch(() => this.stop());
          }
        }, 1200);
      } else {
        this.activeId = null;
        this.isPlaying = false;
        this.emit();
      }
    };

    this.el.onerror = () => {
      if (fallbackText) this.speakText(fallbackText, audioId);
      else this.stop();
    };

    const startPlay = () => {
      if (startOffset > 0) {
        try {
          this.el.currentTime = startOffset;
        } catch {
          // ignore
        }
      }
      this.el
        .play()
        .then(() => {
          this.isPlaying = true;
          this.emit();
          this.onPlayedCb?.(audioId);
        })
        .catch(() => {
          if (fallbackText) this.speakText(fallbackText, audioId);
          else this.stop();
        });
    };

    if (startOffset > 0) {
      this.el.addEventListener(
        'loadedmetadata',
        () => {
          if (this.activeId === audioId) startPlay();
        },
        { once: true }
      );
      this.el.load();
    } else {
      startPlay();
    }
  }
}

export const audioEngine = new DualVoiceAudioEngine();

export function celebrateWin() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.72 },
    colors: ['#0B7275', '#2DD4BF', '#A84B0A', '#12733A'],
    disableForReducedMotion: true,
  });
}
