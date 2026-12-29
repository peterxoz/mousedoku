import { useRef, useState } from 'react';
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

/**
 * Player Profile customization modal matching photo-4.png & extra/photo-2.png
 * (Framed avatar preview, editable name + pencil, Avatar & Frame tabs, Country Select sheet, Board Mice shortcut).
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

  const handleConfirm = () => {
    soundEngine.playButtonTap();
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

  const confirmCountry = () => {
    soundEngine.playButtonTap();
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
      <div className="modal-card modal-card--sheet profile-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <h2 id="profile-modal-title" className="sheet-title">
            Profile
          </h2>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Close profile"
          >
            ✕
          </button>
        </div>

        <div className="sheet-body">
          {/* Live Preview + Editable Name Pill */}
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
                  ✎
                </button>
              </div>

              {/* Country Selector Row (photo-4.png) */}
              <button
                id="btn-open-country"
                type="button"
                className="profile-country-btn"
                onClick={openCountryPicker}
                aria-label={`Region: ${selectedCountry.label}. Change region`}
              >
                <span className="profile-country-flag" aria-hidden="true">
                  {selectedCountry.flag}
                </span>
                <span className="profile-country-label">{selectedCountry.label}</span>
                <span className="chevron-circle chevron-circle--sm">›</span>
              </button>
            </div>
          </div>

          {/* Avatar / Frame Segmented Tabs */}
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
                    {selected && <span className="profile-check-badge" aria-hidden="true">✓</span>}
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
                      {unlocked ? (selected ? 'Equipped' : 'Unlocked') : `🔒 ${fr.unlockLabel}`}
                    </span>
                    {selected && <span className="profile-check-badge" aria-hidden="true">✓</span>}
                  </button>
                );
              })}
            </div>
          )}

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
              <span aria-hidden="true">🐭</span>
              <span>
                Board Mice ({unlockedMiceCount}/{totalMiceCount} unlocked)
              </span>
            </span>
            <span className="chevron-circle">›</span>
          </button>

          <button
            id="btn-profile-confirm"
            type="button"
            className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
            onClick={handleConfirm}
          >
            Confirm
          </button>
        </div>
      </div>

      {/* Nested Country Select Modal matching extra/photo-2.png */}
      {countryPickerOpen && (
        <div
          className="modal-backdrop modal-backdrop--nested"
          role="dialog"
          aria-modal="true"
          aria-labelledby="country-select-title"
          onClick={(e) => {
            e.stopPropagation();
            setCountryPickerOpen(false);
          }}
        >
          <div className="modal-card modal-card--sheet country-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h3 id="country-select-title" className="sheet-title">
                Select
              </h3>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => setCountryPickerOpen(false)}
                aria-label="Close country picker"
              >
                ✕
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
                        <span className="country-row-flag" aria-hidden="true">
                          {c.flag}
                        </span>
                        <span>{c.label}</span>
                      </span>
                      {active && <span className="country-row-check" aria-hidden="true">✓</span>}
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
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
