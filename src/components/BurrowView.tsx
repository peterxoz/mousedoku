import { useState, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { MOUSE_COMPANIONS, type MouseCompanion } from '../data/mice';
import type { UserSettings } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { LockIcon, SparkleIcon } from './CheeseIcons';
import { MouseSvg } from './MouseSvg';

interface BurrowViewProps {
  unlockedMice: MouseCompanion[];
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
}

export function BurrowView({ unlockedMice, settings, updateSettings }: BurrowViewProps) {
  const unlockedIds = new Set(unlockedMice.map((m) => m.id));
  const [bounced, setBounced] = useState<{ id: string; seq: number }>({ id: '', seq: 0 });
  const totalCount = MOUSE_COMPANIONS.length;
  const progressPct = Math.round((unlockedMice.length / Math.max(1, totalCount)) * 100);

  const handleToggleVariety = () => {
    const nextVal = !settings.varietyMix;
    soundEngine.playToggle(nextVal);
    updateSettings({ varietyMix: nextVal });
  };

  const handleEquipMouse = (e: MouseEvent<HTMLButtonElement>, mouse: MouseCompanion) => {
    soundEngine.playPlaceMouse(3);
    emitFxFromElement(e.currentTarget, 'mouse');
    setBounced((prev) => ({ id: mouse.id, seq: prev.seq + 1 }));
    updateSettings({ equippedMouseId: mouse.id, varietyMix: false });
  };

  const handlePreviewBounce = (
    e: MouseEvent<HTMLButtonElement>,
    mouse: MouseCompanion,
    unlocked: boolean,
  ) => {
    if (!unlocked) {
      soundEngine.playButtonTap();
      return;
    }
    soundEngine.playMascotGiggle();
    emitFxFromElement(e.currentTarget, 'pet');
    setBounced((prev) => ({ id: mouse.id, seq: prev.seq + 1 }));
  };

  return (
    <section className="panel-card" aria-label="Mouse Burrow collection">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Mouse Companions</h2>
          <p className="panel-desc">
            Pick one to play with, or turn on Variety Mix to seat a different mouse in each color.
          </p>
        </div>
      </div>

      {/* Unlocked Mice Progress Bar */}
      <div className="burrow-progress-wrap">
        <div className="burrow-progress-header">
          <span className="setting-label">Burrow Collection</span>
          <span className="burrow-progress-count">
            <strong>{unlockedMice.length}</strong> / {totalCount} mice
          </span>
        </div>
        <div
          className="burrow-progress-track"
          role="progressbar"
          aria-valuenow={unlockedMice.length}
          aria-valuemin={0}
          aria-valuemax={totalCount}
        >
          <span className="burrow-progress-fill" style={{ width: `${progressPct}%` }} />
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
          onClick={handleToggleVariety}
        />
      </div>

      <div className="burrow-grid">
        {MOUSE_COMPANIONS.map((mouse) => {
          const unlocked = unlockedIds.has(mouse.id);
          const equipped = !settings.varietyMix && settings.equippedMouseId === mouse.id;
          const isBouncing = bounced.id === mouse.id && bounced.seq > 0;
          return (
            <div
              key={mouse.id}
              className={`mouse-card ${unlocked ? 'mouse-card--interactive' : ''} ${
                equipped ? 'mouse-card--equipped' : ''
              } ${!unlocked ? 'mouse-card--locked' : ''}`}
            >
              <button
                type="button"
                className="mouse-card-avatar-btn"
                onClick={(e) => handlePreviewBounce(e, mouse, unlocked)}
                aria-label={unlocked ? `Say hi to ${mouse.name}` : `${mouse.name} (locked)`}
              >
                <span
                  key={isBouncing ? `b-${bounced.seq}` : 'idle'}
                  className={`mouse-card-avatar ${isBouncing ? 'mouse-card-avatar--bounce' : ''}`}
                >
                  <MouseSvg mouse={mouse} />
                </span>
              </button>

              <div className="mouse-card-name">{mouse.name}</div>
              <div className="mouse-card-role">{mouse.title}</div>
              <p className="mouse-card-bio">{unlocked ? mouse.bio : mouse.unlockLabel}</p>
              {unlocked ? (
                <button
                  type="button"
                  className={`btn btn--sm ${equipped ? 'btn--primary mouse-card-equipped-pill' : ''}`}
                  onClick={(e) => handleEquipMouse(e, mouse)}
                >
                  {equipped && <SparkleIcon size={13} />}
                  <span>{equipped ? 'Equipped' : 'Equip'}</span>
                </button>
              ) : (
                <span className="mouse-card-lock-pill">
                  <LockIcon size={12} />
                  <span>Locked</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
