import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import { DIFFICULTY_META } from '../engine/types';
import type { GameState } from '../state/gameReducer';
import { buildDailyShareText } from '../state/storage';
import { emitFxConfettiCannon, emitFxFromElement } from '../utils/haptics';
import {
  CheeseWedgeIcon,
  ShareArrowIcon,
  SparkleIcon,
  StarIcon,
  TrophyIcon,
} from './CheeseIcons';
import { MouseSvg } from './MouseSvg';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function CloseSvg() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function WinModal({
  game,
  newlyUnlockedMice,
  onNext,
  onClose,
}: {
  game: GameState;
  newlyUnlockedMice: MouseCompanion[];
  onNext: () => void;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const starRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null]);
  const scorePopRef = useRef<HTMLSpanElement | null>(null);
  const flawless = game.mistakes === 0 && game.hintsUsed === 0;
  const isDaily = Boolean(game.puzzle.dailyDate);
  const isCampaign = game.puzzle.levelNumber !== undefined;
  const ratingStars = flawless ? 3 : game.mistakes <= 1 ? 2 : 1;
  const starsEarned =
    (game.goldenChallenge
      ? 3
      : game.puzzle.difficulty === 'impossible'
        ? 3
        : game.puzzle.difficulty === 'hard'
          ? 2
          : 1) + (flawless ? 1 : 0);

  // Fire dramatic dual confetti cannon once on victory modal mount
  useEffect(() => {
    emitFxConfettiCannon();
  }, []);

  // Choreographed 3-star slam chimes & golden bursts synced to each earned star landing
  useEffect(() => {
    const delays = [160, 340, 520];
    const timers: number[] = [];

    for (let slot = 1; slot <= ratingStars; slot++) {
      const delay = delays[slot - 1] ?? 160 * slot;
      const timerId = window.setTimeout(() => {
        soundEngine.playStarChime(slot);
        const starEl = starRefs.current[slot - 1];
        if (starEl) {
          emitFxFromElement(starEl, slot === 2 ? 'combo' : 'mouse', {
            color: '#FFBE26',
            count: slot === 2 ? 18 : 11,
          });
        }
      }, delay);
      timers.push(timerId);
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [ratingStars]);

  // Smooth animated score count-up from 0 -> final score with spring finish pop
  useEffect(() => {
    const target = game.score;
    if (target <= 0) return;
    let raf = 0;
    const start = performance.now();
    const duration = 640;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(target * eased));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        const scoreEl = scorePopRef.current;
        if (
          scoreEl &&
          typeof scoreEl.animate === 'function' &&
          !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ) {
          scoreEl.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.22)', offset: 0.42 },
              { transform: 'scale(0.96)', offset: 0.74 },
              { transform: 'scale(1)' },
            ],
            { duration: 360, easing: 'cubic-bezier(0.22, 1.5, 0.36, 1)' },
          );
        }
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [game.score]);

  const handleCopyDaily = async (e: MouseEvent<HTMLButtonElement>) => {
    if (!game.puzzle.dailyDate) return;
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    const text = buildDailyShareText(game.puzzle.dailyDate, {
      timeSec: game.elapsedSec,
      livesLeft: game.lives,
      hintsUsed: game.hintsUsed,
      score: game.score,
      size: game.puzzle.size,
      difficulty: game.puzzle.difficulty,
      flawless,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore when clipboard API is unavailable
    }
  };

  const handleNext = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    onNext();
  };

  return (
    <>
      <div className="confetti-layer" aria-hidden="true">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            className={`confetti-piece ${i % 3 === 0 ? 'confetti-piece--circle' : ''}`}
            style={{
              left: `${(i * 3.3 + 2) % 98}%`,
              backgroundColor: [
                '#F4961C',
                '#8DA4F1',
                '#84CE79',
                '#FCAEC6',
                '#F0D46E',
                '#6DC4EF',
              ][i % 6],
              animationDelay: `${(i % 7) * 0.07}s`,
            }}
          />
        ))}
      </div>
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="win-title">
        <div className="modal-card modal-card--sheet win-modal-card">
          <div className="sheet-header">
            <div className="win-header-left">
              <TrophyIcon size={24} />
              <h2 id="win-title" className="sheet-title">
                {game.goldenChallenge
                  ? 'Golden Cheese Clear!'
                  : flawless
                    ? 'Clean Solve!'
                    : 'Level Complete!'}
              </h2>
            </div>
            <button
              type="button"
              className="sheet-close-btn"
              onClick={() => {
                soundEngine.playButtonTap();
                onClose();
              }}
              aria-label="Close"
            >
              <CloseSvg />
            </button>
          </div>

          <div className="sheet-body">
            {/* Staggered 3-Star Rating Reveal */}
            <div
              className="win-stars-stage"
              aria-label={`${ratingStars} out of 3 stars earned`}
            >
              {[1, 2, 3].map((slot) => {
                const earned = slot <= ratingStars;
                const isCenter = slot === 2;
                return (
                  <span
                    key={slot}
                    ref={(el) => {
                      starRefs.current[slot - 1] = el;
                    }}
                    className={`win-star-slot ${isCenter ? 'win-star-slot--center' : ''} ${
                      earned ? 'win-star-slot--earned' : 'win-star-slot--empty'
                    }`}
                    style={
                      {
                        '--star-delay': `${(slot - 1) * 180}ms`,
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  >
                    <StarIcon size={isCenter ? 44 : 36} />
                  </span>
                );
              })}
            </div>

            <div className="win-summary-row">
              <p className="panel-desc" style={{ margin: 0 }}>
                {isCampaign
                  ? `Level ${game.puzzle.levelNumber} is done.`
                  : isDaily
                    ? `You finished the ${game.puzzle.dailyDate} daily board.`
                    : `Finished a ${DIFFICULTY_META[game.puzzle.difficulty].label} ${game.puzzle.size}×${game.puzzle.size} board.`}
              </p>
              <span className="league-star-pill">
                <span>+{starsEarned}</span>
                <StarIcon size={13} />
              </span>
            </div>

            <div className="stat-grid">
              <div
                className="stat-tile win-stat-tile--pop"
                style={{ '--tile-idx': 0 } as CSSProperties}
              >
                <span className="stat-value">{formatTime(game.elapsedSec)}</span>
                <span className="stat-label">Time</span>
              </div>
              <div
                className="stat-tile win-stat-tile--pop"
                style={{ '--tile-idx': 1 } as CSSProperties}
              >
                <span ref={scorePopRef} className="stat-value win-score-value">
                  {displayScore.toLocaleString()}
                </span>
                <span className="stat-label">Score</span>
              </div>
              <div
                className="stat-tile win-stat-tile--pop"
                style={{ '--tile-idx': 2 } as CSSProperties}
              >
                <span className="stat-value win-cheese-row">
                  {Array.from({ length: game.maxLives }, (_, i) => (
                    <CheeseWedgeIcon key={i} filled={i < game.lives} size={22} />
                  ))}
                </span>
                <span className="stat-label">Cheese Left</span>
              </div>
              <div
                className="stat-tile win-stat-tile--pop"
                style={{ '--tile-idx': 3 } as CSSProperties}
              >
                <span className="stat-value win-flawless-value">
                  {flawless ? (
                    <>
                      <span>Golden</span>
                      <StarIcon size={16} />
                    </>
                  ) : (
                    `${game.hintsUsed} hints`
                  )}
                </span>
                <span className="stat-label">
                  {flawless ? 'No mistakes or hints' : 'Helpers used'}
                </span>
              </div>
            </div>

            {newlyUnlockedMice.length > 0 && (
              <div className="win-unlock-banner">
                <div className="win-unlock-avatar">
                  <span className="win-unlock-halo" aria-hidden="true" />
                  <MouseSvg mouse={newlyUnlockedMice[0]} celebrate />
                </div>
                <div>
                  <div className="setting-label win-unlock-title">
                    <SparkleIcon size={15} />
                    <span>Unlocked {newlyUnlockedMice.map((m) => m.name).join(', ')}</span>
                  </div>
                  <div className="setting-sub">Open your Profile or Burrow to switch mice.</div>
                </div>
              </div>
            )}

            <div className="win-actions-stack">
              <button
                id="btn-win-next"
                type="button"
                className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact win-next-cta-pulse"
                onClick={handleNext}
              >
                <span className="hero-pill-gloss" aria-hidden="true" />
                <span className="hero-pill-sheen" aria-hidden="true" />
                <span>
                  {isCampaign ? `Level ${(game.puzzle.levelNumber ?? 1) + 1}` : 'Next Board'}
                </span>
              </button>

              <div className="win-secondary-actions">
                {isDaily && (
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={(e) => void handleCopyDaily(e)}
                  >
                    <ShareArrowIcon size={14} />
                    <span>{copied ? 'Copied!' : 'Copy Result'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => {
                    soundEngine.playButtonTap();
                    onClose();
                  }}
                >
                  View Board
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
