import type { MouseCompanion } from '../data/mice';

/**
 * Stacked playful MOUSE / DOKU logo mirroring Meowdoku's exact wordmark layout:
 * - Warm cocoa rounded letters
 * - Periwinkle mouse-head silhouette for the O in MOUSE
 * - Tangerine circle for the O in DOKU with a striped tail curling off the K
 */
export function MousedokuLogo({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 132"
      className={className}
      role="img"
      aria-label="Mousedoku"
    >
      {/* Top row: M [Mouse-O] U S E */}
      <g
        fill="#8A5634"
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="50"
        letterSpacing="1"
      >
        <text x="20" y="54">M</text>
        <text x="129" y="54">U</text>
        <text x="172" y="54">S</text>
        <text x="210" y="54">E</text>
      </g>

      {/* Periwinkle round-eared mouse-head O in MOUSE */}
      <g transform="translate(71, 6)">
        <circle cx="10" cy="12" r="10" fill="#8DA4F1" />
        <circle cx="42" cy="12" r="10" fill="#8DA4F1" />
        <circle cx="10" cy="12.5" r="5" fill="#B5C4F8" />
        <circle cx="42" cy="12.5" r="5" fill="#B5C4F8" />
        <path
          d="M15 48 C6 45, 4 36, 4 28 C4 16, 14 9, 26 9 C38 9, 48 16, 48 28 C48 36, 46 45, 37 48"
          fill="none"
          stroke="#8DA4F1"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </g>

      {/* Bottom row: D [Orange-O] K U + curling striped mouse tail */}
      <g
        fill="#8A5634"
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="54"
        letterSpacing="1"
      >
        <text x="56" y="108">D</text>
        <text x="163" y="108">K</text>
        <text x="206" y="108">U</text>
      </g>

      {/* Tangerine O in DOKU */}
      <path
        d="M118 107 C107 104, 102 95, 102 85 C102 72, 113 62, 127 62 C141 62, 152 72, 152 85 C152 95, 147 104, 136 107"
        fill="none"
        stroke="#F4961C"
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* Playful striped tail sweeping under DOKU */}
      <path
        d="M174 103 C170 120, 150 126, 132 121"
        fill="none"
        stroke="#8A5634"
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d="M161 117 L157 123 M149 120 L147 126"
        stroke="#FAF5F0"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Plush 3D-shaded standing mouse mascot for the Home Screen centerpiece.
 */
export function StandingMouseMascot({
  mouse,
  className = '',
}: {
  mouse: MouseCompanion;
  className?: string;
}) {
  const gradId = `fur-${mouse.id}`;
  const bellyId = `belly-${mouse.id}`;
  return (
    <svg viewBox="0 0 180 215" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor={mouse.furColor} />
          <stop offset="100%" stopColor={mouse.furShade} />
        </radialGradient>
        <radialGradient id={bellyId} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EFE6DD" />
        </radialGradient>
      </defs>

      {/* Soft floor shadow */}
      <ellipse cx="90" cy="198" rx="46" ry="9" fill="rgba(96, 66, 44, 0.14)" />

      {/* Plush curved tail behind body */}
      <path
        d="M64 166 C34 176, 26 150, 42 136 C50 129, 57 136, 51 143"
        fill="none"
        stroke={mouse.earInner}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M64 166 C34 176, 26 150, 42 136 C50 129, 57 136, 51 143"
        fill="none"
        stroke={mouse.furShade}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* Torso */}
      <path
        d="M54 148 C52 114, 66 96, 90 96 C114 96, 128 114, 126 148 C124 176, 112 188, 90 188 C68 188, 56 176, 54 148 Z"
        fill={`url(#${gradId})`}
      />
      {/* Cozy cream tummy */}
      <ellipse cx="91" cy="147" rx="22" ry="30" fill={`url(#${bellyId})`} />

      {/* Arms */}
      <path
        d="M59 116 C45 128, 44 146, 52 156 C57 161, 64 156, 63 148"
        fill={`url(#${gradId})`}
      />
      <ellipse cx="55" cy="153" rx="7" ry="6" fill="#FFFDF9" />

      <path
        d="M121 116 C135 128, 136 146, 128 156 C123 161, 116 156, 117 148"
        fill={`url(#${gradId})`}
      />
      <ellipse cx="125" cy="153" rx="7" ry="6" fill="#FFFDF9" />

      {/* Little standing feet */}
      <ellipse cx="73" cy="190" rx="14" ry="8" fill="#FFFDF9" stroke="rgba(74,54,40,0.12)" strokeWidth="1.5" />
      <ellipse cx="107" cy="190" rx="14" ry="8" fill="#FFFDF9" stroke="rgba(74,54,40,0.12)" strokeWidth="1.5" />

      {/* Curious tilted head */}
      <g className="mascot-head" transform="rotate(6 92 70)">
        {/* Big plush round mouse ears */}
        <g className="mascot-ear-left">
          <circle cx="52" cy="36" r="24" fill={`url(#${gradId})`} />
          <circle cx="53" cy="37" r="15" fill={mouse.earInner} />
        </g>
        <g className="mascot-ear-right">
          <circle cx="130" cy="36" r="24" fill={`url(#${gradId})`} />
          <circle cx="129" cy="37" r="15" fill={mouse.earInner} />
        </g>

        {/* Head silhouette */}
        <ellipse cx="91" cy="68" rx="45" ry="39" fill={`url(#${gradId})`} />

        {/* Soft white muzzle / cheeks */}
        <ellipse cx="91" cy="83" rx="28" ry="18" fill="#FFFDF9" />
        <ellipse cx="64" cy="80" rx="8" ry="5" fill={mouse.cheekColor} opacity="0.55" />
        <ellipse cx="118" cy="80" rx="8" ry="5" fill={mouse.cheekColor} opacity="0.55" />

        {/* Big expressive glossy eyes with natural blink */}
        <g className="mascot-eyes">
          <circle cx="72" cy="67" r="10.5" fill="#2A1B12" />
          <circle cx="72" cy="67" r="7.5" fill="#5A331C" />
          <circle cx="72" cy="67" r="5" fill="#1C120C" />
          <circle cx="75.5" cy="63" r="3" fill="#FFFFFF" />
          <circle cx="69" cy="70.5" r="1.4" fill="#FFFFFF" opacity="0.8" />

          <circle cx="110" cy="67" r="10.5" fill="#2A1B12" />
          <circle cx="110" cy="67" r="7.5" fill="#5A331C" />
          <circle cx="110" cy="67" r="5" fill="#1C120C" />
          <circle cx="113.5" cy="63" r="3" fill="#FFFFFF" />
          <circle cx="107" cy="70.5" r="1.4" fill="#FFFFFF" opacity="0.8" />
        </g>

        {/* Cute pink nose & gentle smile */}
        <ellipse cx="91" cy="77.5" rx="6" ry="4.3" fill={mouse.noseColor} />
        <ellipse cx="90" cy="76.3" rx="2" ry="1.1" fill="#FFFFFF" opacity="0.5" />
        <path
          d="M84 85 Q91 90 98 85"
          fill="none"
          stroke="#7A5648"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Delicate whiskers */}
        <g stroke="rgba(120, 96, 84, 0.55)" strokeWidth="1.6" strokeLinecap="round">
          <line x1="60" y1="78" x2="36" y2="74" />
          <line x1="59" y1="84" x2="35" y2="85" />
          <line x1="122" y1="78" x2="146" y2="74" />
          <line x1="123" y1="84" x2="147" y2="85" />
        </g>

        {/* Signature companion crown / accessory */}
        {mouse.accessory === 'crown' && (
          <polygon
            points="74,30 78,14 86,23 91,11 96,23 104,14 108,30"
            fill="#F6C445"
            stroke="#8C5835"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}
        {mouse.accessory === 'bow' && (
          <g transform="translate(103, 18)">
            <ellipse cx="5" cy="7" rx="6" ry="4.5" fill={mouse.accentColor} />
            <ellipse cx="17" cy="7" rx="6" ry="4.5" fill={mouse.accentColor} />
            <circle cx="11" cy="7" r="3" fill="#FFF4E6" />
          </g>
        )}
        {mouse.accessory === 'glasses' && (
          <g fill="rgba(255,255,255,0.22)" stroke="#5B4636" strokeWidth="2.5">
            <circle cx="72" cy="67" r="14" />
            <circle cx="110" cy="67" r="14" />
            <line x1="86" y1="67" x2="96" y2="67" />
          </g>
        )}
        {mouse.accessory === 'leaf' && (
          <path d="M90 29 C88 15, 102 8, 112 13 C109 24, 100 30, 90 29 Z" fill="#6EA86B" />
        )}
      </g>
    </svg>
  );
}

