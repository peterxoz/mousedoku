import { MOUSE_COMPANIONS, type MouseCompanion } from '../data/mice';
import type { UserSettings } from '../state/storage';
import { MouseSvg } from './MouseSvg';

interface BurrowViewProps {
  unlockedMice: MouseCompanion[];
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

export function BurrowView({ unlockedMice, settings, updateSettings }: BurrowViewProps) {
  const unlockedIds = new Set(unlockedMice.map((m) => m.id));

  return (
    <section className="panel-card" aria-label="Mouse Burrow collection">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">The Mouse Burrow</h2>
          <p className="panel-desc">
            {unlockedMice.length} / {MOUSE_COMPANIONS.length} companions met. Equip your favorite
            mouse or turn on Variety Mix to seat a different friend in every region!
          </p>
        </div>
      </div>

      <div className="setting-row" style={{ paddingTop: 2, paddingBottom: 10 }}>
        <div>
          <div className="setting-label">Variety Mix</div>
          <div className="setting-sub">
            Show a different unlocked mouse companion in each colored region
          </div>
        </div>
        <button
          id="toggle-variety-mix"
          type="button"
          role="switch"
          aria-checked={settings.varietyMix}
          className={`switch ${settings.varietyMix ? 'switch--on' : ''}`}
          onClick={() => updateSettings({ varietyMix: !settings.varietyMix })}
        />
      </div>

      <div className="burrow-grid">
        {MOUSE_COMPANIONS.map((mouse) => {
          const unlocked = unlockedIds.has(mouse.id);
          const equipped = !settings.varietyMix && settings.equippedMouseId === mouse.id;
          return (
            <div
              key={mouse.id}
              className={`mouse-card ${equipped ? 'mouse-card--equipped' : ''} ${
                !unlocked ? 'mouse-card--locked' : ''
              }`}
            >
              <div className="mouse-card-avatar">
                <MouseSvg mouse={mouse} />
              </div>
              <div className="mouse-card-name">{mouse.name}</div>
              <div className="mouse-card-role">{mouse.title}</div>
              <p className="mouse-card-bio">{unlocked ? mouse.bio : mouse.unlockLabel}</p>
              {unlocked ? (
                <button
                  type="button"
                  className={`btn btn--sm ${equipped ? 'btn--primary' : ''}`}
                  onClick={() =>
                    updateSettings({ equippedMouseId: mouse.id, varietyMix: false })
                  }
                >
                  {equipped ? 'Equipped' : 'Equip'}
                </button>
              ) : (
                <span className="setting-sub">Locked</span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
