import { useId } from 'react';

/**
 * Colorblind / Pattern Mode region textures:
 * Crisp, optically balanced micro-geometric marks calibrated to stay unmistakable
 * across all 10 region indices without visually clashing against 3D Pixar mouse sprites.
 */
export function RegionPattern({ regionIdx, color }: { regionIdx: number; color: string }) {
  const uid = useId().replace(/:/g, '');
  const idx = ((regionIdx % 10) + 10) % 10;
  const id = `pat-reg-${idx}-${uid}`;

  return (
    <svg className="cell-pattern" aria-hidden="true" focusable="false">
      <defs>
        {/* 0: Staggered micro polka dots */}
        {idx === 0 && (
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.25" fill={color} fillOpacity="0.88" />
            <circle cx="9" cy="9" r="1.25" fill={color} fillOpacity="0.88" />
          </pattern>
        )}

        {/* 1: Fine 45-degree diagonal pinstripes */}
        {idx === 1 && (
          <pattern
            id={id}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="10"
              stroke={color}
              strokeWidth="1.25"
              strokeOpacity="0.82"
            />
          </pattern>
        )}

        {/* 2: Fine -45-degree diagonal pinstripes */}
        {idx === 2 && (
          <pattern
            id={id}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-45)"
          >
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="10"
              stroke={color}
              strokeWidth="1.25"
              strokeOpacity="0.82"
            />
          </pattern>
        )}

        {/* 3: Open airy micro plus-marks */}
        {idx === 3 && (
          <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
            <path
              d="M4.2 7 H9.8 M7 4.2 V9.8"
              stroke={color}
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeOpacity="0.86"
            />
          </pattern>
        )}

        {/* 4: Delicate open rings */}
        {idx === 4 && (
          <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle
              cx="7"
              cy="7"
              r="2.8"
              fill="none"
              stroke={color}
              strokeWidth="1.2"
              strokeOpacity="0.86"
            />
          </pattern>
        )}

        {/* 5: Gentle rounded chevron waves */}
        {idx === 5 && (
          <pattern id={id} width="14" height="12" patternUnits="userSpaceOnUse">
            <path
              d="M1 8.5 L7 3.5 L13 8.5"
              fill="none"
              stroke={color}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.85"
            />
          </pattern>
        )}

        {/* 6: Fine horizontal hairlines */}
        {idx === 6 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <line
              x1="0"
              y1="5"
              x2="10"
              y2="5"
              stroke={color}
              strokeWidth="1.25"
              strokeOpacity="0.82"
            />
          </pattern>
        )}

        {/* 7: Fine vertical hairlines */}
        {idx === 7 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="10"
              stroke={color}
              strokeWidth="1.25"
              strokeOpacity="0.82"
            />
          </pattern>
        )}

        {/* 8: Softly rounded micro diamonds */}
        {idx === 8 && (
          <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
            <rect
              x="5.1"
              y="5.1"
              width="3.8"
              height="3.8"
              rx="0.9"
              fill={color}
              fillOpacity="0.82"
              transform="rotate(45 7 7)"
            />
          </pattern>
        )}

        {/* 9: Open fine diamond lattice */}
        {idx === 9 && (
          <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
            <polygon
              points="7,2.2 11.8,7 7,11.8 2.2,7"
              fill="none"
              stroke={color}
              strokeWidth="1.15"
              strokeLinejoin="round"
              strokeOpacity="0.85"
            />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
