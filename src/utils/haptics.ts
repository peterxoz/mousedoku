/**
 * Tactile haptics engine + lightweight pub-sub visual FX event bus.
 *
 * All browser APIs (`navigator.vibrate`, `performance`, `window`, DOM rects)
 * are strictly guarded so headless Node / Vitest environments never throw.
 */

export type HapticKind =
  | 'tap'
  | 'toggle'
  | 'markX'
  | 'eraseX'
  | 'swipe'
  | 'mouse'
  | 'line'
  | 'mistake'
  | 'lose'
  | 'hint'
  | 'sweep'
  | 'reveal'
  | 'undo'
  | 'pet'
  | 'cascade'
  | 'win';

export type HapticPulseListener = (kind: HapticKind) => void;

const SWIPE_THROTTLE_MS = 28;
const DUPLICATE_PULSE_GUARD_MS = 18;

function getNowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

class HapticsEngine {
  private enabled = true;
  private lastSwipeAt = -Infinity;
  private lastTriggerSig = '';
  private lastTriggerAt = -Infinity;
  private readonly pulseListeners = new Set<HapticPulseListener>();

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.cancelHardwareVibration();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribePulse(listener: HapticPulseListener): () => void {
    this.pulseListeners.add(listener);
    return () => {
      this.pulseListeners.delete(listener);
    };
  }

  private cancelHardwareVibration(): void {
    if (typeof navigator === 'undefined') return;
    try {
      if (typeof navigator.vibrate === 'function') {
        navigator.vibrate(0);
      }
    } catch {
      // Ignore blocked or unsupported vibrate APIs
    }
  }

  private trigger(kind: HapticKind, pattern: number | number[]): void {
    if (!this.enabled) return;

    const now = getNowMs();
    const sig = `${kind}:${Array.isArray(pattern) ? pattern.join(',') : pattern}`;
    if (sig === this.lastTriggerSig && now - this.lastTriggerAt < DUPLICATE_PULSE_GUARD_MS) {
      return;
    }
    this.lastTriggerSig = sig;
    this.lastTriggerAt = now;

    if (typeof navigator !== 'undefined') {
      try {
        if (typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Ignore blocked vibrate APIs (e.g. before user gesture or restricted frames)
      }
    }

    for (const listener of this.pulseListeners) {
      try {
        listener(kind);
      } catch {
        // Isolate subscriber errors so tactile feedback stays resilient
      }
    }
  }

  public tap(): void {
    this.trigger('tap', 10);
  }

  public toggle(on: boolean): void {
    this.trigger('toggle', on ? [10, 18, 16] : [12]);
  }

  public markX(): void {
    this.trigger('markX', 12);
  }

  public eraseX(): void {
    this.trigger('eraseX', 7);
  }

  public swipeTick(step = 0): void {
    if (!this.enabled) return;
    const now = getNowMs();
    if (now - this.lastSwipeAt < SWIPE_THROTTLE_MS) return;
    this.lastSwipeAt = now;

    const safeStep = Number.isFinite(step) ? Math.max(0, step) : 0;
    const duration = Math.min(11, 5 + Math.floor(safeStep / 3));
    this.trigger('swipe', duration);
  }

  public placeMouse(combo = 1): void {
    const safeCombo = Number.isFinite(combo) ? combo : 1;
    const pattern =
      safeCombo >= 4
        ? [14, 20, 18, 20, 28]
        : safeCombo >= 2
          ? [14, 22, 22]
          : [14, 20, 16];
    this.trigger('mouse', pattern);
  }

  public lineCleared(): void {
    this.trigger('line', [10, 22, 14, 22, 22]);
  }

  public mistake(): void {
    this.trigger('mistake', [45, 35, 65]);
  }

  public outOfCheese(): void {
    this.trigger('lose', [60, 45, 75, 55, 110]);
  }

  public hint(): void {
    this.trigger('hint', [12, 26, 18]);
  }

  public sweep(): void {
    this.trigger('sweep', [9, 22, 10, 22, 14]);
  }

  public reveal(): void {
    this.trigger('reveal', [14, 22, 18, 22, 30]);
  }

  public undo(): void {
    this.trigger('undo', [12, 18, 8]);
  }

  public mascotPet(): void {
    this.trigger('pet', [12, 18, 16, 18, 12]);
  }

  public boardCascade(): void {
    this.trigger('cascade', [6, 36, 6, 36, 8, 36, 12]);
  }

  public win(): void {
    this.trigger('win', [20, 35, 20, 35, 28, 45, 55]);
  }
}

export const haptics = new HapticsEngine();

/* -------------------------------------------------------------------------- */
/* Canvas2D Juicy FX Event Bus                                                */
/* -------------------------------------------------------------------------- */

export type FxBurstKind =
  | 'mark-x'
  | 'mouse'
  | 'combo'
  | 'line-clear'
  | 'mistake'
  | 'hint'
  | 'sweep'
  | 'reveal'
  | 'undo'
  | 'pet'
  | 'win'
  | 'lose'
  | 'button';

export interface FxBurstOptions {
  x: number;
  y: number;
  kind: FxBurstKind;
  color?: string;
  count?: number;
  label?: string;
}

export interface FxElementExtra {
  color?: string;
  count?: number;
  label?: string;
}

export type FxTrailVariant = 'orb' | 'sweep' | 'star';

export interface FxTrailOptions {
  color?: string;
  duration?: number;
  variant?: FxTrailVariant;
}

export type FxEvent =
  | ({ type: 'burst' } & FxBurstOptions)
  | { type: 'confetti-cannon' }
  | {
      type: 'trail';
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      color?: string;
      duration?: number;
      variant?: 'orb' | 'sweep' | 'star';
    };

export type FxListener = (event: FxEvent) => void;

class FxEventBus {
  private readonly listeners = new Set<FxListener>();

