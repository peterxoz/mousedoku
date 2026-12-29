import { useEffect, useState } from 'react';
import type { MouseCompanion } from '../data/mice';
import { CheeseWedgeIcon, SettingsIcon } from './CheeseIcons';
import { MousedokuLogo, PodiumBadgeSvg, StandingMouseMascot } from './MousedokuArt';
import { MouseSvg } from './MouseSvg';

interface HomeViewProps {
  nextCampaignLevel: number;
  totalScore: number;
  unlockedCount: number;
  totalMiceCount: number;
  equippedMouse: MouseCompanion;
  todayDailyDone: boolean;
  onPlayCampaign: () => void;
  onPlayDaily: () => void;
  onOpenLevels: () => void;
  onOpenQuickPlay: () => void;
  onOpenBurrow: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

function getCountdownToMidnight(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function HomeView({
  nextCampaignLevel,
  totalScore,
  unlockedCount,
  totalMiceCount,
  equippedMouse,
  todayDailyDone,
  onPlayCampaign,
  onPlayDaily,
  onOpenLevels,
  onOpenQuickPlay,
  onOpenBurrow,
  onOpenStats,
  onOpenSettings,
}: HomeViewProps) {
  const [countdown, setCountdown] = useState<string>(() => getCountdownToMidnight());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="home-screen">
      {/* Top Bar: Framed Burrow Avatar · Floating Score Pill · Settings Circle */}
      <header className="home-topbar">
        <button
          id="btn-burrow"
          type="button"
          className="avatar-frame-btn"
          onClick={onOpenBurrow}
          aria-label={`Mouse Burrow: ${unlockedCount} of ${totalMiceCount} companions unlocked`}
          title="Open Mouse Burrow"
        >
          <span className="avatar-level-tag">{unlockedCount}</span>
          <MouseSvg mouse={equippedMouse} className="avatar-mouse" />
        </button>

        <button
          id="btn-stats"
          type="button"
          className="score-pill-btn"
          onClick={onOpenStats}
          aria-label={`Total score ${totalScore}. Open stats and backup`}
          title="Stats & Backup"
        >
          <CheeseWedgeIcon filled size={20} />
          <span>{totalScore.toLocaleString()}</span>
        </button>

        <button
          id="btn-settings"
          type="button"
          className="circle-nav-btn"
          onClick={onOpenSettings}
          aria-label="Settings and themes"
          title="Settings"
        >
          <SettingsIcon size={22} />
        </button>
      </header>

      {/* Center Logo */}
      <div className="home-logo-wrap">
        <h1 className="sr-only">Mousedoku</h1>
        <MousedokuLogo className="home-logo-svg" />
      </div>

      {/* Hero Mascot + Left Podium Badge */}
      <div className="home-mascot-stage">
        <button
          id="btn-home-podium"
          type="button"
          className="home-podium-btn"
          onClick={onOpenLevels}
          title="Browse all 250+ levels"
          aria-label="Browse campaign levels"
        >
          <PodiumBadgeSvg />
          <span className="podium-timer">250+ Lv</span>
        </button>

        <StandingMouseMascot mouse={equippedMouse} className="home-mascot-svg" />
      </div>

      {/* Primary Big Glowing Action Buttons (matching photo-1.png) */}
      <div className="home-actions">
        <button
          id="btn-home-play-level"
          type="button"
          className="hero-pill-btn hero-pill-btn--orange"
          onClick={onPlayCampaign}
        >
          Level {nextCampaignLevel}
        </button>

        <div className="daily-hero-wrap">
          <button
            id="btn-home-daily"
            type="button"
            className="hero-pill-btn hero-pill-btn--blue"
            onClick={onPlayDaily}
          >
            {todayDailyDone ? 'Daily Challenge ✓' : 'Daily Challenge'}
          </button>
          <span className="daily-countdown-tag" aria-label="Time until next daily puzzle">
            ⏱ {countdown}
          </span>
        </div>

        <div className="home-secondary-row">
          <button
            id="btn-home-random"
            type="button"
            className="soft-pill-btn"
            onClick={onOpenQuickPlay}
          >
            Random Mode
          </button>
          <button
            id="btn-home-levels"
            type="button"
            className="soft-pill-btn"
            onClick={onOpenLevels}
          >
            All Levels
          </button>
        </div>
      </div>
    </div>
  );
}
