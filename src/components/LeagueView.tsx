import { useEffect, useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  getCountryByCode,
  getCurrentLeagueIndex,
  LEAGUE_TIERS,
  type AvatarId,
  type FrameId,
  type LeagueTier,
} from '../data/profileData';
import type { PlayerProfile, PlayerStats } from '../state/storage';
import { CheeseWedgeIcon } from './CheeseIcons';
import { BackArrowIcon } from './PlayView';
import { FramedAvatar, GiftBoxSvg } from './ProfileAvatars';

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
  { id: 'r1', name: 'CheddarWhisker', avatarId: 'calico-mouse', frameId: 'royal-cheese', countryCode: 'US', baseOffset: 42 },
  { id: 'r2', name: 'BrieNibbler', avatarId: 'corgi', frameId: 'gold-crown', countryCode: 'FR', baseOffset: 34 },
  { id: 'r3', name: 'GoudaScout', avatarId: 'panda', frameId: 'meadow-leaf', countryCode: 'NL', baseOffset: 27 },
  { id: 'r4', name: 'MochiPaws', avatarId: 'chick', frameId: 'berry-bow', countryCode: 'JP', baseOffset: 21 },
  { id: 'r5', name: 'BiscuitTail', avatarId: 'duck', frameId: 'sky-ribbon', countryCode: 'GB', baseOffset: 16 },
  { id: 'r6', name: 'TruffleNose', avatarId: 'lion', frameId: 'cozy-wood', countryCode: 'IT', baseOffset: 12 },
  { id: 'r7', name: 'CloverEar', avatarId: 'gator', frameId: 'meadow-leaf', countryCode: 'CA', baseOffset: 8 },
  { id: 'r8', name: 'AcornDash', avatarId: 'mouse-classic', frameId: 'cozy-wood', countryCode: 'MD', baseOffset: 4 },
  { id: 'r9', name: 'OliveWhisker', avatarId: 'chick', frameId: 'gold-crown', countryCode: 'ES', baseOffset: 1 },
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

