import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import { MouseSvg } from './MouseSvg';
import { CryingMouseMascot } from './ProfileAvatars';

export { SettingsModal } from './SettingsModal';
export { StatsModal } from './StatsModal';
export { WinModal } from './WinModal';

/**
 * Full-screen dramatic "Out of Cheese" overlay matching photo-2.png 1:1
 * (crying mouse holding cracked Golden Cheese, Remaining count, Get 1 Cheese FREE, Restart, Skip Level).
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
  return (
    <div className="out-of-cheese-backdrop" role="dialog" aria-modal="true" aria-labelledby="lose-title">
      <div className="out-of-cheese-stage">
        <h2 id="lose-title" className="out-of-cheese-title">
          Out of Cheese
        </h2>

        <div className="out-of-cheese-art">
          <CryingMouseMascot mouse={mouse} />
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
            className="ooc-pill ooc-pill--primary"
            onClick={() => {
              soundEngine.playButtonTap();
              onKeepGoing();
            }}
          >
            <span className="ooc-free-badge">FREE</span>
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
          <button type="button" className="sheet-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="sheet-body">
          <p className="panel-desc" style={{ marginTop: 0 }}>
            Every board has one exact answer you can find with logic alone.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div className="stat-tile">
              <strong style={{ fontSize: '0.92rem', fontWeight: 600 }}>1. One mouse per color</strong>
              <span className="setting-sub">Each colored region holds one mouse.</span>
            </div>
            <div className="stat-tile">
              <strong style={{ fontSize: '0.92rem', fontWeight: 600 }}>
                2. One mouse per row and column
              </strong>
              <span className="setting-sub">No two mice can share a row or column.</span>
            </div>
            <div className="stat-tile">
              <strong style={{ fontSize: '0.92rem', fontWeight: 600 }}>3. Mice cannot touch</strong>
              <span className="setting-sub">
                Mice block all 8 surrounding squares, including diagonal corners.
              </span>
            </div>
          </div>

          <div className="stat-tile" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
            <strong style={{ fontSize: '0.9rem', fontWeight: 600 }}>Controls</strong>
            <span className="setting-sub" style={{ color: 'var(--ink)' }}>
              • Tap once to mark <strong>X</strong> (never costs a cheese wedge).
              <br />• Drag across squares to mark several <strong>X</strong>s at once.
              <br />• Double-tap (or right-click on desktop) to place a <strong>Mouse</strong>.
              <br />• Switch to <strong>Toggle</strong> mode in Settings if you prefer single-tap placement.
            </span>
          </div>

          <button
            id="btn-tutorial-got-it"
            type="button"
            className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
            onClick={() => {
              soundEngine.playButtonTap();
              onClose();
            }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
