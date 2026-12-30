import { useId, type CSSProperties } from 'react';
import type { MouseAccessory, MouseCompanion } from '../data/mice';

/**
 * Stacked playful MOUSE / DOKU logo mirroring Meowdoku's exact wordmark aesthetic:
 * - Mathematically symmetric around x = 150 inside viewBox="0 0 300 138"
 * - Rich warm cocoa rounded letters with subtle soft drop shadow
 * - Sculpted periwinkle mouse-ear open O in MOUSE
 * - Glossy amber-orange open O in DOKU + curling striped mouse tail with sparkle
 */
export function MousedokuLogo({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 300 138"
      className={className}
      role="img"
      aria-label="Mousedoku"
    >
      <defs>
        <filter id={`logo-sh-${uid}`} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="1.4" floodColor="#5C341B" floodOpacity="0.16" />
        </filter>
        <linearGradient id={`logo-cocoa-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#945D3A" />
          <stop offset="55%" stopColor="#845232" />
          <stop offset="100%" stopColor="#724325" />
        </linearGradient>
        <linearGradient id={`logo-peri-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#A5B8FF" />
          <stop offset="55%" stopColor="#8DA4F1" />
          <stop offset="100%" stopColor="#758CE0" />
        </linearGradient>
        <linearGradient id={`logo-amber-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#FFBC42" />
          <stop offset="55%" stopColor="#F4961C" />
          <stop offset="100%" stopColor="#DF7C09" />
        </linearGradient>
      </defs>

      <g filter={`url(#logo-sh-${uid})`}>
        {/* Top row: M [Periwinkle Mouse-O] U S E — tightly kerned & centered around x = 150 */}
        <g
          fill={`url(#logo-cocoa-${uid})`}
          fontFamily="var(--font-display)"
          fontWeight="700"
          fontSize="54"
          textAnchor="middle"
        >
          <g className="logo-glyph" style={{ '--glyph-idx': 0 } as CSSProperties}>
            <text x="65" y="54">M</text>
          </g>
          <g className="logo-glyph" style={{ '--glyph-idx': 2 } as CSSProperties}>
            <text x="169" y="54">U</text>
          </g>
          <g className="logo-glyph" style={{ '--glyph-idx': 3 } as CSSProperties}>
            <text x="206.5" y="54">S</text>
          </g>
          <g className="logo-glyph" style={{ '--glyph-idx': 4 } as CSSProperties}>
            <text x="241.5" y="54">E</text>
          </g>
        </g>

        {/* Sculpted Periwinkle Mouse-Ear Open O centered at x = 119.5 */}
        <g transform="translate(119.5, 34)">
          <g className="logo-glyph" style={{ '--glyph-idx': 1 } as CSSProperties}>
            <g className="logo-mouse-o">
              <circle cx="-16" cy="-19" r="10.2" fill={`url(#logo-peri-${uid})`} />
              <circle cx="16" cy="-19" r="10.2" fill={`url(#logo-peri-${uid})`} />
              <circle cx="-15.6" cy="-18.6" r="5.3" fill="#CBD7FF" />
              <circle cx="15.6" cy="-18.6" r="5.3" fill="#CBD7FF" />
              <path
                d="M-11 19 C-21 15, -23 5, -22 -4 C-20 -16, -11 -21.5, 0 -21.5 C11 -21.5, 20 -16, 22 -4 C23 5, 21 15, 11 19"
                fill="none"
                stroke={`url(#logo-peri-${uid})`}
                strokeWidth="10.4"
                strokeLinecap="round"
              />
              <path
                d="M-12 -18 C-5 -21.5, 5 -21.5, 12 -18"
                fill="none"
                stroke="#DCE5FF"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.72"
              />
            </g>
          </g>
        </g>

        {/* Bottom row: D [Amber-O] K U — tightly kerned & centered around x = 150 */}
        <g
          fill={`url(#logo-cocoa-${uid})`}
          fontFamily="var(--font-display)"
          fontWeight="700"
          fontSize="58"
          textAnchor="middle"
        >
          <g className="logo-glyph" style={{ '--glyph-idx': 5 } as CSSProperties}>
            <text x="78" y="110">D</text>
          </g>
          <g className="logo-glyph" style={{ '--glyph-idx': 7 } as CSSProperties}>
            <text x="181" y="110">K</text>
          </g>
          <g className="logo-glyph" style={{ '--glyph-idx': 8 } as CSSProperties}>
            <text x="222.5" y="110">U</text>
          </g>
        </g>

        {/* Glossy Amber-Orange Open O centered at x = 130 */}
        <g transform="translate(130, 89)">
          <g className="logo-glyph" style={{ '--glyph-idx': 6 } as CSSProperties}>
            <path
              d="M-11 20 C-21 16, -23 6, -22 -3 C-20 -16, -11 -22, 0 -22 C11 -22, 20 -16, 22 -3 C23 6, 21 16, 11 20"
              fill="none"
              stroke={`url(#logo-amber-${uid})`}
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M-12 -18 C-5 -22, 5 -22, 12 -18"
              fill="none"
              stroke="#FFE6A3"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.75"
            />
          </g>
        </g>

        {/* Playful curling striped mouse tail sweeping from K under DOKU */}
        <g className="logo-tail">
          <path
            d="M175 104 C172 122, 152 131, 129 126"
            fill="none"
            stroke={`url(#logo-cocoa-${uid})`}
            strokeWidth="8.6"
            strokeLinecap="round"
          />
          <path
            d="M161.5 119 L157.5 126 M148 123 L145.5 130"
            stroke="#FAF5F0"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* Subtle golden sparkle accent near tail tip */}
        <path
          className="logo-sparkle"
          d="M113 117 L114.7 121.6 L119.3 123.3 L114.7 125 L113 129.6 L111.3 125 L106.7 123.3 L111.3 121.6 Z"
          fill="#FFBA38"
        />
      </g>
    </svg>
  );
}

function HeroAccessoryOverlay({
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
      viewBox="0 0 394 512"
      className="mascot-accessory-overlay"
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
        <filter id={`hero-acc-sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#2A160B" floodOpacity="0.3" />
        </filter>
        <linearGradient id={`hero-gold-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#FFF19E" />
          <stop offset="50%" stopColor="#F8BF2F" />
          <stop offset="100%" stopColor="#C4780B" />
        </linearGradient>
        <linearGradient id={`hero-cream-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F3EAE0" />
          <stop offset="100%" stopColor="#DACCBF" />
        </linearGradient>
        <linearGradient id={`hero-leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A1E67E" />
          <stop offset="55%" stopColor="#58A852" />
          <stop offset="100%" stopColor="#326E32" />
        </linearGradient>
        <linearGradient id={`hero-lens-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#D4F0FF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <g filter={`url(#hero-acc-sh-${uid})`}>
        {accessory === 'crown' && (
          <g transform="translate(178, 22) rotate(13 55 45)">
            <path
              d="M12 72 L4 22 L34 42 L56 8 L78 42 L108 22 L100 72 C78 81, 34 81, 12 72 Z"
              fill={`url(#hero-gold-${uid})`}
              stroke="#8A5006"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M18 65 C38 72, 74 72, 94 65"
              fill="none"
              stroke="#FFF8CC"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx="4" cy="20" r="7" fill="#FFF3AD" stroke="#8A5006" strokeWidth="3" />
            <circle cx="56" cy="7" r="8.5" fill="#FFF3AD" stroke="#8A5006" strokeWidth="3" />
            <circle cx="108" cy="20" r="7" fill="#FFF3AD" stroke="#8A5006" strokeWidth="3" />
            <circle cx="56" cy="52" r="9" fill="#E64455" stroke="#FFF2C2" strokeWidth="3" />
            <circle cx="53.5" cy="49" r="3" fill="#FFFFFF" opacity="0.85" />
            <circle cx="30" cy="56" r="5" fill="#44B8F2" />
            <circle cx="82" cy="56" r="5" fill="#44B8F2" />
          </g>
        )}

        {accessory === 'bow' && (
          <g transform="translate(245, 76) rotate(28 40 28)">
            <path
              d="M40 28 C22 4, 0 8, 2 30 C4 50, 26 48, 40 33 Z"
              fill={accentColor}
              stroke="#7A2A1E"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path
              d="M40 28 C58 4, 80 8, 78 30 C76 50, 54 48, 40 33 Z"
              fill={accentColor}
              stroke="#7A2A1E"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <ellipse cx="18" cy="20" rx="8" ry="3.8" fill="#FFFFFF" opacity="0.42" transform="rotate(-14 18 20)" />
            <ellipse cx="62" cy="20" rx="8" ry="3.8" fill="#FFFFFF" opacity="0.42" transform="rotate(14 62 20)" />
            <circle cx="40" cy="30" r="11" fill="#FFE8DF" stroke="#7A2A1E" strokeWidth="4" />
            <circle cx="37" cy="27" r="3.4" fill="#FFFFFF" opacity="0.85" />
          </g>
        )}

        {accessory === 'glasses' && (
          <g transform="rotate(14.5 209 174)">
            <circle
              cx="162"
              cy="174"
              r="36"
              fill={`url(#hero-lens-${uid})`}
              stroke={accentColor}
              strokeWidth="7.5"
            />
            <circle
              cx="256"
              cy="174"
              r="36"
              fill={`url(#hero-lens-${uid})`}
              stroke={accentColor}
              strokeWidth="7.5"
            />
            <path
              d="M198 171 Q209 164 220 171"
              fill="none"
              stroke={accentColor}
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path d="M141 156 A22 22 0 0 1 157 148" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" opacity="0.78" />
            <path d="M235 156 A22 22 0 0 1 251 148" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" opacity="0.78" />
          </g>
        )}

        {accessory === 'leaf' && (
          <g transform="translate(214, 18) rotate(12 36 36)">
            <path
              d="M16 68 C12 32, 38 6, 74 12 C70 48, 46 68, 16 68 Z"
              fill={`url(#hero-leaf-${uid})`}
              stroke="#2C5E2A"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path d="M19 64 Q42 38 64 20" fill="none" stroke="#DCFBC8" strokeWidth="4.2" strokeLinecap="round" />
            <path
              d="M16 68 C0 54, -8 34, 6 22 C16 34, 19 52, 16 68 Z"
              fill="#7FD36E"
              stroke="#2C5E2A"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
          </g>
        )}

        {accessory === 'chef-hat' && (
          <g transform="translate(160, 2) rotate(13 70 48)">
            <path
              d="M28 74 C4 62, 6 28, 30 26 C36 6, 62 0, 74 12 C88 0, 114 8, 114 30 C136 34, 134 64, 108 74 Z"
              fill={`url(#hero-cream-${uid})`}
              stroke="#9C8A78"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path d="M40 34 C44 20, 58 16, 68 22" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" opacity="0.9" />
            <rect x="28" y="68" width="80" height="20" rx="8" fill="#EFE4D6" stroke="#9C8A78" strokeWidth="4.2" />
            <line x1="46" y1="71" x2="46" y2="85" stroke="#CBBBA8" strokeWidth="3.2" />
            <line x1="68" y1="71" x2="68" y2="85" stroke="#CBBBA8" strokeWidth="3.2" />
            <line x1="90" y1="71" x2="90" y2="85" stroke="#CBBBA8" strokeWidth="3.2" />
          </g>
        )}

        {accessory === 'beret' && (
          <g transform="translate(154, 24) rotate(8 78 36)">
            <path
              d="M14 58 C6 30, 38 12, 78 12 C122 12, 152 32, 142 56 C122 68, 36 68, 14 58 Z"
              fill={accentColor}
              stroke="#224143"
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <ellipse cx="66" cy="28" rx="34" ry="8" fill="#FFFFFF" opacity="0.26" />
            <path d="M78 12 Q84 0 94 4" fill="none" stroke="#224143" strokeWidth="6.5" strokeLinecap="round" />
          </g>
        )}

        {accessory === 'flower' && (
          <g transform="translate(254, 72) rotate(14 32 32)">
            <circle cx="32" cy="12" r="14" fill={accentColor} stroke="#9A6B10" strokeWidth="3.4" />
            <circle cx="51" cy="26" r="14" fill={accentColor} stroke="#9A6B10" strokeWidth="3.4" />
            <circle cx="44" cy="49" r="14" fill={accentColor} stroke="#9A6B10" strokeWidth="3.4" />
            <circle cx="20" cy="49" r="14" fill={accentColor} stroke="#9A6B10" strokeWidth="3.4" />
            <circle cx="13" cy="26" r="14" fill={accentColor} stroke="#9A6B10" strokeWidth="3.4" />
            <circle cx="32" cy="32" r="13" fill="#FFF4C2" stroke="#B67612" strokeWidth="3.4" />
            <circle cx="28" cy="28" r="4.2" fill="#FFFFFF" opacity="0.9" />
          </g>
        )}

        {accessory === 'star-pin' && (
          <g transform="translate(256, 72) rotate(18 32 32)">
            <polygon
              points="32,3 40.5,21 60.5,23.5 45.5,37.2 49.5,57 32,47.2 14.5,57 18.5,37.2 3.5,23.5 23.5,21"
              fill={`url(#hero-gold-${uid})`}
              stroke="#8B5608"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="28" cy="25" r="5" fill="#FFFFFF" opacity="0.82" />
          </g>
        )}

        {accessory === 'scarf' && (
          <g transform="translate(0, 6)">
            <path
              d="M126 244 Q192 276 254 252 L248 282 Q192 308 130 274 Z"
              fill={accentColor}
              stroke="#6B281E"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M142 260 Q192 286 240 266"
              fill="none"
              stroke="#FFE3D6"
              strokeWidth="4.5"
              strokeDasharray="11 10"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M204 274 L234 268 L244 334 L212 340 Z"
              fill={accentColor}
              stroke="#6B281E"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <line x1="216" y1="324" x2="238" y2="320" stroke="#FFE3D6" strokeWidth="4.5" strokeLinecap="round" opacity="0.82" />
          </g>
        )}

        {accessory === 'bandana' && (
          <g transform="translate(0, 8)">
            <path
              d="M128 244 Q192 266 252 252 L190 326 Z"
              fill={accentColor}
              stroke="#1E4B3C"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M156 262 Q192 276 226 266"
              fill="none"
              stroke="#D8F5EA"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.75"
            />
            <circle cx="190" cy="292" r="5.5" fill="#D8F5EA" opacity="0.82" />
          </g>
        )}

        {accessory === 'cheese-crumb' && (
          <g transform="translate(152, 268) rotate(-6 42 32)">
            <path
              d="M6 48 L44 6 C64 12, 80 26, 84 46 L84 56 C84 60, 80 63, 75 63 L14 63 C8 63, 4 57, 6 48 Z"
              fill={`url(#hero-gold-${uid})`}
              stroke="#8F5408"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <circle cx="42" cy="36" r="7.5" fill="#C97D0C" opacity="0.8" />
            <circle cx="62" cy="45" r="5.5" fill="#C97D0C" opacity="0.8" />
            <circle cx="28" cy="49" r="4.5" fill="#B56C08" opacity="0.75" />
            <path d="M16 42 L42 15" stroke="#FFF8CC" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
          </g>
        )}
      </g>
    </svg>
  );
}

/**
 * Pixar 3D standing plush mouse mascot for the Home Screen centerpiece.
 */
export function StandingMouseMascot({
  mouse,
  className = '',
}: {
  mouse: MouseCompanion;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const classes = ['mascot-3d-stage', className].filter(Boolean).join(' ');

  return (
    <span
      className={classes}
      style={{
        position: 'relative',
        display: 'inline-block',
        aspectRatio: '394 / 512',
        lineHeight: 0,
      }}
      aria-hidden="true"
    >
      {/* Grounded soft oval floor shadow */}
      <span className="mascot-floor-shadow" />
      <img
        src="./art/mouse-hero.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="mascot-3d-img"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          userSelect: 'none',
          filter:
            mouse.spriteFilter === 'none'
              ? 'drop-shadow(0 6px 12px rgba(72, 44, 24, 0.16))'
              : `${mouse.spriteFilter} drop-shadow(0 6px 12px rgba(72, 44, 24, 0.16))`,
        }}
      />
      <HeroAccessoryOverlay
        accessory={mouse.accessory}
        accentColor={mouse.accentColor}
        uid={uid}
      />
    </span>
  );
}

/**
 * Adorable Pixar 3D mouse peeking flush over the top edge of the rules bar during gameplay.
 */
export function PeekingMouseMascot({
  mouse,
  mood = 'idle',
}: {
  mouse: MouseCompanion;
  mood?: 'idle' | 'happy' | 'oops';
}) {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      className={`peeking-mouse peeking-mouse--${mood} peeking-mouse-3d`}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '320 / 284',
        lineHeight: 0,
      }}
      aria-hidden="true"
    >
      <img
        src="./art/mouse-peek.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="peeking-mouse-img"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          objectPosition: 'bottom center',
          display: 'block',
          userSelect: 'none',
          filter:
            mouse.spriteFilter === 'none'
              ? 'drop-shadow(0 2px 4px rgba(68, 42, 24, 0.2))'
              : `${mouse.spriteFilter} drop-shadow(0 2px 4px rgba(68, 42, 24, 0.2))`,
        }}
      />

      {mood === 'happy' && (
        <svg
          viewBox="0 0 100 90"
          className="peeking-mouse-accent peeking-mouse-accent--happy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <path
            d="M10 4 L12 10 L18 12 L12 14 L10 20 L8 14 L2 12 L8 10 Z"
            fill="#FFC83D"
            stroke="#D9820B"
            strokeWidth="0.9"
          />
          <path
            d="M90 0 L91.8 5 L96.8 6.8 L91.8 8.6 L90 13.6 L88.2 8.6 L83.2 6.8 L88.2 5 Z"
            fill="#FFE169"
            stroke="#D9820B"
            strokeWidth="0.8"
          />
          <circle cx="50" cy="-2" r="2.6" fill="#FFAA2B" />
        </svg>
      )}

      {mood === 'oops' && (
        <svg
          viewBox="0 0 100 90"
          className="peeking-mouse-accent peeking-mouse-accent--oops"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`peek-sweat-${uid}`} x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor="#D6F4FF" />
              <stop offset="55%" stopColor="#5ECBFF" />
              <stop offset="100%" stopColor="#1D95E0" />
            </linearGradient>
          </defs>
          <path
            d="M84 12 C84 12, 92 24, 92 29 C92 34, 88.5 37.5, 84 37.5 C79.5 37.5, 76 34, 76 29 C76 24, 84 12, 84 12 Z"
            fill={`url(#peek-sweat-${uid})`}
            stroke="#1674B8"
            strokeWidth="1.4"
          />
          <ellipse cx="81.6" cy="27.5" rx="1.8" ry="3.4" fill="#FFFFFF" opacity="0.82" transform="rotate(-14 81.6 27.5)" />
        </svg>
      )}
    </div>
  );
}

