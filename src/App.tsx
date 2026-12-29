import { useEffect, useState } from 'react';
import { BurrowView } from './components/BurrowView';
import { CampaignView } from './components/CampaignView';
import { HelpIcon } from './components/CheeseIcons';
import { DailyView } from './components/DailyView';
import { HomeView } from './components/HomeView';
import {
  OutOfCheeseModal,
  SettingsModal,
  StatsModal,
  TutorialModal,
  WinModal,
} from './components/Modals';
import { BackArrowIcon, PlayView } from './components/PlayView';
import { QuickPlayView } from './components/QuickPlayView';
import { getMouseById, MOUSE_COMPANIONS } from './data/mice';
import { getLocalDateString } from './state/storage';
import { useGameStore } from './state/useGameStore';

type Screen = 'home' | 'play' | 'campaign' | 'quick' | 'daily' | 'burrow';

const SUBSCREEN_TITLES: Record<Exclude<Screen, 'home' | 'play'>, string> = {
  campaign: 'All Levels',
  quick: 'Random Mode',
  daily: 'Daily Challenge',
  burrow: 'Mouse Burrow',
};

export function App() {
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
  } = useGameStore();

  const [screen, setScreen] = useState<Screen>(() => {
    const active = persisted.activeGame;
    return active && active.status === 'playing' && active.elapsedSec > 0 ? 'play' : 'home';
  });
  const [openModal, setOpenModal] = useState<'settings' | 'stats' | 'help' | null>(null);
  const [winModalDismissedForId, setWinModalDismissedForId] = useState<string | null>(null);
  const [winReadyForId, setWinReadyForId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (game.status !== 'won') return;
    const id = window.setTimeout(() => setWinReadyForId(game.puzzle.id), 460);
    return () => window.clearTimeout(id);
  }, [game.status, game.puzzle.id]);

  useEffect(() => {
    if (!game.lastError) return;
    const timer = window.setTimeout(() => dispatchGame({ type: 'CLEAR_ERROR' }), 4500);
    return () => window.clearTimeout(timer);
  }, [game.lastError, dispatchGame]);

  const placedMiceCount = game.cells.reduce(
    (sum, row) => sum + row.filter((c) => c === 'mouse').length,
    0,
  );
  const remainingMice = game.puzzle.size - placedMiceCount;
  const equippedMouse = getMouseById(settings.equippedMouseId);
  const todayDailyDone = Boolean(persisted.completedDaily[getLocalDateString()]);
  const nextCampaignLevel = persisted.highestCampaignLevel + 1;

  const handlePlayFromHome = () => {
    if (game.puzzle.levelNumber === nextCampaignLevel && game.status === 'playing') {
      setScreen('play');
      return;
    }
    setWinModalDismissedForId(null);
    void startCampaignLevel(nextCampaignLevel);
    setScreen('play');
  };

  const handleAdvanceAfterWin = () => {
    setWinModalDismissedForId(null);
    if (game.puzzle.levelNumber !== undefined) {
      void startCampaignLevel(game.puzzle.levelNumber + 1);
    } else {
      void startQuickPlay(game.puzzle.difficulty, game.puzzle.size);
    }
    setScreen('play');
  };

  const showWinModal =
    game.status === 'won' &&
    winReadyForId === game.puzzle.id &&
    winModalDismissedForId !== game.puzzle.id &&
    screen === 'play';

  return (
    <div className={`app-shell ${screen === 'home' ? 'app-shell--home' : ''}`}>
      {screen === 'home' && (
        <HomeView
          nextCampaignLevel={nextCampaignLevel}
          totalScore={stats.totalScore ?? 0}
          unlockedCount={unlockedMice.length}
          totalMiceCount={MOUSE_COMPANIONS.length}
          equippedMouse={equippedMouse}
          todayDailyDone={todayDailyDone}
          onPlayCampaign={handlePlayFromHome}
          onPlayDaily={() => setScreen('daily')}
          onOpenLevels={() => setScreen('campaign')}
          onOpenQuickPlay={() => setScreen('quick')}
          onOpenBurrow={() => setScreen('burrow')}
          onOpenStats={() => setOpenModal('stats')}
          onOpenSettings={() => setOpenModal('settings')}
        />
      )}

      {screen === 'play' && (
        <PlayView
          game={game}
          settings={settings}
          unlockedMice={unlockedMice}
          equippedMouse={equippedMouse}
          isGenerating={isGenerating}
          dispatchGame={dispatchGame}
          updateSettings={updateSettings}
          onBackHome={() => setScreen('home')}
          onOpenSettings={() => setOpenModal('settings')}
          onOpenHelp={() => setOpenModal('help')}
          onAdvanceAfterWin={handleAdvanceAfterWin}
        />
      )}

      {screen !== 'home' && screen !== 'play' && (
        <main key={screen} className="subscreen screen-enter">
          <header className="subscreen-header">
            <button
              id="btn-subscreen-back"
              type="button"
              className="circle-nav-btn"
              onClick={() => setScreen('home')}
              aria-label="Back to home"
            >
              <BackArrowIcon />
            </button>
            <h1 className="subscreen-title">{SUBSCREEN_TITLES[screen]}</h1>
            <button
              type="button"
              className="circle-nav-btn"
              onClick={() => setOpenModal('help')}
              aria-label="How to play"
              title="How to Play"
            >
              <HelpIcon size={21} />
            </button>
          </header>

          {screen === 'campaign' && (
            <CampaignView
              highestCompleted={persisted.highestCampaignLevel}
              completedCampaign={persisted.completedCampaign}
              currentLevelNumber={game.puzzle.levelNumber}
              onSelectLevel={(num) => {
                setWinModalDismissedForId(null);
                void startCampaignLevel(num);
                setScreen('play');
              }}
            />
          )}

          {screen === 'quick' && (
            <QuickPlayView
              stats={stats}
              seenRandomCount={persisted.seenFingerprints.length}
              isGenerating={isGenerating}
              onStartQuickPlay={(diff, sz) => {
                setWinModalDismissedForId(null);
                void startQuickPlay(diff, sz);
                setScreen('play');
              }}
            />
          )}

          {screen === 'daily' && (
            <DailyView
              completedDaily={persisted.completedDaily}
              currentStreak={stats.currentDailyStreak}
              bestStreak={stats.bestDailyStreak}
              onPlayDailyDate={(dateStr) => {
                setWinModalDismissedForId(null);
                startDailyChallenge(dateStr);
                setScreen('play');
              }}
            />
          )}

          {screen === 'burrow' && (
            <BurrowView
              unlockedMice={unlockedMice}
              settings={settings}
              updateSettings={updateSettings}
            />
          )}
        </main>
      )}

      {showWinModal && (
        <WinModal
          game={game}
          newlyUnlockedMice={newlyUnlockedMice}
          onNext={handleAdvanceAfterWin}
          onClose={() => setWinModalDismissedForId(game.puzzle.id)}
        />
      )}

      {game.status === 'lost' && screen === 'play' && (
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
