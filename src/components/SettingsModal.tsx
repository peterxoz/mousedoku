import { THEME_LIST } from '../data/palettes';
import type { UserSettings } from '../state/storage';

export function SettingsModal({
  settings,
  updateSettings,
  onClose,
}: {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="settings-title" className="modal-title">
            Settings
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <div>
          <div className="setting-label" style={{ marginBottom: 8 }}>
            Color Theme
          </div>
          <div className="theme-grid">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                id={`theme-${t.id}`}
                type="button"
                className={`theme-chip ${settings.theme === t.id ? 'theme-chip--active' : ''}`}
                onClick={() => updateSettings({ theme: t.id })}
              >
                <strong style={{ fontSize: '0.88rem' }}>{t.name}</strong>
                <div className="theme-swatches">
                  {t.regionColors.slice(0, 6).map((hex, i) => (
                    <span key={i} className="theme-swatch" style={{ backgroundColor: hex }} />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="setting-row">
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
              onClick={() =>
                updateSettings({
                  inputMode: settings.inputMode === 'double-tap' ? 'mode-toggle' : 'double-tap',
                })
              }
            >
              {settings.inputMode === 'double-tap' ? 'Double-Tap' : 'Toggle'}
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Auto-X</div>
              <div className="setting-sub">Cross out blocked squares after placing a mouse</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoX}
              className={`switch ${settings.autoX ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ autoX: !settings.autoX })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Region Patterns</div>
              <div className="setting-sub">Add subtle textures for colorblind readability</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showPatterns}
              className={`switch ${settings.showPatterns ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ showPatterns: !settings.showPatterns })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Zen Mode</div>
              <div className="setting-sub">Unlimited cheese wedges while solving</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.zenMode}
              className={`switch ${settings.zenMode ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ zenMode: !settings.zenMode })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Show Clock</div>
              <div className="setting-sub">Show elapsed time in the game header</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showTimer}
              className={`switch ${settings.showTimer ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ showTimer: !settings.showTimer })}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Sound Effects</div>
              <div className="setting-sub">Soft taps and chimes</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              className={`switch ${settings.soundEnabled ? 'switch--on' : ''}`}
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
