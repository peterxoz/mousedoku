import { soundEngine } from '../audio/soundEngine';
import { THEME_LIST } from '../data/palettes';
import type { UserSettings } from '../state/storage';

interface SettingsModalProps {
  context: 'home' | 'game';
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  onRestart?: () => void;
  onOpenHelp: () => void;
  onOpenStats: () => void;
  onShareFriends: () => void;
  onClose: () => void;
}

function AudioToggleTile({
  id,
  label,
  active,
  showDot,
  icon,
  onToggle,
}: {
  id: string;
  label: string;
  active: boolean;
  showDot?: boolean;
  icon: React.ReactNode;
  onToggle: () => void;
}) {
  return (
    <button
      id={id}
      type="button"
      className={`audio-tile ${active ? 'audio-tile--on' : ''}`}
      onClick={() => {
        soundEngine.playButtonTap();
        onToggle();
      }}
      aria-label={`${label}: ${active ? 'ON' : 'OFF'}`}
      aria-pressed={active}
    >
      <span className="audio-tile-icon">{icon}</span>
      <span className={`mini-pill-switch ${active ? 'mini-pill-switch--on' : ''}`}>
        {showDot && !active && <span className="mini-pill-dot" aria-hidden="true" />}
        <span className="mini-pill-knob" />
        <span className="mini-pill-text">{active ? 'ON' : 'OFF'}</span>
      </span>
    </button>
  );
}

