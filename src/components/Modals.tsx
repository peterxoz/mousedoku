import { type CSSProperties, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import { emitFxFromElement } from '../utils/haptics';
import { RuleDiagramSvg } from './MousedokuArt';
import { MouseSvg } from './MouseSvg';
import { CryingMouseMascot } from './ProfileAvatars';

export { SettingsModal } from './SettingsModal';
export { StatsModal } from './StatsModal';
export { WinModal } from './WinModal';

const AMBIENT_TEARS = [
  { left: '22%', top: '16%', delay: '0s', duration: '2.1s' },
  { left: '78%', top: '20%', delay: '0.55s', duration: '2.3s' },
  { left: '16%', top: '44%', delay: '1.1s', duration: '1.9s' },
  { left: '84%', top: '42%', delay: '0.25s', duration: '2.4s' },
  { left: '34%', top: '12%', delay: '1.4s', duration: '2.0s' },
  { left: '66%', top: '14%', delay: '0.85s', duration: '2.2s' },
];

const OOC_CHEESE_SPARKLES = [
  { left: '30%', top: '66%', size: '5px', delay: '0s', duration: '2.6s' },
  { left: '42%', top: '76%', size: '6px', delay: '0.45s', duration: '3.0s' },
  { left: '54%', top: '62%', size: '4px', delay: '0.9s', duration: '2.4s' },
  { left: '68%', top: '70%', size: '6px', delay: '1.35s', duration: '2.8s' },
  { left: '36%', top: '56%', size: '4px', delay: '1.75s', duration: '2.5s' },
  { left: '62%', top: '80%', size: '5px', delay: '0.7s', duration: '3.1s' },
  { left: '49%', top: '84%', size: '4px', delay: '2.05s', duration: '2.7s' },
];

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

/**
 * Full-screen dramatic "Out of Cheese" overlay matching photo-2.png 1:1
 * (pulsing golden spotlight behind 3D crying mouse holding cracked Golden Cheese,
 * subtle ambient tears, Remaining count, pulsing sky-blue Get 1 Cheese pill with top-right FREE badge,
 * Restart, Skip Level).
 */
export function OutOfCheeseModal({
  mouse,
  remainingMice,
  nextCampaignLevel,
  onRestart,
  onKeepGoing,
  onSkipLevel,
}: {
  mouse: MouseCompanion;
  remainingMice: number;
  nextCampaignLevel?: number;
  onRestart: () => void;
  onKeepGoing: () => void;
  onSkipLevel?: () => void;
}) {
  const handleClaimCheese = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'reveal');
    onKeepGoing();
  };

  return (
    <div
      className="out-of-cheese-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lose-title"
    >
      <div className="out-of-cheese-stage">
        <h2 id="lose-title" className="out-of-cheese-title">
          Out of Cheese
        </h2>

        <div className="out-of-cheese-art">
          <div className="ooc-spotlight" aria-hidden="true" />
          <div className="ooc-ambient-tears" aria-hidden="true">
            {AMBIENT_TEARS.map((tear, idx) => (
              <span
                key={idx}
                className="ooc-ambient-tear"
                style={
                  {
                    left: tear.left,
                    top: tear.top,
                    animationDelay: tear.delay,
                    animationDuration: tear.duration,
                  } as CSSProperties
                }
              />
            ))}
          </div>
          <CryingMouseMascot mouse={mouse} />
          <div className="ooc-cheese-sparkles" aria-hidden="true">
            {OOC_CHEESE_SPARKLES.map((mote, idx) => (
              <span
                key={idx}
                className="ooc-cheese-mote"
                style={
                  {
                    left: mote.left,
                    top: mote.top,
                    width: mote.size,
                    height: mote.size,
                    animationDelay: mote.delay,
                    animationDuration: mote.duration,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>

        <div className="out-of-cheese-remaining">
          <span className="remaining-mouse-mini">
            <MouseSvg mouse={mouse} />
          </span>
          <span>
            Remaining: <strong className="remaining-count">{remainingMice}</strong>
          </span>
        </div>

        <div className="out-of-cheese-actions">
          <button
            id="btn-lose-refill"
            type="button"
            className="ooc-pill ooc-pill--primary ooc-pill--pulse"
            onClick={handleClaimCheese}
          >
            <span className="ooc-pill-shine-clip" aria-hidden="true">
              <span className="ooc-pill-gloss" />
              <span className="hero-pill-sheen ooc-pill-sheen" />
            </span>
            <span className="ooc-free-badge ooc-free-badge--corner">FREE</span>
            <span>Get 1 Cheese</span>
          </button>

          <button
            id="btn-lose-restart"
            type="button"
            className="ooc-pill ooc-pill--secondary"
            onClick={() => {
              soundEngine.playButtonTap();
              onRestart();
            }}
          >
            Restart
          </button>

          {nextCampaignLevel !== undefined && onSkipLevel && (
            <button
              id="btn-lose-skip"
              type="button"
              className="ooc-skip-link"
              onClick={() => {
                soundEngine.playButtonTap();
                onSkipLevel();
              }}
            >
              Skip to Level {nextCampaignLevel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function TutorialModal({ onClose }: { onClose: () => void }) {
  const handleGotIt = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-title"
      onClick={onClose}
    >
      <div className="modal-card modal-card--sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2 id="help-title" className="sheet-title">
            How to Play
          </h2>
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
          <p className="panel-desc" style={{ marginTop: 0 }}>
            Every board has one exact answer you can find with logic alone.
          </p>

          <div className="tutorial-rules-list">
            <div
              className="tutorial-rule-card tutorial-rule-card--stagger"
              style={{ '--idx': 0 } as CSSProperties}
            >
              <div className="tutorial-rule-diagram">
                <RuleDiagramSvg kind="color" />
              </div>
              <div className="tutorial-rule-copy">
                <strong>1. One mouse per color</strong>
                <span className="setting-sub">Each colored region holds exactly one mouse.</span>
              </div>
            </div>

            <div
              className="tutorial-rule-card tutorial-rule-card--stagger"
              style={{ '--idx': 1 } as CSSProperties}
            >
              <div className="tutorial-rule-diagram">
                <RuleDiagramSvg kind="line" />
              </div>
              <div className="tutorial-rule-copy">
                <strong>2. One mouse per row &amp; column</strong>
                <span className="setting-sub">No two mice can share the same row or column.</span>
              </div>
            </div>

            <div
              className="tutorial-rule-card tutorial-rule-card--stagger"
              style={{ '--idx': 2 } as CSSProperties}
            >
              <div className="tutorial-rule-diagram">
                <RuleDiagramSvg kind="touch" />
              </div>
              <div className="tutorial-rule-copy">
                <strong>3. Mice cannot touch</strong>
                <span className="setting-sub">
                  Mice block all 8 surrounding squares, including diagonal corners.
                </span>
              </div>
            </div>
          </div>

          <div className="stat-tile tutorial-controls-card">
            <strong style={{ fontSize: '0.9rem', fontWeight: 600 }}>Controls</strong>
            <span className="setting-sub" style={{ color: 'var(--ink)' }}>
              • Tap once to mark <strong>X</strong> (never costs a cheese wedge).
              <br />• Drag across squares to mark several <strong>X</strong>s at once.
              <br />• Double-tap (or right-click on desktop) to place a <strong>Mouse</strong>.
              <br />• Switch to <strong>Toggle</strong> mode in Settings if you prefer single-tap
              placement.
            </span>
          </div>

          <button
            id="btn-tutorial-got-it"
            type="button"
            className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
            onClick={handleGotIt}
          >
            <span className="hero-pill-gloss" aria-hidden="true" />
            <span>Got It</span>
          </button>
        </div>
      </div>
    </div>
  );
}
