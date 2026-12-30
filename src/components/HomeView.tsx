import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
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

const MASCOT_SPEECH_LINES = [
  'Squeak!',
  'Cheese time!',
  'Hehe! ♪',
  "Let's play!",
  'Ready!',
] as const;

const AMBIENT_MOTES: ReadonlyArray<{
  left: string;
  bottom: string;
  size: string;
  duration: string;
  delay: string;
  driftX: string;
  opacity: number;
}> = [
  { left: '24%', bottom: '12%', size: '7px', duration: '6.4s', delay: '-0.8s', driftX: '10px', opacity: 0.56 },
  { left: '36%', bottom: '20%', size: '5px', duration: '7.6s', delay: '-3.1s', driftX: '-9px', opacity: 0.48 },
  { left: '63%', bottom: '14%', size: '8px', duration: '6.9s', delay: '-1.9s', driftX: '12px', opacity: 0.52 },
  { left: '74%', bottom: '26%', size: '5.5px', duration: '8.1s', delay: '-4.7s', driftX: '-11px', opacity: 0.46 },
  { left: '46%', bottom: '8%', size: '6px', duration: '7.2s', delay: '-5.4s', driftX: '8px', opacity: 0.42 },
  { left: '82%', bottom: '16%', size: '4.5px', duration: '6.1s', delay: '-2.5s', driftX: '-7px', opacity: 0.5 },
];