/**
 * Region status icon in the docked white tab above the board:
 * - Unsolved: plump softly-shaded rounded mouse-head silhouette in the region's color
 * - Solved: crisp Pixar 3D mouse face with a vivid colored region dot badge + white ring
 */
export function RegionProgressMouse({
  color,
  solved,
  mouse,
}: {
  color: string;
  solved: boolean;
  mouse: MouseCompanion;
}) {
  const uid = useId().replace(/:/g, '');

  if (!solved) {
    return (
      <svg viewBox="0 0 34 30" className="region-dot-icon" aria-hidden="true">
        <defs>
          <linearGradient id={`reg-sheen-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#2A160B" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <g>
          <circle cx="8" cy="9.5" r="6.4" fill={color} />
          <circle cx="26" cy="9.5" r="6.4" fill={color} />
          <ellipse cx="17" cy="18.2" rx="11.6" ry="9.6" fill={color} />
          {/* Soft 3D top sheen + bottom depth */}
          <circle cx="8" cy="9.5" r="6.4" fill={`url(#reg-sheen-${uid})`} />
          <circle cx="26" cy="9.5" r="6.4" fill={`url(#reg-sheen-${uid})`} />
          <ellipse cx="17" cy="18.2" rx="11.6" ry="9.6" fill={`url(#reg-sheen-${uid})`} />
          {/* Subtle specular top rim glints */}
          <ellipse cx="7.2" cy="6.6" rx="2.6" ry="1.3" fill="#FFFFFF" opacity="0.34" transform="rotate(-16 7.2 6.6)" />
          <ellipse cx="26.8" cy="6.6" rx="2.6" ry="1.3" fill="#FFFFFF" opacity="0.34" transform="rotate(16 26.8 6.6)" />
          <ellipse cx="17" cy="11.8" rx="4.8" ry="1.6" fill="#FFFFFF" opacity="0.26" />
        </g>
      </svg>
    );
  }

  return (
    <span
      className="region-dot-icon region-dot-icon--solved region-dot-3d"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        aspectRatio: '34 / 30',
        lineHeight: 0,
      }}
      aria-hidden="true"
    >
      <img
        src="./art/mouse-tile.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="region-dot-img"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          userSelect: 'none',
          filter:
            mouse.spriteFilter === 'none'
              ? 'drop-shadow(0 1px 1.5px rgba(48, 28, 16, 0.24))'
              : `${mouse.spriteFilter} drop-shadow(0 1px 1.5px rgba(48, 28, 16, 0.24))`,
        }}
      />
      <span
        className="region-dot-badge"
        style={{
          position: 'absolute',
          right: '-1px',
          bottom: '-1px',
          width: '38%',
          height: '42%',
          borderRadius: '50%',
          backgroundColor: color,
          border: '1.8px solid #FFFFFF',
          boxShadow: '0 1px 2px rgba(42, 24, 14, 0.28)',
          pointerEvents: 'none',
        }}
      />
    </span>
  );
}

