/**
 * Zero-dependency Web Audio API synthesizer + optional mobile haptics.
 * Supports independent toggles matching Meowdoku's 4-card settings bar:
 * 1. Cozy music-box loop (musicEnabled)
 * 2. Tactile UI & board SFX (sfxEnabled)
 * 3. Cute mouse squeaks (voiceEnabled)
 * 4. Haptic micro-vibrations (hapticsEnabled)
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private voiceEnabled = true;
  private hapticsEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  public setEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public configure(opts: {
    sfxEnabled?: boolean;
    musicEnabled?: boolean;
    voiceEnabled?: boolean;
    hapticsEnabled?: boolean;
  }): void {
    if (opts.sfxEnabled !== undefined) this.sfxEnabled = opts.sfxEnabled;
    if (opts.voiceEnabled !== undefined) this.voiceEnabled = opts.voiceEnabled;
    if (opts.hapticsEnabled !== undefined) this.hapticsEnabled = opts.hapticsEnabled;
    if (opts.musicEnabled !== undefined) {
      this.musicEnabled = opts.musicEnabled;
      if (this.musicEnabled) {
        this.startMusicLoop();
      } else {
        this.stopMusicLoop();
      }
    }
  }

  private vibrate(pattern: number | number[]): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    try {
      if (typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore blocked vibrate APIs
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    startOffset = 0,
    endFreq?: number,
    allowWhenSfxMuted = false,
  ): void {
    if (!allowWhenSfxMuted && !this.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private startMusicLoop(): void {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;
    const melody = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 659.25,
      523.25, 783.99, 659.25, 587.33, 440.0, 523.25, 659.25, 523.25,
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || document.hidden) return;
      const note = melody[this.musicStep % melody.length];
      this.musicStep++;
      this.playTone(note, 0.42, 'sine', 0.022, 0, undefined, true);
      if (this.musicStep % 4 === 1) {
        this.playTone(note * 0.5, 0.55, 'triangle', 0.015, 0, undefined, true);
      }
    }, 640);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playMarkX(): void {
    this.playTone(460, 0.055, 'triangle', 0.06, 0, 320);
    this.vibrate(8);
  }

  public playSwipeTick(step = 0): void {
    const pitch = Math.min(680, 420 + step * 24);
    this.playTone(pitch, 0.04, 'triangle', 0.042, 0, pitch * 0.85);
    this.vibrate(5);
  }

  public playEraseX(): void {
    this.playTone(310, 0.045, 'sine', 0.045, 0, 260);
    this.vibrate(6);
  }

  public playPlaceMouse(combo = 1): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = scale[Math.min(combo - 1, scale.length - 1)] ?? 523.25;
    this.playTone(base, 0.14, 'sine', 0.1, 0, base * 1.06);
    this.playTone(base * 1.5, 0.16, 'triangle', 0.055, 0.045);
    if (this.voiceEnabled) {
      this.playTone(1180, 0.06, 'sine', 0.032, 0.03, 1460, true);
    }
    this.vibrate([12, 24, 16]);
  }

  public playMistake(): void {
    this.playTone(210, 0.16, 'triangle', 0.11, 0, 135);
    this.playTone(155, 0.2, 'sine', 0.09, 0.07, 115);
    if (this.voiceEnabled) {
      this.playTone(620, 0.12, 'sine', 0.03, 0.02, 410, true);
    }
    this.vibrate(45);
  }

  public playHint(): void {
    this.playTone(659.25, 0.12, 'sine', 0.07, 0);
    this.playTone(880.0, 0.18, 'sine', 0.08, 0.07);
    this.vibrate(12);
  }

  public playSweep(): void {
    this.playTone(420, 0.06, 'triangle', 0.05, 0);
    this.playTone(520, 0.06, 'triangle', 0.05, 0.065);
    this.playTone(640, 0.08, 'triangle', 0.05, 0.13);
    this.vibrate([8, 25, 8, 25, 10]);
  }

  public playButtonTap(): void {
    this.playTone(540, 0.045, 'sine', 0.05, 0, 620);
    this.vibrate(6);
  }

  public playMascotGiggle(): void {
    if (this.voiceEnabled) {
      this.playTone(760, 0.075, 'sine', 0.065, 0, 980, true);
      this.playTone(960, 0.095, 'triangle', 0.06, 0.065, 1220, true);
    } else {
      this.playTone(680, 0.08, 'sine', 0.06, 0, 860);
    }
    this.vibrate([10, 20, 10]);
  }

  public playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.28, 'triangle', 0.1, i * 0.09);
      this.playTone(freq * 0.5, 0.25, 'sine', 0.05, i * 0.09);
    });
    this.vibrate([16, 40, 16, 40, 28]);
  }
}

export const soundEngine = new SoundEngine();
