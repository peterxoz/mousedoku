/**
 * Studio-grade zero-dependency Web Audio API synthesizer + tactile haptics bridge.
 * Supports independent toggles matching Mousedoku's 4-channel settings bar:
 * 1. Cozy music-box & warm pad loop (musicEnabled)
 * 2. Multi-harmonic foley & acoustic board SFX (sfxEnabled)
 * 3. Expressive mouse squeak vocalizations (voiceEnabled)
 * 4. Calibrated tactile haptics & visual pulse bus (hapticsEnabled)
 */

import { haptics } from '../utils/haptics';

interface AudioBuses {
  ctx: AudioContext;
  sfxOut: AudioNode;
  musicOut: GainNode;
}

interface MarimbaOptions {
  duration?: number;
  volume?: number;
  startOffset?: number;
  cutoff?: number;
  endFreq?: number;
  malletBrightness?: number;
  toMusicBus?: boolean;
}

interface CelestaOptions {
  duration?: number;
  volume?: number;
  startOffset?: number;
  cutoff?: number;
  shimmer?: number;
  toMusicBus?: boolean;
}

interface WoodblockOptions {
  duration?: number;
  volume?: number;
  startOffset?: number;
  endFreq?: number;
  clickGain?: number;
}

interface NoiseBurstOptions {
  duration: number;
  volume: number;
  startOffset?: number;
  filterType?: BiquadFilterType;
  freqStart: number;
  freqEnd?: number;
  q?: number;
  attack?: number;
}

type SqueakVariant = 'happy' | 'giggle' | 'oops' | 'whimper' | 'cheer';

interface MusicStep {
  melody?: number;
  harmony?: number;
  bass?: [number, number];
  velocity?: number;
}

// Warm Ghibli / Nintendo-inspired 32-step music-box progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
const COZY_MUSIC_SEQUENCE: readonly MusicStep[] = [
  // Bar 1: Cmaj7
  { bass: [130.81, 196.0], melody: 659.25, velocity: 0.95 },
  { melody: 783.99, velocity: 0.72 },
  { melody: 987.77, harmony: 523.25, velocity: 0.85 },
  { melody: 783.99, velocity: 0.65 },
  { melody: 1046.5, harmony: 659.25, velocity: 0.92 },
  { melody: 987.77, velocity: 0.7 },
  { melody: 783.99, velocity: 0.76 },
  {},
  // Bar 2: Am7
  { bass: [110.0, 164.81], melody: 659.25, velocity: 0.9 },
  { melody: 783.99, velocity: 0.68 },
  { melody: 880.0, harmony: 523.25, velocity: 0.86 },
  { melody: 783.99, velocity: 0.66 },
  { melody: 659.25, harmony: 440.0, velocity: 0.82 },
  { melody: 587.33, velocity: 0.68 },
  { melody: 523.25, velocity: 0.74 },
  {},
  // Bar 3: Fmaj7
  { bass: [174.61, 220.0], melody: 698.46, velocity: 0.92 },
  { melody: 880.0, velocity: 0.72 },
  { melody: 1046.5, harmony: 659.25, velocity: 0.88 },
  { melody: 880.0, velocity: 0.68 },
  { melody: 987.77, harmony: 659.25, velocity: 0.84 },
  { melody: 880.0, velocity: 0.7 },
  { melody: 659.25, velocity: 0.74 },
  {},
  // Bar 4: G6 -> gentle resolve
  { bass: [196.0, 246.94], melody: 783.99, velocity: 0.9 },
  { melody: 880.0, velocity: 0.7 },
  { melody: 987.77, harmony: 587.33, velocity: 0.84 },
  { melody: 783.99, velocity: 0.66 },
  { melody: 659.25, harmony: 587.33, velocity: 0.8 },
  { melody: 587.33, velocity: 0.68 },
  { melody: 523.25, velocity: 0.78 },
  {},
];

const SWIPE_PENTATONIC = [
  440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5,
] as const;

const COMBO_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5] as const;
const BOARD_DROP_SCALE = [440.0, 523.25, 587.33, 659.25, 783.99, 1046.5] as const;
const REVEAL_HARP_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51] as const;
const REGION_ORB_PENTATONIC = [
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98,
] as const;

function getNowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function clampFreq(ctx: AudioContext, freq: number): number {
  const maxFreq = Math.max(2000, (ctx.sampleRate || 44100) * 0.44);
  return Math.min(maxFreq, Math.max(40, freq));
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxOut: AudioNode | null = null;
  private musicOut: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private sfxEnabled = true;
  private musicEnabled = false;
  private voiceEnabled = true;

  private musicTimer: number | null = null;
  private musicStep = 0;
  private visibilityBound = false;
  private lastSwipeAudioAt = -Infinity;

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
    if (opts.hapticsEnabled !== undefined) {
      haptics.setEnabled(opts.hapticsEnabled);
    }
    if (opts.musicEnabled !== undefined) {
      this.musicEnabled = opts.musicEnabled;
      if (this.musicEnabled) {
        this.bindVisibilityHandler();
        this.startMusicLoop();
      } else {
        this.stopMusicLoop();
      }
    }
  }

  private bindVisibilityHandler(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    try {
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.musicOut) return;
        const now = this.ctx.currentTime;
        const target = document.hidden || !this.musicEnabled ? 0.0001 : 1;
        try {
          this.musicOut.gain.cancelScheduledValues(now);
          this.musicOut.gain.setTargetAtTime(target, now, 0.06);
        } catch {
          // Ignore gain scheduling issues on suspended/closed contexts
        }
      });
    } catch {
      // Ignore in non-DOM test environments
    }
  }

  private getBuses(): AudioBuses | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.value = 0.92;

        if (typeof ctx.createDynamicsCompressor === 'function') {
          const compressor = ctx.createDynamicsCompressor();
          compressor.threshold.value = -12;
          compressor.knee.value = 18;
          compressor.ratio.value = 4;
          compressor.attack.value = 0.004;
          compressor.release.value = 0.16;
          compressor.connect(masterGain);
          masterGain.connect(ctx.destination);
          this.sfxOut = compressor;
        } else {
          masterGain.connect(ctx.destination);
          this.sfxOut = masterGain;
        }

        const musicGain = ctx.createGain();
        musicGain.gain.value = 1;
        musicGain.connect(this.sfxOut);
        this.musicOut = musicGain;
        this.ctx = ctx;
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      try {
        const res = this.ctx.resume();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            // Autoplay gate before first user gesture
          });
        }
      } catch {
        // Ignore resume errors
      }
    }

    if (!this.ctx || !this.sfxOut || !this.musicOut) return null;
    return { ctx: this.ctx, sfxOut: this.sfxOut, musicOut: this.musicOut };
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    try {
      const length = Math.max(1024, Math.floor(ctx.sampleRate * 0.6));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      // Warm slightly-smoothed noise to eliminate digital harshness
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.25 + white * 0.75;
        data[i] = last;
      }
      this.noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  /**
   * Warm rosewood marimba voice: fundamental sine + soft octave overtone + brief mallet knock
   * sculpted through a silky low-pass filter.
   */
  private playMarimba(freq: number, opts: MarimbaOptions = {}): void {
    const buses = this.getBuses();
    if (!buses) return;
    const { ctx } = buses;
    const dest = opts.toMusicBus ? buses.musicOut : buses.sfxOut;

    const duration = opts.duration ?? 0.18;
    const volume = Math.max(0.0005, opts.volume ?? 0.085);
    const startOffset = Math.max(0, opts.startOffset ?? 0);
    const now = ctx.currentTime + startOffset;
    const endTime = now + Math.max(0.03, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(clampFreq(ctx, opts.cutoff ?? 3200), now);
    filter.Q.value = 0.7;
    filter.connect(dest);

    // Body fundamental
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(clampFreq(ctx, freq), now);
    if (opts.endFreq !== undefined) {
      osc1.frequency.exponentialRampToValueAtTime(clampFreq(ctx, opts.endFreq), endTime);
    }
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(volume, now + 0.005);
    g1.gain.exponentialRampToValueAtTime(0.0001, endTime);
    osc1.connect(g1);
    g1.connect(filter);
    osc1.start(now);
    osc1.stop(endTime + 0.02);

    // Warm 2nd harmonic
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(clampFreq(ctx, freq * 2), now);
    const h2End = now + Math.max(0.025, duration * 0.58);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(volume * 0.24, now + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, h2End);
    osc2.connect(g2);
    g2.connect(filter);
    osc2.start(now);
    osc2.stop(h2End + 0.02);

    // Woody mallet strike transient (4th harmonic ping, 24ms decay)
    const brightness = opts.malletBrightness ?? 0.16;
    if (brightness > 0.01) {
      const osc3 = ctx.createOscillator();
      const g3 = ctx.createGain();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(clampFreq(ctx, freq * 3.98), now);
      const hitEnd = now + 0.028;
      g3.gain.setValueAtTime(0.0001, now);
      g3.gain.linearRampToValueAtTime(volume * brightness, now + 0.002);
      g3.gain.exponentialRampToValueAtTime(0.0001, hitEnd);
      osc3.connect(g3);
      g3.connect(filter);
      osc3.start(now);
      osc3.stop(hitEnd + 0.015);
    }
  }

  /**
   * Glassy celesta / music-box bell voice with gentle detuned shimmer harmonic.
   */
  private playCelesta(freq: number, opts: CelestaOptions = {}): void {
    const buses = this.getBuses();
    if (!buses) return;
    const { ctx } = buses;
    const dest = opts.toMusicBus ? buses.musicOut : buses.sfxOut;

    const duration = opts.duration ?? 0.34;
    const volume = Math.max(0.0005, opts.volume ?? 0.065);
    const startOffset = Math.max(0, opts.startOffset ?? 0);
    const now = ctx.currentTime + startOffset;
    const endTime = now + Math.max(0.04, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(clampFreq(ctx, opts.cutoff ?? 4600), now);
    filter.Q.value = 0.6;
    filter.connect(dest);

    // Pure bell fundamental
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(clampFreq(ctx, freq), now);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(volume, now + 0.007);
    g1.gain.exponentialRampToValueAtTime(0.0001, endTime);
    osc1.connect(g1);
    g1.connect(filter);
    osc1.start(now);
    osc1.stop(endTime + 0.025);

    // Bell shimmer overtone (slight natural detune for warm chorus glow)
    const shimmer = opts.shimmer ?? 0.22;
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(clampFreq(ctx, freq * 2.003), now);
    const sEnd = now + Math.max(0.03, duration * 0.68);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(volume * shimmer, now + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0001, sEnd);
    osc2.connect(g2);
    g2.connect(filter);
    osc2.start(now);
    osc2.stop(sEnd + 0.02);
  }

  /**
   * Tactile hollow maple woodblock tap: quick pitch-dropping resonant tone + tiny filtered click.
   */
  private playWoodblock(freq: number, opts: WoodblockOptions = {}): void {
    const buses = this.getBuses();
    if (!buses) return;
    const { ctx, sfxOut } = buses;

    const duration = opts.duration ?? 0.06;
    const volume = Math.max(0.0005, opts.volume ?? 0.075);
    const startOffset = Math.max(0, opts.startOffset ?? 0);
    const now = ctx.currentTime + startOffset;
    const endTime = now + Math.max(0.025, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(clampFreq(ctx, freq * 3.4), now);
    filter.Q.value = 1.1;
    filter.connect(sfxOut);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(clampFreq(ctx, freq), now);
    osc.frequency.exponentialRampToValueAtTime(
      clampFreq(ctx, opts.endFreq ?? freq * 0.72),
      endTime,
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    osc.connect(gain);
    gain.connect(filter);
    osc.start(now);
    osc.stop(endTime + 0.015);

    const clickGain = opts.clickGain ?? 0.026;
    if (clickGain > 0.001) {
      this.playNoiseBurst({
        duration: 0.018,
        volume: clickGain,
        startOffset,
        filterType: 'bandpass',
        freqStart: freq * 2.4,
        freqEnd: freq * 1.4,
        q: 2.6,
        attack: 0.002,
      });
    }
  }

  /**
   * Filtered acoustic noise burst for paper scuffs, broom whooshes, and wood taps.
   */
  private playNoiseBurst(opts: NoiseBurstOptions): void {
    const buses = this.getBuses();
    if (!buses) return;
    const { ctx, sfxOut } = buses;
    const buffer = this.getNoiseBuffer(ctx);
    if (!buffer) return;

    const startOffset = Math.max(0, opts.startOffset ?? 0);
    const now = ctx.currentTime + startOffset;
    const duration = Math.max(0.015, opts.duration);
    const endTime = now + duration;
    const attack = Math.min(duration * 0.45, Math.max(0.002, opts.attack ?? 0.004));

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? 'bandpass';
    filter.Q.value = opts.q ?? 1.8;
    filter.frequency.setValueAtTime(clampFreq(ctx, opts.freqStart), now);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(clampFreq(ctx, opts.freqEnd), endTime);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.0005, opts.volume), now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxOut);

    src.start(now);
    src.stop(endTime + 0.02);
  }

  /**
   * Soft warm filtered chord pad note (used for cozy background music & expressive loss chords).
   */
  private playWarmPadNote(
    freq: number,
    duration: number,
    volume: number,
    startOffset: number,
    opts?: {
      type?: OscillatorType;
      cutoffStart?: number;
      cutoffEnd?: number;
      endFreq?: number;
      attack?: number;
      toMusicBus?: boolean;
    },
  ): void {
    const buses = this.getBuses();
    if (!buses) return;
    const { ctx } = buses;
    const dest = opts?.toMusicBus ? buses.musicOut : buses.sfxOut;

    const now = ctx.currentTime + Math.max(0, startOffset);
    const endTime = now + Math.max(0.04, duration);
    const attack = Math.min(duration * 0.4, Math.max(0.008, opts?.attack ?? 0.03));

    const osc = ctx.createOscillator();
    osc.type = opts?.type ?? 'triangle';
    osc.frequency.setValueAtTime(clampFreq(ctx, freq), now);
    if (opts?.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(clampFreq(ctx, opts.endFreq), endTime);
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(clampFreq(ctx, opts?.cutoffStart ?? 1100), now);
    if (opts?.cutoffEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(clampFreq(ctx, opts.cutoffEnd), endTime);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.0005, volume), now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(endTime + 0.03);
  }

  /**
   * Adorable organic mouse chirp vocalizations (respects independent `voiceEnabled` toggle).
   */
  private playMouseSqueak(variant: SqueakVariant, startOffset = 0, pitchShift = 1): void {
    if (!this.voiceEnabled) return;
    const buses = this.getBuses();
    if (!buses) return;
    const { ctx, sfxOut } = buses;

    const playChirp = (
      fStart: number,
      fMid: number,
      fEnd: number,
      dur: number,
      vol: number,
      offset: number,
    ): void => {
      const now = ctx.currentTime + Math.max(0, offset);
      const mid = now + dur * 0.48;
      const end = now + dur;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(clampFreq(ctx, fStart * pitchShift), now);
      osc.frequency.exponentialRampToValueAtTime(clampFreq(ctx, fMid * pitchShift), mid);
      osc.frequency.exponentialRampToValueAtTime(clampFreq(ctx, fEnd * pitchShift), end);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(clampFreq(ctx, fMid * pitchShift * 1.05), now);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxOut);

      osc.start(now);
      osc.stop(end + 0.015);
    };

    switch (variant) {
      case 'happy':
        playChirp(1040, 1460, 1280, 0.068, 0.036, startOffset);
        break;
      case 'giggle':
        playChirp(820, 1140, 960, 0.075, 0.055, startOffset);
        playChirp(960, 1340, 1120, 0.08, 0.058, startOffset + 0.072);
        playChirp(1120, 1560, 1380, 0.095, 0.052, startOffset + 0.145);
        break;
      case 'oops':
        playChirp(740, 620, 410, 0.125, 0.036, startOffset);
        break;
      case 'whimper':
        playChirp(640, 510, 350, 0.18, 0.042, startOffset);
        playChirp(480, 390, 295, 0.24, 0.034, startOffset + 0.17);
        break;
      case 'cheer':
        playChirp(980, 1380, 1240, 0.075, 0.045, startOffset);
        playChirp(1220, 1680, 1520, 0.11, 0.048, startOffset + 0.085);
        break;
    }
  }

  /* ------------------------------------------------------------------------ */
  /* Cozy Music-Box Background Loop                                           */
  /* ------------------------------------------------------------------------ */

  private startMusicLoop(): void {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      if (typeof document !== 'undefined' && document.hidden) return;

      const step = COZY_MUSIC_SEQUENCE[this.musicStep % COZY_MUSIC_SEQUENCE.length];
      this.musicStep++;
      if (!step) return;

      const vel = step.velocity ?? 0.78;
      if (step.bass) {
        this.playWarmPadNote(step.bass[0], 1.75, 0.014, 0, {
          type: 'sine',
          cutoffStart: 620,
          attack: 0.08,
          toMusicBus: true,
        });
        this.playWarmPadNote(step.bass[1], 1.5, 0.011, 0.02, {
          type: 'triangle',
          cutoffStart: 780,
          attack: 0.09,
          toMusicBus: true,
        });
      }
      if (step.melody !== undefined) {
        this.playCelesta(step.melody, {
          duration: 0.62,
          volume: 0.017 * vel,
          cutoff: 2100,
          shimmer: 0.16,
          toMusicBus: true,
        });
      }
      if (step.harmony !== undefined) {
        this.playMarimba(step.harmony, {
          duration: 0.48,
          volume: 0.013 * vel,
          cutoff: 1650,
          malletBrightness: 0.06,
          toMusicBus: true,
        });
      }
    }, 460);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /* ------------------------------------------------------------------------ */
  /* Public Gameplay & UI Foley Methods                                       */
  /* ------------------------------------------------------------------------ */

  public playMarkX(): void {
    if (this.sfxEnabled) {
      this.playWoodblock(530, { duration: 0.052, volume: 0.072, endFreq: 350, clickGain: 0.024 });
      this.playNoiseBurst({
        duration: 0.024,
        volume: 0.018,
        filterType: 'bandpass',
        freqStart: 1950,
        freqEnd: 1200,
        q: 2.2,
      });
    }
    haptics.markX();
  }

  public playSwipeTick(step = 0): void {
    if (this.sfxEnabled) {
      const now = getNowMs();
      if (now - this.lastSwipeAudioAt >= 22) {
        this.lastSwipeAudioAt = now;
        const safeStep = Number.isFinite(step) ? Math.max(0, Math.floor(step)) : 0;
        const idx = Math.min(safeStep, SWIPE_PENTATONIC.length - 1);
        const freq = SWIPE_PENTATONIC[idx] ?? 523.25;
        this.playWoodblock(freq, {
          duration: 0.044,
          volume: 0.052,
          endFreq: freq * 0.86,
          clickGain: 0.015,
        });
      }
    }
    haptics.swipeTick(step);
  }

  public playEraseX(): void {
    if (this.sfxEnabled) {
      this.playMarimba(330, {
        duration: 0.065,
        volume: 0.048,
        endFreq: 245,
        cutoff: 1500,
        malletBrightness: 0.05,
      });
      this.playNoiseBurst({
        duration: 0.032,
        volume: 0.014,
        filterType: 'lowpass',
        freqStart: 1400,
        freqEnd: 720,
        q: 0.9,
      });
    }
    haptics.eraseX();
  }

  public playPlaceMouse(combo = 1): void {
    const safeCombo = Number.isFinite(combo) ? Math.max(1, Math.floor(combo)) : 1;
    const base = COMBO_SCALE[Math.min(safeCombo - 1, COMBO_SCALE.length - 1)] ?? 523.25;

    if (this.sfxEnabled) {
      // Cushioned woody landing body
      this.playWarmPadNote(185, 0.055, 0.052, 0, {
        type: 'sine',
        endFreq: 118,
        cutoffStart: 560,
        attack: 0.004,
      });

      // Warm rosewood marimba root + harmonic fifth
      this.playMarimba(base, {
        duration: 0.22,
        volume: 0.1,
        endFreq: base * 1.015,
        cutoff: 3400,
        malletBrightness: 0.2,
      });
      this.playCelesta(base * 1.5, {
        duration: 0.26,
        volume: 0.06,
        startOffset: 0.04,
        cutoff: 4800,
      });

      // Escalating harmonic bloom at higher combos
      if (safeCombo >= 2) {
        this.playCelesta(base * 2, {
          duration: 0.3,
          volume: 0.042,
          startOffset: 0.075,
          cutoff: 5200,
        });
      }
      if (safeCombo >= 4) {
        this.playCelesta(base * 1.25, {
          duration: 0.32,
          volume: 0.046,
          startOffset: 0.058,
          cutoff: 5000,
        });
        this.playCelesta(base * 2.5, {
          duration: 0.36,
          volume: 0.034,
          startOffset: 0.105,
          cutoff: 5600,
        });
      }
    }

    // Adorable pitch-escalating mouse squeak when voice is enabled
    const pitchLift = 1 + Math.min(safeCombo - 1, 5) * 0.045;
    this.playMouseSqueak('happy', 0.025, pitchLift);

    haptics.placeMouse(safeCombo);
  }

  public playLineClear(): void {
    if (this.sfxEnabled) {
      const sparkle = [783.99, 880.0, 1046.5, 1174.66, 1567.98];
      this.playMarimba(523.25, { duration: 0.24, volume: 0.075, cutoff: 2600 });
      sparkle.forEach((freq, i) => {
        this.playCelesta(freq, {
          duration: 0.28 + i * 0.03,
          volume: 0.048 + i * 0.005,
          startOffset: 0.025 + i * 0.036,
          cutoff: 5400,
          shimmer: 0.28,
        });
      });
    }
    haptics.lineCleared();
  }

  public playMistake(): void {
    if (this.sfxEnabled) {
      // Muffled woody bonk + minor-second thud (never a harsh digital buzzer)
      this.playWarmPadNote(152, 0.14, 0.095, 0, {
        type: 'sine',
        endFreq: 86,
        cutoffStart: 420,
        attack: 0.005,
      });
      this.playMarimba(233.08, {
        duration: 0.19,
        volume: 0.095,
        endFreq: 174.61,
        cutoff: 950,
        malletBrightness: 0.08,
      });
      this.playMarimba(220.0, {
        duration: 0.24,
        volume: 0.082,
        startOffset: 0.065,
        endFreq: 146.83,
        cutoff: 820,
        malletBrightness: 0.05,
      });
      this.playNoiseBurst({
        duration: 0.045,
        volume: 0.032,
        filterType: 'lowpass',
        freqStart: 620,
        freqEnd: 240,
        q: 1.1,
      });
    }
    this.playMouseSqueak('oops', 0.02);
    haptics.mistake();
  }

  public playLose(): void {
    if (this.sfxEnabled) {
      // Warm orchestral descending sad trombone / muted cello phrase
      const melodySteps: ReadonlyArray<{ f: number; end?: number; dur: number; at: number }> = [
        { f: 349.23, dur: 0.26, at: 0.0 }, // F4
        { f: 329.63, dur: 0.26, at: 0.22 }, // E4
        { f: 311.13, dur: 0.28, at: 0.44 }, // Eb4
        { f: 293.66, end: 274.0, dur: 0.62, at: 0.66 }, // D4 -> drooping sag
      ];
      const bassSteps: ReadonlyArray<{ f: number; end?: number; dur: number; at: number }> = [
        { f: 174.61, dur: 0.28, at: 0.0 },
        { f: 164.81, dur: 0.28, at: 0.22 },
        { f: 155.56, dur: 0.3, at: 0.44 },
        { f: 146.83, end: 138.59, dur: 0.66, at: 0.66 },
      ];

      for (const note of melodySteps) {
        this.playWarmPadNote(note.f, note.dur, 0.065, note.at, {
          type: 'sawtooth',
          cutoffStart: 760,
          cutoffEnd: 340,
          endFreq: note.end,
          attack: 0.025,
        });
        this.playWarmPadNote(note.f, note.dur, 0.052, note.at, {
          type: 'triangle',
          cutoffStart: 920,
          cutoffEnd: 460,
          endFreq: note.end,
          attack: 0.02,
        });
      }
      for (const bass of bassSteps) {
        this.playWarmPadNote(bass.f, bass.dur, 0.055, bass.at, {
          type: 'sine',
          cutoffStart: 420,
          endFreq: bass.end,
          attack: 0.03,
        });
      }
    }
    this.playMouseSqueak('whimper', 0.14);
    haptics.outOfCheese();
  }

  public playHint(): void {
    if (this.sfxEnabled) {
      // Luminous rising lantern celesta chime
      const notes = [659.25, 880.0, 1108.73, 1318.51];
      notes.forEach((freq, i) => {
        this.playCelesta(freq, {
          duration: 0.26 + i * 0.05,
          volume: 0.052 + i * 0.006,
          startOffset: i * 0.052,
          cutoff: 5200,
          shimmer: 0.28,
        });
      });
    }
    haptics.hint();
  }

  public playSweep(): void {
    if (this.sfxEnabled) {
      // Smooth broom-whoosh sweep + dainty glittering cleanup plinks
      this.playNoiseBurst({
        duration: 0.22,
        volume: 0.038,
        filterType: 'bandpass',
        freqStart: 680,
        freqEnd: 2450,
        q: 1.5,
        attack: 0.035,
      });
      this.playNoiseBurst({
        duration: 0.15,
        volume: 0.024,
        startOffset: 0.1,
        filterType: 'bandpass',
        freqStart: 2200,
        freqEnd: 980,
        q: 1.6,
        attack: 0.02,
      });

      const plinks = [587.33, 739.99, 880.0, 1174.66];
      plinks.forEach((freq, i) => {
        this.playCelesta(freq, {
          duration: 0.16,
          volume: 0.044,
          startOffset: 0.02 + i * 0.048,
          cutoff: 4600,
        });
      });
    }
    haptics.sweep();
  }

  public playReveal(): void {
    if (this.sfxEnabled) {
      // Magical rising harp/celesta glissando + happy triumphant chime
      this.playNoiseBurst({
        duration: 0.22,
        volume: 0.022,
        filterType: 'highpass',
        freqStart: 2600,
        freqEnd: 5200,
        q: 0.8,
        attack: 0.04,
      });
      REVEAL_HARP_SCALE.forEach((freq, i) => {
        this.playCelesta(freq, {
          duration: 0.34,
          volume: 0.042 + i * 0.004,
          startOffset: i * 0.032,
          cutoff: 5400,
          shimmer: 0.26,
        });
      });
      // Final happy harmonic chime bloom
      const finaleAt = REVEAL_HARP_SCALE.length * 0.032 + 0.02;
      this.playMarimba(1046.5, { duration: 0.36, volume: 0.08, startOffset: finaleAt });
      this.playCelesta(1567.98, {
        duration: 0.46,
        volume: 0.068,
        startOffset: finaleAt + 0.025,
        cutoff: 5800,
        shimmer: 0.32,
      });
    }
    this.playMouseSqueak('happy', 0.24, 1.08);
    haptics.reveal();
  }

  public playUndo(): void {
    if (this.sfxEnabled) {
      // Crisp descending woodblock rewind double-tick
      this.playWoodblock(590, { duration: 0.048, volume: 0.064, endFreq: 430, clickGain: 0.02 });
      this.playWoodblock(430, {
        duration: 0.056,
        volume: 0.056,
        startOffset: 0.055,
        endFreq: 295,
        clickGain: 0.016,
      });
      this.playNoiseBurst({
        duration: 0.075,
        volume: 0.016,
        filterType: 'bandpass',
        freqStart: 1900,
        freqEnd: 780,
        q: 2.0,
      });
    }
    haptics.undo();
  }

  public playBoardDrop(size = 6): void {
    if (this.sfxEnabled) {
      // Cascading wooden marimba raindrop ripple (4-6 tiny ascending woody plinks over ~260ms)
      const safeSize = Number.isFinite(size) ? size : 6;
      const count = safeSize <= 5 ? 4 : safeSize <= 7 ? 5 : 6;
      const totalSpan = 0.25;
      const spacing = totalSpan / Math.max(1, count - 1);

      for (let i = 0; i < count; i++) {
        const freq = BOARD_DROP_SCALE[i] ?? 1046.5;
        const offset = i * spacing;
        const isLast = i === count - 1;
        this.playWoodblock(freq * 0.92, {
          duration: 0.04,
          volume: 0.036 + i * 0.004,
          startOffset: offset,
          endFreq: freq * 0.82,
          clickGain: 0.012,
        });
        this.playMarimba(freq, {
          duration: isLast ? 0.22 : 0.11,
          volume: isLast ? 0.072 : 0.048 + i * 0.004,
          startOffset: offset,
          cutoff: 2800 + i * 240,
          malletBrightness: 0.22,
        });
      }
    }
    haptics.boardCascade();
  }

  public playToggle(on: boolean): void {
    if (this.sfxEnabled) {
      if (on) {
        this.playWoodblock(500, { duration: 0.038, volume: 0.055, endFreq: 660, clickGain: 0.02 });
        this.playCelesta(880, {
          duration: 0.12,
          volume: 0.045,
          startOffset: 0.028,
          cutoff: 4200,
        });
      } else {
        this.playWoodblock(540, { duration: 0.042, volume: 0.05, endFreq: 340, clickGain: 0.016 });
      }
    }
    haptics.toggle(on);
  }

  public playButtonTap(): void {
    if (this.sfxEnabled) {
      // Crisp velvety pebble/wood UI tap
      this.playWoodblock(640, { duration: 0.036, volume: 0.052, endFreq: 520, clickGain: 0.016 });
      this.playMarimba(587.33, {
        duration: 0.05,
        volume: 0.03,
        endFreq: 640,
        cutoff: 2400,
        malletBrightness: 0.08,
      });
    }
    haptics.tap();
  }

  public playMascotGiggle(): void {
    if (this.voiceEnabled) {
      this.playMouseSqueak('giggle', 0);
    }
    if (this.sfxEnabled) {
      const chuckle = [659.25, 783.99, 987.77];
      chuckle.forEach((freq, i) => {
        this.playMarimba(freq, {
          duration: 0.11,
          volume: this.voiceEnabled ? 0.036 : 0.06,
          startOffset: i * 0.065,
          cutoff: 3200,
        });
      });
    }
    haptics.mascotPet();
  }

  public playWin(): void {
    if (this.sfxEnabled) {
      // Warm grounded victory chord bed
      this.playWarmPadNote(261.63, 0.9, 0.046, 0, { type: 'sine', cutoffStart: 900, attack: 0.03 });
      this.playWarmPadNote(392.0, 0.85, 0.036, 0.04, {
        type: 'triangle',
        cutoffStart: 1200,
        attack: 0.03,
      });

      // Celebratory confetti pop transient
      this.playNoiseBurst({
        duration: 0.065,
        volume: 0.034,
        filterType: 'bandpass',
        freqStart: 1800,
        freqEnd: 3800,
        q: 1.2,
      });

      // Joyful ascending marimba & celesta fanfare
      const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
      fanfare.forEach((freq, i) => {
        const at = i * 0.075;
        this.playMarimba(freq, {
          duration: 0.32,
          volume: 0.088,
          startOffset: at,
          cutoff: 3800,
          malletBrightness: 0.22,
        });
        this.playCelesta(freq * 1.5, {
          duration: 0.38,
          volume: 0.042,
          startOffset: at + 0.02,
          cutoff: 5400,
        });
      });

      // Final shimmering Cmaj9 resolution chord
      const chordAt = fanfare.length * 0.075 + 0.04;
      const finaleChord = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1567.98];
      finaleChord.forEach((freq, idx) => {
        this.playCelesta(freq, {
          duration: 0.72,
          volume: 0.042 - idx * 0.003,
          startOffset: chordAt + idx * 0.012,
          cutoff: 5800,
          shimmer: 0.28,
        });
      });
    }

    this.playMouseSqueak('cheer', 0.26);
    haptics.win();
  }

  /**
   * Ascending crystal bell / celesta chimes for WinModal 3-star slam:
   * - starIndex 1: C5 + G5
   * - starIndex 2: E5 + B5
   * - starIndex 3: G5 + C6 + E6 bright sparkle chord
   */
  public playStarChime(starIndex: number): void {
    const safeStar = Number.isFinite(starIndex) ? Math.max(1, Math.min(3, Math.round(starIndex))) : 1;

    if (this.sfxEnabled) {
      if (safeStar === 1) {
        this.playMarimba(523.25, {
          duration: 0.22,
          volume: 0.064,
          cutoff: 3600,
          malletBrightness: 0.2,
        });
        this.playCelesta(523.25, {
          duration: 0.42,
          volume: 0.072,
          cutoff: 5400,
          shimmer: 0.28,
        });
        this.playCelesta(783.99, {
          duration: 0.48,
          volume: 0.064,
          startOffset: 0.036,
          cutoff: 5800,
          shimmer: 0.32,
        });
      } else if (safeStar === 2) {
        this.playMarimba(659.25, {
          duration: 0.24,
          volume: 0.068,
          cutoff: 3900,
          malletBrightness: 0.22,
        });
        this.playCelesta(659.25, {
          duration: 0.46,
          volume: 0.076,
          cutoff: 5600,
          shimmer: 0.3,
        });
        this.playCelesta(987.77, {
          duration: 0.54,
          volume: 0.068,
          startOffset: 0.036,
          cutoff: 6000,
          shimmer: 0.34,
        });
        this.playCelesta(1318.51, {
          duration: 0.38,
          volume: 0.026,
          startOffset: 0.068,
          cutoff: 6400,
          shimmer: 0.26,
        });
      } else {
        // 3rd star: shimmering G5 + C6 + E6 sparkle chord with airy glitter crown
        this.playNoiseBurst({
          duration: 0.085,
          volume: 0.016,
          filterType: 'highpass',
          freqStart: 3200,
          freqEnd: 5600,
          q: 0.9,
          attack: 0.012,
        });
        this.playMarimba(1046.5, {
          duration: 0.3,
          volume: 0.072,
          cutoff: 4200,
          malletBrightness: 0.24,
        });
        this.playCelesta(783.99, {
          duration: 0.56,
          volume: 0.07,
          startOffset: 0,
          cutoff: 6000,
          shimmer: 0.32,
        });
        this.playCelesta(1046.5, {
          duration: 0.64,
          volume: 0.076,
          startOffset: 0.032,
          cutoff: 6200,
          shimmer: 0.35,
        });
        this.playCelesta(1318.51, {
          duration: 0.72,
          volume: 0.07,
          startOffset: 0.064,
          cutoff: 6600,
          shimmer: 0.38,
        });
        this.playCelesta(1567.98, {
          duration: 0.54,
          volume: 0.03,
          startOffset: 0.1,
          cutoff: 6800,
          shimmer: 0.28,
        });
      }
    }

    haptics.tap();
  }

  /**
   * Playful 4-note wooden marimba + celesta wink (C5 -> E5 -> G5 -> C6)
   * for tapping the Home "MOUSE DOKU" logo.
   */
  public playLogoJingle(): void {
    if (this.sfxEnabled) {
      const notes = [523.25, 659.25, 783.99, 1046.5] as const;
      const offsets = [0, 0.062, 0.124, 0.194] as const;

      notes.forEach((freq, i) => {
        const isLast = i === notes.length - 1;
        this.playMarimba(freq, {
          duration: isLast ? 0.34 : 0.15,
          volume: 0.068 + i * 0.006,
          startOffset: offsets[i] ?? i * 0.064,
          cutoff: 3200 + i * 320,
          malletBrightness: 0.22,
        });
      });

      // Sparkling celesta wink on the top notes
      this.playCelesta(783.99, {
        duration: 0.22,
        volume: 0.032,
        startOffset: 0.132,
        cutoff: 5200,
        shimmer: 0.26,
      });
      this.playCelesta(1046.5, {
        duration: 0.42,
        volume: 0.064,
        startOffset: 0.194,
        cutoff: 5800,
        shimmer: 0.32,
      });
      this.playCelesta(1318.51, {
        duration: 0.36,
        volume: 0.032,
        startOffset: 0.224,
        cutoff: 6200,
        shimmer: 0.28,
      });
    }

    this.playMouseSqueak('happy', 0.19, 1.14);
    haptics.tap();
  }

  /**
   * Sparkling celesta ping pitched gently up a major pentatonic scale by `solvedCount`
   * when a solved region's golden orb lands in the top tray.
   */
  public playRegionOrbLand(solvedCount = 1): void {
    if (!this.sfxEnabled) return;

    const safeCount = Number.isFinite(solvedCount) ? Math.max(1, Math.floor(solvedCount)) : 1;
    const idx = Math.min(safeCount - 1, REGION_ORB_PENTATONIC.length - 1);
    const freq = REGION_ORB_PENTATONIC[idx] ?? 523.25;

    // Delicate wooden slot-click seat
    this.playWoodblock(Math.min(freq * 1.15, 1550), {
      duration: 0.032,
      volume: 0.022,
      endFreq: Math.min(freq, 1320),
      clickGain: 0.008,
    });

    // Primary crystal celesta ping + sparkling fifth glint
    this.playCelesta(freq, {
      duration: 0.36,
      volume: 0.064,
      cutoff: 5600,
      shimmer: 0.32,
    });
    this.playCelesta(Math.min(freq * 1.5, 2349.32), {
      duration: 0.3,
      volume: 0.028,
      startOffset: 0.032,
      cutoff: 6200,
      shimmer: 0.28,
    });
  }

  /**
   * Warm shimmering harmonic chord bloom layered softly for `combo >= 3`
   * (and even richer harmonic radiance at `combo >= 5`).
   */
  public playComboFever(combo: number): void {
    if (!this.sfxEnabled) return;

    const safeCombo = Number.isFinite(combo) ? Math.floor(combo) : 0;
    if (safeCombo < 3) return;

    // Warm rising pad chord bed (C5 - E5 - G5) that layers softly under playPlaceMouse
    this.playWarmPadNote(523.25, 0.56, 0.034, 0.02, {
      type: 'sine',
      cutoffStart: 1200,
      cutoffEnd: 2400,
      attack: 0.045,
    });
    this.playWarmPadNote(659.25, 0.58, 0.028, 0.045, {
      type: 'triangle',
      cutoffStart: 1400,
      cutoffEnd: 2600,
      attack: 0.05,
    });
    this.playWarmPadNote(783.99, 0.62, 0.026, 0.07, {
      type: 'sine',
      cutoffStart: 1600,
      cutoffEnd: 2800,
      attack: 0.05,
    });

    // Shimmering celesta halo
    this.playCelesta(1046.5, {
      duration: 0.44,
      volume: 0.034,
      startOffset: 0.055,
      cutoff: 5200,
      shimmer: 0.34,
    });
    this.playCelesta(1318.51, {
      duration: 0.48,
      volume: 0.028,
      startOffset: 0.095,
      cutoff: 5600,
      shimmer: 0.36,
    });

    // Fever tier (combo >= 5): deeper warm chord body + golden high-9th sparkle cascade
    if (safeCombo >= 5) {
      this.playWarmPadNote(261.63, 0.72, 0.032, 0.015, {
        type: 'sine',
        cutoffStart: 780,
        cutoffEnd: 1350,
        attack: 0.055,
      });
      this.playWarmPadNote(392.0, 0.68, 0.024, 0.035, {
        type: 'triangle',
        cutoffStart: 960,
        cutoffEnd: 1680,
        attack: 0.055,
      });
      this.playNoiseBurst({
        duration: 0.14,
        volume: 0.013,
        startOffset: 0.04,
        filterType: 'highpass',
        freqStart: 3000,
        freqEnd: 5800,
        q: 0.85,
        attack: 0.03,
      });
      const crown = [1174.66, 1567.98, 2093.0] as const;
      crown.forEach((freq, i) => {
        this.playCelesta(freq, {
          duration: 0.52 + i * 0.05,
          volume: 0.026 - i * 0.002,
          startOffset: 0.08 + i * 0.038,
          cutoff: 6400,
          shimmer: 0.38,
        });
      });
    }
  }
}

export const soundEngine = new SoundEngine();