export function SettingsModal({
  context,
  settings,
  updateSettings,
  onRestart,
  onOpenHelp,
  onOpenStats,
  onShareFriends,
  onClose,
}: SettingsModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div className="modal-card modal-card--sheet" onClick={(e) => e.stopPropagation()}>
        {/* Warm cream header band matching photo-3.png & photo-7.png */}
        <div className="sheet-header">
          <h2 id="settings-title" className="sheet-title">
            Settings
          </h2>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            ✕
          </button>
        </div>

        <div className="sheet-body">
          {/* 4 Square Icon Toggle Cards: Music, SFX, Squeaks, Haptics */}
          <div className="audio-tile-grid">
            <AudioToggleTile
              id="toggle-music"
              label="Music"
              active={settings.musicEnabled}
              showDot
              onToggle={() => updateSettings({ musicEnabled: !settings.musicEnabled })}
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                  {!settings.musicEnabled && <line x1="3" y1="21" x2="21" y2="3" />}
                </svg>
              }
            />
            <AudioToggleTile
              id="toggle-sfx"
              label="Sound Effects"
              active={settings.soundEnabled}
              onToggle={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  {settings.soundEnabled ? (
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  ) : (
                    <line x1="3" y1="21" x2="21" y2="3" />
                  )}
                </svg>
              }
            />
            <AudioToggleTile
              id="toggle-voice"
              label="Mouse Squeaks"
              active={settings.voiceEnabled}
              onToggle={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6" />
                  <path d="M17 8a4 4 0 0 1 0 6" />
                  {!settings.voiceEnabled && <line x1="3" y1="21" x2="21" y2="3" />}
                </svg>
              }
            />
            <AudioToggleTile
              id="toggle-haptics"
              label="Vibration"
              active={settings.hapticsEnabled}
              onToggle={() => updateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="7" y="3" width="10" height="18" rx="2" />
                  <path d="M3 8v8M21 8v8" />
                  {!settings.hapticsEnabled && <line x1="3" y1="21" x2="21" y2="3" />}
                </svg>
              }
            />
          </div>

          {/* Prominent Pattern Mode card matching photo-7.png */}
          <div className="settings-group-card">
            <div className="settings-group-row">
              <span className="setting-label">Pattern Mode</span>
              <button
                id="toggle-pattern-mode"
                type="button"
                className={`mini-pill-switch mini-pill-switch--lg ${
                  settings.showPatterns ? 'mini-pill-switch--on' : ''
                }`}
                onClick={() => {
                  soundEngine.playButtonTap();
                  updateSettings({ showPatterns: !settings.showPatterns });
                }}
                aria-pressed={settings.showPatterns}
              >
                <span className="mini-pill-knob" />
                <span className="mini-pill-text">{settings.showPatterns ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>

          {/* Home Settings Action Links (photo-3.png) */}
          {context === 'home' && (
            <div className="settings-group-card">
              <button
                id="btn-settings-save"
                type="button"
                className="settings-link-row"
                onClick={() => {
                  soundEngine.playButtonTap();
                  onClose();
                  onOpenStats();
                }}
              >
                <span className="settings-link-left">
                  <span aria-hidden="true">💾</span>
                  <span>Save your progress</span>
                </span>
                <span className="chevron-circle">›</span>
              </button>
              <button
                id="btn-settings-share"
                type="button"
                className="settings-link-row"
                onClick={() => {
                  soundEngine.playButtonTap();
                  onShareFriends();
                }}
              >
                <span className="settings-link-left">
                  <span aria-hidden="true">📤</span>
                  <span>Share with Friends</span>
                </span>
                <span className="chevron-circle">›</span>
              </button>
            </div>
          )}

          {/* Color Theme Swatches */}
          <div>
            <div className="setting-label" style={{ marginBottom: 6 }}>
              Color Theme
            </div>
            <div className="theme-grid">
              {THEME_LIST.map((t) => (
                <button
                  key={t.id}
                  id={`theme-${t.id}`}
                  type="button"
                  className={`theme-chip ${settings.theme === t.id ? 'theme-chip--active' : ''}`}
                  onClick={() => {
                    soundEngine.playButtonTap();
                    updateSettings({ theme: t.id });
                  }}
                >
                  <strong style={{ fontSize: '0.84rem', fontWeight: 600 }}>{t.name}</strong>
                  <div className="theme-swatches">
                    {t.regionColors.slice(0, 6).map((hex, i) => (
                      <span key={i} className="theme-swatch" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Compact Gameplay Toggles */}
          <div className="settings-group-card">
            <div className="settings-group-row">
              <div>
                <div className="setting-label">Controls</div>
                <div className="setting-sub">
                  {settings.inputMode === 'double-tap'
                    ? 'Tap = X, Double-tap = Mouse'
                    : 'Use the bottom toggle to pick X or Mouse'}
                </div>
              </div>
              <button
                id="toggle-input-mode"
                type="button"
                className="btn btn--sm"
                onClick={() => {
                  soundEngine.playButtonTap();
                  updateSettings({
                    inputMode: settings.inputMode === 'double-tap' ? 'mode-toggle' : 'double-tap',
                  });
                }}
              >
                {settings.inputMode === 'double-tap' ? 'Double-Tap' : 'Toggle'}
              </button>
            </div>

            <div className="settings-group-row">
              <div>
                <div className="setting-label">Auto-X</div>
                <div className="setting-sub">Cross out blocked squares automatically</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoX}
                className={`switch ${settings.autoX ? 'switch--on' : ''}`}
                onClick={() => {
                  soundEngine.playButtonTap();
                  updateSettings({ autoX: !settings.autoX });
                }}
              />
            </div>

            <div className="settings-group-row">
              <div>
                <div className="setting-label">Zen Mode</div>
                <div className="setting-sub">Unlimited cheese wedges while solving</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.zenMode}
                className={`switch ${settings.zenMode ? 'switch--on' : ''}`}
                onClick={() => {
                  soundEngine.playButtonTap();
                  updateSettings({ zenMode: !settings.zenMode });
                }}
              />
            </div>

            <div className="settings-group-row">
              <div>
                <div className="setting-label">Show Clock</div>
                <div className="setting-sub">Show elapsed timer on normal boards</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showTimer}
                className={`switch ${settings.showTimer ? 'switch--on' : ''}`}
                onClick={() => {
                  soundEngine.playButtonTap();
                  updateSettings({ showTimer: !settings.showTimer });
                }}
              />
            </div>
          </div>

          {/* Bottom Pill Actions matching photo-3.png & photo-7.png */}
          <div className="settings-cta-stack">
            <button
              type="button"
              className="outline-pill-btn"
              onClick={() => {
                soundEngine.playButtonTap();
                onClose();
                onOpenHelp();
              }}
            >
              How to Play
            </button>

            {context === 'game' && onRestart && (
              <button
                id="btn-settings-restart"
                type="button"
                className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
                onClick={() => {
                  soundEngine.playButtonTap();
                  onRestart();
                  onClose();
                }}
              >
                Restart
              </button>
            )}
          </div>

          <div className="settings-version">Version 2.0.0 · Ad-Free</div>
        </div>
      </div>
    </div>
  );
}
