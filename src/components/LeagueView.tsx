import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  getCountryByCode,
  getCurrentLeagueIndex,
  LEAGUE_TIERS,
  type AvatarId,
  type FrameId,
} from '../data/profileData';
import type { PlayerProfile, PlayerStats } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import {
  CheeseWedgeIcon,
  ChevronRightIcon,
  ClockIcon,
  LockIcon,
  MouseFaceIcon,
  StarIcon,
} from './CheeseIcons';
import { BackArrowIcon } from './PlayView';
import {
  FramedAvatar,
  GiftBoxSvg,
  LeagueFigurineArt,
  ProfileAvatarSvg,
} from './ProfileAvatars';

interface LeagueViewProps {
  profile: PlayerProfile;
  stats: PlayerStats;
  nextCampaignLevel: number;
  onBack: () => void;
  onGoCollect: () => void;
}

interface LeagueEntry {
  id: string;
  name: string;
  avatarId: AvatarId;
  frameId: FrameId;
  countryCode: string;
  cheeseCount: number;
  isPlayer?: boolean;
}

const RIVAL_POOL: Array<{
  id: string;
  name: string;
  avatarId: AvatarId;
  frameId: FrameId;
  countryCode: string;
  baseOffset: number;
}> = [
  { id: 'r1', name: 'CheddarPaw', avatarId: 'calico-mouse', frameId: 'royal-cheese', countryCode: 'US', baseOffset: 42 },
  { id: 'r2', name: 'BrieNibbler', avatarId: 'corgi', frameId: 'gold-crown', countryCode: 'FR', baseOffset: 34 },
  { id: 'r3', name: 'GoudaScout', avatarId: 'panda', frameId: 'meadow-leaf', countryCode: 'NL', baseOffset: 27 },
  { id: 'r4', name: 'MochiPaws', avatarId: 'chick', frameId: 'berry-bow', countryCode: 'JP', baseOffset: 21 },
  { id: 'r5', name: 'BiscuitTail', avatarId: 'duck', frameId: 'sky-ribbon', countryCode: 'GB', baseOffset: 16 },
  { id: 'r6', name: 'TruffleNose', avatarId: 'lion', frameId: 'cozy-wood', countryCode: 'IT', baseOffset: 12 },
  { id: 'r7', name: 'CloverEar', avatarId: 'gator', frameId: 'meadow-leaf', countryCode: 'CA', baseOffset: 8 },
  { id: 'r8', name: 'AcornDash', avatarId: 'mouse-classic', frameId: 'cozy-wood', countryCode: 'MD', baseOffset: 4 },
  { id: 'r9', name: 'OliveWhisker', avatarId: 'chick', frameId: 'gold-crown', countryCode: 'ES', baseOffset: 1 },
];

const MINI_INFO_BOARD: Array<{ fill: string; kind: 'x' | 'mouse' }> = [
  { fill: '#B55B98', kind: 'mouse' },
  { fill: '#F0CA52', kind: 'x' },
  { fill: '#B55B98', kind: 'x' },
  { fill: '#6CC2F0', kind: 'x' },
  { fill: '#6CC2F0', kind: 'x' },
  { fill: '#F0CA52', kind: 'mouse' },
  { fill: '#B55B98', kind: 'x' },
  { fill: '#F0CA52', kind: 'x' },
  { fill: '#B55B98', kind: 'x' },
];

const MINI_INFO_LB: Array<{ rank: number; color: string; avatar: AvatarId }> = [
  { rank: 1, color: '#F5B52B', avatar: 'gator' },
  { rank: 2, color: '#6DAEF2', avatar: 'calico-mouse' },
  { rank: 3, color: '#DC8B4B', avatar: 'mouse-classic' },
];

