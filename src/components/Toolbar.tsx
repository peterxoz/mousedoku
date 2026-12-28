import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import {
  DraftPencilIcon,
  LightbulbIcon,
  ResetIcon,
  RevealSparkIcon,
  SweepIcon,
  UndoIcon,
} from './CheeseIcons';

interface ToolbarProps {
  game: GameState;
  settings: UserSettings;
  dispatch: (action: GameAction) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

export function Toolbar({ game, settings, dispatch, updateSettings }: ToolbarProps) {
  const disabled = game.status !== 'playing';

  return (
    <div className="toolbar-wrap">
      <div className="toolbar-row">
        <button
          id="btn-undo"
          type="button"
          className="tool-btn"
          disabled={disabled || game.history.length === 0}
          onClick={() => dispatch({ type: 'UNDO' })}
          title="Undo last X mark or draft step"
        >
          <UndoIcon />
          <span>Undo</span>
        </button>

        <button
          id="btn-draft"
          type="button"
          className={`tool-btn ${game.isDraftMode ? 'tool-btn--active' : ''}`}
          disabled={disabled}
          onClick={() => dispatch({ type: 'TOGGLE_DRAFT_MODE' })}
          title="Sketch tentative moves safely without risking cheese"
        >
          <DraftPencilIcon />
          <span>{game.isDraftMode ? 'Sketch On' : 'Sketch'}</span>
        </button>

        <button
          id="btn-hint"
          type="button"
          className={`tool-btn ${game.activeHint ? 'tool-btn--active' : ''}`}
          disabled={disabled}
          onClick={() => dispatch({ type: 'SHOW_SMART_HINT' })}
          title="Explain the next pure-logic deduction"
        >
          <LightbulbIcon />
          <span>Hint</span>
        </button>

        <button
          id="btn-sweep"
          type="button"
          className="tool-btn"
          disabled={disabled}
          onClick={() => dispatch({ type: 'USE_WHISKER_SWEEP' })}
          title="Cross out 3 impossible spots in the tightest region"
        >
          <SweepIcon />
          <span>Sweep ×3</span>
        </button>

        <button
          id="btn-reveal"
          type="button"
          className="tool-btn"
          disabled={disabled}
          onClick={() => dispatch({ type: 'USE_CHEESE_REVEAL', autoX: settings.autoX })}
          title="Reveal one guaranteed correct mouse"
        >
          <RevealSparkIcon />
          <span>Reveal</span>
        </button>
      </div>

      <div className="toolbar-subrow">
        <button
          id="btn-auto-x"
          type="button"
          className={`pill-toggle ${settings.autoX ? 'pill-toggle--on' : ''}`}
          onClick={() => updateSettings({ autoX: !settings.autoX })}
          aria-pressed={settings.autoX}
        >
          <span>Auto-X</span>
          <span>{settings.autoX ? 'ON' : 'OFF'}</span>
        </button>

        {settings.inputMode === 'mode-toggle' ? (
          <div className="input-mode-switch" role="group" aria-label="Tap action tool">
            <button
              id="btn-tool-x"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'x' ? 'input-mode-btn--active' : ''}`}
              onClick={() => updateSettings({ activeTool: 'x' })}
            >
              Tap: X
            </button>
            <button
              id="btn-tool-mouse"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'mouse' ? 'input-mode-btn--active' : ''}`}
              onClick={() => updateSettings({ activeTool: 'mouse' })}
            >
              Tap: Mouse
            </button>
          </div>
        ) : (
          <span className="setting-sub">Tap/drag: X · Double-tap: Mouse</span>
        )}

        <button
          id="btn-reset"
          type="button"
          className="pill-toggle"
          onClick={() => dispatch({ type: 'RESET_BOARD', autoX: settings.autoX })}
          title="Clear board and start fresh"
        >
          <ResetIcon size={15} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
