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

  return (
    <div className="toolbar-wrap">
      {/* 4 iconic floating white circular helper buttons (exact Meowdoku layout, zero ads!) */}
      <div className="circle-tools-row">
        <button
          id="btn-reveal"
          type="button"
          className="circle-tool"
          disabled={disabled}
          onClick={() => dispatch({ type: 'USE_CHEESE_REVEAL', autoX: settings.autoX })}
          title="Place one guaranteed correct mouse"
          aria-label="Reveal one mouse"
        >
          <span className="circle-tool-badge">∞</span>
          <HelperRevealIcon mouse={equippedMouse} />
        </button>

        <button
          id="btn-hint"
          type="button"
          className={`circle-tool ${game.activeHint ? 'circle-tool--active' : ''}`}
          disabled={disabled}
          onClick={() => dispatch({ type: 'SHOW_SMART_HINT' })}
          title="Show the next logical deduction"
          aria-label="Smart hint"
        >
          <span className="circle-tool-badge">∞</span>
          <HelperBulbIcon />
        </button>

        <button
          id="btn-sweep"
          type="button"
          className="circle-tool"
          disabled={disabled}
          onClick={() => dispatch({ type: 'USE_WHISKER_SWEEP' })}
          title="Cross out 3 impossible spots"
          aria-label="Whisker sweep"
        >
          <span className="circle-tool-badge">×3</span>
          <HelperSweepIcon />
        </button>

        <button
          id="btn-undo"
          type="button"
          className="circle-tool"
          disabled={disabled || game.history.length === 0}
          onClick={() => dispatch({ type: 'UNDO' })}
          title="Undo last X mark or sketch step"
          aria-label="Undo"
        >
          {game.history.length > 0 && (
            <span className="circle-tool-badge">{game.history.length}</span>
          )}
          <HelperUndoIcon />
        </button>
      </div>

      {/* Subtle utility strip replacing the original app's ad banner */}
      <div className="toolbar-subrow">
        <button
          id="btn-draft"
          type="button"
          className={`pill-toggle ${game.isDraftMode ? 'pill-toggle--on' : ''}`}
          disabled={disabled}
          onClick={() => dispatch({ type: 'TOGGLE_DRAFT_MODE' })}
          title="Test moves safely without risking cheese"
        >
          <DraftPencilIcon size={14} />
          <span>{game.isDraftMode ? 'Sketch ON' : 'Sketch'}</span>
        </button>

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

        {settings.inputMode === 'mode-toggle' && (
          <div className="input-mode-switch" role="group" aria-label="Tap action tool">
            <button
              id="btn-tool-x"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'x' ? 'input-mode-btn--active' : ''}`}
              onClick={() => updateSettings({ activeTool: 'x' })}
            >
              X
            </button>
            <button
              id="btn-tool-mouse"
              type="button"
              className={`input-mode-btn ${settings.activeTool === 'mouse' ? 'input-mode-btn--active' : ''}`}
              onClick={() => updateSettings({ activeTool: 'mouse' })}
            >
              Mouse
            </button>
          </div>
        )}

        <button
          id="btn-reset"
          type="button"
          className="pill-toggle"
          onClick={() => dispatch({ type: 'RESET_BOARD', autoX: settings.autoX })}
          title="Restart this board"
        >
          <ResetIcon size={14} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