/**
 * Adorable mouse head peeking over the top edge of the rules bar during gameplay.
 */
export function PeekingMouseMascot({
  mouse,
  mood = 'idle',
}: {
  mouse: MouseCompanion;
  mood?: 'idle' | 'happy' | 'oops';
}) {
  return (
    <svg
      viewBox="0 0 76 54"
      className={`peeking-mouse peeking-mouse--${mood}`}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="13" fill={mouse.furColor} />
      <circle cx="18.5" cy="18.5" r="8" fill={mouse.earInner} />
      <circle cx="58" cy="18" r="13" fill={mouse.furColor} />
      <circle cx="57.5" cy="18.5" r="8" fill={mouse.earInner} />
      <path d="M13 54 C13 24, 24 14, 38 14 C52 14, 63 24, 63 54 Z" fill={mouse.furColor} />
      <ellipse cx="38" cy="45" rx="18" ry="11" fill="#FFFDF9" />
      <circle cx="28" cy="34" r="4.5" fill="#2A1B12" />
      <circle cx="29.5" cy="32.5" r="1.5" fill="#FFFFFF" />
      <circle cx="48" cy="34" r="4.5" fill="#2A1B12" />
      <circle cx="49.5" cy="32.5" r="1.5" fill="#FFFFFF" />
      <ellipse cx="38" cy="41.5" rx="3.8" ry="2.6" fill={mouse.noseColor} />
      <path
        d="M34 46.5 Q38 49.5 42 46.5"
        fill="none"
        stroke="#7A5648"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Tiny paws resting on the card rim */}
      <ellipse cx="19" cy="51" rx="6" ry="3.5" fill="#FFFDF9" stroke="rgba(90,62,44,0.16)" strokeWidth="1" />
      <ellipse cx="57" cy="51" rx="6" ry="3.5" fill="#FFFDF9" stroke="rgba(90,62,44,0.16)" strokeWidth="1" />
    </svg>
  );
}

