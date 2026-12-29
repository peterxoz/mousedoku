/**
 * Zero-dependency Web Audio API cozy sound synthesizer.
 * Produces gentle, tactile woodblock ticks, chimes, and celebratory arpeggios
 * without relying on any external audio files.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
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
  ): void {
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

  public playMarkX(): void {
    this.playTone(460, 0.055, 'triangle', 0.06, 0, 320);
  }

  public playEraseX(): void {
    this.playTone(310, 0.045, 'sine', 0.045, 0, 260);
  }

  public playPlaceMouse(combo = 1): void {
    // Cozy pentatonic chime that lifts gently with combo streak
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = scale[Math.min(combo - 1, scale.length - 1)] ?? 523.25;
    this.playTone(base, 0.14, 'sine', 0.1, 0, base * 1.06);
    this.playTone(base * 1.5, 0.16, 'triangle', 0.055, 0.045);
  }

  public playMistake(): void {
    this.playTone(210, 0.16, 'triangle', 0.11, 0, 135);
    this.playTone(155, 0.2, 'sine', 0.09, 0.07, 115);
  }

  public playHint(): void {
    this.playTone(659.25, 0.12, 'sine', 0.07, 0);
    this.playTone(880.0, 0.18, 'sine', 0.08, 0.07);
  }

  public playSweep(): void {
    this.playTone(420, 0.06, 'triangle', 0.05, 0);
    this.playTone(520, 0.06, 'triangle', 0.05, 0.05);
    this.playTone(620, 0.08, 'triangle', 0.05, 0.1);
  }

  public playButtonTap(): void {
    this.playTone(540, 0.045, 'sine', 0.05, 0, 620);
  }

  public playMascotGiggle(): void {
    this.playTone(680, 0.08, 'sine', 0.075, 0, 860);
    this.playTone(880, 0.1, 'triangle', 0.07, 0.07, 1080);
  }

  public playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.28, 'triangle', 0.1, i * 0.09);
      this.playTone(freq * 0.5, 0.25, 'sine', 0.05, i * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
