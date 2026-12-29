import { useId } from 'react';
import type { MouseAccessory, MouseCompanion } from '../data/mice';

interface MouseSvgProps {
  mouse: MouseCompanion;
  className?: string;
  draft?: boolean;
  celebrate?: boolean;
  justPlaced?: boolean;
}

function TileAccessoryOverlay({
  accessory,
  accentColor,
  uid,
}: {
  accessory: MouseAccessory;
  accentColor: string;
  uid: string;
}) {
  if (accessory === 'none') return null;

  return (
    <svg
      viewBox="0 0 100 100"
      className="mouse-accessory-overlay"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
      }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={`acc-sh-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="1.8" stdDeviation="1.4" floodColor="#2A180D" floodOpacity="0.34" />
        </filter>
        <linearGradient id={`acc-gold-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#FFF099" />
          <stop offset="48%" stopColor="#F9C132" />
          <stop offset="100%" stopColor="#C97D0C" />
        </linearGradient>
        <linearGradient id={`acc-cream-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F4EBE0" />
          <stop offset="100%" stopColor="#DDD0C0" />
        </linearGradient>
        <linearGradient id={`acc-leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9BE27A" />
          <stop offset="55%" stopColor="#58A852" />
          <stop offset="100%" stopColor="#357434" />
        </linearGradient>
        <linearGradient id={`acc-lens-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#D6F0FF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <g filter={`url(#acc-sh-${uid})`}>
        {accessory === 'crown' && (
          <g transform="translate(31, 3)">
            <path
              d="M4 21 L2 7 L11 13 L19 3 L27 13 L36 7 L34 21 C26 23.5, 12 23.5, 4 21 Z"
              fill={`url(#acc-gold-${uid})`}
              stroke="#8F5408"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M6 19.2 C13 21, 25 21, 32 19.2"
              fill="none"
              stroke="#FFF6C4"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx="2" cy="6.5" r="2.2" fill="#FFF2A8" stroke="#9B5E0B" strokeWidth="1" />
            <circle cx="19" cy="2.6" r="2.6" fill="#FFF2A8" stroke="#9B5E0B" strokeWidth="1" />
            <circle cx="36" cy="6.5" r="2.2" fill="#FFF2A8" stroke="#9B5E0B" strokeWidth="1" />
            <circle cx="19" cy="15.5" r="2.6" fill="#E54858" stroke="#FFF2C2" strokeWidth="0.9" />
            <circle cx="18.3" cy="14.7" r="0.85" fill="#FFFFFF" opacity="0.85" />
            <circle cx="10.8" cy="16.8" r="1.5" fill="#46B8F0" />
            <circle cx="27.2" cy="16.8" r="1.5" fill="#46B8F0" />
          </g>
        )}

        {accessory === 'bow' && (
          <g transform="translate(56, 11) rotate(22 14 10)">
            <path
              d="M14 10 C8 2, 0 3, 1 11 C2 18, 9 17, 14 12 Z"
              fill={accentColor}
              stroke="#7A2A1E"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M14 10 C20 2, 28 3, 27 11 C26 18, 19 17, 14 12 Z"
              fill={accentColor}
              stroke="#7A2A1E"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <ellipse cx="6.5" cy="7.5" rx="2.6" ry="1.2" fill="#FFFFFF" opacity="0.45" transform="rotate(-15 6.5 7.5)" />
            <ellipse cx="21.5" cy="7.5" rx="2.6" ry="1.2" fill="#FFFFFF" opacity="0.45" transform="rotate(15 21.5 7.5)" />
            <circle cx="14" cy="10.8" r="3.6" fill="#FFE6DD" stroke="#7A2A1E" strokeWidth="1.4" />
            <circle cx="13.1" cy="9.7" r="1.1" fill="#FFFFFF" opacity="0.85" />
          </g>
        )}

        {accessory === 'chef-hat' && (
          <g transform="translate(27, -2)">
            <path
              d="M10 24 C2 20, 2 10, 10 9 C12 2, 21 0, 25 4 C29 0, 38 3, 38 10 C45 11, 45 21, 36 24 Z"
              fill={`url(#acc-cream-${uid})`}
              stroke="#9C8A78"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M14 11 C15 7, 20 5.5, 23 7.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.9"
            />
            <rect
              x="10"
              y="22"
              width="26"
              height="6.5"
              rx="2.6"
              fill="#EFE4D6"
              stroke="#9C8A78"
              strokeWidth="1.5"
            />
            <line x1="15" y1="22.8" x2="15" y2="27.8" stroke="#CBBBA8" strokeWidth="1.1" />
            <line x1="23" y1="22.8" x2="23" y2="27.8" stroke="#CBBBA8" strokeWidth="1.1" />
            <line x1="31" y1="22.8" x2="31" y2="27.8" stroke="#CBBBA8" strokeWidth="1.1" />
          </g>
        )}

        {accessory === 'leaf' && (
          <g transform="translate(46, 2)">
            <path
              d="M4 21 C3 10, 11 2, 22 4 C21 15, 14 21, 4 21 Z"
              fill={`url(#acc-leaf-${uid})`}
              stroke="#2C5E2A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M5 20 Q12 12 19 6.5" fill="none" stroke="#D9F9C4" strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M4 21 C-1 17, -4 11, 1 7 C4 11, 5 16, 4 21 Z"
              fill="#7ED16C"
              stroke="#2C5E2A"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </g>
        )}

        {accessory === 'glasses' && (
          <g>
            <circle
              cx="34.5"
              cy="55.5"
              r="12.4"
              fill={`url(#acc-lens-${uid})`}
              stroke={accentColor}
              strokeWidth="2.8"
            />
            <circle
              cx="65.5"
              cy="55.5"
              r="12.4"
              fill={`url(#acc-lens-${uid})`}
              stroke={accentColor}
              strokeWidth="2.8"
            />
            <path d="M46.9 54.8 Q50 52.5 53.1 54.8" fill="none" stroke={accentColor} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M27.5 49.5 A7 7 0 0 1 33 47" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
            <path d="M58.5 49.5 A7 7 0 0 1 64 47" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {accessory === 'scarf' && (
          <g>
            <path
              d="M23 78 Q50 88 77 78 L75 88 Q50 97 25 88 Z"
              fill={accentColor}
              stroke="#6B281E"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M29 83 Q50 91 71 83" fill="none" stroke="#FFE3D6" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" opacity="0.7" />
            <path
              d="M57 85 L67 84 L69 98 L58 99 Z"
              fill={accentColor}
              stroke="#6B281E"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="60" y1="95" x2="67" y2="94.5" stroke="#FFE3D6" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {accessory === 'beret' && (
          <g transform="translate(22, 4) rotate(-8 28 14)">
            <path
              d="M6 19 C3 10, 14 4, 28 4 C43 4, 53 10, 50 18 C44 22, 13 22, 6 19 Z"
              fill={accentColor}
              stroke="#244345"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <ellipse cx="24" cy="9.5" rx="11" ry="2.6" fill="#FFFFFF" opacity="0.28" />
            <path d="M28 4.2 Q30 0.5 33 1.5" fill="none" stroke="#244345" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {accessory === 'flower' && (
          <g transform="translate(61, 10)">
            <circle cx="10" cy="3.5" r="4.6" fill={accentColor} stroke="#9A6B10" strokeWidth="1.2" />
            <circle cx="16.5" cy="8.2" r="4.6" fill={accentColor} stroke="#9A6B10" strokeWidth="1.2" />
            <circle cx="14" cy="15.8" r="4.6" fill={accentColor} stroke="#9A6B10" strokeWidth="1.2" />
            <circle cx="6" cy="15.8" r="4.6" fill={accentColor} stroke="#9A6B10" strokeWidth="1.2" />
            <circle cx="3.5" cy="8.2" r="4.6" fill={accentColor} stroke="#9A6B10" strokeWidth="1.2" />
            <circle cx="10" cy="10.4" r="4.2" fill="#FFF4C2" stroke="#B67612" strokeWidth="1.2" />
            <circle cx="8.8" cy="9.2" r="1.3" fill="#FFFFFF" opacity="0.9" />
          </g>
        )}

        {accessory === 'bandana' && (
          <g>
            <path
              d="M25 80 Q50 86 75 80 L50 98 Z"
              fill={accentColor}
              stroke="#1E4B3C"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M36 84 Q50 88 64 84"
              fill="none"
              stroke="#D8F5EA"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.75"
            />
            <circle cx="50" cy="90" r="1.8" fill="#D8F5EA" opacity="0.8" />
          </g>
        )}

        {accessory === 'star-pin' && (
          <g transform="translate(60, 10) rotate(12 11 11)">
            <polygon
              points="11,1 13.9,7.1 20.6,7.9 15.6,12.5 16.9,19.1 11,15.8 5.1,19.1 6.4,12.5 1.4,7.9 8.1,7.1"
              fill={`url(#acc-gold-${uid})`}
              stroke="#8B5608"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="9.6" cy="8.6" r="1.7" fill="#FFFFFF" opacity="0.82" />
          </g>
        )}

        {accessory === 'cheese-crumb' && (
          <g transform="translate(36, 77)">
            <path
              d="M2 15 L14 2 C20 3.5, 25 7.5, 26 14 L26 17.5 C26 18.8, 24.8 19.5, 23.4 19.5 L4.2 19.5 C2.5 19.5, 1.4 17.8, 2 15 Z"
              fill={`url(#acc-gold-${uid})`}
              stroke="#8F5408"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="13" cy="11.2" r="2.3" fill="#C97D0C" opacity="0.8" />
            <circle cx="19.5" cy="14" r="1.7" fill="#C97D0C" opacity="0.8" />
            <circle cx="8.8" cy="15.2" r="1.4" fill="#B56C08" opacity="0.75" />
            <path d="M5 13 L13 5" stroke="#FFF7C8" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function MouseSvg({
  mouse,
  className = '',
  draft = false,
  celebrate = false,
  justPlaced = false,
}: MouseSvgProps) {
  const uid = useId().replace(/:/g, '');

  const classes = [
    'mouse-sprite-wrap',
    'mouse-svg',
    draft ? 'mouse-svg--draft' : '',
    celebrate ? 'mouse-svg--celebrate' : '',
    justPlaced ? 'mouse-svg--pop' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
      aria-hidden="true"
    >
      <img
        src="./art/mouse-tile.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="mouse-sprite-img"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          userSelect: 'none',
          filter: mouse.spriteFilter === 'none' ? undefined : mouse.spriteFilter,
        }}
      />
      <TileAccessoryOverlay
        accessory={mouse.accessory}
        accentColor={mouse.accentColor}
        uid={uid}
      />
    </span>
  );
}
