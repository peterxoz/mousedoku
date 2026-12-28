import { useState } from 'react';
import { DIFFICULTY_META, type Difficulty } from '../engine/types';
import type { PlayerStats } from '../state/storage';

interface QuickPlayViewProps {
  stats: PlayerStats;
  seenRandomCount: number;
  isGenerating: boolean;
  onStartQuickPlay: (difficulty: Difficulty, size: number) => void;
}

const DIFF_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'impossible'];

export function QuickPlayView({
  stats,
  seenRandomCount,
  isGenerating,
  onStartQuickPlay,
}: QuickPlayViewProps) {
  const [selectedDiff, setSelectedDiff] = useState<Difficulty>('medium');
  const [selectedSize, setSelectedSize] = useState<number>(DIFFICULTY_META.medium.defaultSize);

  const handleSelectDiff = (diff: Difficulty) => {
    setSelectedDiff(diff);
    setSelectedSize(DIFFICULTY_META[diff].defaultSize);
  };

  const meta = DIFFICULTY_META[selectedDiff];

  return (
    <section className="panel-card" aria-label="Quick Play generator">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Unlimited Random Boards</h2>
          <p className="panel-desc">
            Every board is freshly generated, verified for one unique logical solution, and never
            repeats—not even rotated or flipped.
          </p>
        </div>
      </div>

      <div className="diff-grid">
        {DIFF_ORDER.map((diff) => {
          const info = DIFFICULTY_META[diff];
          const solved = stats.solvedByDifficulty[diff];
          const best = stats.bestTimeByDifficulty[diff];
          return (
            <button
              key={diff}
              id={`quick-diff-${diff}`}
              type="button"
              className={`diff-card ${selectedDiff === diff ? 'diff-card--selected' : ''}`}
              onClick={() => handleSelectDiff(diff)}
            >
              <div className="diff-card-top">
                <span className="diff-card-name">{info.label}</span>
                <span className={`diff-tag diff-tag--${diff}`}>
                  {info.sizes.map((s) => `${s}×${s}`).join(' / ')}
                </span>
              </div>
              <span className="diff-card-desc">{info.description}</span>
              <span className="setting-sub">
                Solved: {solved}
                {best !== undefined ? ` · Best: ${formatTime(best)}` : ''}
              </span>
            </button>
          );
        })}
      </div>

      <div>
        <div className="setting-label" style={{ marginBottom: 6 }}>
          Board Size
        </div>
        <div className="size-picker">
          {meta.sizes.map((sz) => (
            <button
              key={sz}
              id={`quick-size-${sz}`}
              type="button"
              className={`size-chip ${selectedSize === sz ? 'size-chip--active' : ''}`}
              onClick={() => setSelectedSize(sz)}
            >
              {sz}×{sz} ({sz} mice)
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <span className="setting-sub">
          Unique random boards tracked: {seenRandomCount} (plus 250 premade)
        </span>
        <button
          id="btn-start-quick"
          type="button"
          className="btn btn--primary"
          disabled={isGenerating}
          onClick={() => onStartQuickPlay(selectedDiff, selectedSize)}
        >
          {isGenerating ? 'Crafting Board…' : `Play ${meta.label} ${selectedSize}×${selectedSize}`}
        </button>
      </div>
    </section>
  );
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
