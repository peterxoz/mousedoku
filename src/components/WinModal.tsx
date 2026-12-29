import { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import { DIFFICULTY_META } from '../engine/types';
import type { GameState } from '../state/gameReducer';
import { buildDailyShareText } from '../state/storage';
import { CheeseWedgeIcon, TrophyIcon } from './CheeseIcons';
import { MouseSvg } from './MouseSvg';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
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
  const flawless = game.mistakes === 0 && game.hintsUsed === 0;
  const isDaily = Boolean(game.puzzle.dailyDate);
  const isCampaign = game.puzzle.levelNumber !== undefined;
  const starsEarned =
    (game.goldenChallenge ? 3 : game.puzzle.difficulty === 'impossible' ? 3 : game.puzzle.difficulty === 'hard' ? 2 : 1) +
    (flawless ? 1 : 0);

  // Smooth animated score count-up from 0 -> final score
  useEffect(() => {
    const target = game.score;
    if (target <= 0) return;
    let raf = 0;
    const start = performance.now();
    const duration = 560;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [game.score]);

  const handleCopyDaily = async () => {
    if (!game.puzzle.dailyDate) return;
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

  return (
    <>
      <div className="confetti-layer" aria-hidden="true">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            className={`confetti-piece ${i % 3 === 0 ? 'confetti-piece--circle' : ''}`}
            style={{
              left: `${(i * 3.3 + 2) % 98}%`,
              backgroundColor: ['#F4961C', '#8DA4F1', '#84CE79', '#FCAEC6', '#F0D46E', '#6DC4EF'][i % 6],
              animationDelay: `${(i % 7) * 0.07}s`,
            }}
          />
        ))}
      </div>
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="win-title">
        <div className="modal-card modal-card--sheet">
          <div className="sheet-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrophyIcon size={24} />
              <h2 id="win-title" className="sheet-title">
                {game.goldenChallenge
                  ? 'Golden Cheese Clear!'
                  : flawless
                    ? 'Clean Solve!'
                    : 'Level Complete!'}
              </h2>
            </div>
            <button type="button" className="sheet-close-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>

          <div className="sheet-body">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <p className="panel-desc" style={{ margin: 0 }}>
                {isCampaign
                  ? `Level ${game.puzzle.levelNumber} is done.`
                  : isDaily
                    ? `You finished the ${game.puzzle.dailyDate} daily board.`
                    : `Finished a ${DIFFICULTY_META[game.puzzle.difficulty].label} ${game.puzzle.size}×${game.puzzle.size} board.`}
              </p>
              <span className="league-star-pill">+{starsEarned} ★</span>
            </div>

            <div className="stat-grid">
              <div className="stat-tile">
                <span className="stat-value">{formatTime(game.elapsedSec)}</span>
                <span className="stat-label">Time</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value" style={{ color: '#e3951d' }}>
                  {displayScore.toLocaleString()}
                </span>
                <span className="stat-label">Score</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value" style={{ display: 'flex', gap: 2 }}>
                  {Array.from({ length: game.maxLives }, (_, i) => (
                    <CheeseWedgeIcon key={i} filled={i < game.lives} size={22} />
                  ))}
                </span>
                <span className="stat-label">Cheese Left</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">{flawless ? 'Golden ★' : `${game.hintsUsed} hints`}</span>
                <span className="stat-label">
                  {flawless ? 'No mistakes or hints' : 'Helpers used'}
                </span>
              </div>
            </div>

            {newlyUnlockedMice.length > 0 && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--accent-soft)',
                  border: '1.5px solid var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ width: 52, height: 52, flexShrink: 0 }}>
                  <MouseSvg mouse={newlyUnlockedMice[0]} celebrate />
                </div>
                <div>
                  <div className="setting-label">
                    Unlocked {newlyUnlockedMice.map((m) => m.name).join(', ')}
                  </div>
                  <div className="setting-sub">Open your Profile or Burrow to switch mice.</div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {isDaily && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    soundEngine.playButtonTap();
                    void handleCopyDaily();
                  }}
                >
                  {copied ? 'Copied!' : 'Copy Result'}
                </button>
              )}
              <button
                type="button"
                className="btn"
                onClick={() => {
                  soundEngine.playButtonTap();
                  onClose();
                }}
              >
                View Board
              </button>
              <button
                id="btn-win-next"
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  soundEngine.playButtonTap();
                  onNext();
                }}
              >
                {isCampaign ? `Level ${(game.puzzle.levelNumber ?? 1) + 1}` : 'Next Board'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
