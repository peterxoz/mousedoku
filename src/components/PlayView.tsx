import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import { DIFFICULTY_META } from '../engine/types';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import { emitFxFromElement, haptics } from '../utils/haptics';
import { Board } from './Board';
import {
  CheeseWedgeIcon,
  ClockIcon,
  FlameIcon,
  SettingsIcon,
  SparkleIcon,
  StarIcon,
  TargetIcon,
} from './CheeseIcons';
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
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
  const isDaily = Boolean(game.puzzle.dailyDate);
  const isGoldenChallenge = Boolean(game.goldenChallenge);
  const isMilestone =
    game.puzzle.levelNumber !== undefined &&
    (game.puzzle.levelNumber % 10 === 0 || Boolean(game.puzzle.title));

  // Edge-to-edge translucent intro ribbon matching photo-1.png & photo-6.png
  const introKey = `${game.puzzle.id}-${game.boardAnimSeq ?? 1}`;
  const hasIntroBanner = isDaily || isGoldenChallenge || isMilestone;
  const [dismissedIntroKey, setDismissedIntroKey] = useState<string | null>(null);
  const scoreValueRef = useRef<HTMLSpanElement | null>(null);
  const peekWrapRef = useRef<HTMLDivElement | null>(null);
  const prevScoreRef = useRef(game.score);
  const prevEventSeqRef = useRef(game.eventSeq);

  useEffect(() => {
    if (!hasIntroBanner) return;
    const id = window.setTimeout(() => setDismissedIntroKey(introKey), 1850);
    return () => window.clearTimeout(id);
  }, [hasIntroBanner, introKey]);

  // Animate score pop via WAAPI without unmounting/flickering the score node
  useEffect(() => {
    if (game.score === prevScoreRef.current) return;
    const increased = game.score > prevScoreRef.current;
    prevScoreRef.current = game.score;
    const el = scoreValueRef.current;
    if (
      increased &&
      el &&
      typeof el.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      el.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.24)', offset: 0.45 },
          { transform: 'scale(1)' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.22, 1.45, 0.36, 1)' },
      );
    }
  }, [game.score]);

  // Animate peeking mouse mood reactions via WAAPI without unmounting/flickering the 3D sprite
  useEffect(() => {
    if (game.eventSeq === prevEventSeqRef.current) return;
    prevEventSeqRef.current = game.eventSeq;
    const el = peekWrapRef.current;
    if (
      !el ||
      typeof el.animate !== 'function' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    if (game.lastEvent === 'place-mouse' || game.lastEvent === 'win') {
      if (game.combo >= 3) {
        el.animate(
          [
            { transform: 'translateY(0) rotate(0deg) scale(1)' },
            { transform: 'translateY(-13px) rotate(-10deg) scale(1.1, 0.94)', offset: 0.22 },
            { transform: 'translateY(1px) rotate(4deg) scale(0.95, 1.06)', offset: 0.44 },
            { transform: 'translateY(-15px) rotate(12deg) scale(1.13, 0.93)', offset: 0.68 },
            { transform: 'translateY(1px) rotate(-3deg) scale(0.97, 1.03)', offset: 0.86 },
            { transform: 'translateY(0) rotate(0deg) scale(1)' },
          ],
          { duration: 640, easing: 'cubic-bezier(0.22, 1.42, 0.36, 1)' },
        );
      } else {
        el.animate(
          [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-10px) scale(1.07, 0.95)', offset: 0.4 },
            { transform: 'translateY(1px) scale(0.97, 1.03)', offset: 0.75 },
            { transform: 'translateY(0) scale(1)' },
          ],
          { duration: 420, easing: 'cubic-bezier(0.22, 1.45, 0.36, 1)' },
        );
      }
    } else if (game.lastEvent === 'mistake' || game.lastEvent === 'lose') {
      el.animate(
        [
          { transform: 'translateY(0) rotate(0deg)' },
          { transform: 'translateY(4px) rotate(-7deg)', offset: 0.25 },
          { transform: 'translateY(4px) rotate(6deg)', offset: 0.65 },
          { transform: 'translateY(0) rotate(0deg)' },
        ],
        { duration: 380, easing: 'ease' },
      );
    }
  }, [game.combo, game.eventSeq, game.lastEvent]);

  const showIntroBanner =
    hasIntroBanner && dismissedIntroKey !== introKey && game.status === 'playing';

  // Clean keyboard shortcuts on desktop (Ctrl/Cmd+Z = Undo, H = Hint, W = Whisker Sweep)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        game.status !== 'playing'
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        dispatchGame({ type: 'UNDO' });
      } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'h') dispatchGame({ type: 'SHOW_SMART_HINT' });
        else if (k === 'w') dispatchGame({ type: 'USE_WHISKER_SWEEP' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatchGame, game.status]);

  const formattedDailyLabel = game.puzzle.dailyDate
    ? game.puzzle.dailyDate
        .slice(5)
        .split('-')
        .map((p) => String(Number(p)))
        .join('/')
    : '';

  const headerTopLabel =
    game.puzzle.levelNumber !== undefined
      ? 'Level'
      : isDaily
        ? 'Level'
        : isGoldenChallenge
          ? null
          : DIFFICULTY_META[game.puzzle.difficulty].label;

  const headerMainValue =
    game.puzzle.levelNumber !== undefined
      ? String(game.puzzle.levelNumber)
      : isDaily
        ? formattedDailyLabel
        : `${game.puzzle.size}×${game.puzzle.size}`;

  const peekMood: 'idle' | 'happy' | 'oops' =
    game.lastEvent === 'mistake' || game.lastEvent === 'lose'
      ? 'oops'
      : game.lastEvent === 'place-mouse' || game.status === 'won'
        ? 'happy'
        : 'idle';

  const justLostLife = game.lastEvent === 'mistake' || game.lastEvent === 'lose';

  const comboTier =
    game.combo >= 5 ? 4 : game.combo === 4 ? 3 : game.combo === 3 ? 2 : game.combo === 2 ? 1 : 0;
  const liveComboLabel =
    game.combo >= 5
      ? `Unstoppable ×${game.combo}!`
      : game.combo === 4
        ? 'On Fire ×4!'
        : game.combo === 3
          ? 'Awesome ×3!'
          : game.combo === 2
            ? 'Sweet ×2!'
            : null;

  const handlePetPeekingMouse = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundEngine.playMascotGiggle();
    emitFxFromElement(e.currentTarget, 'pet');
    const el = peekWrapRef.current;
    if (
      el &&
      typeof el.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      el.animate(
        [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-12px) scale(1.12, 0.94)', offset: 0.38 },
          { transform: 'translateY(2px) scale(0.96, 1.04)', offset: 0.72 },
          { transform: 'translateY(0) scale(1)' },
        ],
        { duration: 480, easing: 'cubic-bezier(0.22, 1.5, 0.36, 1)' },
      );
    }
  };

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
          {headerTopLabel && (
            <div className="play-stat-col">
              <span className="play-stat-label">{headerTopLabel}</span>
              <span className="play-stat-value">{headerMainValue}</span>
            </div>
          )}
          <div className="play-stat-col">
            <span className="play-stat-label">Score</span>
            <span
              ref={scoreValueRef}
              className={`play-stat-value ${game.score > 0 ? 'play-stat-value--gold' : ''}`}
            >
              {game.score.toLocaleString()}
            </span>
          </div>
          {!isDaily && settings.showTimer && (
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
        <div className={`lives-row ${isDaily ? 'lives-row--daily' : ''}`}>
          {settings.zenMode && !isGoldenChallenge ? (
            <div className="lives-pill">
              <span className="zen-text">Zen Mode ∞</span>
            </div>
          ) : (
            <div
              className={`lives-pill ${isGoldenChallenge ? 'lives-pill--golden' : ''} ${
                justLostLife ? 'lives-pill--shake' : ''
              }`}
              aria-label={`${game.lives} of ${game.maxLives} cheese wedges left`}
            >
              {Array.from({ length: game.maxLives }, (_, idx) => (
                <CheeseWedgeIcon
                  key={idx}
                  filled={idx < game.lives}
                  size={25}
                  className={
                    justLostLife && idx === game.lives ? 'cheese-wedge--just-lost' : 'cheese-wedge'
                  }
                />
              ))}
            </div>
          )}

          {isDaily && (
            <div className="lives-pill daily-clock-pill" aria-label="Elapsed daily time">
              <span className="daily-clock-icon" aria-hidden="true">
                <ClockIcon size={16} />
              </span>
              <span>{formatTime(game.elapsedSec)}</span>
            </div>
          )}

          {!isDaily && (
            <div
              ref={peekWrapRef}
              className={`peeking-mouse-anchor peeking-mouse-anchor--alive ${
                game.status === 'won' ? 'peeking-mouse-anchor--won' : ''
              }`}
            >
              <button
                type="button"
                className="peeking-mouse-btn"
                onClick={handlePetPeekingMouse}
                aria-label={`Pet ${equippedMouse.name}`}
              >
                <PeekingMouseMascot mouse={equippedMouse} mood={peekMood} />
              </button>
            </div>
          )}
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

      <div className="board-stage-wrap">
        <Board
          game={game}
          settings={settings}
          unlockedMice={unlockedMice}
          isGenerating={isGenerating}
          dispatch={dispatchGame}
        />

        {/* Zero-CLS floating overlay notices: combos, errors & hints NEVER push the board down */}
        <div className="play-floating-notices" aria-live="polite">
          {liveComboLabel && game.lastEvent === 'place-mouse' && !game.lastError && !game.activeHint && (
            <div
              key={`combo-${game.eventSeq}`}
              className={`combo-pill combo-pill--floating combo-pill--tier-${comboTier}`}
              role="status"
            >
              <span className="combo-pill-icon" aria-hidden="true">
                {comboTier >= 3 ? <FlameIcon size={15} /> : <SparkleIcon size={15} />}
              </span>
              <span>{liveComboLabel}</span>
            </div>
          )}

          {game.lastError && (
            <div
              className="feedback-banner feedback-banner--error feedback-banner--floating"
              role="alert"
            >
              <span>{game.lastError.message}</span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => dispatchGame({ type: 'CLEAR_ERROR' })}
                aria-label="Dismiss error"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>
          )}

          {game.activeHint && (
            <div
              className="feedback-banner feedback-banner--hint feedback-banner--floating"
              role="status"
            >
              <div>
                <strong>{game.activeHint.technique}:</strong> {game.activeHint.explanation}
              </div>
              <div className="feedback-actions">
                <button
                  id="btn-apply-hint"
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    haptics.tap();
                    dispatchGame({ type: 'APPLY_SMART_HINT', autoX: settings.autoX });
                  }}
                >
                  Apply
                </button>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => {
                    haptics.tap();
                    dispatchGame({ type: 'DISMISS_HINT' });
                  }}
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </div>

        {showIntroBanner && (
          <button
            type="button"
            className={`board-intro-banner board-intro-banner--ribbon ${
              isGoldenChallenge
                ? 'board-intro-banner--golden'
                : isDaily
                  ? 'board-intro-banner--daily'
                  : ''
            }`}
            onClick={() => {
              haptics.tap();
              setDismissedIntroKey(introKey);
            }}
            aria-label="Dismiss intro banner"
          >
            <span className="board-intro-shimmer" aria-hidden="true" />
            <div className="board-intro-title">
              {isGoldenChallenge ? (
                <>
                  <CheeseWedgeIcon filled size={32} />
                  <span>Golden Cheese</span>
                </>
              ) : isDaily ? (
                <>
                  <span className="board-intro-icon" aria-hidden="true">
                    <TargetIcon size={28} />
                  </span>
                  <span>Challenge</span>
                </>
              ) : (
                <>
                  <span className="board-intro-icon" aria-hidden="true">
                    <StarIcon size={24} />
                  </span>
                  <span>Level {game.puzzle.levelNumber}</span>
                </>
              )}
            </div>
            <div className="board-intro-sub">
              {isGoldenChallenge
                ? 'Challenge Mode'
                : isDaily
                  ? "Today's challenge has met its match."
                  : game.puzzle.title ?? 'Milestone Board'}
            </div>
          </button>
        )}
      </div>

      <div className="play-bottom-dock">
        {game.status === 'won' ? (
          <div className="feedback-banner feedback-banner--hint" style={{ alignItems: 'center' }}>
            <span>
              <strong>Cleared in {formatTime(game.elapsedSec)}!</strong>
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
      </div>
    </main>
  );
}