function LeagueMascotSvg({ tier, locked }: { tier: LeagueTier; locked: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`league-mascot-svg ${locked ? 'league-mascot-svg--locked' : ''}`}
      aria-hidden="true"
    >
      {/* Pedestal */}
      <ellipse cx="60" cy="106" rx="42" ry="10" fill={tier.pedestalColor} />
      <rect x="24" y="92" width="72" height="14" rx="7" fill={tier.badgeColor} opacity="0.32" />

      {/* Plump league mouse */}
      <circle cx="34" cy="40" r="17" fill={tier.furColor} />
      <circle cx="35" cy="41" r="10" fill={tier.earInner} />
      <circle cx="86" cy="40" r="17" fill={tier.furColor} />
      <circle cx="85" cy="41" r="10" fill={tier.earInner} />

      <ellipse cx="60" cy="70" rx="34" ry="30" fill={tier.furColor} />
      <ellipse cx="60" cy="80" rx="22" ry="15" fill="#FFFDF9" />

      {/* Eyes */}
      <circle cx="47" cy="64" r="5" fill="#2A1B12" />
      <circle cx="48.5" cy="62.5" r="1.7" fill="#FFFFFF" />
      <circle cx="73" cy="64" r="5" fill="#2A1B12" />
      <circle cx="74.5" cy="62.5" r="1.7" fill="#FFFFFF" />

      {/* Pink nose + cheerful smile */}
      <ellipse cx="60" cy="73" rx="4.5" ry="3.2" fill="#E88A94" />
      <path d="M53 79 Q60 85 67 79" fill="none" stroke="#4D3529" strokeWidth="2.5" strokeLinecap="round" />

      {/* Tier crown */}
      <polygon
        points="44,32 48,18 55,25 60,14 65,25 72,18 76,32"
        fill={tier.badgeColor}
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Mouse League leaderboard & tier carousel matching photo-5.png + photo-8.png info overlay.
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

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getLeagueCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const viewedTier = LEAGUE_TIERS[viewedTierIdx];
  const isLocked = leagueStars < viewedTier.requiredStars;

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

  const starBonusForRank = (rank: number): string | null => {
    if (rank === 1) return '+20★';
    if (rank === 2) return '+15★';
    if (rank === 3) return '+10★';
    return null;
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
            ⏱ {countdown}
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

      {/* Interactive League Tier Carousel */}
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
          ‹
        </button>

        <div className="league-tier-stage">
          <div className="league-mascot-wrap">
            <LeagueMascotSvg tier={viewedTier} locked={isLocked} />
            {isLocked && (
              <span className="league-lock-pill">
                🔒 {viewedTier.requiredStars}★
              </span>
            )}
          </div>
          <div className="league-tier-name" style={{ color: viewedTier.badgeColor }}>
            {viewedTier.name} League
          </div>
          <div className="league-stars-pill">
            Current: <strong>{leagueStars} ★</strong>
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
          ›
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
            return (
              <div
                key={entry.id}
                className={`league-row ${entry.isPlayer ? 'league-row--you' : ''} ${
                  rank <= 3 ? `league-row--top${rank}` : ''
                }`}
              >
                <div className={`league-rank-badge ${rank <= 3 ? `league-rank-badge--${rank}` : ''}`}>
                  <span>{rank}</span>
                  {bonus && <small>{bonus}</small>}
                </div>

                <FramedAvatar avatarId={entry.avatarId} frameId={entry.frameId} size={42} />

                <div className="league-row-info">
                  <div className="league-row-name">
                    <span>{entry.name}</span>
                    <span className="league-row-flag" aria-hidden="true">
                      {country.flag}
                    </span>
                  </div>
                  {entry.isPlayer && <span className="online-pill">Online now</span>}
                </div>

                <div className="league-row-right">
                  {gift && <GiftBoxSvg color={gift} size={30} />}
                  <div className="league-cheese-score">
                    <CheeseWedgeIcon filled size={18} />
                    <span>{entry.cheeseCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pinned Player Rank Bar + Go to Collect CTA (photo-5.png) */}
      <div className="league-footer-dock">
        <div className="league-you-summary">
          <span className="league-you-rank">#{playerRank}</span>
          <FramedAvatar
            avatarId={profile.avatarId}
            frameId={profile.frameId}
            levelBadge={nextCampaignLevel}
            size={42}
          />
          <div className="league-you-meta">
            <strong>
              {profile.name} <span aria-hidden="true">{playerCountry.flag}</span>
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
          onClick={() => {
            soundEngine.playButtonTap();
            onGoCollect();
          }}
        >
          Go to Collect
        </button>
      </div>

      {/* Illustrated 4-Step League Info Overlay matching photo-8.png */}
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
            <h2 className="league-info-title">How Mouse League Works</h2>

            <div className="league-steps-flow">
              <div className="league-step-card">
                <div className="league-step-icon">🧀</div>
                <div className="league-step-body">
                  <strong>1. Solve Boards</strong>
                  <span>Clear Campaign, Daily, or Golden Cheese boards to earn ★ Stars.</span>
                </div>
              </div>

              <div className="league-step-arrow" aria-hidden="true">⤵</div>

              <div className="league-step-card">
                <div className="league-step-icon">🏆</div>
                <div className="league-step-body">
                  <strong>2. Climb the Standings</strong>
                  <span>Flawless clears and Golden Cheese runs grant bonus ★ every game.</span>
                </div>
              </div>

              <div className="league-step-arrow" aria-hidden="true">⤵</div>

              <div className="league-step-card">
                <div className="league-step-icon">👑</div>
                <div className="league-step-body">
                  <strong>3. Unlock Higher Tiers</strong>
                  <span>Rise from Iron → Bronze → Silver → Gold → Roquefort League!</span>
                </div>
              </div>

              <div className="league-step-arrow" aria-hidden="true">⤵</div>

              <div className="league-step-card">
                <div className="league-step-icon">🎁</div>
                <div className="league-step-body">
                  <strong>4. Collect Cozy Rewards</strong>
                  <span>Unlock avatar frames and burrow mice as you play — 100% ad-free.</span>
                </div>
              </div>
            </div>

            <div className="league-tap-continue">Tap to Continue</div>
          </div>
        </div>
      )}
    </div>
  );
}
