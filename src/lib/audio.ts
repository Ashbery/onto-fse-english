import confetti from 'canvas-confetti';

export interface AudioSnapshot {
  activeId: string | null;
  loopId: string | null;
}

type Listener = (snap: AudioSnapshot) => void;

class DualVoiceAudioEngine {
  private el: HTMLAudioElement;
  private activeId: string | null = null;
  private loopId: string | null = null;
  private snapshot: AudioSnapshot = { activeId: null, loopId: null };
  private loopTimer: number | null = null;
  private speed = 0.85;
  private listeners = new Set<Listener>();
  private onPlayedCb: ((audioId: string) => void) | null = null;

  constructor() {
    this.el = new Audio();
    this.el.preload = 'none';
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getSnapshot(): AudioSnapshot {
    return this.snapshot;
  }

  setOnPlayed(cb: (audioId: string) => void) {
    this.onPlayedCb = cb;
  }

  setSpeed(speed: number) {
    this.speed = speed;
    this.el.playbackRate = speed;
  }

  private emit() {
    this.snapshot = { activeId: this.activeId, loopId: this.loopId };
    this.listeners.forEach((fn) => fn(this.snapshot));
  }

  stop() {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.loopId = null;
    this.el.pause();
    this.el.currentTime = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.activeId = null;
    this.emit();
  }

  speakText(text: string) {
    this.stop();
    if (!text || !('speechSynthesis' in window)) return;
    this.activeId = `__tts_${text}`;
    this.emit();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = this.speed;
    u.onend = () => {
      this.activeId = null;
      this.emit();
    };
    u.onerror = () => {
      this.activeId = null;
      this.emit();
    };
    window.speechSynthesis.speak(u);
  }

  play(audioId: string, fallbackText = '', loop = false) {
    const wasSame = this.activeId === audioId && !loop;
    const wasSameLoop = this.loopId === audioId && loop;
    this.stop();
    if (wasSame || wasSameLoop) return;

    this.activeId = audioId;
    if (loop) this.loopId = audioId;
    this.emit();

    this.el.src = `./audio/mp3/${encodeURIComponent(audioId)}.mp3`;
    this.el.playbackRate = this.speed;
    (this.el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;

    this.el.onended = () => {
      if (this.loopId === audioId) {
        this.loopTimer = window.setTimeout(() => {
          if (this.loopId === audioId) {
            this.el.currentTime = 0;
            this.el.playbackRate = this.speed;
            this.el.play().catch(() => this.stop());
          }
        }, 1500);
      } else {
        this.activeId = null;
        this.emit();
      }
    };

    this.el.onerror = () => {
      if (fallbackText) this.speakText(fallbackText);
      else this.stop();
    };

    this.el
      .play()
      .then(() => {
        this.onPlayedCb?.(audioId);
      })
      .catch(() => {
        if (fallbackText) this.speakText(fallbackText);
        else this.stop();
      });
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
    colors: ['#0D7377', '#2DD4BF', '#F59E42', '#15803D'],
    disableForReducedMotion: true,
  });
}
