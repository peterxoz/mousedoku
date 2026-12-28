import { useMemo, useState } from 'react';
import { buildDailyShareText, getLocalDateString, type DailyRecord } from '../state/storage';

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
    return { firstWeekday, daysInMonth, label };
  }, [viewYear, viewMonth]);

  const todayRec = completedDaily[todayStr];

  const handleCopyShare = async (dateStr: string, rec: DailyRecord) => {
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
    const next = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  };

  const isViewingCurrentMonth = viewYear === todayYear && viewMonth === todayMonth;

  return (
    <section className="panel-card" aria-label="Daily Challenge">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Daily Cheese Challenge</h2>
          <p className="panel-desc">
            Everyone gets the exact same board each day — compare times with your dad with zero
            accounts needed!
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

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          id="btn-play-today-daily"
          type="button"
          className="btn btn--primary"
          onClick={() => onPlayDailyDate(todayStr)}
        >
          {todayRec ? `Replay Today (${todayStr})` : `Play Today's Board (${todayStr})`}
        </button>

        {todayRec && (
          <button
            id="btn-share-today-daily"
            type="button"
            className="btn"
            onClick={() => void handleCopyShare(todayStr, todayRec)}
          >
            {copiedDate === todayStr ? 'Copied Result!' : 'Copy Share Card'}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
        <button type="button" className="btn btn--sm" onClick={() => shiftMonth(-1)}>
          ‹ Prev
        </button>
        <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}>
          {monthData.label}
        </strong>
        <button
          type="button"
          className="btn btn--sm"
          disabled={isViewingCurrentMonth}
          onClick={() => shiftMonth(1)}
        >
          Next ›
        </button>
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
          const done = Boolean(completedDaily[dateStr]);
          return (
            <button
              key={dateStr}
              type="button"
              disabled={isFuture}
              className={`calendar-day ${isToday ? 'calendar-day--today' : ''} ${
                done ? 'calendar-day--done' : ''
              }`}
              onClick={() => onPlayDailyDate(dateStr)}
              title={done ? `Solved ${dateStr}` : isFuture ? 'Coming soon' : `Play ${dateStr}`}
            >
              <span>{day}</span>
              {done && <span style={{ fontSize: '0.62rem', lineHeight: 1 }}>✓</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
