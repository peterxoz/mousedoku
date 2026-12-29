import { useCallback, useEffect, useRef, useState } from 'react';
import { BurrowView } from './components/BurrowView';
import { CampaignView } from './components/CampaignView';
import { HelpIcon } from './components/CheeseIcons';
import { DailyStreakView } from './components/DailyStreakView';
import { HomeView } from './components/HomeView';
import { JuicyFxOverlay } from './components/JuicyFx';
import { LeagueView } from './components/LeagueView';
import {
  OutOfCheeseModal,
  SettingsModal,
  StatsModal,
  TutorialModal,
  WinModal,
} from './components/Modals';
import { BackArrowIcon, PlayView } from './components/PlayView';
import { ProfileModal } from './components/ProfileModal';
import { QuickPlayView } from './components/QuickPlayView';
import { getMouseById, MOUSE_COMPANIONS } from './data/mice';
import { getLocalDateString } from './state/storage';
import { useGameStore } from './state/useGameStore';
import { haptics } from './utils/haptics';

type Screen = 'home' | 'play' | 'campaign' | 'quick' | 'streak' | 'league' | 'burrow';

const SUBSCREEN_TITLES: Record<Exclude<Screen, 'home' | 'play' | 'league'>, string> = {
  campaign: 'All Levels',
  quick: 'Random Mode',
  streak: 'Daily Streak',
  burrow: 'Mouse Burrow',
};

