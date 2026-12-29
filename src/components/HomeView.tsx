import { useEffect, useState, type CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';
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
      {/* Top Bar: Framed Burrow Avatar · Floating Score Pill · Settings Circle */}
      <header className="home-topbar home-rise" style={{ '--rise-delay': '0ms' } as CSSProperties}>
        <button
          id="btn-burrow"
          type="button"
          className="avatar-frame-btn"
          onClick={tapThen(onOpenBurrow)}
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
          onClick={tapThen(onOpenStats)}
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

      {/* Interactive Standing Mouse Mascot + Left Podium Badge */}
      <div className="home-mascot-stage home-rise" style={{ '--rise-delay': '110ms' } as CSSProperties}>
        <button
          id="btn-home-podium"
          type="button"
          className="home-podium-btn"
          onClick={tapThen(onOpenLevels)}
          title="Browse all 250+ levels"
          aria-label="Browse campaign levels"
        >
          <PodiumBadgeSvg />
          <span className="podium-timer">250+ Lv</span>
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

        <div className="home-secondary-row">
          <button
            id="btn-home-random"
            type="button"
            className="soft-pill-btn"
            onClick={tapThen(onOpenQuickPlay)}
          >
            Random Mode
          </button>
          <button
            id="btn-home-levels"
            type="button"
            className="soft-pill-btn"
            onClick={tapThen(onOpenLevels)}
          >
            All Levels
          </button>
        </div>
      </div>
    </div>
  );
}
