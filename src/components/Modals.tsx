import { useState } from 'react';
import type { MouseCompanion } from '../data/mice';
import { THEME_LIST } from '../data/palettes';
import { DIFFICULTY_META } from '../engine/types';
import type { GameState } from '../state/gameReducer';
import {
  buildDailyShareText,
  exportSaveCode,
  type PersistedData,
  type UserSettings,
} from '../state/storage';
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
      // Ignore if clipboard blocked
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
              backgroundColor: ['#F4B942', '#E06D53', '#6EA86B', '#7CC4EB', '#E79DC2'][i % 5],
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
                {flawless ? 'Pure Logic Victory!' : 'Board Complete!'}
              </h2>
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
              ✕
            </button>
          </div>

          <p className="panel-desc" style={{ marginTop: -4 }}>
            {isCampaign
              ? `Level ${game.puzzle.levelNumber} cleared — every mouse has its cozy spot!`
              : isDaily
                ? `Daily Cheese ${game.puzzle.dailyDate} solved!`
                : `${DIFFICULTY_META[game.puzzle.difficulty].label} ${game.puzzle.size}×${game.puzzle.size} board conquered!`}
          </p>

          <div className="stat-grid">
            <div className="stat-tile">
              <span className="stat-value">{formatTime(game.elapsedSec)}</span>
              <span className="stat-label">Solve Time</span>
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
              <span className="stat-label">{flawless ? 'Zero Hints & Mistakes' : 'Helpers Used'}</span>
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
                  New Mouse Joined Your Burrow: {newlyUnlockedMice.map((m) => m.name).join(', ')}!
                </div>
                <div className="setting-sub">Visit the Burrow tab anytime to equip them.</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {isDaily && (
              <button type="button" className="btn" onClick={() => void handleCopyDaily()}>
                {copied ? 'Copied!' : 'Copy Share Card'}
              </button>
            )}
            <button type="button" className="btn" onClick={onClose}>
              Admire Board
            </button>
            <button id="btn-win-next" type="button" className="btn btn--primary" onClick={onNext}>
              {isCampaign
                ? `Next: Level ${(game.puzzle.levelNumber ?? 1) + 1}`
                : isDaily
                  ? 'Play Random Board'
                  : 'Next Random Board'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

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
          You had <strong>{remainingMice}</strong> {remainingMice === 1 ? 'mouse' : 'mice'} left to
          find. Zero ads here — refill your cheese for free or restart cleanly for a Golden badge!
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button id="btn-lose-refill" type="button" className="btn" onClick={onKeepGoing}>
            Refill 3 Cheese (Free)
          </button>
          <button id="btn-lose-restart" type="button" className="btn btn--primary" onClick={onRestart}>
            Restart Board
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsModal({
  settings,
  updateSettings,
  onClose,
}: {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="settings-title" className="modal-title">
            Settings &amp; Themes
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <div>
          <div className="setting-label" style={{ marginBottom: 8 }}>
            Cozy Board Palette
          </div>
          <div className="theme-grid">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                id={`theme-${t.id}`}
                type="button"
                className={`theme-chip ${settings.theme === t.id ? 'theme-chip--active' : ''}`}
                onClick={() => updateSettings({ theme: t.id })}
              >
                <strong style={{ fontSize: '0.88rem' }}>{t.name}</strong>
                <div className="theme-swatches">
                  {t.regionColors.slice(0, 6).map((hex, i) => (
                    <span key={i} className="theme-swatch" style={{ backgroundColor: hex }} />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="setting-row">
            <div>
              <div className="setting-label">Input Controls</div>
              <div className="setting-sub">
                {settings.inputMode === 'double-tap'
                  ? 'Classic: Tap = X, Double-tap = Mouse'
                  : 'Mode Toggle: Single-tap places X or Mouse cleanly'}
              </div>
            </div>
            <button
              id="toggle-input-mode"
              type="button"
              className="btn btn--sm"
              onClick={() =>
                updateSettings({
                  inputMode: settings.inputMode === 'double-tap' ? 'mode-toggle' : 'double-tap',
                })
              }
            >
              {settings.inputMode === 'double-tap' ? 'Double-Tap' : 'Mode Toggle'}
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Auto-X Around Mice</div>
              <div className="setting-sub">Automatically cross out impossible cells when placing a mouse</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoX}
              className={`switch ${settings.autoX ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ autoX: !settings.autoX })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Region Patterns (Colorblind Aid)</div>
              <div className="setting-sub">Adds subtle geometric textures to each colored region</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showPatterns}
              className={`switch ${settings.showPatterns ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ showPatterns: !settings.showPatterns })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Cozy Zen Mode</div>
              <div className="setting-sub">Unlimited cheese wedges — never lose a board to mistakes</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.zenMode}
              className={`switch ${settings.zenMode ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ zenMode: !settings.zenMode })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Show Timer</div>
              <div className="setting-sub">Display gentle elapsed clock while solving</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showTimer}
              className={`switch ${settings.showTimer ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ showTimer: !settings.showTimer })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Cozy Sound Effects</div>
              <div className="setting-sub">Soft chimes &amp; woodblock taps</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              className={`switch ${settings.soundEnabled ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            />
          </div>
        </div>
      </div>
    </div>
  );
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
      setStatusMsg('Backup code copied! Paste it on another device to transfer progress.');
    } catch {
      setImportText(code);
      setStatusMsg('Copy the backup code from the box below.');
    }
  };

  const handleRestore = () => {
    const ok = onImportSaveCode(importText);
    if (ok) {
      setStatusMsg('Progress restored successfully!');
      setImportText('');
    } else {
      setStatusMsg('Invalid backup code. Make sure it starts with MD1-.');
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="stats-title" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="stats-title" className="modal-title">
            Pantry Stats &amp; Backup
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="stat-grid">
          <div className="stat-tile">
            <span className="stat-value">{stats.totalSolved}</span>
            <span className="stat-label">Puzzles Solved</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.flawlessSolved}</span>
            <span className="stat-label">Pure Logic Clears</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{persisted.highestCampaignLevel}</span>
            <span className="stat-label">Campaign Reached</span>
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
          <div className="setting-label">Transfer Save Between Devices (No Account Needed)</div>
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
              Restore Code
            </button>
          </div>
          <textarea
            className="save-code-box"
            placeholder="Paste an MD1-... backup code here to restore"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          {statusMsg && <span className="setting-sub">{statusMsg}</span>}
        </div>
      </div>
    </div>
  );
}

export function TutorialModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="help-title" className="modal-title">
            How to Play Mousedoku
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <p className="panel-desc" style={{ marginTop: -4 }}>
          Every board has <strong>one unique logical answer</strong> — zero guessing required!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="stat-tile">
            <strong style={{ fontSize: '0.92rem' }}>1. One Mouse per Colored Region</strong>
            <span className="setting-sub">Every colored territory must hold exactly one mouse.</span>
          </div>
          <div className="stat-tile">
            <strong style={{ fontSize: '0.92rem' }}>2. One Mouse per Row &amp; Column</strong>
            <span className="setting-sub">No two mice can share the same horizontal row or vertical column.</span>
          </div>
          <div className="stat-tile">
            <strong style={{ fontSize: '0.92rem' }}>3. Mice Cannot Touch — Not Even Diagonally!</strong>
            <span className="setting-sub">
              A mouse blocks all 8 neighboring squares around it (including its 4 corners).
            </span>
          </div>
        </div>

        <div className="stat-tile" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
          <strong style={{ fontSize: '0.9rem' }}>Controls &amp; Tips</strong>
          <span className="setting-sub" style={{ color: 'var(--ink)' }}>
            • <strong>Single-tap / click</strong> to mark <strong>X</strong> (free &amp; safe!).
            <br />• <strong>Swipe / drag</strong> across squares to mark multiple <strong>X</strong>s fast.
            <br />• <strong>Double-tap</strong> (or right-click on desktop) to place a <strong>Mouse</strong>.
            <br />• Prefer single-tap placement? Switch to <strong>Mode Toggle</strong> in Settings!
            <br />• Start with the smallest colored regions and use <strong>Hint</strong> anytime to
            learn logical deductions.
          </span>
        </div>

        <button id="btn-tutorial-got-it" type="button" className="btn btn--primary" onClick={onClose}>
          Let&apos;s Play!
        </button>
      </div>
    </div>
  );
}
