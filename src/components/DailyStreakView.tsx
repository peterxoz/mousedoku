import { useMemo, useState, type CSSProperties, type MouseEvent } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { addDaysToDateString, getLocalDateString, type DailyRecord } from '../state/storage';
import { emitFxFromElement } from '../utils/haptics';
import { CalendarIcon } from './CheeseIcons';
import { DailyView } from './DailyView';
import { GiftBoxSvg, StreakEmblemSvg } from './ProfileAvatars';

interface DailyStreakViewProps {
  completedDaily: Record<string, DailyRecord>;
  currentStreak: number;
  bestStreak: number;
  onPlayDailyDate: (dateStr: string) => void;
}

const SHORT_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/**
 * Dedicated Daily Streak screen matching photo-9.png 1:1
 * (tilted calendar-7 watermark, radiant golden halo + floating plush emblem, huge tangerine count,
 * Best Streak pill, 7-day rolling staggered checkmark strip + wiggling Day-7 gift box),
 * with an expandable Monthly Calendar underneath.
 */
export function DailyStreakView({
  completedDaily,
  currentStreak,
  bestStreak,
  onPlayDailyDate,
}: DailyStreakViewProps) {
  const todayStr = getLocalDateString();
  const [showCalendar, setShowCalendar] = useState(false);

  const weekSlots = useMemo(() => {
    // Anchor a 7-day streak window: past 2 days + today + next 4 days (matches photo-9's 3-done + 3-open + gift!)
    const offsets = [-2, -1, 0, 1, 2, 3, 4];
    return offsets.map((offset, idx) => {
      const dateStr = addDaysToDateString(todayStr, offset);
      const [y, m, d] = dateStr.split('-').map(Number);
      const weekday = SHORT_DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
      const done = Boolean(completedDaily[dateStr]);
      const isToday = offset === 0;
      const isGiftDay = idx === 6;
      return { dateStr, weekday, done, isToday, isGiftDay, isFuture: offset > 0 };
    });
  }, [completedDaily, todayStr]);

  const todayDone = Boolean(completedDaily[todayStr]);

  const handlePlayToday = (e: MouseEvent<HTMLButtonElement>) => {
    soundEngine.playButtonTap();
    emitFxFromElement(e.currentTarget, 'button');
    onPlayDailyDate(todayStr);
  };

  return (
    <div className="streak-screen">
      <div className="streak-hero-card">
        {/* Giant translucent tilted calendar-page watermark ('7') tucked top-right (photo-9.png) */}
        <svg
          className="streak-calendar-watermark"
          viewBox="0 0 140 140"
          aria-hidden="true"
        >
          <rect
            x="16"
            y="24"
            width="108"
            height="100"
            rx="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
          />
          <line x1="16" y1="54" x2="124" y2="54" stroke="currentColor" strokeWidth="6" />
          <line x1="46" y1="12" x2="46" y2="34" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <line x1="94" y1="12" x2="94" y2="34" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <text
            x="70"
            y="108"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--font-display)"
            fontSize="54"
            fontWeight="800"
          >
            7
          </text>
        </svg>

        <div className="streak-halo-stage">
          <svg className="streak-halo-rays" viewBox="0 0 180 180" aria-hidden="true">
            <defs>
              <radialGradient id="streak-sun-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFD25A" stopOpacity="0.45" />
                <stop offset="62%" stopColor="#FFB638" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#FFB638" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="90" cy="90" r="82" fill="url(#streak-sun-glow)" />
            {Array.from({ length: 12 }, (_, idx) => (
              <polygon
                key={idx}
                points="90,8 96,52 84,52"
                fill="#FFCA4B"
                opacity="0.22"
                transform={`rotate(${idx * 30} 90 90)`}
              />
            ))}
          </svg>
          <span className="streak-emblem-aura" aria-hidden="true" />
          <div className="streak-emblem-wrap">
            <StreakEmblemSvg size={142} />
          </div>
        </div>

        <div className="streak-big-number streak-big-number--pop">{currentStreak}</div>
        <div className="streak-subtitle">Current Streak</div>
        <div className="streak-best-pill">Best Streak: {bestStreak}</div>

        <div className="streak-week-row" aria-label="7-day streak progress">
          {weekSlots.map((slot, idx) => (
            <div key={slot.dateStr} className="streak-day-col">
              <span
                className={`streak-day-label ${
                  slot.done || slot.isToday ? 'streak-day-label--lit' : ''
                }`}
              >
                {slot.weekday}
              </span>
              {slot.isGiftDay && !slot.done ? (
                <div
                  className="streak-gift-wrap streak-gift-wrap--wiggle"
                  title="Keep a 7-day streak for a bonus reward!"
                >
                  <GiftBoxSvg color="gold" size={40} />
                </div>
              ) : (
                <button
                  type="button"
                  disabled={slot.isFuture}
                  className={`streak-day-circle ${slot.done ? 'streak-day-circle--done' : ''} ${
                    slot.isToday && !slot.done ? 'streak-day-circle--today' : ''
                  }`}
                  style={
                    slot.done
                      ? ({ '--check-delay': `${idx * 90}ms` } as CSSProperties)
                      : undefined
                  }
                  onClick={(e) => {
                    soundEngine.playButtonTap();
                    if (slot.done) {
                      emitFxFromElement(e.currentTarget, 'mouse', {
                        color: '#FFBE26',
                        count: 10,
                      });
                    } else {
                      emitFxFromElement(e.currentTarget, 'button');
                    }
                    onPlayDailyDate(slot.dateStr);
                  }}
                  aria-label={`${slot.weekday} ${slot.dateStr}${slot.done ? ' completed' : ''}`}
                >
                  {slot.done && (
                    <svg
                      className="streak-check-svg"
                      viewBox="0 0 24 24"
                      width="19"
                      height="19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="streak-actions">
          <button
            id="btn-streak-play-today"
            type="button"
            className="hero-pill-btn hero-pill-btn--orange hero-pill-btn--compact"
            onClick={handlePlayToday}
          >
            <span className="hero-pill-gloss" aria-hidden="true" />
            <span>{todayDone ? "Replay Today's Daily" : "Play Today's Daily"}</span>
          </button>

          <button
            id="btn-toggle-calendar"
            type="button"
            className="soft-pill-btn"
            style={{ width: '100%', gap: 7 }}
            onClick={() => {
              soundEngine.playButtonTap();
              setShowCalendar((v) => !v);
            }}
          >
            <CalendarIcon size={16} />
            <span>{showCalendar ? 'Hide Monthly Archive' : 'Browse Monthly Archive'}</span>
          </button>
        </div>
      </div>

      {showCalendar && (
        <DailyView
          completedDaily={completedDaily}
          currentStreak={currentStreak}
          bestStreak={bestStreak}
          onPlayDailyDate={onPlayDailyDate}
        />
      )}
    </div>
  );
}