  public subscribe(listener: FxListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public emit(event: FxEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch {
        // Never allow FX listener errors to disrupt gameplay
      }
    }
  }
}

export const fxBus = new FxEventBus();

export function subscribeFx(listener: FxListener): () => void {
  return fxBus.subscribe(listener);
}

export function emitFxBurst(opts: FxBurstOptions): void {
  if (!Number.isFinite(opts.x) || !Number.isFinite(opts.y)) return;
  fxBus.emit({ type: 'burst', ...opts });
}

export function emitFxFromElement(
  el: Element | null | undefined,
  kind: FxBurstKind,
  extra?: FxElementExtra,
): void {
  if (!el || typeof el.getBoundingClientRect !== 'function') return;
  try {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0 && rect.left === 0 && rect.top === 0) {
      if (typeof window === 'undefined') return;
      emitFxBurst({
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.5,
        kind,
        ...extra,
      });
      return;
    }
    emitFxBurst({
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
      kind,
      ...extra,
    });
  } catch {
    // Ignore detached or non-DOM element errors
  }
}

export function emitFxTrail(
  fromEl: Element | null | undefined,
  toEl: Element | null | undefined,
  opts?: { color?: string; duration?: number; variant?: 'orb' | 'sweep' | 'star' },
): void {
  if (
    !fromEl ||
    !toEl ||
    typeof fromEl.getBoundingClientRect !== 'function' ||
    typeof toEl.getBoundingClientRect !== 'function'
  ) {
    return;
  }
  try {
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    if (
      (fromRect.width <= 0 && fromRect.height <= 0) ||
      (toRect.width <= 0 && toRect.height <= 0)
    ) {
      return;
    }

    const fromX = fromRect.left + fromRect.width * 0.5;
    const fromY = fromRect.top + fromRect.height * 0.5;
    const toX = toRect.left + toRect.width * 0.5;
    const toY = toRect.top + toRect.height * 0.5;

    if (
      !Number.isFinite(fromX) ||
      !Number.isFinite(fromY) ||
      !Number.isFinite(toX) ||
      !Number.isFinite(toY)
    ) {
      return;
    }

    fxBus.emit({
      type: 'trail',
      fromX,
      fromY,
      toX,
      toY,
      ...opts,
    });
  } catch {
    // Ignore detached or non-DOM element errors
  }
}

export function emitFxConfettiCannon(): void {
  fxBus.emit({ type: 'confetti-cannon' });
}
