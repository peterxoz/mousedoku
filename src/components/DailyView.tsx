import { useMemo, useState, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { buildDailyShareText, getLocalDateString, type DailyRecord } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { ChevronRightIcon, ShareArrowIcon, StarIcon } from './CheeseIcons';

interface DailyViewProps {
  completedDaily: Record<string, DailyRecord>;
  currentStreak: number;
  bestStreak: number;
  onPlayDailyDate: (dateStr: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DailyView({
  completedDaily,
  currentStreak,
  bestStreak,
  onPlayDailyDate,
}: DailyViewProps) {
  const todayStr = getLocalDateString();
  const [todayYear, todayMonth] = todayStr.split('-').map(Number);
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth); // 1..12
  const [copiedDate, setCopiedDate] = useState<string | null>(null);

  const monthData = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const label = new Date(viewYear, viewMonth - 1, 1).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
    const prefix = `${viewYear}-${String(viewMonth).padStart(2, '0')}-`;
    let solvedCount = 0;
    let flawlessCount = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const rec = completedDaily[`${prefix}${String(day).padStart(2, '0')}`];
      if (rec) {
        solvedCount++;
        if (rec.flawless) flawlessCount++;
      }
    }
    const maxPlayable =
      viewYear === todayYear && viewMonth === todayMonth
        ? Number(todayStr.split('-')[2])
        : daysInMonth;
    const progressPct = Math.min(100, Math.round((solvedCount / Math.max(1, maxPlayable)) * 100));
    return { firstWeekday, daysInMonth, label, solvedCount, flawlessCount, progressPct };
  }, [completedDaily, todayMonth, todayStr, todayYear, viewMonth, viewYear]);

  const todayRec = completedDaily[todayStr];

  const handleCopyShare = async (
    e: MouseEvent<HTMLButtonElement>,
    dateStr: string,
    rec: DailyRecord,
  ) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    const text = buildDailyShareText(dateStr, rec);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDate(dateStr);
      window.setTimeout(() => setCopiedDate(null), 2200);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const shiftMonth = (delta: number) => {
    soundEngine.playButtonTap();
    const next = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  };

  const isViewingCurrentMonth = viewYear === todayYear && viewMonth === todayMonth;

  return (
    <section className="panel-card" aria-label="Daily Challenge">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Daily Challenge</h2>
          <p className="panel-desc">
            Everyone gets the same board each day. Compare times with family with no account
            needed.
          </p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-tile">
          <span className="stat-value">{currentStreak} days</span>
          <span className="stat-label">Current Streak</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{bestStreak} days</span>
          <span className="stat-label">Best Streak</span>
        </div>
      </div>

      <div className="daily-actions-row">
        <button
          id="btn-play-today-daily"
          type="button"
          className="btn btn--primary"
          onClick={(e) => {
            soundEngine.playButtonTap();
            emitFxFromElement(e.currentTarget, 'button');
            onPlayDailyDate(todayStr);
          }}
        >
          {todayRec ? `Replay Today (${todayStr})` : `Play Today's Board (${todayStr})`}
        </button>

        {todayRec && (
          <button
            id="btn-share-today-daily"
            type="button"
            className="btn"
            onClick={(e) => void handleCopyShare(e, todayStr, todayRec)}
          >
            <ShareArrowIcon size={15} />
            <span>{copiedDate === todayStr ? 'Copied Result!' : 'Copy Share Card'}</span>
          </button>
        )}
      </div>

      <div className="daily-month-nav">
        <button type="button" className="btn btn--sm" onClick={() => shiftMonth(-1)}>
          <span className="icon-flip-x" aria-hidden="true">
            <ChevronRightIcon size={14} />
          </span>
          <span>Prev</span>
        </button>
        <strong className="daily-month-label">{monthData.label}</strong>
        <button
          type="button"
          className="btn btn--sm"
          disabled={isViewingCurrentMonth}
          onClick={() => shiftMonth(1)}
        >
          <span>Next</span>
          <ChevronRightIcon size={14} />
        </button>
      </div>

      {/* Smooth Month Progress Summary */}
      <div className="daily-month-summary">
        <span className="daily-month-pill">
          <strong>{monthData.solvedCount}</strong> solved this month
          {monthData.flawlessCount > 0 && (
            <>
              {' · '}
              <StarIcon size={12} /> {monthData.flawlessCount} clean
            </>
          )}
        </span>
        <div className="daily-month-bar" aria-hidden="true">
          <span
            className="daily-month-bar-fill"
            style={{ width: `${monthData.progressPct}%` }}
          />
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="calendar-weekday">
            {wd}
          </div>
        ))}
        {Array.from({ length: monthData.firstWeekday }, (_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {Array.from({ length: monthData.daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isFuture = dateStr > todayStr;
          const isToday = dateStr === todayStr;
          const rec = completedDaily[dateStr];
          const done = Boolean(rec);
          const flawless = Boolean(rec?.flawless);
          return (
            <button
              key={dateStr}
              type="button"
              disabled={isFuture}
              className={`calendar-day ${isToday ? 'calendar-day--today' : ''} ${
                done ? 'calendar-day--done' : ''
              } ${flawless ? 'calendar-day--flawless' : ''}`}
              onClick={() => {
                soundEngine.playButtonTap();
                onPlayDailyDate(dateStr);
              }}
              title={
                flawless
                  ? `Flawless clear on ${dateStr}`
                  : done
                    ? `Solved ${dateStr}`
                    : isFuture
                      ? 'Coming soon'
                      : `Play ${dateStr}`
              }
            >
              <span>{day}</span>
              {done && (
                <span className="calendar-day-badge" aria-hidden="true">
                  {flawless ? (
                    <StarIcon size={11} />
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      width="11"
                      height="11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
