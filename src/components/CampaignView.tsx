import { useMemo, useState, type CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getPremadeMeta, PREMADE_COUNT } from '../data/campaign';
import type { CampaignRecord } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { StarIcon } from './CheeseIcons';

interface CampaignViewProps {
  highestCompleted: number;
  completedCampaign: Record<number, CampaignRecord>;
  currentLevelNumber?: number;
  onSelectLevel: (levelNumber: number) => void;
}

interface Chapter {
  id: string;
  label: string;
  start: number;
  end: number;
  subtitle: string;
}

const PREMADE_CHAPTERS: Chapter[] = [
  { id: 'ch1', label: '1–50 · Easy', start: 1, end: 50, subtitle: '4×4 → 6×6 Warmup' },
  { id: 'ch2', label: '51–115 · Medium', start: 51, end: 115, subtitle: '6×6 & 7×7 Logic' },
  { id: 'ch3', label: '116–185 · Hard', start: 116, end: 185, subtitle: '8×8 & 9×9 Subsets' },
  { id: 'ch4', label: '186–250 · Impossible', start: 186, end: 250, subtitle: '9×9 & 10×10 Pure Logic' },
  { id: 'endless', label: '251+ · Endless', start: 251, end: 300, subtitle: 'Unlimited Non-Repeating' },
];

function popSpring(el: HTMLElement | null) {
  if (
    !el ||
    typeof el.animate !== 'function' ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  ) {
    return;
  }
  el.animate(
    [
      { transform: 'scale(0.94)' },
      { transform: 'scale(1.06)', offset: 0.52 },
      { transform: 'scale(1)' },
    ],
    { duration: 260, easing: 'cubic-bezier(0.22, 1.5, 0.36, 1)' },
  );
}

export function CampaignView({
  highestCompleted,
  completedCampaign,
  currentLevelNumber,
  onSelectLevel,
}: CampaignViewProps) {
  const nextLevel = highestCompleted + 1;
  const defaultChapter = useMemo(() => {
    const found = PREMADE_CHAPTERS.find((ch) => nextLevel >= ch.start && nextLevel <= ch.end);
    return found ? found.id : 'endless';
  }, [nextLevel]);

  const [activeChapterId, setActiveChapterId] = useState<string>(defaultChapter);
  const [endlessPage, setEndlessPage] = useState<number>(
    Math.max(0, Math.floor((Math.max(251, nextLevel) - 251) / 25)),
  );

  const activeChapter =
    PREMADE_CHAPTERS.find((c) => c.id === activeChapterId) ?? PREMADE_CHAPTERS[0];

  const levelNumbers = useMemo(() => {
    if (activeChapterId === 'endless') {
      const start = 251 + endlessPage * 25;
      return Array.from({ length: 25 }, (_, i) => start + i);
    }
    const len = activeChapter.end - activeChapter.start + 1;
    return Array.from({ length: len }, (_, i) => activeChapter.start + i);
  }, [activeChapter, activeChapterId, endlessPage]);

  const premadeDoneCount = Object.keys(completedCampaign).filter(
    (k) => Number(k) <= PREMADE_COUNT,
  ).length;

  return (
    <section className="panel-card" aria-label="Campaign levels">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">All Levels</h2>
          <p className="panel-desc">
            {premadeDoneCount} / {PREMADE_COUNT} premade cleared · Endless after 250
          </p>
        </div>
        <button
          id="btn-play-next-campaign"
          type="button"
          className="btn btn--primary btn--sm"
          onClick={(e) => {
            soundEngine.playButtonTap();
            emitFxFromElement(e.currentTarget, 'button');
            onSelectLevel(nextLevel);
          }}
        >
          Level {nextLevel}
        </button>
      </div>

      <div className="chapter-tabs" role="tablist">
        {PREMADE_CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            role="tab"
            aria-selected={activeChapterId === ch.id}
            className={`chapter-tab ${activeChapterId === ch.id ? 'chapter-tab--active' : ''}`}
            onClick={(e) => {
              soundEngine.playButtonTap();
              popSpring(e.currentTarget);
              setActiveChapterId(ch.id);
            }}
          >
            {ch.label}
          </button>
        ))}
      </div>

      {activeChapterId === 'endless' && (
        <div className="campaign-subbar">
          <span className="setting-sub">{activeChapter.subtitle}</span>
          <div className="campaign-pager">
            <button
              type="button"
              className="btn btn--sm"
              disabled={endlessPage === 0}
              onClick={() => {
                soundEngine.playButtonTap();
                setEndlessPage((p) => Math.max(0, p - 1));
              }}
            >
              Prev 25
            </button>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => {
                soundEngine.playButtonTap();
                setEndlessPage((p) => p + 1);
              }}
            >
              Next 25
            </button>
          </div>
        </div>
      )}

      <div className="level-grid">
        {levelNumbers.map((num, idx) => {
          const rec = completedCampaign[num];
          const meta = getPremadeMeta(num);
          const isCurrent = num === currentLevelNumber || num === nextLevel;
          const sizeLabel = meta ? `${meta.n}×${meta.n}` : num % 10 === 0 ? '10×10' : '8–9×';
          return (
            <button
              key={num}
              id={`campaign-level-${num}`}
              type="button"
              className={`level-tile level-tile--stagger ${rec ? 'level-tile--done' : ''} ${
                rec?.flawless ? 'level-tile--pure-glow' : ''
              } ${!rec && isCurrent ? 'level-tile--current' : ''}`}
              style={{ '--tile-delay': `${Math.min(idx * 10, 220)}ms` } as CSSProperties}
              onClick={(e) => {
                soundEngine.playButtonTap();
                if (rec?.flawless) {
                  emitFxFromElement(e.currentTarget, 'mouse', {
                    color: '#FFBE26',
                    count: 8,
                  });
                } else {
                  emitFxFromElement(e.currentTarget, 'button');
                }
                onSelectLevel(num);
              }}
              title={meta?.title ? `Level ${num}: ${meta.title}` : `Play Level ${num}`}
            >
              <span className="level-tile-num">{num}</span>
              <span className="level-tile-meta">
                {rec ? (
                  rec.flawless ? (
                    <span className="level-tile-badge level-tile-badge--pure">
                      <StarIcon size={10} /> Pure
                    </span>
                  ) : (
                    <span className="level-tile-badge level-tile-badge--done">Done</span>
                  )
                ) : (
                  sizeLabel
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
