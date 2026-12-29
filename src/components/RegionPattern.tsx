export function RegionPattern({ regionIdx, color }: { regionIdx: number; color: string }) {
  const id = `pat-reg-${regionIdx}`;
  return (
    <svg className="cell-pattern" aria-hidden="true">
      <defs>
        {regionIdx === 0 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.6" fill={color} />
          </pattern>
        )}
        {regionIdx === 1 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={color} strokeWidth="2" />
          </pattern>
        )}
        {regionIdx === 2 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={color} strokeWidth="2" />
          </pattern>
        )}
        {regionIdx === 3 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 5 H10 M5 0 V10" stroke={color} strokeWidth="1.2" />
          </pattern>
        )}
        {regionIdx === 4 && (
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="3" fill="none" stroke={color} strokeWidth="1.3" />
          </pattern>
        )}
        {regionIdx === 5 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10 L5 0 L10 10" fill="none" stroke={color} strokeWidth="1.3" />
          </pattern>
        )}
        {regionIdx === 6 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
            <line x1="0" y1="4" x2="8" y2="4" stroke={color} strokeWidth="1.6" />
          </pattern>
        )}
        {regionIdx === 7 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
            <line x1="4" y1="0" x2="4" y2="8" stroke={color} strokeWidth="1.6" />
          </pattern>
        )}
        {regionIdx === 8 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <rect x="3" y="3" width="4" height="4" fill={color} />
          </pattern>
        )}
        {regionIdx === 9 && (
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
            <polygon points="6,1 11,6 6,11 1,6" fill="none" stroke={color} strokeWidth="1.3" />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
