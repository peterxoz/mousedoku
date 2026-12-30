import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getMouseById } from '../data/mice';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import {
  HelperBulbIcon,
  HelperRevealIcon,
  HelperSweepIcon,
  HelperUndoIcon,
} from './MousedokuArt';

interface ToolbarProps {
  game: GameState;
  settings: UserSettings;
  dispatch: (action: GameAction) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

/**
 * Pure 1:1 Meowdoku bottom toolbar: ONLY the 4 glossy circular power-up buttons
 * (Reveal Mouse, Smart Hint, Whisker Sweep, Undo) with dramatic spring pulses & FX bursts.
 * No bulky Sketch/Notes, Auto-X, or Reset clutter on the play canvas.
 */
export function Toolbar({ game, settings, dispatch, updateSettings }: ToolbarProps) {
  const disabled = game.status !== 'playing';
  const equippedMouse = getMouseById(settings.equippedMouseId);

  const [pulseSeq, setPulseSeq] = useState({ reveal: 0, hint: 0, sweep: 0, undo: 0 });
  const revealIconRef = useRef<HTMLSpanElement | null>(null);
  const hintIconRef = useRef<HTMLSpanElement | null>(null);
  const sweepIconRef = useRef<HTMLSpanElement | null>(null);
  const undoIconRef = useRef<HTMLSpanElement | null>(null);

  const shouldInviteHint = !disabled && game.lastError !== null;

  const animateToolIcon = (
    el: HTMLElement | null,
    keyframes: Keyframe[],
    duration: number,
    easing: string,
  ) => {
    if (
      !el ||
      typeof el.animate !== 'function' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    el.animate(keyframes, { duration, easing });
  };

  const triggerPulse = (key: keyof typeof pulseSeq, btnEl?: HTMLElement | null) => {
    setPulseSeq((prev) => ({ ...prev, [key]: prev[key] + 1 }));
    if (btnEl) {
      animateToolIcon(
        btnEl,
        [
          { transform: 'scale(0.9) translateY(2px)' },
          { transform: 'scale(1.07) translateY(-2px)', offset: 0.52 },
          { transform: 'scale(0.985) translateY(0)', offset: 0.8 },
          { transform: 'scale(1) translateY(0)' },
        ],
        340,
        'cubic-bezier(0.22, 1.48, 0.36, 1)',
      );
    }
    if (key === 'reveal') {
      animateToolIcon(
        revealIconRef.current,
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0.82)', offset: 0.35 },
          { transform: 'scale(1.18)', offset: 0.7 },
          { transform: 'scale(1)' },
        ],
        420,
        'cubic-bezier(0.22, 1.45, 0.36, 1)',
      );
    } else if (key === 'hint') {
      animateToolIcon(
        hintIconRef.current,
        [
          { transform: 'scale(1)', filter: 'brightness(1)' },
          {
            transform: 'scale(1.2)',
            filter: 'brightness(1.32) drop-shadow(0 0 8px rgba(245, 166, 35, 0.8))',
            offset: 0.45,
          },
          { transform: 'scale(1)', filter: 'brightness(1)' },
        ],
        460,
        'ease-out',
      );
    } else if (key === 'sweep') {
      animateToolIcon(
        sweepIconRef.current,
        [
          { transform: 'rotate(0deg) scale(1)' },
          { transform: 'rotate(-18deg) scale(1.14)', offset: 0.35 },
          { transform: 'rotate(14deg) scale(1.08)', offset: 0.7 },
          { transform: 'rotate(0deg) scale(1)' },
        ],
        420,
        'cubic-bezier(0.22, 1.35, 0.36, 1)',
      );
    } else if (key === 'undo') {
      animateToolIcon(
        undoIconRef.current,
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-380deg)', offset: 0.7 },
          { transform: 'rotate(-360deg)' },
        ],
        360,
        'cubic-bezier(0.22, 1.25, 0.36, 1)',
      );
    }
  };

  return (
    <div className="toolbar-wrap">
      <div className="circle-tools-row">
        <button
          id="btn-reveal"
          type="button"
          className="circle-tool circle-tool--elevated circle-tool--reveal circle-tool--gleam"
          disabled={disabled}
          onClick={(e) => {
            triggerPulse('reveal', e.currentTarget);
            soundEngine.playReveal();
            emitFxFromElement(e.currentTarget, 'reveal');
            dispatch({ type: 'USE_CHEESE_REVEAL', autoX: settings.autoX });
          }}
          title="Place one guaranteed correct mouse"
          aria-label="Reveal one mouse"
        >
          {pulseSeq.reveal > 0 && (
            <span key={`rip-r-${pulseSeq.reveal}`} className="circle-tool-ripple" aria-hidden="true" />
          )}
          <span className="circle-tool-badge">∞</span>
          <span ref={revealIconRef} className="tool-icon-anchor">
            <HelperRevealIcon mouse={equippedMouse} />
          </span>
        </button>

        <button
          id="btn-hint"
          type="button"
          className={`circle-tool circle-tool--elevated circle-tool--hint circle-tool--gleam ${
            game.activeHint ? 'circle-tool--active' : ''
          } ${shouldInviteHint ? 'circle-tool--invite' : ''}`}
          disabled={disabled}
          onClick={(e) => {
            triggerPulse('hint', e.currentTarget);
            emitFxFromElement(e.currentTarget, 'hint');
            dispatch({ type: 'SHOW_SMART_HINT' });
          }}
          title="Smart Hint (H)"
          aria-label="Smart hint"
        >
          {pulseSeq.hint > 0 && (
            <span key={`rip-h-${pulseSeq.hint}`} className="circle-tool-ripple" aria-hidden="true" />
          )}
          <span className="circle-tool-badge">∞</span>
          <span ref={hintIconRef} className="tool-icon-anchor">
            <HelperBulbIcon />
          </span>
        </button>

        <button
          id="btn-sweep"
          type="button"
          className="circle-tool circle-tool--elevated circle-tool--sweep"
          disabled={disabled}
          onClick={(e) => {
            triggerPulse('sweep', e.currentTarget);
            emitFxFromElement(e.currentTarget, 'sweep');
            dispatch({ type: 'USE_WHISKER_SWEEP' });
          }}
          title="Whisker Sweep — cross out 3 impossible spots (W)"
          aria-label="Whisker sweep"
        >
          {pulseSeq.sweep > 0 && (
            <span key={`rip-s-${pulseSeq.sweep}`} className="circle-tool-ripple" aria-hidden="true" />
          )}
          <span className="circle-tool-badge">×3</span>
          <span ref={sweepIconRef} className="tool-icon-anchor">
            <HelperSweepIcon />
          </span>
        </button>

        <button
          id="btn-undo"
          type="button"
          className="circle-tool circle-tool--elevated circle-tool--undo"
          disabled={disabled || game.history.length === 0}
          onClick={(e) => {
            triggerPulse('undo', e.currentTarget);
            emitFxFromElement(e.currentTarget, 'undo');
            dispatch({ type: 'UNDO' });
          }}
          title="Undo last X mark (Ctrl+Z)"
          aria-label="Undo"
        >
          {pulseSeq.undo > 0 && (
            <span key={`rip-u-${pulseSeq.undo}`} className="circle-tool-ripple" aria-hidden="true" />
          )}
          {game.history.length > 0 && (
            <span className="circle-tool-badge">{game.history.length}</span>
          )}
          <span ref={undoIconRef} className="tool-icon-anchor">
            <HelperUndoIcon />
          </span>
        </button>
      </div>

      {settings.inputMode === 'mode-toggle' && (
        <div className="toolbar-subrow">
          <div className="input-mode-switch" role="group" aria-label="Tap action tool">
            <button
              id="btn-tool-x"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'x' ? 'input-mode-btn--active' : ''}`}
              onClick={() => {
                soundEngine.playToggle(false);
                updateSettings({ activeTool: 'x' });
              }}
            >
              Mark X
            </button>
            <button
              id="btn-tool-mouse"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'mouse' ? 'input-mode-btn--active' : ''}`}
              onClick={() => {
                soundEngine.playToggle(true);
                updateSettings({ activeTool: 'mouse' });
              }}
            >
              Place Mouse
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
