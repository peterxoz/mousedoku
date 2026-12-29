import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import type { PlayerProfile } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { ClockIcon, SettingsIcon } from './CheeseIcons';
import { MousedokuLogo, PodiumBadgeSvg, StandingMouseMascot } from './MousedokuArt';
import { FramedAvatar, StreakEmblemSvg } from './ProfileAvatars';

interface HomeViewProps {
  profile: PlayerProfile;
  nextCampaignLevel: number;
  currentDailyStreak: number;
  equippedMouse: MouseCompanion;
  todayDailyDone: boolean;
  onPlayCampaign: () => void;
  onPlayDaily: () => void;
  onOpenProfile: () => void;
  onOpenStreak: () => void;
  onOpenLeague: () => void;
  onOpenLevels: () => void;
  onOpenQuickPlay: () => void;
  onOpenBurrow: () => void;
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
  profile,
  nextCampaignLevel,
  currentDailyStreak,
  equippedMouse,
  todayDailyDone,
  onPlayCampaign,
  onPlayDaily,
  onOpenProfile,
  onOpenStreak,
  onOpenLeague,
  onOpenLevels,
  onOpenQuickPlay,
  onOpenBurrow,
  onOpenSettings,
}: HomeViewProps) {
  const [countdown, setCountdown] = useState<string>(() => getCountdownToMidnight());
  const mascotHopRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const tapThen = (fn: () => void) => () => {
    soundEngine.playButtonTap();
    fn();
  };

  const handleMascotTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundEngine.playMascotGiggle();
    emitFxFromElement(e.currentTarget, 'pet');
    const hopEl = mascotHopRef.current;
    if (
      hopEl &&
      typeof hopEl.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      hopEl.animate(
        [
          { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
          { transform: 'scale(1.16, 0.84) translateY(6px) rotate(-4deg)', offset: 0.2 },
          { transform: 'scale(0.92, 1.12) translateY(-22px) rotate(6deg)', offset: 0.52 },
          { transform: 'scale(1.06, 0.94) translateY(2px) rotate(-2deg)', offset: 0.78 },
          { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
        ],
        { duration: 560, easing: 'cubic-bezier(0.22, 1.48, 0.36, 1)' },
      );
    }
  };

  return (
    <div className="home-screen screen-enter">
      {/* Top Bar: Framed Profile Avatar · Floating Streak Pill · Settings Circle */}
      <header className="home-topbar home-rise" style={{ '--rise-delay': '0ms' } as CSSProperties}>
        <button
          id="btn-profile"
          type="button"
          className="home-profile-btn"
          onClick={tapThen(onOpenProfile)}
          aria-label={`Profile: ${profile.name}, Level ${nextCampaignLevel}`}
          title="Open Profile & Avatar"
        >
          <FramedAvatar
            avatarId={profile.avatarId}
            frameId={profile.frameId}
            levelBadge={nextCampaignLevel}
            size={50}
          />
        </button>

        <button
          id="btn-home-streak"
          type="button"
          className="score-pill-btn streak-pill-btn"
          onClick={tapThen(onOpenStreak)}
          aria-label={`Daily streak ${currentDailyStreak}. Open Daily Streak`}
          title="Daily Streak & Archive"
        >
          <StreakEmblemSvg size={24} />
          <span>{currentDailyStreak}</span>
        </button>

        <button
          id="btn-settings"
          type="button"
          className="circle-nav-btn"
          onClick={tapThen(onOpenSettings)}
          aria-label="Settings and themes"
          title="Settings"
        >
          <SettingsIcon size={22} />
        </button>
      </header>

      {/* Dead-Center Logo */}
      <div className="home-logo-wrap home-rise" style={{ '--rise-delay': '60ms' } as CSSProperties}>
        <h1 className="sr-only">Mousedoku</h1>
        <MousedokuLogo className="home-logo-svg" />
      </div>

      {/* Standing 3D Plush Mouse Mascot + Left Mouse League Podium */}
      <div className="home-mascot-stage home-rise" style={{ '--rise-delay': '110ms' } as CSSProperties}>
        <button
          id="btn-home-league"
          type="button"
          className="home-podium-btn"
          onClick={tapThen(onOpenLeague)}
          title="Open Mouse League"
          aria-label="Open Mouse League leaderboard"
        >
          <PodiumBadgeSvg />
          <span className="podium-timer">{countdown}</span>
        </button>

        <button
          id="btn-home-mascot"
          type="button"
          className="home-mascot-btn"
          onClick={handleMascotTap}
          aria-label={`Say hi to ${equippedMouse.name}`}
        >
          <span ref={mascotHopRef} className="mascot-hop-anchor">
            <StandingMouseMascot mouse={equippedMouse} className="home-mascot-svg" />
          </span>
        </button>
      </div>

      {/* Primary Big Glowing Action Buttons matching photo-1.png */}
      <div className="home-actions home-rise" style={{ '--rise-delay': '160ms' } as CSSProperties}>
        <button
          id="btn-home-play-level"
          type="button"
          className="hero-pill-btn hero-pill-btn--orange"
          onClick={(e) => {
            soundEngine.playButtonTap();
            emitFxFromElement(e.currentTarget, 'button');
            onPlayCampaign();
          }}
        >
          <span className="hero-pill-gloss" aria-hidden="true" />
          <span className="hero-pill-sheen" aria-hidden="true" />
          <span>Level {nextCampaignLevel}</span>
        </button>

        <div className="daily-hero-wrap">
          <button
            id="btn-home-daily"
            type="button"
            className="hero-pill-btn hero-pill-btn--blue"
            onClick={(e) => {
              soundEngine.playButtonTap();
              emitFxFromElement(e.currentTarget, 'button');
              onPlayDaily();
            }}
          >
            <span className="hero-pill-gloss" aria-hidden="true" />
            <span>Daily Challenge</span>
            {todayDailyDone && (
              <span className="hero-pill-done-badge" aria-label="Completed today">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
              </span>
            )}
          </button>
          <span className="daily-countdown-tag" aria-label="Time until next daily puzzle">
            <span className="daily-countdown-icon" aria-hidden="true">
              <ClockIcon size={13} />
            </span>
            <span>{countdown}</span>
          </span>
        </div>

        {/* Minimal, whisper-quiet secondary links so the hero pills stay dominant */}
        <nav className="home-minimal-links" aria-label="More modes">
          <button
            id="btn-home-random"
            type="button"
            className="home-ghost-link"
            onClick={tapThen(onOpenQuickPlay)}
          >
            Random
          </button>
          <span className="home-ghost-dot" aria-hidden="true" />
          <button
            id="btn-home-levels"
            type="button"
            className="home-ghost-link"
            onClick={tapThen(onOpenLevels)}
          >
            Levels
          </button>
          <span className="home-ghost-dot" aria-hidden="true" />
          <button
            id="btn-home-burrow"
            type="button"
            className="home-ghost-link"
            onClick={tapThen(onOpenBurrow)}
          >
            Mice
          </button>
        </nav>
      </div>
    </div>
  );
}
