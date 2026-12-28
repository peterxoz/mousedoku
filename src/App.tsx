import { useEffect, useState } from 'react';
import { Board } from './components/Board';
import { BurrowView } from './components/BurrowView';
import { CampaignView } from './components/CampaignView';
import {
  CheeseWedgeIcon,
  HelpIcon,
  SettingsIcon,
  SoundIcon,
  StatsIcon,
} from './components/CheeseIcons';
import { DailyView } from './components/DailyView';
import {
  OutOfCheeseModal,
  SettingsModal,
  StatsModal,
  TutorialModal,
  WinModal,
} from './components/Modals';
import { MouseSvg } from './components/MouseSvg';
import { QuickPlayView } from './components/QuickPlayView';
import { Toolbar } from './components/Toolbar';
import { getMouseById, MOUSE_COMPANIONS } from './data/mice';
import { DIFFICULTY_META } from './engine/types';
import { getLocalDateString } from './state/storage';
import { useGameStore } from './state/useGameStore';

type ActiveTab = 'play' | 'campaign' | 'quick' | 'daily' | 'burrow';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function App() {
  const store = useGameStore();
  const {
    persisted,
    settings,
    stats,
    game,
    isGenerating,
    unlockedMice,
    newlyUnlockedMice,
    dispatchGame,
    updateSettings,
    markTutorialSeen,
    startCampaignLevel,
    startQuickPlay,
    startDailyChallenge,
    restoreFromSaveCode,
  } = store;

  const [tab, setTab] = useState<ActiveTab>('play');
  const [openModal, setOpenModal] = useState<'settings' | 'stats' | 'help' | null>(() =>
    !persisted.tutorialSeen && stats.totalSolved === 0 ? 'help' : null,
  );
  const [winModalDismissedForId, setWinModalDismissedForId] = useState<string | null>(null);

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Auto-clear transient error banner after 4.5s
  useEffect(() => {
    if (!game.lastError) return;
    const timer = window.setTimeout(() => {
      dispatchGame({ type: 'CLEAR_ERROR' });
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [game.lastError, dispatchGame]);

  const placedMiceCount = game.cells.reduce(
    (sum, row) => sum + row.filter((c) => c === 'mouse').length,
    0,
  );
  const remainingMice = game.puzzle.size - placedMiceCount;
  const equippedMouse = getMouseById(settings.equippedMouseId);
  const todayStr = getLocalDateString();
  const todayDailyDone = Boolean(persisted.completedDaily[todayStr]);

  const boardTitle =
    game.puzzle.levelNumber !== undefined
      ? `Level ${game.puzzle.levelNumber}`
      : game.puzzle.dailyDate
        ? `Daily · ${game.puzzle.dailyDate}`
        : `${DIFFICULTY_META[game.puzzle.difficulty].cheeseTitle} Random`;

  const handleAdvanceAfterWin = () => {
    setWinModalDismissedForId(null);
    if (game.puzzle.levelNumber !== undefined) {
      void startCampaignLevel(game.puzzle.levelNumber + 1);
    } else {
      void startQuickPlay(game.puzzle.difficulty, game.puzzle.size);
    }
    setTab('play');
  };

  const showWinModal =
    game.status === 'won' && winModalDismissedForId !== game.puzzle.id && tab === 'play';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <button
            type="button"
            className="brand-icon"
            onClick={() => setTab('burrow')}
            title={`Mouse Burrow (${unlockedMice.length}/${MOUSE_COMPANIONS.length} unlocked)`}
            aria-label="Open Mouse Burrow collection"
          >
            <MouseSvg mouse={equippedMouse} />
          </button>
          <div>
            <h1 className="brand-title">Mousedoku</h1>
            <div className="brand-sub">Cozy Cheese Logic · Ad-Free</div>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            id="btn-burrow"
            type="button"
            className={`pill-toggle burrow-btn ${tab === 'burrow' ? 'pill-toggle--on' : ''}`}
            onClick={() => setTab(tab === 'burrow' ? 'play' : 'burrow')}
            title="View & equip your mouse companions"
            aria-label="Mouse Burrow collection"
          >
            <span className="burrow-btn-label">Burrow</span>
            <span>
              {unlockedMice.length}/{MOUSE_COMPANIONS.length}
            </span>
          </button>

          <button
            id="btn-sound"
            type="button"
            className="icon-btn"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-label={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={settings.soundEnabled ? 'Sound On' : 'Sound Off'}
          >
            <SoundIcon enabled={settings.soundEnabled} />
          </button>

          <button
            id="btn-stats"
            type="button"
            className="icon-btn"
            onClick={() => setOpenModal('stats')}
            aria-label="Statistics and save backup"
            title="Stats & Backup"
          >
            <StatsIcon />
          </button>

          <button
            id="btn-help"
            type="button"
            className="icon-btn"
            onClick={() => setOpenModal('help')}
            aria-label="How to play"
            title="How to Play"
          >
            <HelpIcon />
          </button>

          <button
            id="btn-settings"
            type="button"
            className="icon-btn"
            onClick={() => setOpenModal('settings')}
            aria-label="Settings and themes"
            title="Settings & Themes"
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      <nav className="mode-nav" aria-label="Game sections">
        <button
          id="tab-play"
          type="button"
          className={`mode-tab ${tab === 'play' ? 'mode-tab--active' : ''}`}
          onClick={() => setTab('play')}
        >
          Play
        </button>
        <button
          id="tab-campaign"
          type="button"
          className={`mode-tab ${tab === 'campaign' ? 'mode-tab--active' : ''}`}
          onClick={() => setTab('campaign')}
        >
          Levels
          <span className="mode-tab-badge">{persisted.highestCampaignLevel + 1}</span>
        </button>
        <button
          id="tab-quick"
          type="button"
          className={`mode-tab ${tab === 'quick' ? 'mode-tab--active' : ''}`}
          onClick={() => setTab('quick')}
        >
          Random
        </button>
        <button
          id="tab-daily"
          type="button"
          className={`mode-tab ${tab === 'daily' ? 'mode-tab--active' : ''}`}
          onClick={() => setTab('daily')}
        >
          Daily
          {!todayDailyDone && <span className="mode-tab-badge">New</span>}
        </button>
      </nav>

      <main style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {tab === 'play' && (
          <section className="game-stage" aria-label="Active puzzle">
            <div className="hud-bar">
              <div className="hud-left">
                <div className="hud-level-row">
                  <span className="hud-level">{boardTitle}</span>
                  <span className={`diff-tag diff-tag--${game.puzzle.difficulty}`}>
                    {DIFFICULTY_META[game.puzzle.difficulty].label}
                  </span>
                </div>
                <div className="hud-meta">
                  <span>
                    {game.puzzle.size}×{game.puzzle.size}
                  </span>
                  <span>
                    Mice {placedMiceCount}/{game.puzzle.size}
                  </span>
                  {game.combo >= 2 && <span>Combo ×{game.combo}</span>}
                </div>
              </div>

              <div className="hud-right">
                {settings.zenMode ? (
                  <span className="zen-pill" title="Zen Mode: unlimited cheese">
                    Zen ∞
                  </span>
                ) : (
                  <div
                    className="lives-group"
                    aria-label={`${game.lives} of ${game.maxLives} cheese wedges left`}
                    title={`${game.lives} cheese wedges left`}
                  >
                    {[0, 1, 2].map((idx) => (
                      <CheeseWedgeIcon key={idx} filled={idx < game.lives} size={23} />
                    ))}
                  </div>
                )}

                {settings.showTimer && (
                  <span className="hud-timer" aria-label="Elapsed time">
                    {formatTime(game.elapsedSec)}
                  </span>
                )}
              </div>
            </div>

            <div className="rules-strip" aria-label="Game rules summary">
              <span className="rule-chip">1 per color</span>
              <span className="rule-chip">1 per row &amp; col</span>
              <span className="rule-chip">No touching (incl. diagonals)</span>
            </div>

            {game.lastError && (
              <div className="feedback-banner feedback-banner--error" role="alert">
                <span>{game.lastError.message}</span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => dispatchGame({ type: 'CLEAR_ERROR' })}
                >
                  ✕
                </button>
              </div>
            )}

            {game.activeHint && (
              <div className="feedback-banner feedback-banner--hint" role="status">
                <div>
                  <strong>{game.activeHint.technique}:</strong> {game.activeHint.explanation}
                </div>
                <div className="feedback-actions">
                  <button
                    id="btn-apply-hint"
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() =>
                      dispatchGame({ type: 'APPLY_SMART_HINT', autoX: settings.autoX })
                    }
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => dispatchGame({ type: 'DISMISS_HINT' })}
                  >
                    OK
                  </button>
                </div>
              </div>
            )}

            {game.isDraftMode && game.status === 'playing' && (
              <div className="feedback-banner feedback-banner--draft" role="status">
                <span>
                  <strong>Sketch Mode:</strong> Test moves safely without risking cheese.
                </span>
                <div className="feedback-actions">
                  <button
                    id="btn-apply-draft"
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() =>
                      dispatchGame({
                        type: 'APPLY_DRAFT',
                        autoX: settings.autoX,
                        zenMode: settings.zenMode,
                      })
                    }
                  >
                    Apply
                  </button>
                  <button
                    id="btn-clear-draft"
                    type="button"
                    className="btn btn--sm"
                    onClick={() => dispatchGame({ type: 'CLEAR_DRAFT' })}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <Board
              game={game}
              settings={settings}
              unlockedMice={unlockedMice}
              isGenerating={isGenerating}
              dispatch={dispatchGame}
            />

            {game.status === 'won' ? (
              <div
                className="feedback-banner feedback-banner--hint"
                style={{ alignItems: 'center' }}
              >
                <span>
                  <strong>Solved in {formatTime(game.elapsedSec)}!</strong> Ready for the next
                  board?
                </span>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={handleAdvanceAfterWin}
                >
                  {game.puzzle.levelNumber !== undefined
                    ? `Level ${game.puzzle.levelNumber + 1}`
                    : 'Next Board'}
                </button>
              </div>
            ) : (
              <Toolbar
                game={game}
                settings={settings}
                dispatch={dispatchGame}
                updateSettings={updateSettings}
              />
            )}
          </section>
        )}

        {tab === 'campaign' && (
          <CampaignView
            highestCompleted={persisted.highestCampaignLevel}
            completedCampaign={persisted.completedCampaign}
            currentLevelNumber={game.puzzle.levelNumber}
            onSelectLevel={(num) => {
              setWinModalDismissedForId(null);
              void startCampaignLevel(num);
              setTab('play');
            }}
          />
        )}

        {tab === 'quick' && (
          <QuickPlayView
            stats={stats}
            seenRandomCount={persisted.seenFingerprints.length}
            isGenerating={isGenerating}
            onStartQuickPlay={(diff, sz) => {
              setWinModalDismissedForId(null);
              void startQuickPlay(diff, sz);
              setTab('play');
            }}
          />
        )}

        {tab === 'daily' && (
          <DailyView
            completedDaily={persisted.completedDaily}
            currentStreak={stats.currentDailyStreak}
            bestStreak={stats.bestDailyStreak}
            onPlayDailyDate={(dateStr) => {
              setWinModalDismissedForId(null);
              startDailyChallenge(dateStr);
              setTab('play');
            }}
          />
        )}

        {tab === 'burrow' && (
          <BurrowView
            unlockedMice={unlockedMice}
            settings={settings}
            updateSettings={updateSettings}
          />
        )}
      </main>

      {showWinModal && (
        <WinModal
          game={game}
          newlyUnlockedMice={newlyUnlockedMice}
          onNext={handleAdvanceAfterWin}
          onClose={() => setWinModalDismissedForId(game.puzzle.id)}
        />
      )}

      {game.status === 'lost' && tab === 'play' && (
        <OutOfCheeseModal
          remainingMice={remainingMice}
          onRestart={() => dispatchGame({ type: 'RESET_BOARD', autoX: settings.autoX })}
          onKeepGoing={() => dispatchGame({ type: 'REFILL_LIVES' })}
        />
      )}

      {openModal === 'settings' && (
        <SettingsModal
          settings={settings}
          updateSettings={updateSettings}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'stats' && (
        <StatsModal
          persisted={persisted}
          onImportSaveCode={restoreFromSaveCode}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'help' && (
        <TutorialModal
          onClose={() => {
            markTutorialSeen();
            setOpenModal(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
