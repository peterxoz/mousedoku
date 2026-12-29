import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import { DIFFICULTY_META } from '../engine/types';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import { Board } from './Board';
import { CheeseWedgeIcon, SettingsIcon } from './CheeseIcons';
import { PeekingMouseMascot, RuleDiagramSvg } from './MousedokuArt';
import { Toolbar } from './Toolbar';

interface PlayViewProps {
  game: GameState;
  settings: UserSettings;
  unlockedMice: MouseCompanion[];
  equippedMouse: MouseCompanion;
  isGenerating: boolean;
  dispatchGame: (action: GameAction) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  onBackHome: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onAdvanceAfterWin: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function BackArrowIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export function PlayView({
  game,
  settings,
  unlockedMice,
  equippedMouse,
  isGenerating,
  dispatchGame,
  updateSettings,
  onBackHome,
  onOpenSettings,
  onOpenHelp,
  onAdvanceAfterWin,
}: PlayViewProps) {
  const headerTopLabel =
    game.puzzle.levelNumber !== undefined
      ? 'Level'
      : game.puzzle.dailyDate
        ? 'Daily'
        : DIFFICULTY_META[game.puzzle.difficulty].label;

  const headerMainValue =
    game.puzzle.levelNumber !== undefined
      ? String(game.puzzle.levelNumber)
      : game.puzzle.dailyDate
        ? game.puzzle.dailyDate.slice(5)
        : `${game.puzzle.size}×${game.puzzle.size}`;

  const peekMood: 'idle' | 'happy' | 'oops' =
    game.lastEvent === 'mistake' || game.lastEvent === 'lose'
      ? 'oops'
      : game.lastEvent === 'place-mouse' || game.status === 'won'
        ? 'happy'
        : 'idle';

  const justLostLife = game.lastEvent === 'mistake' || game.lastEvent === 'lose';

  return (
    <main className="play-screen screen-enter" aria-label="Active puzzle">
      <header className="play-topbar">
        <button
          id="btn-back-home"
          type="button"
          className="circle-nav-btn"
          onClick={() => {
            soundEngine.playButtonTap();
            onBackHome();
          }}
          aria-label="Back to home"
          title="Back to Home"
        >
          <BackArrowIcon />
        </button>

        <div className="play-header-stats">
          <div className="play-stat-col">
            <span className="play-stat-label">{headerTopLabel}</span>
            <span className="play-stat-value">{headerMainValue}</span>
          </div>
          <div className="play-stat-col">
            <span className="play-stat-label">Score</span>
            <span
              key={game.score}
              className={`play-stat-value ${
                game.score > 0 ? 'play-stat-value--gold play-stat-value--pop' : ''
              }`}
            >
              {game.score.toLocaleString()}
            </span>
          </div>
          {settings.showTimer && (
            <div className="play-stat-col">
              <span className="play-stat-label">Time</span>
              <span className="play-stat-value play-stat-value--sm">
                {formatTime(game.elapsedSec)}
              </span>
            </div>
          )}
        </div>

        <button
          id="btn-settings"
          type="button"
          className="circle-nav-btn"
          onClick={() => {
            soundEngine.playButtonTap();
            onOpenSettings();
          }}
          aria-label="Settings and themes"
          title="Settings"
        >
          <SettingsIcon size={22} />
        </button>
      </header>

      <div className="rules-section">
        <div className="lives-row">
          {settings.zenMode ? (
            <div className="lives-pill">
              <span className="zen-text">Zen Mode ∞</span>
            </div>
          ) : (
            <div
              className={`lives-pill ${justLostLife ? 'lives-pill--shake' : ''}`}
              aria-label={`${game.lives} of ${game.maxLives} cheese wedges left`}
            >
              {[0, 1, 2].map((idx) => (
                <CheeseWedgeIcon
                  key={idx}
                  filled={idx < game.lives}
                  size={24}
                  className={
                    justLostLife && idx === game.lives ? 'cheese-wedge--just-lost' : 'cheese-wedge'
                  }
                />
              ))}
            </div>
          )}
          <div key={`peek-${game.eventSeq}`} className="peeking-mouse-anchor">
            <PeekingMouseMascot mouse={equippedMouse} mood={peekMood} />
          </div>
        </div>

        <button
          type="button"
          className="rules-card"
          onClick={() => {
            soundEngine.playButtonTap();
            onOpenHelp();
          }}
          aria-label="View full rules and controls"
        >
          <div className="rule-mini-card">
            <RuleDiagramSvg kind="color" />
            <span>1 Mouse per color</span>
          </div>
          <div className="rule-mini-card">
            <RuleDiagramSvg kind="line" />
            <span>1 Mouse per column and row</span>
          </div>
          <div className="rule-mini-card">
            <RuleDiagramSvg kind="touch" />
            <span>Mice cannot touch</span>
          </div>
        </button>
      </div>

      {game.lastError && (
        <div className="feedback-banner feedback-banner--error" role="alert">
          <span>{game.lastError.message}</span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => dispatchGame({ type: 'CLEAR_ERROR' })}
          >
            ✕
          </button>
        </div>
      )}

      {game.activeHint && (
        <div className="feedback-banner feedback-banner--hint" role="status">
          <div>
            <strong>{game.activeHint.technique}:</strong> {game.activeHint.explanation}
          </div>
          <div className="feedback-actions">
            <button
              id="btn-apply-hint"
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => dispatchGame({ type: 'APPLY_SMART_HINT', autoX: settings.autoX })}
            >
              Apply
            </button>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => dispatchGame({ type: 'DISMISS_HINT' })}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {game.isDraftMode && game.status === 'playing' && (
        <div className="feedback-banner feedback-banner--draft" role="status">
          <span>
            <strong>Sketch Mode:</strong> Try moves safely before applying.
          </span>
          <div className="feedback-actions">
            <button
              id="btn-apply-draft"
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() =>
                dispatchGame({
                  type: 'APPLY_DRAFT',
                  autoX: settings.autoX,
                  zenMode: settings.zenMode,
                })
              }
            >
              Apply
            </button>
            <button
              id="btn-clear-draft"
              type="button"
              className="btn btn--sm"
              onClick={() => dispatchGame({ type: 'CLEAR_DRAFT' })}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <Board
        game={game}
        settings={settings}
        unlockedMice={unlockedMice}
        isGenerating={isGenerating}
        dispatch={dispatchGame}
      />

      {game.status === 'won' ? (
        <div className="feedback-banner feedback-banner--hint" style={{ alignItems: 'center' }}>
          <span>
            <strong>Cleared in {formatTime(game.elapsedSec)}!</strong> Ready for the next board?
          </span>
          <button type="button" className="btn btn--primary btn--sm" onClick={onAdvanceAfterWin}>
            {game.puzzle.levelNumber !== undefined
              ? `Level ${game.puzzle.levelNumber + 1}`
              : 'Next Board'}
          </button>
        </div>
      ) : (
        <Toolbar
          game={game}
          settings={settings}
          dispatch={dispatchGame}
          updateSettings={updateSettings}
        />
      )}
    </main>
  );
}
