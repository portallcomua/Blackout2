import { AudioSettings, SceneAmbientKind, SpeakerId } from '../types/game';

export type SfxKind = 'step' | 'pickup' | 'combine' | 'door' | 'spark_fail' | 'success' | 'click';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private voiceCache = new Map<string, string>();
  private settings: AudioSettings;
  private isTalkingCallback?: (speaking: boolean, speaker?: SpeakerId) => void;
  private musicStep = 0;

  constructor(settings: AudioSettings) {
    this.settings = { ...settings };
  }

  setTalkingListener(cb: (speaking: boolean, speaker?: SpeakerId) => void): void {
    this.isTalkingCallback = cb;
  }

  updateSettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (this.currentAudio) {
      this.currentAudio.volume = this.settings.muted ? 0 : this.settings.voiceVol;
    }
    if (this.settings.muted) {
      this.stopVoice();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startAmbientMusic(kind: SceneAmbientKind): void {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }

    const nichYakaMisyachna = [
      329.63, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63, 0,
      392.0, 440.0, 493.88, 440.0, 349.23, 329.63, 293.66, 0,
      293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66, 0,
      261.63, 293.66, 329.63, 293.66, 246.94, 220.0, 220.0, 0,
    ];
    const kozakFolk = [
      220.0, 220.0, 329.63, 261.63, 246.94, 220.0, 293.66, 0,
      293.66, 329.63, 349.23, 329.63, 293.66, 261.63, 246.94, 0,
      220.0, 261.63, 329.63, 440.0, 392.0, 349.23, 329.63, 0,
      293.66, 261.63, 246.94, 220.0, 196.0, 220.0, 220.0, 0,
    ];
    const rozpryahaite = [
      220.0, 261.63, 329.63, 329.63, 349.23, 329.63, 293.66, 0,
      293.66, 329.63, 392.0, 392.0, 440.0, 392.0, 329.63, 0,
      523.25, 493.88, 440.0, 392.0, 349.23, 329.63, 293.66, 0,
      261.63, 293.66, 329.63, 246.94, 220.0, 220.0, 220.0, 0,
    ];
    const chervonaKalyna = [
      220.0, 329.63, 329.63, 329.63, 349.23, 329.63, 293.66, 0,
      246.94, 293.66, 329.63, 293.66, 261.63, 246.94, 220.0, 0,
      329.63, 440.0, 440.0, 440.0, 493.88, 440.0, 392.0, 0,
      349.23, 329.63, 293.66, 246.94, 220.0, 220.0, 220.0, 0,
    ];
    const tunnelMystery = [
      164.81, 0, 196.0, 220.0, 196.0, 0, 164.81, 146.83,
      164.81, 0, 246.94, 220.0, 196.0, 174.61, 164.81, 0,
    ];
    const bunkerTension = [
      220.0, 246.94, 261.63, 220.0, 293.66, 261.63, 246.94, 0,
      329.63, 293.66, 261.63, 246.94, 220.0, 196.0, 220.0, 0,
    ];
    const festiveHopak = [
      293.66, 349.23, 440.0, 440.0, 523.25, 440.0, 392.0, 349.23,
      329.63, 392.0, 523.25, 493.88, 440.0, 392.0, 349.23, 0,
      440.0, 523.25, 587.33, 523.25, 493.88, 440.0, 392.0, 349.23,
      329.63, 392.0, 440.0, 349.23, 293.66, 293.66, 293.66, 0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (this.settings.muted || !this.settings.musicEnabled || this.settings.musicVol <= 0.02) {
        return;
      }
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const melody =
        kind === 'night_yard'
          ? nichYakaMisyachna
          : kind === 'shed_interior'
            ? kozakFolk
            : kind === 'shop_interior' || kind === 'market_alley'
              ? rozpryahaite
              : kind === 'tower_square' || kind === 'tv_rooftop'
                ? chervonaKalyna
                : kind === 'underground_tunnel'
                  ? tunnelMystery
                  : kind === 'festive_yard'
                    ? festiveHopak
                    : bunkerTension;
      const freq = melody[this.musicStep % melody.length];
      const stepIdx = this.musicStep;
      this.musicStep++;

      if (!freq) return;

      // Plucked bandura string (fundamental + gentle octave overtone)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, ctx.currentTime);
      osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime);

      const vol = this.settings.musicVol * 0.065;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.72);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.25;

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.75);
      osc2.stop(ctx.currentTime + 0.75);

      // Soft bass string every 4th beat
      if (stepIdx % 4 === 0) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(stepIdx % 8 === 0 ? 110 : 146.83, ctx.currentTime);
        bassGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        bassGain.gain.linearRampToValueAtTime(vol * 0.85, ctx.currentTime + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
        bassOsc.connect(bassGain);
        bassGain.connect(ctx.destination);
        bassOsc.start();
        bassOsc.stop(ctx.currentTime + 0.95);
      }
    }, 640);
  }

  stopAmbientMusic(): void {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playSfx(kind: SfxKind): void {
    if (this.settings.muted || this.settings.sfxVol <= 0.02) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.settings.sfxVol * 0.16;

    const tone = (
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType = 'triangle',
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + delay + duration);
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (kind) {
      case 'step':
        tone(125, 75, 0.06, 'sine');
        break;
      case 'click':
        tone(540, 420, 0.05, 'triangle');
        break;
      case 'pickup':
        tone(523, 784, 0.12, 'triangle');
        tone(784, 1046, 0.14, 'triangle', 0.08);
        break;
      case 'combine':
        tone(440, 660, 0.12, 'sine');
        tone(660, 880, 0.16, 'triangle', 0.1);
        tone(880, 1174, 0.18, 'triangle', 0.2);
        break;
      case 'door':
        tone(140, 95, 0.18, 'sawtooth');
        tone(180, 110, 0.18, 'triangle', 0.14);
        break;
      case 'spark_fail':
        tone(340, 90, 0.25, 'sawtooth');
        tone(240, 65, 0.3, 'square', 0.1);
        break;
      case 'success':
        tone(523.25, 523.25, 0.12, 'triangle', 0);
        tone(659.25, 659.25, 0.12, 'triangle', 0.12);
        tone(783.99, 1046.5, 0.26, 'triangle', 0.24);
        break;
    }
  }

  stopVoice(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isTalkingCallback?.(false);
  }

  async speak(text: string, speaker: SpeakerId): Promise<void> {
    this.stopVoice();
    if (this.settings.muted || this.settings.voiceVol <= 0.02) return;

    const clean = text.replace(/[«»—]/g, ' ').trim();
    if (!clean) return;

    const cacheKey = `${speaker}::${clean}`;
    const cachedUrl = this.voiceCache.get(cacheKey);
    if (cachedUrl) {
      this.playAudioUrl(cachedUrl, speaker);
      return;
    }

    try {
      this.isTalkingCallback?.(true, speaker);
      const apiBase = (import.meta.env.VITE_PUBLIC_API_URL as string | undefined)?.replace(/\/+$/, '') || '';
      const res = await fetch(`${apiBase}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, speaker }),
      });

      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        throw new Error('Empty audio payload');
      }

      const byteChars = atob(data.audioBase64);
      const byteNums = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNums[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([byteNums], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      this.voiceCache.set(cacheKey, url);
      this.playAudioUrl(url, speaker);
    } catch {
      // Graceful fallback to browser speechSynthesis if offline or TTS unavailable
      this.fallbackSpeechSynthesis(clean, speaker);
    }
  }

  private playAudioUrl(url: string, speaker: SpeakerId): void {
    const audio = new Audio(url);
    audio.volume = this.settings.muted ? 0 : this.settings.voiceVol;
    this.currentAudio = audio;
    this.isTalkingCallback?.(true, speaker);
    audio.onended = () => {
      if (this.currentAudio === audio) {
        this.currentAudio = null;
      }
      this.isTalkingCallback?.(false);
    };
    audio.onerror = () => {
      this.isTalkingCallback?.(false);
    };
    audio.play().catch(() => {
      this.isTalkingCallback?.(false);
    });
  }

  private fallbackSpeechSynthesis(text: string, speaker: SpeakerId): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.isTalkingCallback?.(false);
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'uk-UA';
      utter.rate =
        speaker === 'galya' || speaker === 'liuda'
          ? 1.04
          : speaker === 'cat' || speaker === 'frog' || speaker === 'petro'
            ? 0.85
            : speaker === 'pigeon' || speaker === 'robot'
              ? 1.12
              : 0.96;
      utter.pitch =
        speaker === 'galya' || speaker === 'liuda'
          ? 1.16
          : speaker === 'villain' || speaker === 'frog'
            ? 0.8
            : speaker === 'pigeon' || speaker === 'robot'
              ? 1.28
              : speaker === 'petro'
                ? 0.88
                : speaker === 'vynnyk'
                  ? 1.05
                  : 0.98;
      utter.volume = this.settings.voiceVol;
      const ukVoice = window.speechSynthesis
        .getVoices()
        .find((v) => v.lang.toLowerCase().startsWith('uk'));
      if (ukVoice) utter.voice = ukVoice;
      utter.onend = () => this.isTalkingCallback?.(false);
      utter.onerror = () => this.isTalkingCallback?.(false);
      this.isTalkingCallback?.(true, speaker);
      window.speechSynthesis.speak(utter);
    } catch {
      this.isTalkingCallback?.(false);
    }
  }
}