export function App() {
  const {
    persisted,
    profile,
    settings,
    stats,
    game,
    isGenerating,
    unlockedMice,
    newlyUnlockedMice,
    dispatchGame,
    updateSettings,
    updateProfile,
    markTutorialSeen,
    startCampaignLevel,
    startQuickPlay,
    startDailyChallenge,
    restoreFromSaveCode,
  } = useGameStore();

  const [screen, setScreen] = useState<Screen>('home');
  const [openModal, setOpenModal] = useState<'settings' | 'stats' | 'help' | 'profile' | null>(null);
  const [winModalDismissedForId, setWinModalDismissedForId] = useState<string | null>(null);
  const [winReadyForId, setWinReadyForId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);

  // Sync dramatic haptic events to a subtle 1-frame kinetic micro-punch (even on desktop / iOS Safari)
  useEffect(() => {
    return haptics.subscribePulse((kind) => {
      const el = shellRef.current;
      if (!el || typeof el.animate !== 'function') return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      if (kind === 'mistake' || kind === 'lose') {
        el.animate(
          [
            { transform: 'translate3d(0, 0, 0)' },
            { transform: 'translate3d(-4px, 1px, 0)' },
            { transform: 'translate3d(4px, -1px, 0)' },
            { transform: 'translate3d(-2px, 0, 0)' },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 220, easing: 'ease-out' },
        );
      } else if (kind === 'reveal' || kind === 'win') {
        el.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.008)' },
            { transform: 'scale(1)' },
          ],
          { duration: 180, easing: 'cubic-bezier(0.22, 1.35, 0.36, 1)' },
        );
      }
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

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

  // Close active modal cleanly with Escape key on desktop
  useEffect(() => {
    if (!openModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openModal === 'help') markTutorialSeen();
        setOpenModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openModal, markTutorialSeen]);

  const placedMiceCount = game.cells.reduce(
    (sum, row) => sum + row.filter((c) => c === 'mouse').length,
    0,
  );
  const remainingMice = game.puzzle.size - placedMiceCount;
  const equippedMouse = getMouseById(settings.equippedMouseId);
  const todayStr = getLocalDateString();
  const todayDailyDone = Boolean(persisted.completedDaily[todayStr]);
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

  const handlePlayDailyFromHome = () => {
    if (todayDailyDone) {
      setScreen('streak');
      return;
    }
    setWinModalDismissedForId(null);
    startDailyChallenge(todayStr);
    setScreen('play');
  };

  const handleAdvanceAfterWin = () => {
    setWinModalDismissedForId(null);
    if (game.puzzle.levelNumber !== undefined) {
      void startCampaignLevel(game.puzzle.levelNumber + 1);
    } else if (game.puzzle.dailyDate) {
      setScreen('streak');
      return;
    } else {
      void startQuickPlay(game.puzzle.difficulty, game.puzzle.size, game.goldenChallenge);
    }
    setScreen('play');
  };

  const handleShareFriends = async () => {
    const shareText = `Play Mousedoku with me! I'm on Level ${nextCampaignLevel} (${stats.totalSolved} boards solved, ${stats.currentDailyStreak}-day streak)!`;
    const shareUrl = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Mousedoku', text: shareText, url: shareUrl });
        showToast('Shared with friends!');
        return;
      }
    } catch {
      // User dismissed native share sheet — fall back gracefully
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      showToast('Invite link copied!');
    } catch {
      showToast('Share Mousedoku: ' + shareUrl);
    }
  };

  const showWinModal =
    game.status === 'won' &&
    winReadyForId === game.puzzle.id &&
    winModalDismissedForId !== game.puzzle.id &&
    screen === 'play';

  return (
    <div
      ref={shellRef}
      className={`app-shell ${screen === 'home' ? 'app-shell--home' : ''} ${
        screen === 'league' ? 'app-shell--league' : ''
      }`}
    >
      <JuicyFxOverlay />
      {screen === 'home' && (
        <HomeView
          profile={profile}
          nextCampaignLevel={nextCampaignLevel}
          currentDailyStreak={stats.currentDailyStreak}
          equippedMouse={equippedMouse}
          todayDailyDone={todayDailyDone}
          onPlayCampaign={handlePlayFromHome}
          onPlayDaily={handlePlayDailyFromHome}
          onOpenProfile={() => setOpenModal('profile')}
          onOpenStreak={() => setScreen('streak')}
          onOpenLeague={() => setScreen('league')}
          onOpenLevels={() => setScreen('campaign')}
          onOpenQuickPlay={() => setScreen('quick')}
          onOpenBurrow={() => setScreen('burrow')}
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

      {screen === 'league' && (
        <LeagueView
          profile={profile}
          stats={stats}
          nextCampaignLevel={nextCampaignLevel}
          onBack={() => setScreen('home')}
          onGoCollect={handlePlayFromHome}
        />
      )}

      {screen !== 'home' && screen !== 'play' && screen !== 'league' && (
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
              onStartQuickPlay={(diff, sz, golden) => {
                setWinModalDismissedForId(null);
                void startQuickPlay(diff, sz, golden);
                setScreen('play');
              }}
            />
          )}

          {screen === 'streak' && (
            <DailyStreakView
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
          mouse={equippedMouse}
          remainingMice={remainingMice}
          nextCampaignLevel={
            game.puzzle.levelNumber !== undefined ? game.puzzle.levelNumber + 1 : undefined
          }
          onRestart={() => dispatchGame({ type: 'RESET_BOARD', autoX: settings.autoX })}
          onKeepGoing={() => dispatchGame({ type: 'REFILL_LIVES', amount: 1 })}
          onSkipLevel={
            game.puzzle.levelNumber !== undefined
              ? () => {
                  setWinModalDismissedForId(null);
                  void startCampaignLevel(game.puzzle.levelNumber! + 1);
                }
              : undefined
          }
        />
      )}

      {openModal === 'settings' && (
        <SettingsModal
          context={screen === 'play' ? 'game' : 'home'}
          settings={settings}
          updateSettings={updateSettings}
          onRestart={
            screen === 'play'
              ? () => dispatchGame({ type: 'RESET_BOARD', autoX: settings.autoX })
              : undefined
          }
          onOpenHelp={() => setOpenModal('help')}
          onOpenStats={() => setOpenModal('stats')}
          onShareFriends={() => void handleShareFriends()}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'profile' && (
        <ProfileModal
          profile={profile}
          stats={stats}
          nextCampaignLevel={nextCampaignLevel}
          unlockedMiceCount={unlockedMice.length}
          totalMiceCount={MOUSE_COMPANIONS.length}
          onSaveProfile={(patch) => {
            updateProfile(patch);
            showToast('Profile saved!');
          }}
          onOpenBurrow={() => setScreen('burrow')}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'stats' && (
        <StatsModal
          persisted={persisted}
          onImportSaveCode={(code) => {
            const ok = restoreFromSaveCode(code);
            if (ok) showToast('Progress restored!');
            return ok;
          }}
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

      {toastMsg && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
