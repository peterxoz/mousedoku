import type { MouseCompanion } from '../data/mice';

interface MouseSvgProps {
  mouse: MouseCompanion;
  className?: string;
  draft?: boolean;
  celebrate?: boolean;
  justPlaced?: boolean;
}

export function MouseSvg({
  mouse,
  className = '',
  draft = false,
  celebrate = false,
  justPlaced = false,
}: MouseSvgProps) {
  const classes = [
    'mouse-svg',
    draft ? 'mouse-svg--draft' : '',
    celebrate ? 'mouse-svg--celebrate' : '',
    justPlaced ? 'mouse-svg--pop' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 64 64"
      className={classes}
      aria-hidden="true"
      focusable="false"
    >
      {/* Subtle grounded shadow */}
      {!draft && (
        <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(58, 38, 22, 0.18)" />
      )}

      {/* Curly tail peeking from the right */}
      <path
        d="M47 48 C56 49, 59 41, 54 37 C51 35, 49 38, 52 40"
        fill="none"
        stroke={mouse.earInner}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M47 48 C56 49, 59 41, 54 37 C51 35, 49 38, 52 40"
        fill="none"
        stroke="#4A3628"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Left & Right round ears */}
      <g className="mouse-ears">
        <circle cx="17.5" cy="21" r="11.5" fill={mouse.furColor} stroke="#3F2D20" strokeWidth="2.3" />
        <circle cx="17.5" cy="21.5" r="6.8" fill={mouse.earInner} />

        <circle cx="46.5" cy="21" r="11.5" fill={mouse.furColor} stroke="#3F2D20" strokeWidth="2.3" />
        <circle cx="46.5" cy="21.5" r="6.8" fill={mouse.earInner} />
      </g>

      {/* Cozy plump head/body */}
      <path
        d="M14 40 C14 25, 22 18, 32 18 C42 18, 50 25, 50 40 C50 50, 42 55, 32 55 C22 55, 14 50, 14 40 Z"
        fill={mouse.furColor}
        stroke="#3F2D20"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />

      {/* Soft belly / chin highlight */}
      <ellipse cx="32" cy="46.5" rx="11" ry="6.2" fill={mouse.furShade} opacity="0.28" />

      {/* Forehead subtle tuft */}
      <path
        d="M29 19 Q32 15 34.5 19"
        fill={mouse.furColor}
        stroke="#3F2D20"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Rosy cheeks */}
      <ellipse cx="21.5" cy="39.5" rx="3.4" ry="2.2" fill={mouse.cheekColor} opacity="0.72" />
      <ellipse cx="42.5" cy="39.5" rx="3.4" ry="2.2" fill={mouse.cheekColor} opacity="0.72" />

      {/* Expressive glossy eyes */}
      <g className="mouse-eyes">
        <circle cx="24.5" cy="33.5" r="3.1" fill="#2C2017" />
        <circle cx="25.5" cy="32.4" r="1.15" fill="#FFFFFF" />
        <circle cx="39.5" cy="33.5" r="3.1" fill="#2C2017" />
        <circle cx="40.5" cy="32.4" r="1.15" fill="#FFFFFF" />
      </g>

      {/* Cute pink nose & smile */}
      <ellipse cx="32" cy="39" rx="3.4" ry="2.5" fill={mouse.noseColor} stroke="#3F2D20" strokeWidth="1.4" />
      <path
        d="M28.8 43.2 Q32 45.6 35.2 43.2"
        fill="none"
        stroke="#3F2D20"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Whiskers */}
      <g stroke="#3F2D20" strokeWidth="1.45" strokeLinecap="round" opacity="0.78">
        <line x1="18" y1="38" x2="7.5" y2="35.5" />
        <line x1="17.5" y1="41" x2="7" y2="41.5" />
        <line x1="46" y1="38" x2="56.5" y2="35.5" />
        <line x1="46.5" y1="41" x2="57" y2="41.5" />
      </g>

      {/* Little tucked paws */}
      <ellipse cx="24" cy="53" rx="4.2" ry="2.6" fill={mouse.earInner} stroke="#3F2D20" strokeWidth="1.7" />
      <ellipse cx="40" cy="53" rx="4.2" ry="2.6" fill={mouse.earInner} stroke="#3F2D20" strokeWidth="1.7" />

      {/* Companion signature accessory */}
      {mouse.accessory === 'cheese-crumb' && (
        <g transform="translate(26 45)">
          <polygon points="0,7 6,0 12,7" fill="#F8C846" stroke="#3F2D20" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="6" cy="4.6" r="1.1" fill="#D99624" />
        </g>
      )}

      {mouse.accessory === 'bow' && (
        <g transform="translate(38 11)">
          <ellipse cx="4" cy="6" rx="4.5" ry="3.2" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.5" />
          <ellipse cx="12" cy="6" rx="4.5" ry="3.2" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.5" />
          <circle cx="8" cy="6" r="2.2" fill="#FFF3E0" stroke="#3F2D20" strokeWidth="1.3" />
        </g>
      )}

      {mouse.accessory === 'chef-hat' && (
        <g transform="translate(20 3)">
          <path
            d="M4 15 C1 10, 4 5, 8.5 6 C10 2, 16 2, 17.5 6 C22 5, 25 10, 22 15 Z"
            fill="#FFFDF9"
            stroke="#3F2D20"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <rect x="5" y="14" width="16" height="4" rx="1.5" fill="#F2E7D8" stroke="#3F2D20" strokeWidth="1.5" />
        </g>
      )}

      {mouse.accessory === 'leaf' && (
        <g transform="translate(29 6)">
          <path
            d="M3 12 C2 5, 8 1, 13 3 C12 9, 8 12, 3 12 Z"
            fill={mouse.accentColor}
            stroke="#3F2D20"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M3 12 L10 5" stroke="#3F2D20" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {mouse.accessory === 'glasses' && (
        <g fill="rgba(255,255,255,0.22)" stroke={mouse.accentColor} strokeWidth="1.9">
          <circle cx="24.5" cy="33.5" r="5.4" />
          <circle cx="39.5" cy="33.5" r="5.4" />
          <line x1="29.9" y1="33.5" x2="34.1" y2="33.5" />
        </g>
      )}

      {mouse.accessory === 'scarf' && (
        <g>
          <path
            d="M17 47 Q32 53 47 47 L45 53 Q32 58 19 53 Z"
            fill={mouse.accentColor}
            stroke="#3F2D20"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M37 51 L41 59 L35 59 L33 52 Z"
            fill={mouse.accentColor}
            stroke="#3F2D20"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      )}

      {mouse.accessory === 'beret' && (
        <g transform="translate(18 7)">
          <ellipse cx="14" cy="11" rx="12" ry="5.5" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.7" />
          <path d="M14 5.5 L16 2.5" stroke="#3F2D20" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {mouse.accessory === 'flower' && (
        <g transform="translate(41 11)">
          <circle cx="6" cy="2" r="2.7" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.1" />
          <circle cx="10" cy="5.5" r="2.7" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.1" />
          <circle cx="8" cy="10" r="2.7" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.1" />
          <circle cx="3.5" cy="9.5" r="2.7" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.1" />
          <circle cx="2" cy="5" r="2.7" fill={mouse.accentColor} stroke="#3F2D20" strokeWidth="1.1" />
          <circle cx="6" cy="6.2" r="2.4" fill="#FFF7D6" stroke="#3F2D20" strokeWidth="1.1" />
        </g>
      )}

      {mouse.accessory === 'bandana' && (
        <polygon
          points="19,48 45,48 32,58"
          fill={mouse.accentColor}
          stroke="#3F2D20"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}

      {mouse.accessory === 'star-pin' && (
        <polygon
          points="44,12 45.7,15.6 49.6,16.1 46.7,18.8 47.5,22.7 44,20.8 40.5,22.7 41.3,18.8 38.4,16.1 42.3,15.6"
          fill={mouse.accentColor}
          stroke="#3F2D20"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      )}

      {mouse.accessory === 'crown' && (
        <g transform="translate(21 4)">
          <polygon
            points="2,14 4,4 9,9 11,2 13,9 18,4 20,14"
            fill={mouse.accentColor}
            stroke="#3F2D20"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="11" cy="10.5" r="1.4" fill="#E05A5A" />
        </g>
      )}
    </svg>
  );
}
