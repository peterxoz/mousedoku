import { useState } from 'react';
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
  const flawless = game.mistakes === 0 && game.hintsUsed === 0;
  const isDaily = Boolean(game.puzzle.dailyDate);
  const isCampaign = game.puzzle.levelNumber !== undefined;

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
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 4.1 + 2) % 98}%`,
              backgroundColor: ['#F4961C', '#8DA4F1', '#84CE79', '#FCAEC6', '#F0D46E'][i % 5],
              animationDelay: `${(i % 6) * 0.08}s`,
            }}
          />
        ))}
      </div>
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="win-title">
        <div className="modal-card">
          <div className="modal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <TrophyIcon size={26} />
              <h2 id="win-title" className="modal-title">
                {flawless ? 'Clean Solve!' : 'Level Complete!'}
              </h2>
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
              ✕
            </button>
          </div>

          <p className="panel-desc" style={{ marginTop: -4 }}>
            {isCampaign
              ? `Level ${game.puzzle.levelNumber} is done.`
              : isDaily
                ? `You finished the ${game.puzzle.dailyDate} daily board.`
                : `Finished a ${DIFFICULTY_META[game.puzzle.difficulty].label} ${game.puzzle.size}×${game.puzzle.size} board.`}
          </p>

          <div className="stat-grid">
            <div className="stat-tile">
              <span className="stat-value">{formatTime(game.elapsedSec)}</span>
              <span className="stat-label">Time</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{game.score.toLocaleString()}</span>
              <span className="stat-label">Score</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value" style={{ display: 'flex', gap: 2 }}>
                {[0, 1, 2].map((i) => (
                  <CheeseWedgeIcon key={i} filled={i < game.lives} size={22} />
                ))}
              </span>
              <span className="stat-label">Cheese Left</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{flawless ? 'Golden ★' : `${game.hintsUsed} hints`}</span>
              <span className="stat-label">{flawless ? 'No mistakes or hints' : 'Helpers used'}</span>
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
                <div className="setting-sub">Open your Burrow on the home screen to switch mice.</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {isDaily && (
              <button type="button" className="btn" onClick={() => void handleCopyDaily()}>
                {copied ? 'Copied!' : 'Copy Result'}
              </button>
            )}
            <button type="button" className="btn" onClick={onClose}>
              View Board
            </button>
            <button id="btn-win-next" type="button" className="btn btn--primary" onClick={onNext}>
              {isCampaign
                ? `Level ${(game.puzzle.levelNumber ?? 1) + 1}`
                : 'Next Board'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
