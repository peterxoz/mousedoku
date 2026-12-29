import { useRef, useState, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  COUNTRY_OPTIONS,
  getCountryByCode,
  PROFILE_AVATARS,
  PROFILE_FRAMES,
  type AvatarId,
  type FrameId,
} from '../data/profileData';
import type { PlayerProfile, PlayerStats } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import {
  ChevronRightIcon,
  LockIcon,
  MouseFaceIcon,
  PencilEditIcon,
} from './CheeseIcons';
import { FramedAvatar, ProfileAvatarSvg } from './ProfileAvatars';

interface ProfileModalProps {
  profile: PlayerProfile;
  stats: PlayerStats;
  nextCampaignLevel: number;
  unlockedMiceCount: number;
  totalMiceCount: number;
  onSaveProfile: (patch: Partial<PlayerProfile>) => void;
  onOpenBurrow: () => void;
  onClose: () => void;
}

function CloseSvg() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function CheckSvg({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/**
 * Special colorful mini checkerboard + MouseFaceIcon flag badge for Mousedoku ('MD'),
 * matching extra/photo-2.png row 2.
 */
function MousedokuFlagBadge() {
  return (
    <span className="mousedoku-flag-badge" aria-hidden="true">
      <svg viewBox="0 0 32 22" width="28" height="20">
        <rect width="32" height="22" rx="4" fill="#9D5CE6" />
        <polygon points="0,0 14,0 7,22 0,22" fill="#8242D4" />
        <polygon points="20,0 32,0 32,12 24,12" fill="#F8A61C" />
        <polygon points="24,12 32,12 32,22 18,22" fill="#F5C438" />
        <polygon points="10,0 20,0 14,12 6,12" fill="#E86FA0" opacity="0.88" />
        <path d="M0 11 L32 11 M16 0 L16 22" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.55" />
      </svg>
      <span className="mousedoku-flag-face">
        <MouseFaceIcon size={15} />
      </span>
    </span>
  );
}

function CountryFlagVisual({ code, flag }: { code: string; flag: string }) {
  if (code === 'MD') {
    return <MousedokuFlagBadge />;
  }
  return (
    <span className="country-row-flag" aria-hidden="true">
      {flag}
    </span>
  );
}

/**
 * Player Profile customization modal matching photo-4.png & extra/photo-2.png 1:1
 * (Framed avatar preview, editable name + pencil, integrated Avatar & Frame tabs,
 * full-width Country Select row & sheet, Board Mice shortcut).
 */
export function ProfileModal({
  profile,
  stats,
  nextCampaignLevel,
  unlockedMiceCount,
  totalMiceCount,
  onSaveProfile,
  onOpenBurrow,
  onClose,
}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [avatarId, setAvatarId] = useState<AvatarId>(profile.avatarId);
  const [frameId, setFrameId] = useState<FrameId>(profile.frameId);
  const [countryCode, setCountryCode] = useState(profile.countryCode);
  const [tab, setTab] = useState<'avatar' | 'frame'>('avatar');
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [draftCountry, setDraftCountry] = useState(profile.countryCode);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCountry = getCountryByCode(countryCode);

  const handleConfirm = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    const cleaned = name.trim().slice(0, 18) || 'Mouse Player';
    onSaveProfile({
      name: cleaned,
      avatarId,
      frameId,
      countryCode,
    });
    onClose();
  };

  const openCountryPicker = () => {
    soundEngine.playButtonTap();
    setDraftCountry(countryCode);
    setCountryPickerOpen(true);
  };

  const confirmCountry = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    setCountryCode(draftCountry);
    setCountryPickerOpen(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--sheet profile-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="profile-modal-title" className="sheet-title">
            Profile
          </h2>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={() => {
              soundEngine.playButtonTap();
              onClose();
            }}
            aria-label="Close profile"
          >
            <CloseSvg />
          </button>
        </div>

        <div className="sheet-body">
          {/* Live Preview + Editable Name Pill (photo-4.png) */}
          <div className="profile-hero-row">
            <FramedAvatar
              avatarId={avatarId}
              frameId={frameId}
              levelBadge={nextCampaignLevel}
              size={72}
            />

            <div className="profile-name-col">
              <div className="profile-name-input-wrap">
                <input
                  ref={nameInputRef}
                  id="input-profile-name"
                  type="text"
                  className="profile-name-input"
                  value={name}
                  maxLength={18}
                  onChange={(e) => setName(e.target.value)}
                  aria-label="Player name"
                  placeholder="Mouse Player"
                />
                <button
                  type="button"
                  className="profile-pencil-btn"
                  onClick={() => {
                    soundEngine.playButtonTap();
                    nameInputRef.current?.focus();
                    nameInputRef.current?.select();
                  }}
                  aria-label="Edit name"
                  title="Edit name"
                >
                  <PencilEditIcon size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Integrated Avatar / Frame Tabbed Selector Tray (photo-4.png) */}
          <div className="profile-selector-tray">
            <div className="profile-tabs" role="tablist" aria-label="Customize avatar or frame">
              <button
                id="tab-profile-avatar"
                type="button"
                role="tab"
                aria-selected={tab === 'avatar'}
                className={`profile-tab-btn ${tab === 'avatar' ? 'profile-tab-btn--active' : ''}`}
                onClick={() => {
                  soundEngine.playButtonTap();
                  setTab('avatar');
                }}
              >
                Avatar
              </button>
              <button
                id="tab-profile-frame"
                type="button"
                role="tab"
                aria-selected={tab === 'frame'}
                className={`profile-tab-btn ${tab === 'frame' ? 'profile-tab-btn--active' : ''}`}
                onClick={() => {
                  soundEngine.playButtonTap();
                  setTab('frame');
                }}
              >
                Frame
              </button>
            </div>

            {/* Tab Panel: 8 Avatars */}
            {tab === 'avatar' && (
              <div className="profile-avatar-grid" role="tabpanel" aria-label="Choose avatar">
                {PROFILE_AVATARS.map((av) => {
                  const selected = avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      id={`avatar-opt-${av.id}`}
                      type="button"
                      className={`profile-avatar-tile ${selected ? 'profile-avatar-tile--selected' : ''}`}
                      onClick={() => {
                        soundEngine.playButtonTap();
                        setAvatarId(av.id);
                      }}
                      aria-label={`${av.name}${selected ? ' (selected)' : ''}`}
                      aria-pressed={selected}
                    >
                      <ProfileAvatarSvg avatarId={av.id} size={56} />
                      {selected && (
                        <span className="profile-check-badge" aria-hidden="true">
                          <CheckSvg size={12} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tab Panel: 6 Unlockable Frames */}
            {tab === 'frame' && (
              <div className="profile-frame-grid" role="tabpanel" aria-label="Choose frame">
                {PROFILE_FRAMES.map((fr) => {
                  const unlocked = fr.unlockCheck(stats.totalSolved, stats.bestDailyStreak);
                  const selected = frameId === fr.id;
                  return (
                    <button
                      key={fr.id}
                      id={`frame-opt-${fr.id}`}
                      type="button"
                      disabled={!unlocked}
                      className={`profile-frame-tile ${selected ? 'profile-frame-tile--selected' : ''} ${
                        !unlocked ? 'profile-frame-tile--locked' : ''
                      }`}
                      onClick={() => {
                        if (!unlocked) return;
                        soundEngine.playButtonTap();
                        setFrameId(fr.id);
                      }}
                      aria-label={`${fr.name}${!unlocked ? ` (Locked: ${fr.unlockLabel})` : ''}`}
                      aria-pressed={selected}
                    >
                      <FramedAvatar avatarId={avatarId} frameId={fr.id} size={52} />
                      <span className="profile-frame-name">{fr.name}</span>
                      <span className="profile-frame-sub">
                        {unlocked ? (
                          selected ? 'Equipped' : 'Unlocked'
                        ) : (
                          <span className="profile-frame-lock">
                            <LockIcon size={11} />
                            <span>{fr.unlockLabel}</span>
                          </span>
                        )}
                      </span>
                      {selected && (
                        <span className="profile-check-badge" aria-hidden="true">
                          <CheckSvg size={12} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Full-width Country Selector Row matching photo-4.png */}
          <button
            id="btn-open-country"
            type="button"
            className="profile-country-row"
            onClick={openCountryPicker}
            aria-label={`Region: ${selectedCountry.label}. Change region`}
          >
            <span className="profile-country-row-left">
              <CountryFlagVisual code={selectedCountry.code} flag={selectedCountry.flag} />
              <span className="profile-country-label">{selectedCountry.label}</span>
            </span>
            <span className="chevron-circle" aria-hidden="true">
              <ChevronRightIcon size={14} />
            </span>
          </button>

          {/* Quick shortcut to Board Mice (Mouse Burrow) */}
          <button
            id="btn-profile-burrow"
            type="button"
            className="settings-link-row profile-burrow-link"
            onClick={() => {
              soundEngine.playButtonTap();
              onClose();
              onOpenBurrow();
            }}
          >
            <span className="settings-link-left">
              <MouseFaceIcon size={18} />
              <span>
                Board Mice ({unlockedMiceCount}/{totalMiceCount} unlocked)
              </span>
            </span>
            <span className="chevron-circle" aria-hidden="true">
              <ChevronRightIcon size={14} />
            </span>
          </button>

          <button
            id="btn-profile-confirm"
            type="button"
            className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
            onClick={handleConfirm}
          >
            <span className="hero-pill-gloss" aria-hidden="true" />
            <span>Confirm</span>
          </button>
        </div>
      </div>

      {/* Nested Country Select Modal matching extra/photo-2.png 1:1 */}
      {countryPickerOpen && (
        <div
          className="modal-backdrop modal-backdrop--nested"
          role="dialog"
          aria-modal="true"
          aria-labelledby="country-select-title"
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playButtonTap();
            setCountryPickerOpen(false);
          }}
        >
          <div
            className="modal-card modal-card--sheet country-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-header">
              <h3 id="country-select-title" className="sheet-title">
                Select
              </h3>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => {
                  soundEngine.playButtonTap();
                  setCountryPickerOpen(false);
                }}
                aria-label="Close country picker"
              >
                <CloseSvg />
              </button>
            </div>

            <div className="sheet-body">
              <div className="country-list" role="listbox" aria-label="Choose region">
                {COUNTRY_OPTIONS.map((c) => {
                  const active = draftCountry === c.code;
                  return (
                    <button
                      key={c.code}
                      id={`country-opt-${c.code}`}
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`country-row ${active ? 'country-row--active' : ''}`}
                      onClick={() => {
                        soundEngine.playButtonTap();
                        setDraftCountry(c.code);
                      }}
                    >
                      <span className="country-row-left">
                        <CountryFlagVisual code={c.code} flag={c.flag} />
                        <span>{c.label}</span>
                      </span>
                      {active && (
                        <span className="country-row-check-circle" aria-hidden="true">
                          <CheckSvg size={14} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                id="btn-country-confirm"
                type="button"
                className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
                onClick={confirmCountry}
              >
                <span className="hero-pill-gloss" aria-hidden="true" />
                <span>Confirm</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