function getLeagueCountdown(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function CountryFlagInline({ code, flag }: { code: string; flag: string }) {
  if (code === 'MD') {
    return (
      <span className="league-md-flag" aria-hidden="true">
        <MouseFaceIcon size={12} />
      </span>
    );
  }
  return (
    <span className="league-row-flag" aria-hidden="true">
      {flag}
    </span>
  );
}

function RankEarBadge({ rank }: { rank: 1 | 2 | 3 }) {
  const fills: Record<1 | 2 | 3, { main: string; stroke: string; hi: string }> = {
    1: { main: '#F6B828', stroke: '#D4890B', hi: '#FFE58A' },
    2: { main: '#7DB2EA', stroke: '#5287C4', hi: '#CFE6FF' },
    3: { main: '#DC8C4D', stroke: '#B06229', hi: '#F8C69B' },
  };
  const palette = fills[rank];
  return (
    <span className={`league-rank-ear-badge league-rank-ear-badge--${rank}`} aria-hidden="true">
      <svg viewBox="0 0 36 34" width="32" height="30">
        <circle cx="9" cy="10" r="6.5" fill={palette.main} stroke={palette.stroke} strokeWidth="1.6" />
        <circle cx="27" cy="10" r="6.5" fill={palette.main} stroke={palette.stroke} strokeWidth="1.6" />
        <circle cx="9.2" cy="10.2" r="3" fill={palette.hi} opacity="0.6" />
        <circle cx="26.8" cy="10.2" r="3" fill={palette.hi} opacity="0.6" />
        <ellipse cx="18" cy="20" rx="12.5" ry="11.2" fill={palette.main} stroke={palette.stroke} strokeWidth="1.6" />
        <text
          x="18"
          y="24.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="14.5"
          fontWeight="800"
          fontFamily="var(--font-display)"
        >
          {rank}
        </text>
      </svg>
    </span>
  );
}

/**
 * Mouse League leaderboard & 3D figurine tier carousel matching photo-5.png + photo-8.png 1:1.
 * 100% offline-friendly local league standings scaled to player progress.
 */
export function LeagueView({
  profile,
  stats,
  nextCampaignLevel,
  onBack,
  onGoCollect,
}: LeagueViewProps) {
  const leagueStars = stats.leagueStars ?? 0;
  const currentTierIdx = getCurrentLeagueIndex(leagueStars);
  const [viewedTierIdx, setViewedTierIdx] = useState(currentTierIdx);
  const [countdown, setCountdown] = useState(() => getLeagueCountdown());
  const [showInfo, setShowInfo] = useState(false);
  const prevTierIdxRef = useRef(viewedTierIdx);
  const primaryFigurineRef = useRef<HTMLDivElement | null>(null);
  const tierTransitionAnimRef = useRef<Animation | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getLeagueCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Smooth non-remounting WAAPI slide & spring pop whenever viewed tier changes
  useEffect(() => {
    const prev = prevTierIdxRef.current;
    prevTierIdxRef.current = viewedTierIdx;
    if (prev === viewedTierIdx) return;

    const el = primaryFigurineRef.current;
    if (
      !el ||
      typeof el.animate !== 'function' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const dir = viewedTierIdx > prev ? 1 : -1;
    tierTransitionAnimRef.current?.cancel();
    tierTransitionAnimRef.current = el.animate(
      [
        { transform: `translate3d(${dir * 24}px, 3px, 0) scale(0.86)`, opacity: 0.45 },
        { transform: `translate3d(${dir * -3}px, -2px, 0) scale(1.04)`, opacity: 1, offset: 0.66 },
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
      ],
      { duration: 340, easing: 'cubic-bezier(0.22, 1.35, 0.36, 1)' },
    );

    return () => {
      tierTransitionAnimRef.current?.cancel();
      tierTransitionAnimRef.current = null;
    };
  }, [viewedTierIdx]);

  const viewedTier = LEAGUE_TIERS[viewedTierIdx];
  const nextTier = viewedTierIdx < LEAGUE_TIERS.length - 1 ? LEAGUE_TIERS[viewedTierIdx + 1] : null;
  const isLocked = leagueStars < viewedTier.requiredStars;
  const isNextLocked = nextTier ? leagueStars < nextTier.requiredStars : false;

  const standings = useMemo(() => {
    const tierFloor = viewedTierIdx * 24;
    const playerCheese = Math.max(0, stats.totalSolved * 4 + leagueStars * 2);

    const rows: LeagueEntry[] = RIVAL_POOL.map((r, i) => ({
      id: r.id,
      name: r.name,
      avatarId: r.avatarId,
      frameId: r.frameId,
      countryCode: r.countryCode,
      cheeseCount: tierFloor + r.baseOffset + ((i * 7 + viewedTierIdx * 5) % 9),
    }));

    rows.push({
      id: 'player',
      name: profile.name,
      avatarId: profile.avatarId,
      frameId: profile.frameId,
      countryCode: profile.countryCode,
      cheeseCount: playerCheese,
      isPlayer: true,
    });

    rows.sort((a, b) => b.cheeseCount - a.cheeseCount);
    return rows;
  }, [leagueStars, profile.avatarId, profile.countryCode, profile.frameId, profile.name, stats.totalSolved, viewedTierIdx]);

  const playerRank = standings.findIndex((r) => r.isPlayer) + 1;
  const playerRow = standings.find((r) => r.isPlayer)!;
  const playerCountry = getCountryByCode(profile.countryCode);

  const giftForRank = (rank: number): 'red' | 'blue' | 'green' | null => {
    if (rank === 1) return 'red';
    if (rank === 2) return 'blue';
    if (rank === 3) return 'green';
    return null;
  };

  const starBonusForRank = (rank: number): number | null => {
    if (rank === 1) return 20;
    if (rank === 2) return 15;
    if (rank === 3) return 10;
    return null;
  };

  const playerBonus = starBonusForRank(playerRank) ?? 1;

  const handleGoCollect = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    onGoCollect();
  };

  return (
    <div className="league-screen screen-enter">
      {/* Top Header: Back · Golden Ribbon Banner · Info (i) */}
      <header className="league-header">
        <button
          id="btn-league-back"
          type="button"
          className="circle-nav-btn"
          onClick={() => {
            soundEngine.playButtonTap();
            onBack();
          }}
          aria-label="Back to home"
        >
          <BackArrowIcon />
        </button>

        <div className="league-ribbon-wrap">
          <div className="league-ribbon">Mouse League</div>
          <div className="league-timer-pill" aria-label="Time remaining in today's league">
            <ClockIcon size={13} />
            <span>{countdown}</span>
          </div>
        </div>

        <button
          id="btn-league-info"
          type="button"
          className="circle-nav-btn league-info-btn"
          onClick={() => {
            soundEngine.playButtonTap();
            setShowInfo(true);
          }}
          aria-label="How Mouse League works"
          title="How Mouse League works"
        >
          i
        </button>
      </header>

      {/* Interactive League Tier Carousel with Active Center 3D Figurine + Peeking Next Tier (photo-5.png) */}
      <section className="league-carousel" aria-label="League tiers">
        <button
          id="btn-league-prev"
          type="button"
          className="league-arrow-btn"
          disabled={viewedTierIdx === 0}
          onClick={() => {
            soundEngine.playButtonTap();
            setViewedTierIdx((i) => Math.max(0, i - 1));
          }}
          aria-label="Previous league tier"
        >
          <span className="icon-flip-x" aria-hidden="true">
            <ChevronRightIcon size={18} />
          </span>
        </button>

        <div className={`league-tier-stage ${nextTier ? 'league-tier-stage--with-peek' : ''}`}>
          <div className="league-figurines-row">
            <div ref={primaryFigurineRef} className="league-figurine-primary">
              <span
                className={`league-pedestal-shimmer ${
                  isLocked ? 'league-pedestal-shimmer--locked' : ''
                }`}
                style={{ '--tier-accent': viewedTier.badgeColor } as CSSProperties}
                aria-hidden="true"
              />
              <LeagueFigurineArt tierId={viewedTier.id} locked={isLocked} size={136} />
              {isLocked && (
                <span className="league-lock-badge" aria-label={`Requires ${viewedTier.requiredStars} stars`}>
                  <LockIcon size={13} />
                  <span>{viewedTier.requiredStars}</span>
                  <StarIcon size={11} />
                </span>
              )}
              <div
                className="league-tier-ribbon"
                style={{ backgroundColor: viewedTier.badgeColor }}
              >
                {viewedTier.name}
              </div>
            </div>

            {nextTier && (
              <button
                type="button"
                className="league-figurine-peek"
                onClick={() => {
                  soundEngine.playButtonTap();
                  setViewedTierIdx((i) => Math.min(LEAGUE_TIERS.length - 1, i + 1));
                }}
                aria-label={`Preview ${nextTier.name} League (${nextTier.requiredStars} stars required)`}
              >
                <LeagueFigurineArt tierId={nextTier.id} locked={isNextLocked} size={94} />
                {isNextLocked && (
                  <span className="league-peek-lock-badge" aria-hidden="true">
                    <LockIcon size={14} />
                    <span className="league-peek-star-pill">
                      <span>{nextTier.requiredStars}</span>
                      <StarIcon size={10} />
                    </span>
                  </span>
                )}
              </button>
            )}
          </div>

          <div className="league-stars-pill">
            <span>Current:</span>
            <strong>{leagueStars}</strong>
            <span className="league-inline-star" aria-hidden="true">
              <StarIcon size={14} />
            </span>
          </div>
        </div>

        <button
          id="btn-league-next"
          type="button"
          className="league-arrow-btn"
          disabled={viewedTierIdx === LEAGUE_TIERS.length - 1}
          onClick={() => {
            soundEngine.playButtonTap();
            setViewedTierIdx((i) => Math.min(LEAGUE_TIERS.length - 1, i + 1));
          }}
          aria-label="Next league tier"
        >
          <ChevronRightIcon size={18} />
        </button>
      </section>

      {/* Local League Standings Card */}
      <section className="league-board-card" aria-label="League standings">
        <div className="league-list">
          {standings.map((entry, idx) => {
            const rank = idx + 1;
            const country = getCountryByCode(entry.countryCode);
            const gift = giftForRank(rank);
            const bonus = starBonusForRank(rank);
            const isTopThree = rank === 1 || rank === 2 || rank === 3;
            return (
              <div
                key={entry.id}
                className={`league-row ${entry.isPlayer ? 'league-row--you' : ''} ${
                  rank <= 3 ? `league-row--top${rank}` : ''
                }`}
              >
                <div className="league-rank-col" aria-label={`Rank ${rank}`}>
                  {isTopThree ? (
                    <RankEarBadge rank={rank} />
                  ) : (
                    <span className="league-rank-plain">{rank}</span>
                  )}
                  {bonus !== null && (
                    <span className="league-rank-bonus-pill">
                      <span>+{bonus}</span>
                      <StarIcon size={10} />
                    </span>
                  )}
                </div>

                <FramedAvatar avatarId={entry.avatarId} frameId={entry.frameId} size={42} />

                <div className="league-row-info">
                  <div className="league-row-name">
                    <span>{entry.name}</span>
                    <CountryFlagInline code={country.code} flag={country.flag} />
                  </div>
                  {entry.isPlayer && <span className="online-pill">Online now</span>}
                </div>

                <div className="league-row-right">
                  <div className="league-cheese-score">
                    <CheeseWedgeIcon filled size={18} />
                    <span>{entry.cheeseCount}</span>
                  </div>
                  {gift && (
                    <span
                      className="league-gift-wiggle"
                      style={{ '--gift-delay': `${(rank - 1) * 0.45}s` } as CSSProperties}
                    >
                      <GiftBoxSvg color={gift} size={30} />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pinned Player Rank Bar + Go to Collect CTA (photo-5.png) */}
      <div className="league-footer-dock">
        <div className="league-you-summary">
          <div className="league-you-rank-col">
            <span className="league-you-rank">#{playerRank}</span>
            <span className="league-rank-bonus-pill">
              <span>+{playerBonus}</span>
              <StarIcon size={10} />
            </span>
          </div>
          <FramedAvatar
            avatarId={profile.avatarId}
            frameId={profile.frameId}
            levelBadge={nextCampaignLevel}
            size={42}
          />
          <div className="league-you-meta">
            <strong className="league-row-name">
              <span>{profile.name}</span>
              <CountryFlagInline code={playerCountry.code} flag={playerCountry.flag} />
            </strong>
            <span className="online-pill">Online now</span>
          </div>
          <div className="league-cheese-score">
            <CheeseWedgeIcon filled size={20} />
            <span>{playerRow.cheeseCount}</span>
          </div>
        </div>

        <button
          id="btn-league-collect"
          type="button"
          className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
          onClick={handleGoCollect}
        >
          <span className="hero-pill-gloss" aria-hidden="true" />
          <span>Go to Collect</span>
        </button>
      </div>

      {/* 2x2 Visual Illustrated League Info Overlay matching photo-8.png 1:1 */}
      {showInfo && (
        <div
          className="league-info-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="How Mouse League works"
          onClick={() => {
            soundEngine.playButtonTap();
            setShowInfo(false);
          }}
        >
          <div className="league-info-stage">
            <h2 className="league-info-title league-info-title--bubbly">Mouse League</h2>

            <div className="league-info-grid">
              {/* Step 1: Mini 3x3 Puzzle Board */}
              <div className="league-info-cell league-info-cell--1">
                <div className="league-mini-board" aria-hidden="true">
                  {MINI_INFO_BOARD.map((cell, idx) => (
                    <span key={idx} style={{ backgroundColor: cell.fill }}>
                      {cell.kind === 'mouse' ? (
                        <MouseFaceIcon size={18} />
                      ) : (
                        <svg viewBox="0 0 16 16" width="14" height="14">
                          <path
                            d="M4 4 L12 12 M12 4 L4 12"
                            stroke="#FFFFFF"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </span>
                  ))}
                </div>
                <span className="league-info-caption">Clear main levels</span>

                <svg
                  className="league-flow-arrow league-flow-arrow--12"
                  viewBox="0 0 54 44"
                  aria-hidden="true"
                >
                  <path
                    d="M6 12 Q32 4 42 30"
                    fill="none"
                    stroke="#F89A1C"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <polygon points="48,38 30,30 45,20" fill="#F89A1C" />
                </svg>
              </div>

              {/* Step 2: Mini 3-Row Leaderboard */}
              <div className="league-info-cell league-info-cell--2">
                <div className="league-mini-lb" aria-hidden="true">
                  {MINI_INFO_LB.map((row) => (
                    <div key={row.rank} className="league-mini-lb-row">
                      <span
                        className="league-mini-lb-rank"
                        style={{ backgroundColor: row.color }}
                      >
                        {row.rank}
                      </span>
                      <ProfileAvatarSvg avatarId={row.avatar} size={22} />
                      <span className="league-mini-lb-bar" />
                    </div>
                  ))}
                </div>
                <span className="league-info-caption">Top the Leaderboard</span>

                <svg
                  className="league-flow-arrow league-flow-arrow--23"
                  viewBox="0 0 54 44"
                  aria-hidden="true"
                >
                  <path
                    d="M46 10 Q20 6 12 30"
                    fill="none"
                    stroke="#F89A1C"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <polygon points="6,38 24,30 9,20" fill="#F89A1C" />
                </svg>
              </div>

              {/* Step 3: Glowing 3D Red Gift Box + Framed Avatar */}
              <div className="league-info-cell league-info-cell--3">
                <div className="league-info-reward-showcase" aria-hidden="true">
                  <span className="league-info-reward-glow" />
                  <GiftBoxSvg color="red" size={64} />
                  <span className="league-info-reward-frame">
                    <FramedAvatar
                      avatarId="mouse-classic"
                      frameId="gold-crown"
                      levelBadge={99}
                      size={48}
                    />
                  </span>
                </div>
                <span className="league-info-caption">Win exclusive frames and rewards</span>

                <svg
                  className="league-flow-arrow league-flow-arrow--34"
                  viewBox="0 0 54 44"
                  aria-hidden="true"
                >
                  <path
                    d="M6 12 Q32 4 42 30"
                    fill="none"
                    stroke="#F89A1C"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <polygon points="48,38 30,30 45,20" fill="#F89A1C" />
                </svg>
              </div>

              {/* Step 4: 3 Ascending 3D League Figurines + Golden Swooping Arrow */}
              <div className="league-info-cell league-info-cell--4">
                <div className="league-info-tiers-trio" aria-hidden="true">
                  <span className="league-info-tier-item">
                    <LeagueFigurineArt tierId="bronze" size={48} />
                  </span>
                  <span className="league-info-tier-item">
                    <LeagueFigurineArt tierId="silver" size={56} />
                  </span>
                  <span className="league-info-tier-item">
                    <LeagueFigurineArt tierId="gold" size={66} />
                  </span>
                  <svg className="league-info-ascend-arrow" viewBox="0 0 150 54">
                    <defs>
                      <linearGradient id="league-swoop-gold" x1="0" y1="1" x2="1" y2="0">
                        <stop offset="0%" stopColor="#FFE478" />
                        <stop offset="100%" stopColor="#F59B14" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M12 46 Q80 42 128 14"
                      fill="none"
                      stroke="url(#league-swoop-gold)"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <polygon points="140,6 116,10 130,27" fill="#F8B024" />
                  </svg>
                </div>
                <span className="league-info-caption">
                  Earn{' '}
                  <span className="league-inline-star" aria-label="stars">
                    <StarIcon size={14} />
                  </span>{' '}
                  to reach higher leagues
                </span>
              </div>
            </div>

            <div className="league-info-note">Clear boards daily to climb &amp; hold your league</div>
            <div className="league-tap-continue">Tap to Continue</div>
          </div>
        </div>
      )}
    </div>
  );
}