const PET_STREAK_RESET_MS = 2200;
const SPEECH_PILL_DURATION_MS = 1150;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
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
  const [speechBubble, setSpeechBubble] = useState<{
    id: number;
    text: string;
    excited: boolean;
  } | null>(null);

  const logoBtnRef = useRef<HTMLButtonElement | null>(null);
  const logoAnimRef = useRef<Animation | null>(null);
  const logoGlyphAnimsRef = useRef<Animation[]>([]);
  const mascotTiltRef = useRef<HTMLDivElement | null>(null);
  const mascotHopRef = useRef<HTMLSpanElement | null>(null);
  const mascotAnimRef = useRef<Animation | null>(null);
  const petStreakRef = useRef<number>(0);
  const petResetTimerRef = useRef<number | null>(null);
  const speechIndexRef = useRef<number>(0);
  const speechSeqRef = useRef<number>(0);
  const speechTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (petResetTimerRef.current !== null) {
        window.clearTimeout(petResetTimerRef.current);
      }
      if (speechTimerRef.current !== null) {
        window.clearTimeout(speechTimerRef.current);
      }
      logoAnimRef.current?.cancel();
      for (const anim of logoGlyphAnimsRef.current) {
        anim.cancel();
      }
      logoGlyphAnimsRef.current = [];
      mascotAnimRef.current?.cancel();
    };
  }, []);

  const tapThen = (fn: () => void) => () => {
    soundEngine.playButtonTap();
    fn();
  };

  const handleLogoTap = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playLogoJingle();
    emitFxFromElement(e.currentTarget, 'mouse', { color: '#FFBA38' });

    const btnEl = logoBtnRef.current;
    if (!btnEl || prefersReducedMotion()) return;

    if (typeof btnEl.animate === 'function') {
      logoAnimRef.current?.cancel();
      logoAnimRef.current = btnEl.animate(
        [
          { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
          { transform: 'scale(1.06, 0.93) translateY(3px) rotate(-1.5deg)', offset: 0.22 },
          { transform: 'scale(0.96, 1.06) translateY(-7px) rotate(1.8deg)', offset: 0.52 },
          { transform: 'scale(1.025, 0.98) translateY(1px) rotate(-0.7deg)', offset: 0.78 },
          { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
        ],
        { duration: 520, easing: 'cubic-bezier(0.22, 1.48, 0.36, 1)' },
      );
    }

    for (const anim of logoGlyphAnimsRef.current) {
      anim.cancel();
    }
    logoGlyphAnimsRef.current = [];

    const glyphs = btnEl.querySelectorAll<SVGGElement>('.logo-glyph');
    glyphs.forEach((glyph) => {
      if (typeof glyph.animate !== 'function') return;
      const idx = Number.parseInt(glyph.style.getPropertyValue('--glyph-idx') || '0', 10) || 0;
      const anim = glyph.animate(
        [
          { transform: 'translateY(0) scale(1, 1)' },
          { transform: 'translateY(-8px) scale(1.08, 0.94)', offset: 0.42 },
          { transform: 'translateY(1.5px) scale(0.97, 1.03)', offset: 0.76 },
          { transform: 'translateY(0) scale(1, 1)' },
        ],
        {
          duration: 400,
          delay: idx * 32,
          easing: 'cubic-bezier(0.22, 1.5, 0.36, 1)',
        },
      );
      logoGlyphAnimsRef.current.push(anim);
    });
  };

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const tiltEl = mascotTiltRef.current;
    if (!tiltEl) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));

    tiltEl.style.setProperty('--tilt-y', `${(nx * 3.5).toFixed(2)}deg`);
    tiltEl.style.setProperty('--tilt-x', `${(-ny * 2.5).toFixed(2)}deg`);
  };

  const handleStagePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const tiltEl = mascotTiltRef.current;
    if (!tiltEl) return;

    tiltEl.style.setProperty('--tilt-x', '0deg');
    tiltEl.style.setProperty('--tilt-y', '0deg');
  };

  const handleMascotTap = (e: MouseEvent<HTMLButtonElement>) => {
    petStreakRef.current += 1;
    const streak = petStreakRef.current;

    if (petResetTimerRef.current !== null) {
      window.clearTimeout(petResetTimerRef.current);
    }
    petResetTimerRef.current = window.setTimeout(() => {
      petStreakRef.current = 0;
      petResetTimerRef.current = null;
    }, PET_STREAK_RESET_MS);

    soundEngine.playMascotGiggle();

    if (streak === 1) {
      emitFxFromElement(e.currentTarget, 'pet');
    } else if (streak === 2) {
      emitFxFromElement(e.currentTarget, 'pet', { count: 16 });
      emitFxFromElement(e.currentTarget, 'mouse', { color: '#FFBA38', count: 12 });
    } else {
      emitFxFromElement(e.currentTarget, 'mouse', { color: '#FFBA38', count: 24 });
      emitFxFromElement(e.currentTarget, 'pet', { count: 20 });
    }

    const line = MASCOT_SPEECH_LINES[speechIndexRef.current % MASCOT_SPEECH_LINES.length];
    speechIndexRef.current += 1;
    speechSeqRef.current += 1;
    setSpeechBubble({ id: speechSeqRef.current, text: line, excited: streak >= 3 });

    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
    }
    speechTimerRef.current = window.setTimeout(() => {
      setSpeechBubble(null);
      speechTimerRef.current = null;
    }, SPEECH_PILL_DURATION_MS);

    const hopEl = mascotHopRef.current;
    if (hopEl && typeof hopEl.animate === 'function' && !prefersReducedMotion()) {
      mascotAnimRef.current?.cancel();
      if (streak === 1) {
        mascotAnimRef.current = hopEl.animate(
          [
            { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
            { transform: 'scale(1.16, 0.84) translateY(6px) rotate(-4deg)', offset: 0.2 },
            { transform: 'scale(0.92, 1.12) translateY(-22px) rotate(6deg)', offset: 0.52 },
            { transform: 'scale(1.06, 0.94) translateY(2px) rotate(-2deg)', offset: 0.78 },
            { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
          ],
          { duration: 560, easing: 'cubic-bezier(0.22, 1.48, 0.36, 1)' },
        );
      } else if (streak === 2) {
        mascotAnimRef.current = hopEl.animate(
          [
            { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
            { transform: 'scale(1.18, 0.82) translateY(7px) rotate(-7deg)', offset: 0.14 },
            { transform: 'scale(0.9, 1.14) translateY(-24px) rotate(9deg)', offset: 0.34 },
            { transform: 'scale(1.14, 0.86) translateY(4px) rotate(-8deg)', offset: 0.52 },
            { transform: 'scale(0.92, 1.12) translateY(-20px) rotate(7deg)', offset: 0.72 },
            { transform: 'scale(1.05, 0.95) translateY(2px) rotate(-2deg)', offset: 0.88 },
            { transform: 'scale(1, 1) translateY(0) rotate(0deg)' },
          ],
          { duration: 660, easing: 'cubic-bezier(0.22, 1.44, 0.36, 1)' },
        );
      } else {
        mascotAnimRef.current = hopEl.animate(
          [
            { transform: 'perspective(540px) scale(1, 1) translateY(0) rotateY(0deg) rotate(0deg)' },
            { transform: 'perspective(540px) scale(1.2, 0.8) translateY(8px) rotateY(-18deg) rotate(-6deg)', offset: 0.15 },
            { transform: 'perspective(540px) scale(0.92, 1.15) translateY(-30px) rotateY(180deg) rotate(8deg)', offset: 0.48 },
            { transform: 'perspective(540px) scale(0.95, 1.1) translateY(-18px) rotateY(360deg) rotate(-5deg)', offset: 0.74 },
            { transform: 'perspective(540px) scale(1.09, 0.91) translateY(3px) rotateY(360deg) rotate(3deg)', offset: 0.88 },
            { transform: 'perspective(540px) scale(1, 1) translateY(0) rotateY(360deg) rotate(0deg)' },
          ],
          { duration: 760, easing: 'cubic-bezier(0.22, 1.38, 0.36, 1)' },
        );
      }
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

      {/* Dead-Center Interactive Logo */}
      <div className="home-logo-wrap home-rise" style={{ '--rise-delay': '60ms' } as CSSProperties}>
        <h1 className="sr-only">Mousedoku</h1>
        <button
          ref={logoBtnRef}
          id="btn-home-logo"
          type="button"
          className="home-logo-btn"
          onClick={handleLogoTap}
          aria-label="Mousedoku"
        >
          <MousedokuLogo className="home-logo-svg" />
        </button>
      </div>

      {/* Standing 3D Plush Mouse Mascot + Left Mouse League Podium */}
      <div
        className="home-mascot-stage home-rise"
        style={{ '--rise-delay': '110ms' } as CSSProperties}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
      >
        <div className="home-ambient-motes" aria-hidden="true">
          {AMBIENT_MOTES.map((mote, index) => (
            <span
              key={index}
              className="home-ambient-mote"
              style={
                {
                  left: mote.left,
                  bottom: mote.bottom,
                  '--mote-size': mote.size,
                  '--mote-dur': mote.duration,
                  '--mote-delay': mote.delay,
                  '--mote-dx': mote.driftX,
                  '--mote-opacity': mote.opacity,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <button
          id="btn-home-league"
          type="button"
          className="home-podium-btn podium-badge-alive"
          onClick={tapThen(onOpenLeague)}
          title="Open Mouse League"
          aria-label="Open Mouse League leaderboard"
        >
          <PodiumBadgeSvg />
          <span className="podium-timer">{countdown}</span>
        </button>

        <div ref={mascotTiltRef} className="home-mascot-tilt">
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

          {speechBubble && (
            <span
              key={speechBubble.id}
              className={`mascot-speech-pill${speechBubble.excited ? ' mascot-speech-pill--excited' : ''}`}
              aria-hidden="true"
            >
              {speechBubble.text}
            </span>
          )}
        </div>
      </div>

      {/* Primary Big Glowing Action Buttons matching photo-1.png */}
      <div className="home-actions home-rise" style={{ '--rise-delay': '160ms' } as CSSProperties}>
        <button
          id="btn-home-play-level"
          type="button"
          className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--alive"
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