/**
 * Region status icon in the docked white tab above the board:
 * - Unsolved: solid mouse-head silhouette in the region's exact color
 * - Solved: crisp full-color mouse face with a tiny colored region badge dot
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
  if (!solved) {
    return (
      <svg viewBox="0 0 32 28" className="region-dot-icon" aria-hidden="true">
        <circle cx="7.5" cy="8.5" r="6.2" fill={color} />
        <circle cx="24.5" cy="8.5" r="6.2" fill={color} />
        <ellipse cx="16" cy="17.5" rx="11.5" ry="9.5" fill={color} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 34 30" className="region-dot-icon region-dot-icon--solved" aria-hidden="true">
      <circle cx="7.5" cy="8.5" r="6.2" fill={mouse.furColor} stroke="#5B3D2C" strokeWidth="1.2" />
      <circle cx="7.8" cy="8.8" r="3.4" fill={mouse.earInner} />
      <circle cx="24.5" cy="8.5" r="6.2" fill={mouse.furColor} stroke="#5B3D2C" strokeWidth="1.2" />
      <circle cx="24.2" cy="8.8" r="3.4" fill={mouse.earInner} />
      <ellipse cx="16" cy="17.5" rx="11.2" ry="9.2" fill={mouse.furColor} stroke="#5B3D2C" strokeWidth="1.2" />
      <ellipse cx="16" cy="21" rx="6.5" ry="4.2" fill="#FFFDF9" />
      <circle cx="12" cy="16" r="1.8" fill="#2A1B12" />
      <circle cx="20" cy="16" r="1.8" fill="#2A1B12" />
      <ellipse cx="16" cy="19.8" rx="1.9" ry="1.3" fill={mouse.noseColor} />
      {/* Region color indicator dot in bottom-right */}
      <circle cx="27.5" cy="23.5" r="4.6" fill={color} stroke="#FFFFFF" strokeWidth="1.6" />
    </svg>
  );
}

