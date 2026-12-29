import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_META, type Difficulty } from '../engine/types';
import type { PlayerStats } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { CheeseWedgeIcon, StarIcon } from './CheeseIcons';

interface QuickPlayViewProps {
  stats: PlayerStats;
  seenRandomCount: number;
  isGenerating: boolean;
  onStartQuickPlay: (difficulty: Difficulty, size: number, goldenChallenge?: boolean) => void;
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
  const [goldenMode, setGoldenMode] = useState<boolean>(false);

  const handleSelectDiff = (diff: Difficulty) => {
    soundEngine.playButtonTap();
    setSelectedDiff(diff);
    setSelectedSize(DIFFICULTY_META[diff].defaultSize);
  };

  const meta = DIFFICULTY_META[selectedDiff];

  return (
    <section className="panel-card" aria-label="Quick Play generator">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Random Boards</h2>
          <p className="panel-desc">
            Freshly generated, unique-solution boards that never repeat.
          </p>
        </div>
      </div>

      {/* Golden Cheese Challenge Mode Card (photo-6.png) */}
      <button
        id="toggle-golden-challenge"
        type="button"
        className={`golden-mode-card golden-mode-card--shimmer ${
          goldenMode ? 'golden-mode-card--active' : ''
        }`}
        onClick={(e) => {
          const next = !goldenMode;
          soundEngine.playToggle(next);
          if (next) emitFxFromElement(e.currentTarget, 'reveal');
          setGoldenMode(next);
        }}
        aria-pressed={goldenMode}
      >
        <span className="golden-mode-shimmer" aria-hidden="true" />
        <div className="golden-mode-left">
          <CheeseWedgeIcon filled size={30} />
          <div>
            <div className="golden-mode-title">Golden Cheese Challenge</div>
            <div className="golden-mode-sub">
              1 Cheese life · 2× Score · +3{' '}
              <span className="golden-mode-star" aria-hidden="true">
                <StarIcon size={11} />
              </span>
            </div>
          </div>
        </div>
        <span className={`mini-pill-switch ${goldenMode ? 'mini-pill-switch--on' : ''}`}>
          <span className="mini-pill-knob" />
          <span className="mini-pill-text">{goldenMode ? 'ON' : 'OFF'}</span>
        </span>
      </button>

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
              onClick={() => {
                soundEngine.playButtonTap();
                setSelectedSize(sz);
              }}
            >
              {sz}×{sz} ({sz} mice)
            </button>
          ))}
        </div>
      </div>

      <div className="quick-play-footer">
        <span className="setting-sub">Unique randoms played: {seenRandomCount}</span>
        <button
          id="btn-start-quick"
          type="button"
          className={`btn ${goldenMode ? 'btn--golden' : 'btn--primary'}`}
          disabled={isGenerating}
          onClick={(e) => {
            soundEngine.playButtonTap();
            emitFxFromElement(e.currentTarget, goldenMode ? 'reveal' : 'button');
            onStartQuickPlay(selectedDiff, selectedSize, goldenMode);
          }}
        >
          {isGenerating
            ? 'Crafting Board…'
            : goldenMode
              ? `Golden ${meta.label} ${selectedSize}×${selectedSize}`
              : `Play ${meta.label} ${selectedSize}×${selectedSize}`}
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
