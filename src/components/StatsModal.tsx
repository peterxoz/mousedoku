import { useState } from 'react';
import { DIFFICULTY_META } from '../engine/types';
import { exportSaveCode, type PersistedData } from '../state/storage';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function StatsModal({
  persisted,
  onImportSaveCode,
  onClose,
}: {
  persisted: PersistedData;
  onImportSaveCode: (code: string) => boolean;
  onClose: () => void;
}) {
  const { stats } = persisted;
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleCopyBackup = async () => {
    const code = exportSaveCode(persisted);
    try {
      await navigator.clipboard.writeText(code);
      setStatusMsg('Backup code copied. Paste it on another device to move your progress.');
    } catch {
      setImportText(code);
      setStatusMsg('Copy the backup code from the box below.');
    }
  };

  const handleRestore = () => {
    const ok = onImportSaveCode(importText);
    if (ok) {
      setStatusMsg('Progress restored.');
      setImportText('');
    } else {
      setStatusMsg('That code is not valid. Backup codes start with MD1-.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-title"
      onClick={onClose}
    >
      <div className="modal-card modal-card--sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2 id="stats-title" className="sheet-title">
            Stats &amp; Backup
          </h2>
          <button type="button" className="sheet-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="sheet-body">

        <div className="stat-grid">
          <div className="stat-tile">
            <span className="stat-value">{stats.totalSolved}</span>
            <span className="stat-label">Boards Solved</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.flawlessSolved}</span>
            <span className="stat-label">Clean Solves</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{persisted.highestCampaignLevel}</span>
            <span className="stat-label">Highest Level</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.bestDailyStreak}d</span>
            <span className="stat-label">Best Daily Streak</span>
          </div>
        </div>

        <div>
          <div className="setting-label" style={{ marginBottom: 6 }}>
            By Difficulty
          </div>
          {(['easy', 'medium', 'hard', 'impossible'] as const).map((d) => (
            <div key={d} className="setting-row" style={{ padding: '7px 0' }}>
              <span className={`diff-tag diff-tag--${d}`}>{DIFFICULTY_META[d].label}</span>
              <span className="setting-sub">
                {stats.solvedByDifficulty[d]} solved · Best:{' '}
                {stats.bestTimeByDifficulty[d] !== undefined
                  ? formatTime(stats.bestTimeByDifficulty[d]!)
                  : '—'}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="setting-label">Move Progress to Another Device</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn--sm" onClick={() => void handleCopyBackup()}>
              Copy Backup Code
            </button>
            <button
              type="button"
              className="btn btn--sm btn--primary"
              disabled={!importText.trim()}
              onClick={handleRestore}
            >
              Restore
            </button>
          </div>
          <textarea
            className="save-code-box"
            placeholder="Paste an MD1-... code here"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          {statusMsg && <span className="setting-sub">{statusMsg}</span>}
        </div>
        </div>
      </div>
    </div>
  );
}
