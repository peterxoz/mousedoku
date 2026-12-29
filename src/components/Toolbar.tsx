import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getMouseById } from '../data/mice';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import { DraftPencilIcon, ResetIcon } from './CheeseIcons';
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

export function Toolbar({ game, settings, dispatch, updateSettings }: ToolbarProps) {
  const disabled = game.status !== 'playing';
  const equippedMouse = getMouseById(settings.equippedMouseId);

  // Per-button pulse counters so every tap replays a crisp power-up animation
  const [pulseSeq, setPulseSeq] = useState({ reveal: 0, hint: 0, sweep: 0, undo: 0 });

  const triggerPulse = (key: keyof typeof pulseSeq) => {
    setPulseSeq((prev) => ({ ...prev, [key]: prev[key] + 1 }));
  };

  return (
    <div className="toolbar-wrap">
      <div className="circle-tools-row">
        <button
          id="btn-reveal"
          type="button"
          className="circle-tool"
          disabled={disabled}
          onClick={() => {
            triggerPulse('reveal');
            dispatch({ type: 'USE_CHEESE_REVEAL', autoX: settings.autoX });
          }}
          title="Place one guaranteed correct mouse"
          aria-label="Reveal one mouse"
        >
          <span className="circle-tool-badge">∞</span>
          <span key={pulseSeq.reveal} className={pulseSeq.reveal > 0 ? 'tool-anim-bounce' : ''}>
            <HelperRevealIcon mouse={equippedMouse} />
          </span>
        </button>

        <button
          id="btn-hint"
          type="button"
          className={`circle-tool ${game.activeHint ? 'circle-tool--active' : ''}`}
          disabled={disabled}
          onClick={() => {
            triggerPulse('hint');
            dispatch({ type: 'SHOW_SMART_HINT' });
          }}
          title="Show the next logical deduction"
          aria-label="Smart hint"
        >
          <span className="circle-tool-badge">∞</span>
          <span key={pulseSeq.hint} className={pulseSeq.hint > 0 ? 'tool-anim-glow' : ''}>
            <HelperBulbIcon />
          </span>
        </button>

        <button
          id="btn-sweep"
          type="button"
          className="circle-tool"
          disabled={disabled}
          onClick={() => {
            triggerPulse('sweep');
            dispatch({ type: 'USE_WHISKER_SWEEP' });
          }}
          title="Cross out 3 impossible spots"
          aria-label="Whisker sweep"
        >
          <span className="circle-tool-badge">×3</span>
          <span key={pulseSeq.sweep} className={pulseSeq.sweep > 0 ? 'tool-anim-swish' : ''}>
            <HelperSweepIcon />
          </span>
        </button>

        <button
          id="btn-undo"
          type="button"
          className="circle-tool"
          disabled={disabled || game.history.length === 0}
          onClick={() => {
            triggerPulse('undo');
            dispatch({ type: 'UNDO' });
          }}
          title="Undo last X mark or sketch step"
          aria-label="Undo"
        >
          {game.history.length > 0 && (
            <span className="circle-tool-badge">{game.history.length}</span>
          )}
          <span key={pulseSeq.undo} className={pulseSeq.undo > 0 ? 'tool-anim-spin' : ''}>
            <HelperUndoIcon />
          </span>
        </button>
      </div>

      <div className="toolbar-subrow">
        <button
          id="btn-draft"
          type="button"
          className={`pill-toggle ${game.isDraftMode ? 'pill-toggle--on' : ''}`}
          disabled={disabled}
          onClick={() => {
            soundEngine.playButtonTap();
            dispatch({ type: 'TOGGLE_DRAFT_MODE' });
          }}
          title="Test moves safely without risking cheese"
        >
          <DraftPencilIcon size={14} />
          <span>{game.isDraftMode ? 'Sketch ON' : 'Sketch'}</span>
        </button>

        <button
          id="btn-auto-x"
          type="button"
          className={`pill-toggle ${settings.autoX ? 'pill-toggle--on' : ''}`}
          onClick={() => {
            soundEngine.playButtonTap();
            updateSettings({ autoX: !settings.autoX });
          }}
          aria-pressed={settings.autoX}
        >
          <span>Auto-X</span>
          <span>{settings.autoX ? 'ON' : 'OFF'}</span>
        </button>

        {settings.inputMode === 'mode-toggle' && (
          <div className="input-mode-switch" role="group" aria-label="Tap action tool">
            <button
              id="btn-tool-x"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'x' ? 'input-mode-btn--active' : ''}`}
              onClick={() => {
                soundEngine.playButtonTap();
                updateSettings({ activeTool: 'x' });
              }}
            >
              X
            </button>
            <button
              id="btn-tool-mouse"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'mouse' ? 'input-mode-btn--active' : ''}`}
              onClick={() => {
                soundEngine.playButtonTap();
                updateSettings({ activeTool: 'mouse' });
              }}
            >
              Mouse
            </button>
          </div>
        )}

        <button
          id="btn-reset"
          type="button"
          className="pill-toggle"
          onClick={() => {
            soundEngine.playButtonTap();
            dispatch({ type: 'RESET_BOARD', autoX: settings.autoX });
          }}
          title="Restart this board"
        >
          <ResetIcon size={14} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
