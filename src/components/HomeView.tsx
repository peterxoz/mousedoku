import { useEffect, useState, type CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { MouseCompanion } from '../data/mice';
import type { PlayerProfile } from '../state/storage';
import { SettingsIcon } from './CheeseIcons';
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

const MASCOT_SPARKLES = [
  { x: '-44px', y: '-38px', delay: '0ms' },
  { x: '46px', y: '-34px', delay: '35ms' },
  { x: '-56px', y: '4px', delay: '60ms' },
  { x: '56px', y: '8px', delay: '45ms' },
  { x: '0px', y: '-58px', delay: '20ms' },
];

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
  const [giggleSeq, setGiggleSeq] = useState(0);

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

  const handleMascotTap = () => {
    soundEngine.playMascotGiggle();
    setGiggleSeq((s) => s + 1);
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

      {/* Center Logo */}
      <div className="home-logo-wrap home-rise" style={{ '--rise-delay': '60ms' } as CSSProperties}>
        <h1 className="sr-only">Mousedoku</h1>
        <MousedokuLogo className="home-logo-svg" />
      </div>

      {/* Interactive Standing Mouse Mascot + Left Mouse League Podium */}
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
          {giggleSeq > 0 && (
            <span key={giggleSeq} className="mascot-sparkle-layer" aria-hidden="true">
              {MASCOT_SPARKLES.map((sp, i) => (
                <span
                  key={i}
                  className="mascot-sparkle"
                  style={
                    {
                      '--sx': sp.x,
                      '--sy': sp.y,
                      animationDelay: sp.delay,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          )}
          <span key={`hop-${giggleSeq}`} className={giggleSeq > 0 ? 'mascot-hop-wrap' : ''}>
            <StandingMouseMascot mouse={equippedMouse} className="home-mascot-svg" />
          </span>
        </button>
      </div>

      {/* Primary Big Glowing Action Buttons */}
      <div className="home-actions home-rise" style={{ '--rise-delay': '160ms' } as CSSProperties}>
        <button
          id="btn-home-play-level"
          type="button"
          className="hero-pill-btn hero-pill-btn--orange"
          onClick={tapThen(onPlayCampaign)}
        >
          <span className="hero-pill-sheen" aria-hidden="true" />
          <span>Level {nextCampaignLevel}</span>
        </button>

        <div className="daily-hero-wrap">
          <button
            id="btn-home-daily"
            type="button"
            className="hero-pill-btn hero-pill-btn--blue"
            onClick={tapThen(onPlayDaily)}
          >
            {todayDailyDone ? 'Daily Challenge ✓' : 'Daily Challenge'}
          </button>
          <span className="daily-countdown-tag" aria-label="Time until next daily puzzle">
            ⏱ {countdown}
          </span>
        </div>

        <div className="home-secondary-row home-secondary-row--three">
          <button
            id="btn-home-random"
            type="button"
            className="soft-pill-btn"
            onClick={tapThen(onOpenQuickPlay)}
          >
            Random
          </button>
          <button
            id="btn-home-levels"
            type="button"
            className="soft-pill-btn"
            onClick={tapThen(onOpenLevels)}
          >
            Levels
          </button>
          <button
            id="btn-home-burrow"
            type="button"
            className="soft-pill-btn"
            onClick={tapThen(onOpenBurrow)}
          >
            Burrow
          </button>
        </div>
      </div>
    </div>
  );
}
