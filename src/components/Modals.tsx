export { SettingsModal } from './SettingsModal';
export { StatsModal } from './StatsModal';
export { WinModal } from './WinModal';

export function OutOfCheeseModal({
  remainingMice,
  onRestart,
  onKeepGoing,
}: {
  remainingMice: number;
  onRestart: () => void;
  onKeepGoing: () => void;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="lose-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="lose-title" className="modal-title">
            Out of Cheese!
          </h2>
        </div>
        <p className="panel-desc" style={{ marginTop: -4 }}>
          You had <strong>{remainingMice}</strong> {remainingMice === 1 ? 'mouse' : 'mice'} left.
          Refill your cheese for free or restart from scratch.
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button id="btn-lose-refill" type="button" className="btn" onClick={onKeepGoing}>
            Get 3 Cheese
          </button>
          <button id="btn-lose-restart" type="button" className="btn btn--primary" onClick={onRestart}>
            Restart
          </button>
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
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="help-title" className="modal-title">
            How to Play
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <p className="panel-desc" style={{ marginTop: -4 }}>
          Every board has one exact answer you can find with logic alone.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="stat-tile">
            <strong style={{ fontSize: '0.92rem' }}>1. One mouse per color</strong>
            <span className="setting-sub">Each colored region holds one mouse.</span>
          </div>
          <div className="stat-tile">
            <strong style={{ fontSize: '0.92rem' }}>2. One mouse per row and column</strong>
            <span className="setting-sub">No two mice can share a row or column.</span>
          </div>
          <div className="stat-tile">
            <strong style={{ fontSize: '0.92rem' }}>3. Mice cannot touch</strong>
            <span className="setting-sub">
              Mice block all 8 surrounding squares, including diagonal corners.
            </span>
          </div>
        </div>

        <div className="stat-tile" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
          <strong style={{ fontSize: '0.9rem' }}>Controls</strong>
          <span className="setting-sub" style={{ color: 'var(--ink)' }}>
            • Tap once to mark <strong>X</strong> (never costs a cheese wedge).
            <br />• Drag across squares to mark several <strong>X</strong>s at once.
            <br />• Double-tap (or right-click on desktop) to place a <strong>Mouse</strong>.
            <br />• Switch to <strong>Toggle</strong> mode in Settings if you prefer single-tap placement.
          </span>
        </div>

        <button id="btn-tutorial-got-it" type="button" className="btn btn--primary" onClick={onClose}>
          Got It
        </button>
      </div>
    </div>
  );
}
