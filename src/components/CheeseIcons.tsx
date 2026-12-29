interface IconProps {
  size?: number;
  className?: string;
}

export function CheeseWedgeIcon({
  filled = true,
  size = 24,
  className = '',
}: {
  filled?: boolean;
  size?: number;
  className?: string;
}) {
  if (filled) {
    return (
      <img
        src="./art/cheese-golden.webp"
        alt=""
        width={size}
        height={size}
        draggable={false}
        decoding="async"
        className={['cheese-wedge-img', className].filter(Boolean).join(' ')}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'inline-block',
          verticalAlign: 'middle',
          userSelect: 'none',
          filter: 'drop-shadow(0 1px 2px rgba(138, 82, 16, 0.25))',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={['cheese-wedge-empty', className].filter(Boolean).join(' ')}
      style={{ opacity: 0.34, display: 'inline-block', verticalAlign: 'middle' }}
      aria-hidden="true"
    >
      <path
        d="M3.5 19.5 L15.5 5 C21.8 6.4, 27.6 10.6, 28.5 16.8 L28.5 23.6 C28.5 25.2, 27.3 26.5, 25.6 26.8 L6.2 28.4 C4.5 28.5, 3.2 27.2, 3.2 25.5 L3.2 20.5 C3.2 20.1, 3.3 19.8, 3.5 19.5 Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeDasharray="3.2 2.4"
        strokeLinejoin="round"
      />
      <path
        d="M4.2 19.8 L27.6 15.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="16.5" cy="21.2" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="23.2" cy="18.8" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9.6" cy="23.2" r="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function UndoIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

export function ResetIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function LightbulbIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.3 1 2.3h6c0-1 .3-1.8 1-2.3A7 7 0 0 0 12 2Z" />
    </svg>
  );
}

export function SweepIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="m14.5 4.5 5 5" />
      <path d="M5 19c1.5-3.5 4.5-6.5 9.5-11.5l3 3C12.5 15.5 9.5 18.5 6 20l-1-1Z" />
      <path d="m4 14 2 2" />
      <path d="m8 20 2-2" />
    </svg>
  );
}

export function DraftPencilIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

export function RevealSparkIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M12 3 14.4 9.6 21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z" />
    </svg>
  );
}

export function SoundIcon({
  enabled,
  size = 20,
  className = '',
}: {
  enabled: boolean;
  size?: number;
  className?: string;
}) {
  return enabled ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

export function SettingsIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function HelpIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export function StatsIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M18 20V10" />
      <path d="M12 20V4" />
      <path d="M6 20v-6" />
    </svg>
  );
}

export function CalendarIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function TrophyIcon({ size = 22, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

/* ==================== Cohesive UI Chrome Icons (Zero Raw Emojis) ==================== */

export function SaveDiskIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}

export function ShareArrowIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );
}

export function TargetIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="5.5" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    </svg>
  );
}

export function SparkleIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className || undefined} aria-hidden="true">
      <path d="M12 2.2 14.3 8.7 20.8 11 14.3 13.3 12 19.8 9.7 13.3 3.2 11 9.7 8.7 Z" />
      <path d="M19.2 16 20 18.2 22.2 19 20 19.8 19.2 22 18.4 19.8 16.2 19 18.4 18.2 Z" opacity="0.82" />
      <path d="M5.4 3.2 6 4.8 7.6 5.4 6 6 5.4 7.6 4.8 6 3.2 5.4 4.8 4.8 Z" opacity="0.72" />
    </svg>
  );
}

export function LockIcon({ size = 16, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="3" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <circle cx="12" cy="16" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ClockIcon({ size = 16, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <polyline points="12 6.5 12 12 15.8 14" />
    </svg>
  );
}

export function StarIcon({ size = 16, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <polygon points="12 2.5 15 8.6 21.7 9.6 16.8 14.3 18 21 12 17.8 6 21 7.2 14.3 2.3 9.6 9 8.6 12 2.5" />
    </svg>
  );
}

export function CrownIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M3.5 18.5 2.5 7.5 8 12 12 5 16 12 21.5 7.5 20.5 18.5 Z" />
      <rect x="4" y="19.8" width="16" height="2" rx="1" stroke="none" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <polyline points="9 6 15 12 9 18" />
    </svg>
  );
}

export function PencilEditIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className || undefined} aria-hidden="true">
      <path d="M16.8 3.6a2.6 2.6 0 0 1 3.7 3.7L8.2 19.6 3 21l1.4-5.2Z" />
      <path d="m14.2 6.2 3.6 3.6" />
    </svg>
  );
}

export function MouseFaceIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className || undefined} aria-hidden="true">
      <circle cx="6.2" cy="7.2" r="4.2" fill="currentColor" />
      <circle cx="17.8" cy="7.2" r="4.2" fill="currentColor" />
      <ellipse cx="12" cy="14" rx="7.6" ry="6.5" fill="currentColor" />
      <circle cx="9.2" cy="12.8" r="1.2" fill="#FFFFFF" />
      <circle cx="14.8" cy="12.8" r="1.2" fill="#FFFFFF" />
      <ellipse cx="12" cy="15.8" rx="1.5" ry="1.05" fill="#F4A3AC" />
    </svg>
  );
}

export function FlameIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className || undefined} aria-hidden="true">
      <path d="M12.6 2.4c.5 3.1-1.6 5.1-2.8 6.8-.9 1.2-1.4 2.4-1.4 3.7 0 2.1 1.6 3.7 3.6 3.7 2.1 0 3.7-1.7 3.7-3.9 0-1.6-.8-3-1.8-4.2 2.8 1.2 5.3 4.2 5.3 7.8 0 4-3.2 7.2-7.2 7.2S4.8 20.3 4.8 16.3c0-4.4 3.2-7.8 5.2-10.2 1-1.2 2-2.4 2.6-3.7Z" />
    </svg>
  );
}
