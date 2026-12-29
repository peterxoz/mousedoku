import { useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { addDaysToDateString, getLocalDateString, type DailyRecord } from '../state/storage';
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
 * (floating plush emblem, huge tangerine count, Best Streak pill, 7-day rolling checkmark strip + Day-7 gift box),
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

  return (
    <div className="streak-screen">
      <div className="streak-hero-card">
        <div className="streak-emblem-wrap">
          <StreakEmblemSvg size={142} />
        </div>

        <div className="streak-big-number">{currentStreak}</div>
        <div className="streak-subtitle">Current Streak</div>
        <div className="streak-best-pill">Best Streak: {bestStreak}</div>

        <div className="streak-week-row" aria-label="7-day streak progress">
          {weekSlots.map((slot) => (
            <div key={slot.dateStr} className="streak-day-col">
              <span className={`streak-day-label ${slot.done || slot.isToday ? 'streak-day-label--lit' : ''}`}>
                {slot.weekday}
              </span>
              {slot.isGiftDay && !slot.done ? (
                <div className="streak-gift-wrap" title="Keep a 7-day streak for a bonus reward!">
                  <GiftBoxSvg color="gold" size={40} />
                </div>
              ) : (
                <button
                  type="button"
                  disabled={slot.isFuture}
                  className={`streak-day-circle ${slot.done ? 'streak-day-circle--done' : ''} ${
                    slot.isToday && !slot.done ? 'streak-day-circle--today' : ''
                  }`}
                  onClick={() => {
                    soundEngine.playButtonTap();
                    onPlayDailyDate(slot.dateStr);
                  }}
                  aria-label={`${slot.weekday} ${slot.dateStr}${slot.done ? ' completed' : ''}`}
                >
                  {slot.done ? '✓' : ''}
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
            onClick={() => {
              soundEngine.playButtonTap();
              onPlayDailyDate(todayStr);
            }}
          >
            {todayDone ? "Replay Today's Daily" : "Play Today's Daily"}
          </button>

          <button
            id="btn-toggle-calendar"
            type="button"
            className="soft-pill-btn"
            style={{ width: '100%' }}
            onClick={() => {
              soundEngine.playButtonTap();
              setShowCalendar((v) => !v);
            }}
          >
            {showCalendar ? 'Hide Monthly Archive' : 'Browse Monthly Archive'}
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
