import { useState, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { DIFFICULTY_META } from '../engine/types';
import { exportSaveCode, type PersistedData } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { CrownIcon, SaveDiskIcon, StarIcon } from './CheeseIcons';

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

const DIFFICULTIES = ['easy', 'medium', 'hard', 'impossible'] as const;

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

  const maxDiffSolved = Math.max(
    1,
    ...DIFFICULTIES.map((d) => stats.solvedByDifficulty[d] ?? 0),
  );

  const handleCopyBackup = async (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    const code = exportSaveCode(persisted);
    try {
      await navigator.clipboard.writeText(code);
      setStatusMsg('Backup code copied. Paste it on another device to move your progress.');
    } catch {
      setImportText(code);
      setStatusMsg('Copy the backup code from the box below.');
    }
  };

  const handleRestore = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    const ok = onImportSaveCode(importText);
    if (ok) {
      emitFxFromElement(e.currentTarget, 'button');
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
          <div className="stat-grid">
            <div className="stat-tile stat-tile--highlight">
              <span className="stat-value stat-value-inline">
                <StarIcon size={17} />
                <span>{(stats.leagueStars ?? 0).toLocaleString()}</span>
              </span>
              <span className="stat-label">League Stars</span>
            </div>
            <div className="stat-tile stat-tile--highlight">
              <span className="stat-value stat-value-inline">
                <CrownIcon size={17} />
                <span>{(stats.totalScore ?? 0).toLocaleString()}</span>
              </span>
              <span className="stat-label">Total Score</span>
            </div>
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
            <div className="setting-label" style={{ marginBottom: 8 }}>
              By Difficulty
            </div>
            <div className="stats-diff-list">
              {DIFFICULTIES.map((d) => {
                const count = stats.solvedByDifficulty[d] ?? 0;
                const fillPct = count > 0 ? Math.max(8, Math.round((count / maxDiffSolved) * 100)) : 0;
                return (
                  <div key={d} className="stats-diff-row">
                    <div className="stats-diff-head">
                      <span className={`diff-tag diff-tag--${d}`}>
                        {DIFFICULTY_META[d].label}
                      </span>
                      <span className="setting-sub">
                        {count} solved · Best:{' '}
                        {stats.bestTimeByDifficulty[d] !== undefined
                          ? formatTime(stats.bestTimeByDifficulty[d]!)
                          : '—'}
                      </span>
                    </div>
                    <div className="stats-diff-bar" aria-hidden="true">
                      <span
                        className={`stats-diff-bar-fill stats-diff-bar-fill--${d}`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="stats-backup-section">
            <div className="stats-backup-heading">
              <SaveDiskIcon size={16} />
              <span className="setting-label">Move Progress to Another Device</span>
            </div>
            <div className="stats-backup-actions">
              <button
                type="button"
                className="btn btn--sm"
                onClick={(e) => void handleCopyBackup(e)}
              >
                <SaveDiskIcon size={14} />
                <span>Copy Backup Code</span>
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
            {statusMsg && <span className="stats-status-pill">{statusMsg}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