/**
 * Tiny 3x3 visual rule diagrams matching Meowdoku's 3-column rules card.
 */
export function RuleDiagramSvg({ kind }: { kind: 'color' | 'line' | 'touch' }) {
  const cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ r, c })));
  return (
    <svg viewBox="0 0 36 36" className="rule-mini-grid" aria-hidden="true">
      {cells.map(({ r, c }) => {
        const x = 1.5 + c * 11.5;
        const y = 1.5 + r * 11.5;
        let fill = '#D8C5B8';
        let mark: 'none' | 'x' | 'mouse' = 'none';

        if (kind === 'color') {
          const inRegion = r === 0 || (r === 1 && c <= 1) || (r === 2 && c === 0);
          fill = inRegion ? '#A47153' : '#DFCDBE';
          if (r === 1 && c === 1) mark = 'mouse';
          else if (inRegion) mark = 'x';
        } else if (kind === 'line') {
          fill = r === 0 || c === 1 ? '#A47153' : '#DFCDBE';
          if (r === 0 && c === 1) mark = 'mouse';
          else if (r === 0 || c === 1) mark = 'x';
        } else {
          fill = '#A47153';
          mark = r === 1 && c === 1 ? 'mouse' : 'x';
        }

        return (
          <g key={`${r}-${c}`}>
            <rect x={x} y={y} width="10" height="10" rx="2.2" fill={fill} />
            {mark === 'x' && (
              <path
                d={`M${x + 2.8} ${y + 2.8} L${x + 7.2} ${y + 7.2} M${x + 7.2} ${y + 2.8} L${x + 2.8} ${y + 7.2}`}
                stroke="#FFFFFF"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            )}
            {mark === 'mouse' && (
              <g>
                <circle cx={x + 2.6} cy={y + 3.2} r="1.8" fill="#FFFFFF" />
                <circle cx={x + 7.4} cy={y + 3.2} r="1.8" fill="#FFFFFF" />
                <circle cx={x + 5} cy={y + 5.8} r="3" fill="#FFFFFF" />
                <circle cx={x + 4} cy={y + 5.4} r="0.7" fill="#3B271B" />
                <circle cx={x + 6} cy={y + 5.4} r="0.7" fill="#3B271B" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Cute 2-1-3 podium icon for the Home Screen quick-access badge.
 */
export function PodiumBadgeSvg() {
  return (
    <svg viewBox="0 0 64 46" width="54" height="39" aria-hidden="true">
      <path d="M12 24 A20 20 0 0 1 52 24" fill="none" stroke="#F49D2A" strokeWidth="4" strokeLinecap="round" />
      <rect x="4" y="20" width="18" height="22" rx="5" fill="#98A5F2" />
      <rect x="22" y="10" width="20" height="32" rx="5" fill="#FCD148" />
      <rect x="42" y="22" width="18" height="20" rx="5" fill="#F29B44" />
      <text x="13" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="var(--font-display)">2</text>
      <text x="32" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="var(--font-display)">1</text>
      <text x="51" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="var(--font-display)">3</text>
    </svg>
  );
}

/**
 * The 4 glossy circular helper button icons matching Meowdoku's exact bottom bar.
 */
export function HelperRevealIcon({ mouse }: { mouse: MouseCompanion }) {
  return (
    <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
      <circle cx="11" cy="14" r="8" fill={mouse.furColor} />
      <circle cx="11.5" cy="14.5" r="4.5" fill={mouse.earInner} />
      <circle cx="33" cy="14" r="8" fill={mouse.furColor} />
      <circle cx="32.5" cy="14.5" r="4.5" fill={mouse.earInner} />
      <ellipse cx="22" cy="25" rx="14.5" ry="12.5" fill={mouse.furColor} />
      <ellipse cx="22" cy="30" rx="9" ry="6" fill="#FFFDF9" />
      <circle cx="16.5" cy="23" r="2.7" fill="#2A1B12" />
      <circle cx="17.3" cy="22" r="0.9" fill="#FFFFFF" />
      {/* Cheerful wink on right eye */}
      <path d="M25 23 Q27.5 20.5 30 23" fill="none" stroke="#2A1B12" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="22" cy="27.2" rx="2.4" ry="1.7" fill={mouse.noseColor} />
      <path d="M18.5 31 Q22 34.5 25.5 31" fill="#E87A82" />
    </svg>
  );
}

export function HelperBulbIcon() {
  return (
    <svg viewBox="0 0 44 44" width="32" height="32" aria-hidden="true">
      <defs>
        <radialGradient id="bulb-glow" cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFF08A" />
          <stop offset="100%" stopColor="#F5A623" />
        </radialGradient>
      </defs>
      <path
        d="M22 6 C14.5 6, 10 11.5, 10 18 C10 22.8, 13 25.8, 15.2 28.5 C16 29.5, 16.5 30.8, 16.8 32 L27.2 32 C27.5 30.8, 28 29.5, 28.8 28.5 C31 25.8, 34 22.8, 34 18 C34 11.5, 29.5 6, 22 6 Z"
        fill="url(#bulb-glow)"
      />
      <ellipse cx="18" cy="14" rx="3" ry="4.8" fill="#FFFFFF" opacity="0.55" transform="rotate(-18 18 14)" />
      <rect x="16.5" y="32" width="11" height="4" rx="2" fill="#8B7BB8" />
      <rect x="18" y="36.2" width="8" height="3.2" rx="1.6" fill="#6F5FA0" />
    </svg>
  );
}

export function HelperSweepIcon() {
  return (
    <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
      {/* Golden cheese wedge scout helper */}
      <path
        d="M6 31 L22 10 C30 12, 37 18, 37 29 L37 34 C37 35.5, 35.8 36.5, 34.3 36.5 L8.5 36.5 C6.8 36.5, 5.5 35, 6 33.2 Z"
        fill="#F8C646"
      />
      <path
        d="M6 29 L37 29 L37 34.5 C37 35.6, 36.1 36.5, 35 36.5 L8 36.5 C6.9 36.5, 6 35.6, 6 34.5 Z"
        fill="#E5A228"
      />
      <circle cx="20" cy="22" r="3" fill="#DC941F" />
      <circle cx="29" cy="25" r="2.2" fill="#DC941F" />
      <circle cx="15" cy="33" r="2" fill="#C47E14" />
      {/* Sparkle */}
      <path d="M11 10 L12.3 13.5 L15.8 14.8 L12.3 16.1 L11 19.6 L9.7 16.1 L6.2 14.8 L9.7 13.5 Z" fill="#F4961C" />
    </svg>
  );
}

export function HelperUndoIcon() {
  return (
    <svg viewBox="0 0 44 44" width="32" height="32" aria-hidden="true">
      <path
        d="M19 15 L10 22 L19 29 L19 24.5 C25 24.5, 29 27, 29 31.5 C29 33, 30.2 34, 31.5 34 C33.8 34, 35.5 31.2, 35.5 27.8 C35.5 21.5, 29.5 18, 19 18 Z"
        fill="#2EB8F0"
        stroke="#1C9DD4"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