/**
 * Crisp 3x3 visual rule diagrams matching Meowdoku's 3-column rules card.
 */
export function RuleDiagramSvg({ kind }: { kind: 'color' | 'line' | 'touch' }) {
  const cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ r, c })));
  return (
    <svg viewBox="0 0 36 36" className="rule-mini-grid" aria-hidden="true">
      {cells.map(({ r, c }) => {
        const x = 1.5 + c * 11.5;
        const y = 1.5 + r * 11.5;
        let active = false;
        let mark: 'none' | 'x' | 'mouse' = 'none';

        if (kind === 'color') {
          active = r === 0 || (r === 1 && c <= 1) || (r === 2 && c === 0);
          if (r === 1 && c === 1) mark = 'mouse';
          else if (active) mark = 'x';
        } else if (kind === 'line') {
          active = r === 0 || c === 1;
          if (r === 0 && c === 1) mark = 'mouse';
          else if (active) mark = 'x';
        } else {
          active = true;
          mark = r === 1 && c === 1 ? 'mouse' : 'x';
        }

        const fill = active ? '#9E6848' : '#E3D2C4';

        return (
          <g key={`${r}-${c}`}>
            <rect x={x} y={y} width="10" height="10" rx="2.4" fill={fill} />
            {active && (
              <rect
                x={x + 0.8}
                y={y + 0.7}
                width="8.4"
                height="2"
                rx="1"
                fill="#FFFFFF"
                opacity="0.16"
              />
            )}
            {mark === 'x' && (
              <path
                d={`M${x + 2.7} ${y + 2.7} L${x + 7.3} ${y + 7.3} M${x + 7.3} ${y + 2.7} L${x + 2.7} ${y + 7.3}`}
                stroke="#FFFFFF"
                strokeWidth="1.95"
                strokeLinecap="round"
              />
            )}
            {mark === 'mouse' && (
              <g>
                <circle cx={x + 2.4} cy={y + 3.2} r="2.05" fill="#FFFDFB" />
                <circle cx={x + 2.4} cy={y + 3.3} r="1.05" fill="#F2B1B4" />
                <circle cx={x + 7.6} cy={y + 3.2} r="2.05" fill="#FFFDFB" />
                <circle cx={x + 7.6} cy={y + 3.3} r="1.05" fill="#F2B1B4" />
                <ellipse cx={x + 5} cy={y + 6.1} rx="3.3" ry="2.8" fill="#FFFDFB" />
                <circle cx={x + 3.85} cy={y + 5.5} r="0.82" fill="#2F1E14" />
                <circle cx={x + 6.15} cy={y + 5.5} r="0.82" fill="#2F1E14" />
                <ellipse cx={x + 5} cy={y + 6.8} rx="0.85" ry="0.58" fill="#E6828E" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Glossy 3D-shaded 2-1-3 podium icon matching Meowdoku's Home Screen League badge.
 */
export function PodiumBadgeSvg() {
  const uid = useId().replace(/:/g, '');

  return (
    <svg viewBox="0 0 68 50" width="58" height="43" aria-hidden="true">
      <defs>
        <filter id={`pod-sh-${uid}`} x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#6E441E" floodOpacity="0.22" />
        </filter>
        <linearGradient id={`pod-arch-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB942" />
          <stop offset="100%" stopColor="#E68214" />
        </linearGradient>
        <linearGradient id={`pod-b2-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8C2FF" />
          <stop offset="55%" stopColor="#94A1F2" />
          <stop offset="100%" stopColor="#7784DC" />
        </linearGradient>
        <linearGradient id={`pod-b1-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE675" />
          <stop offset="52%" stopColor="#FCCB38" />
          <stop offset="100%" stopColor="#EAA212" />
        </linearGradient>
        <linearGradient id={`pod-b3-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB35C" />
          <stop offset="55%" stopColor="#F29434" />
          <stop offset="100%" stopColor="#D97316" />
        </linearGradient>
        <clipPath id={`pod-b1-clip-${uid}`}>
          <rect x="22.5" y="10" width="23" height="35" rx="6" />
        </clipPath>
        <linearGradient id={`pod-sheen-grad-${uid}`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="38%" stopColor="#FFFCE0" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="62%" stopColor="#FFF8C4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g filter={`url(#pod-sh-${uid})`}>
        {/* Golden arch halo */}
        <path
          d="M11 29 A23 23 0 0 1 57 29"
          fill="none"
          stroke={`url(#pod-arch-${uid})`}
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <path
          d="M15 24 A20 20 0 0 1 53 24"
          fill="none"
          stroke="#FFE69E"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* #2 Left lavender block */}
        <rect x="4" y="21" width="19.5" height="24" rx="5.5" fill={`url(#pod-b2-${uid})`} />
        <rect x="6" y="22.5" width="15.5" height="4" rx="2" fill="#FFFFFF" opacity="0.34" />
        <path d="M5.5 41.5 Q13.8 44 22 41.5" fill="none" stroke="#616EC4" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />

        {/* #3 Right tangerine block */}
        <rect x="44.5" y="23" width="19.5" height="22" rx="5.5" fill={`url(#pod-b3-${uid})`} />
        <rect x="46.5" y="24.5" width="15.5" height="3.8" rx="1.9" fill="#FFFFFF" opacity="0.32" />
        <path d="M46 41.5 Q54.2 44 62.5 41.5" fill="none" stroke="#BA5B0A" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />

        {/* #1 Center tall golden block (on top for crisp overlap) */}
        <rect x="22.5" y="10" width="23" height="35" rx="6" fill={`url(#pod-b1-${uid})`} />
        <rect x="25" y="11.8" width="18" height="4.8" rx="2.4" fill="#FFFFFF" opacity="0.46" />
        <path d="M24.5 41.5 Q34 44.5 43.5 41.5" fill="none" stroke="#C98008" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

        {/* Diagonal golden shimmer highlight sweep clipped cleanly to #1 block */}
        <g clipPath={`url(#pod-b1-clip-${uid})`}>
          <g className="podium-sheen">
            <polygon points="18,6 30,6 21,49 9,49" fill={`url(#pod-sheen-grad-${uid})`} />
          </g>
        </g>

        {/* Bold crisp numbers with subtle shadow */}
        <g fontFamily="var(--font-display)" fontWeight="800" textAnchor="middle">
          <text x="13.8" y="38.2" fill="rgba(68, 76, 148, 0.35)" fontSize="14">2</text>
          <text x="13.8" y="37" fill="#FFFFFF" fontSize="14">2</text>

          <text x="34" y="33.4" fill="rgba(166, 98, 6, 0.35)" fontSize="17">1</text>
          <text x="34" y="32" fill="#FFFFFF" fontSize="17">1</text>

          <text x="54.2" y="39.2" fill="rgba(156, 74, 8, 0.35)" fontSize="14">3</text>
          <text x="54.2" y="38" fill="#FFFFFF" fontSize="14">3</text>
        </g>

        {/* Tiny glossy sparkles */}
        <path
          className="podium-sparkle"
          d="M19.5 39 L20.4 41.2 L22.6 42.1 L20.4 43 L19.5 45.2 L18.6 43 L16.4 42.1 L18.6 41.2 Z"
          fill="#FFFFFF"
          opacity="0.92"
        />
        <path
          className="podium-sparkle"
          d="M51 9 L51.9 11.2 L54.1 12.1 L51.9 13 L51 15.2 L50.1 13 L47.9 12.1 L50.1 11.2 Z"
          fill="#FFE26A"
        />
      </g>
    </svg>
  );
}

/**
 * The 4 glossy circular helper button icons matching Meowdoku's bottom bar:
 * 1. HelperRevealIcon: Pixar 3D winking laughing mouse head
 * 2. HelperBulbIcon: Pixar 3D glowing yellow lightbulb with purple base
 * 3. HelperSweepIcon: Studio-glossy 3D feather-duster broom with golden stars
 * 4. HelperUndoIcon: Studio-glossy 3D plump sky-blue curved Undo arrow
 */
export function HelperRevealIcon({ mouse }: { mouse: MouseCompanion }) {
  return (
    <img
      src="./art/mouse-reveal.webp"
      alt=""
      width={40}
      height={36}
      draggable={false}
      decoding="async"
      className="helper-icon-img helper-icon-img--reveal"
      style={{
        width: 40,
        height: 36,
        objectFit: 'contain',
        display: 'block',
        userSelect: 'none',
        filter:
          mouse.spriteFilter === 'none'
            ? 'drop-shadow(0 2px 3px rgba(56, 34, 18, 0.22))'
            : `${mouse.spriteFilter} drop-shadow(0 2px 3px rgba(56, 34, 18, 0.22))`,
      }}
      aria-hidden="true"
    />
  );
}

export function HelperBulbIcon() {
  return (
    <img
      src="./art/toolbar-bulb.webp"
      alt=""
      width={36}
      height={38}
      draggable={false}
      decoding="async"
      className="helper-icon-img helper-icon-img--bulb"
      style={{
        width: 36,
        height: 38,
        objectFit: 'contain',
        display: 'block',
        userSelect: 'none',
        filter: 'drop-shadow(0 2px 4px rgba(218, 142, 16, 0.3))',
      }}
      aria-hidden="true"
    />
  );
}

export function HelperSweepIcon() {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 48 48"
      width="38"
      height="38"
      className="helper-icon-svg helper-icon-svg--sweep"
      aria-hidden="true"
    >
      <defs>
        <filter id={`sw-sh-${uid}`} x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#5C3412" floodOpacity="0.24" />
        </filter>
        <linearGradient id={`sw-wood-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D6955A" />
          <stop offset="48%" stopColor="#A86534" />
          <stop offset="100%" stopColor="#77401C" />
        </linearGradient>
        <linearGradient id={`sw-collar-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF09C" />
          <stop offset="45%" stopColor="#F5B425" />
          <stop offset="100%" stopColor="#BD730B" />
        </linearGradient>
        <linearGradient id={`sw-bristle-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFE98A" />
          <stop offset="45%" stopColor="#FAB734" />
          <stop offset="85%" stopColor="#E68816" />
          <stop offset="100%" stopColor="#C7690A" />
        </linearGradient>
        <linearGradient id={`sw-bristle-hi-${uid}`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#FFF7C8" />
          <stop offset="100%" stopColor="#F8C246" />
        </linearGradient>
      </defs>

      <g filter={`url(#sw-sh-${uid})`}>
        {/* Turned wood handle */}
        <path
          d="M36.5 6.5 C38.3 4.8, 41.2 5.4, 41.5 7.8 C41.7 9.1, 41 10.2, 40 11.1 L28.4 22.6 L24.2 18.4 Z"
          fill={`url(#sw-wood-${uid})`}
          stroke="#6A3716"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Handle glossy highlight */}
        <path
          d="M37.4 7.7 L26.8 18.2"
          stroke="#F4C798"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Sculpted lush multi-layer broom bristles */}
        <path
          d="M20.2 19.6 C14.5 21.8, 9 26.8, 6.2 33.4 C5.7 34.6, 6.6 35.8, 7.8 35.6 C9.6 35.3, 11.2 36.2, 11.4 38 C11.6 39.2, 12.9 40, 14.1 39.4 C16 38.4, 17.8 39.4, 18.4 41.1 C18.9 42.3, 20.5 42.5, 21.5 41.6 C26.6 37.2, 29.8 31.8, 29.5 26.2 Z"
          fill={`url(#sw-bristle-${uid})`}
          stroke="#A85708"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Upper sunlit bristle layer */}
        <path
          d="M21 21 C16.5 23.2, 12 27.6, 9.5 32.8 C12.8 33.4, 16.5 32.2, 21.2 28.4 C24 26.1, 26 24.4, 27.2 23.2 Z"
          fill={`url(#sw-bristle-hi-${uid})`}
          opacity="0.88"
        />
        {/* Bristle texture grooves */}
        <path
          d="M22.2 24.4 C18.4 27.8, 14.5 32.2, 11.6 36.2 M25.2 26.2 C22.2 30.2, 18.8 34.4, 16 38.2 M27.2 28 C25 32.4, 22.8 36, 20.2 39.6"
          fill="none"
          stroke="#B86208"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Metallic gleaming golden collar */}
        <path
          d="M22.8 16.4 L31.2 24.8 C32.3 25.9, 32.3 27.6, 31.2 28.7 L29.4 30.5 C28.3 31.6, 26.6 31.6, 25.5 30.5 L17.1 22.1 C16 21, 16 19.3, 17.1 18.2 L18.9 16.4 C20 15.3, 21.7 15.3, 22.8 16.4 Z"
          fill={`url(#sw-collar-${uid})`}
          stroke="#9E5E06"
          strokeWidth="1.2"
        />
        <path
          d="M19.8 18.6 L28.4 27.2"
          stroke="#FFF8C8"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Two sparkling golden stars dancing beside the sweep */}
        <path
          d="M12.5 8.5 L14.1 12.6 L18.2 14.2 L14.1 15.8 L12.5 19.9 L10.9 15.8 L6.8 14.2 L10.9 12.6 Z"
          fill="#FFD44D"
          stroke="#D67F0B"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M36.8 31.2 L38 34.2 L41 35.4 L38 36.6 L36.8 39.6 L35.6 36.6 L32.6 35.4 L35.6 34.2 Z"
          fill="#FFE478"
          stroke="#D67F0B"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function HelperUndoIcon() {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 48 48"
      width="37"
      height="37"
      className="helper-icon-svg helper-icon-svg--undo"
      aria-hidden="true"
    >
      <defs>
        <filter id={`undo-sh-${uid}`} x="-16%" y="-16%" width="132%" height="136%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="1.8" floodColor="#0D639E" floodOpacity="0.28" />
        </filter>
        <linearGradient id={`undo-body-${uid}`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#6EE3FF" />
          <stop offset="38%" stopColor="#2DC0F7" />
          <stop offset="78%" stopColor="#129AE3" />
          <stop offset="100%" stopColor="#0C7BC4" />
        </linearGradient>
        <linearGradient id={`undo-rim-${uid}`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#B8F0FF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g filter={`url(#undo-sh-${uid})`}>
        {/* Subtle 3D bottom lip for Pixar plush depth */}
        <path
          d="M21.2 12.2 C20.2 10.7, 18.2 10.6, 16.7 11.7 L8.6 18.2 C7.2 19.3, 7.2 21.5, 8.6 22.6 L16.7 29.1 C18.2 30.2, 20.2 30.1, 21.2 28.6 C21.8 27.8, 22 26.8, 22 25.5 C26.8 25.3, 30.6 27.2, 30.8 30.7 C30.9 32.7, 29.5 34.4, 28.5 35.6 C27.2 37.1, 27.6 39.4, 29.4 40.2 C30.9 40.9, 32.8 40.4, 34.3 39.1 C38.4 35.6, 40.6 30.8, 39.8 25.4 C38.7 18.2, 31.8 14.2, 22 14.5 C22 13.5, 21.7 12.8, 21.2 12.2 Z"
          fill="#0B6EAD"
          transform="translate(0, 1.8)"
        />

        {/* Main glossy sky-blue plump curved Undo arrow matching photo-2.png */}
        <path
          d="M21.2 11.6 C20.2 10.1, 18.2 10, 16.7 11.1 L8.6 17.6 C7.2 18.7, 7.2 20.9, 8.6 22 L16.7 28.5 C18.2 29.6, 20.2 29.5, 21.2 28 C21.8 27.2, 22 26.2, 22 24.9 C26.8 24.7, 30.6 26.6, 30.8 30.1 C30.9 32.1, 29.5 33.8, 28.5 35 C27.2 36.5, 27.6 38.8, 29.4 39.6 C30.9 40.3, 32.8 39.8, 34.3 38.5 C38.4 35, 40.6 30.2, 39.8 24.8 C38.7 17.6, 31.8 13.6, 22 13.9 C22 12.9, 21.7 12.2, 21.2 11.6 Z"
          fill={`url(#undo-body-${uid})`}
          stroke="#1384C9"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Glossy white specular top sheen along curve & arrowhead */}
        <path
          d="M11.6 18.8 L18.2 13.6 M23 16.8 C30.4 16.6, 35.6 19.6, 36.8 25.2"
          fill="none"
          stroke={`url(#undo-rim-${uid})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="33.4" cy="35.6" r="1.6" fill="#A6ECFF" opacity="0.65" />
      </g>
    </svg>
  );
}
