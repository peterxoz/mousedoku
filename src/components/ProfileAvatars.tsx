import type { MouseCompanion } from '../data/mice';
import {
  getAvatarById,
  getFrameById,
  type AvatarId,
  type FrameId,
} from '../data/profileData';

/**
 * 8 custom hand-coded SVG Profile Avatars inspired by photo-4.png (mouse, panda, corgi, gator, chick, cap duck, lion, calico mouse).
 */
export function ProfileAvatarSvg({
  avatarId,
  size = 48,
}: {
  avatarId: AvatarId;
  size?: number;
}) {
  const meta = getAvatarById(avatarId);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={meta.bg} />

      {avatarId === 'mouse-classic' && (
        <g>
          <circle cx="18" cy="22" r="11" fill="#8C7B70" />
          <circle cx="18" cy="22" r="6.5" fill="#F4C2C2" />
          <circle cx="46" cy="22" r="11" fill="#8C7B70" />
          <circle cx="46" cy="22" r="6.5" fill="#F4C2C2" />
          <ellipse cx="32" cy="40" rx="20" ry="18" fill="#8C7B70" />
          <ellipse cx="32" cy="46" rx="13" ry="9" fill="#FFFDF9" />
          <circle cx="24" cy="37" r="3.6" fill="#2A1B12" />
          <circle cx="25.2" cy="35.8" r="1.2" fill="#FFF" />
          <circle cx="40" cy="37" r="3.6" fill="#2A1B12" />
          <circle cx="41.2" cy="35.8" r="1.2" fill="#FFF" />
          <ellipse cx="32" cy="43" rx="3.2" ry="2.2" fill="#E88A94" />
          <ellipse cx="19" cy="44" rx="3.5" ry="2" fill="#F5B2B8" opacity="0.7" />
          <ellipse cx="45" cy="44" rx="3.5" ry="2" fill="#F5B2B8" opacity="0.7" />
        </g>
      )}

      {avatarId === 'panda' && (
        <g>
          <circle cx="16" cy="20" r="9" fill="#2F2C2A" />
          <circle cx="48" cy="20" r="9" fill="#2F2C2A" />
          <ellipse cx="32" cy="38" rx="21" ry="18" fill="#FFFFFF" />
          <ellipse cx="23" cy="36" rx="6.5" ry="5" fill="#2F2C2A" transform="rotate(-12 23 36)" />
          <ellipse cx="41" cy="36" rx="6.5" ry="5" fill="#2F2C2A" transform="rotate(12 41 36)" />
          <circle cx="23.5" cy="35.5" r="2" fill="#FFFFFF" />
          <circle cx="40.5" cy="35.5" r="2" fill="#FFFFFF" />
          <ellipse cx="32" cy="43" rx="3.5" ry="2.4" fill="#2F2C2A" />
          <path d="M18 54 C24 48, 40 48, 46 54 L46 64 L18 64 Z" fill="#2F2C2A" />
        </g>
      )}

      {avatarId === 'corgi' && (
        <g>
          <polygon points="12,32 16,10 28,24" fill="#F29E44" />
          <polygon points="52,32 48,10 36,24" fill="#F29E44" />
          <ellipse cx="32" cy="39" rx="21" ry="17" fill="#F29E44" />
          <path d="M14 42 C14 32, 26 30, 32 22 C38 30, 50 32, 50 42 C50 53, 42 58, 32 58 C22 58, 14 53, 14 42 Z" fill="#FFFDF9" />
          <circle cx="24" cy="37" r="3" fill="#2A1B12" />
          <circle cx="40" cy="37" r="3" fill="#2A1B12" />
          <ellipse cx="32" cy="43" rx="3.5" ry="2.4" fill="#3B271B" />
          <path d="M27 48 Q32 52 37 48" fill="none" stroke="#3B271B" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="22,56 42,56 32,64" fill="#5CB85C" />
        </g>
      )}

      {avatarId === 'gator' && (
        <g>
          <circle cx="24" cy="21" r="7" fill="#52B748" />
          <circle cx="40" cy="21" r="7" fill="#52B748" />
          <circle cx="24" cy="21" r="4" fill="#FFF" />
          <circle cx="40" cy="21" r="4" fill="#FFF" />
          <circle cx="24.8" cy="21" r="2.2" fill="#1F2B1D" />
          <circle cx="39.2" cy="21" r="2.2" fill="#1F2B1D" />
          <rect x="12" y="25" width="40" height="28" rx="14" fill="#52B748" />
          <rect x="20" y="45" width="24" height="19" rx="8" fill="#F7DC6F" />
          <polygon points="18,41 22,46 26,41" fill="#FFFFFF" />
          <polygon points="38,41 42,46 46,41" fill="#FFFFFF" />
          <path d="M16 40 Q32 45 48 40" fill="none" stroke="#2D6E26" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {avatarId === 'chick' && (
        <g>
          <path d="M27 16 C28 9, 34 9, 34 15 C37 11, 41 13, 38 18 Z" fill="#E9534B" />
          <ellipse cx="32" cy="40" rx="22" ry="20" fill="#FFFFFF" />
          <ellipse cx="32" cy="52" rx="14" ry="9" fill="#F9E5B4" />
          <circle cx="24" cy="34" r="3" fill="#2A1B12" />
          <circle cx="40" cy="34" r="3" fill="#2A1B12" />
          <polygon points="28,39 36,39 32,45" fill="#F4A329" />
          <ellipse cx="18" cy="39" rx="3.5" ry="2" fill="#F9B5B5" />
          <ellipse cx="46" cy="39" rx="3.5" ry="2" fill="#F9B5B5" />
        </g>
      )}

      {avatarId === 'duck' && (
        <g>
          {/* Cozy blue hoodie */}
          <path d="M14 50 C14 42, 50 42, 50 50 L54 64 L10 64 Z" fill="#4696E5" />
          <ellipse cx="32" cy="35" rx="17" ry="15" fill="#FFFFFF" />
          {/* Backward cap */}
          <path d="M16 28 C16 17, 48 17, 48 28 Z" fill="#FFFFFF" stroke="#4696E5" strokeWidth="2.5" />
          <rect x="34" y="24" width="18" height="5" rx="2.5" fill="#4696E5" />
          <circle cx="25" cy="34" r="2.6" fill="#2A1B12" />
          <circle cx="39" cy="34" r="2.6" fill="#2A1B12" />
          <ellipse cx="30" cy="41" rx="10" ry="5" fill="#F6B836" />
        </g>
      )}

      {avatarId === 'lion' && (
        <g>
          <circle cx="32" cy="36" r="24" fill="#D96B27" />
          <circle cx="17" cy="21" r="6" fill="#F5B841" />
          <circle cx="47" cy="21" r="6" fill="#F5B841" />
          <circle cx="32" cy="37" r="16" fill="#F7C552" />
          <circle cx="26" cy="34" r="2.8" fill="#2A1B12" />
          <circle cx="38" cy="34" r="2.8" fill="#2A1B12" />
          <polygon points="29,38 35,38 32,42" fill="#7D3C1D" />
          <path d="M24 44 Q32 51 40 44 Z" fill="#C94B3E" />
        </g>
      )}

      {avatarId === 'calico-mouse' && (
        <g>
          <circle cx="17" cy="22" r="10.5" fill="#F5DFC2" />
          <circle cx="47" cy="22" r="10.5" fill="#E5983C" />
          <ellipse cx="32" cy="40" rx="20" ry="18" fill="#FFF8EE" />
          <path d="M34 22 C44 22, 52 30, 51 40 C44 39, 37 33, 34 22 Z" fill="#E5983C" />
          <path d="M14 42 C14 52, 22 57, 29 57 C27 49, 21 44, 14 42 Z" fill="#6B5648" />
          <circle cx="24" cy="37" r="3.2" fill="#2A1B12" />
          <circle cx="40" cy="37" r="3.2" fill="#2A1B12" />
          <ellipse cx="32" cy="43" rx="3" ry="2" fill="#E88A94" />
        </g>
      )}
    </svg>
  );
}

/**
 * Framed Avatar widget matching photo-1.png & photo-4.png with crown/ornament and level pill.
 */
export function FramedAvatar({
  avatarId,
  frameId,
  levelBadge,
  size = 50,
}: {
  avatarId: AvatarId;
  frameId: FrameId;
  levelBadge?: number;
  size?: number;
}) {
  const frame = getFrameById(frameId);
  return (
    <span
      className="framed-avatar"
      style={{
        width: size,
        height: size,
        borderColor: frame.borderColor,
        background: frame.bgGradient,
      }}
    >
      {frame.accent === 'crown' && (
        <svg className="frame-ornament-top" viewBox="0 0 28 14" width="24" height="12" aria-hidden="true">
          <polygon points="3,13 5,3 10,8 14,1 18,8 23,3 25,13" fill="#F8C645" stroke="#B57514" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )}
      {frame.accent === 'bow' && (
        <svg className="frame-ornament-top" viewBox="0 0 28 14" width="24" height="12" aria-hidden="true">
          <ellipse cx="9" cy="7" rx="6" ry="4" fill="#F06A8A" />
          <ellipse cx="19" cy="7" rx="6" ry="4" fill="#F06A8A" />
          <circle cx="14" cy="7" r="2.8" fill="#FFF0F4" />
        </svg>
      )}
      {frame.accent === 'leaf' && (
        <svg className="frame-ornament-top" viewBox="0 0 28 14" width="24" height="12" aria-hidden="true">
          <path d="M14 12 C9 6, 4 6, 3 10 C8 13, 12 13, 14 12 Z" fill="#5CB35F" />
          <path d="M14 12 C19 6, 24 6, 25 10 C20 13, 16 13, 14 12 Z" fill="#6EC771" />
        </svg>
      )}
      {frame.accent === 'stars' && (
        <svg className="frame-ornament-top" viewBox="0 0 28 14" width="24" height="12" aria-hidden="true">
          <polygon points="14,1 15.8,5 20,5.5 16.8,8.5 17.6,12.5 14,10.5 10.4,12.5 11.2,8.5 8,5.5 12.2,5" fill="#FCD34D" />
        </svg>
      )}
      {frame.accent === 'cheese' && (
        <svg className="frame-ornament-top" viewBox="0 0 28 14" width="24" height="12" aria-hidden="true">
          <polygon points="6,13 14,2 22,13" fill="#F8C645" stroke="#B57514" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )}
      <ProfileAvatarSvg avatarId={avatarId} size={size - 8} />
      {levelBadge !== undefined && (
        <span className="avatar-level-tag" style={{ background: frame.badgeColor }}>
          {levelBadge}
        </span>
      )}
    </span>
  );
}

/**
 * Adorable teary-eyed crying mouse holding a cracked Golden Cheese Wedge (matching photo-2.png!).
 */
export function CryingMouseMascot({ mouse }: { mouse: MouseCompanion }) {
  return (
    <svg viewBox="0 0 200 220" className="crying-mouse-svg" aria-hidden="true">
      <defs>
        <radialGradient id="cry-fur" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor={mouse.furColor} />
          <stop offset="100%" stopColor={mouse.furShade} />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="204" rx="52" ry="10" fill="rgba(0,0,0,0.32)" />

      {/* Drooping tail */}
      <path
        d="M66 176 C36 184, 24 156, 36 138"
        fill="none"
        stroke={mouse.earInner}
        strokeWidth="12"
        strokeLinecap="round"
      />

      {/* Plump sitting body */}
      <path
        d="M52 152 C50 116, 68 96, 100 96 C132 96, 150 116, 148 152 C146 182, 130 194, 100 194 C70 194, 54 182, 52 152 Z"
        fill="url(#cry-fur)"
      />
      <ellipse cx="76" cy="195" rx="16" ry="9" fill="#FFFDF9" />
      <ellipse cx="124" cy="195" rx="16" ry="9" fill="#FFFDF9" />

      {/* Droopy round mouse ears */}
      <circle cx="52" cy="54" r="24" fill="url(#cry-fur)" />
      <circle cx="54" cy="56" r="14" fill={mouse.earInner} />
      <circle cx="148" cy="54" r="24" fill="url(#cry-fur)" />
      <circle cx="146" cy="56" r="14" fill={mouse.earInner} />

      {/* Head */}
      <ellipse cx="100" cy="76" rx="48" ry="42" fill="url(#cry-fur)" />
      <ellipse cx="100" cy="92" rx="30" ry="20" fill="#FFFDF9" />

      {/* Worried eyebrows */}
      <path d="M68 58 Q78 52 86 58" fill="none" stroke="#4D3529" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M114 58 Q122 52 132 58" fill="none" stroke="#4D3529" strokeWidth="3.2" strokeLinecap="round" />

      {/* Big watery glossy eyes */}
      <circle cx="80" cy="74" r="12" fill="#2A1B12" />
      <circle cx="80" cy="74" r="8.5" fill="#5D3721" />
      <circle cx="80" cy="74" r="5" fill="#1A100A" />
      <circle cx="84" cy="69" r="3.6" fill="#FFFFFF" />
      <circle cx="76" cy="78" r="2.2" fill="#CFE9FF" />

      <circle cx="120" cy="74" r="12" fill="#2A1B12" />
      <circle cx="120" cy="74" r="8.5" fill="#5D3721" />
      <circle cx="120" cy="74" r="5" fill="#1A100A" />
      <circle cx="124" cy="69" r="3.6" fill="#FFFFFF" />
      <circle cx="116" cy="78" r="2.2" fill="#CFE9FF" />

      {/* Animated falling crystal tears */}
      <path
        className="tear-drop tear-drop--left"
        d="M72 86 C68 95, 65 104, 71 107 C76 109, 79 102, 75 94 Z"
        fill="#BCE4FF"
      />
      <path
        className="tear-drop tear-drop--right"
        d="M128 86 C132 95, 135 104, 129 107 C124 109, 121 102, 125 94 Z"
        fill="#BCE4FF"
      />

      {/* Sad pink nose & quivering frown */}
      <ellipse cx="100" cy="86" rx="6.2" ry="4.4" fill={mouse.noseColor} />
      <path d="M89 99 Q100 91 111 99" fill="none" stroke="#5A3C2E" strokeWidth="2.8" strokeLinecap="round" />

      {/* Cracked Golden Cheese Wedge held in paws */}
      <g transform="translate(65, 114)">
        <path
          d="M5 42 L28 4 L34 18 L27 30 L34 44 L29 56 L10 56 C6 56, 3 50, 5 42 Z"
          fill="#F8C645"
          stroke="#C27D12"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M38 4 L64 42 C67 50, 64 56, 58 56 L38 56 L42 44 L36 30 L42 18 Z"
          fill="#F5B52B"
          stroke="#C27D12"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="36" r="4" fill="#D58E1E" />
        <circle cx="52" cy="38" r="3.5" fill="#D58E1E" />
        <circle cx="48" cy="24" r="2.5" fill="#D58E1E" />
      </g>

      {/* Little paws hugging the cracked cheese */}
      <ellipse cx="67" cy="148" rx="11" ry="9" fill="#FFFDF9" stroke="rgba(74,54,40,0.18)" strokeWidth="1.5" />
      <ellipse cx="133" cy="148" rx="11" ry="9" fill="#FFFDF9" stroke="rgba(74,54,40,0.18)" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Plush 3D-shaded Golden Cheese Streak Emblem matching photo-9.png's centerpiece!
 */
export function StreakEmblemSvg({ size = 140 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" className="streak-emblem-svg" aria-hidden="true">
      <defs>
        <radialGradient id="streak-orb" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFBE46" />
          <stop offset="100%" stopColor="#E67A12" />
        </radialGradient>
        <linearGradient id="streak-leaf-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE15A" />
          <stop offset="100%" stopColor="#F5A61C" />
        </linearGradient>
        <linearGradient id="streak-leaf-teal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#46D6C9" />
          <stop offset="100%" stopColor="#1B9AA0" />
        </linearGradient>
      </defs>
      {/* Left golden feather/ear plume */}
      <path d="M62 66 C42 46, 36 18, 52 10 C68 6, 76 34, 70 64 Z" fill="url(#streak-leaf-gold)" />
      <path d="M56 18 Q62 40 65 62" stroke="#D9830B" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.55" />
      {/* Right teal feather plume */}
      <path d="M74 66 C74 42, 88 22, 104 28 C114 36, 100 58, 80 68 Z" fill="url(#streak-leaf-teal)" />
      <path d="M98 34 Q88 48 78 64" stroke="#11767C" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.55" />
      {/* Plush braided cheddar ball */}
      <circle cx="70" cy="96" r="34" fill="url(#streak-orb)" />
      <path d="M40 84 Q70 72 100 84" stroke="#B85305" strokeWidth="3.5" fill="none" opacity="0.45" />
      <path d="M37 96 Q70 86 103 96" stroke="#B85305" strokeWidth="3.5" fill="none" opacity="0.45" />
      <path d="M42 108 Q70 98 98 108" stroke="#B85305" strokeWidth="3.5" fill="none" opacity="0.45" />
      <ellipse cx="58" cy="82" rx="10" ry="5" fill="#FFFFFF" opacity="0.28" transform="rotate(-24 58 82)" />
      {/* Collar */}
      <rect x="57" y="59" width="26" height="9" rx="4.5" fill="#F7A022" stroke="#C96B08" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * 3D-style Gift Box SVG for League rewards & Day 7 Daily Streak gift (photo-5.png & photo-9.png).
 */
export function GiftBoxSvg({ color = 'gold', size = 38 }: { color?: 'red' | 'blue' | 'green' | 'gold'; size?: number }) {
  const palette = {
    red: { box: '#EF554A', lid: '#FF6E62', ribbon: '#FFD34E' },
    blue: { box: '#4E9AF1', lid: '#6BB0FF', ribbon: '#D7ECFF' },
    green: { box: '#69C65B', lid: '#83DA74', ribbon: '#E4FAD8' },
    gold: { box: '#F9C436', lid: '#FFD75E', ribbon: '#F05A4B' },
  }[color];

  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
      <rect x="7" y="17" width="30" height="22" rx="5" fill={palette.box} />
      <rect x="5" y="12" width="34" height="8" rx="3.5" fill={palette.lid} />
      <rect x="19" y="12" width="6" height="27" fill={palette.ribbon} />
      <ellipse cx="17" cy="10" rx="5.5" ry="3.8" fill={palette.ribbon} transform="rotate(-18 17 10)" />
      <ellipse cx="27" cy="10" rx="5.5" ry="3.8" fill={palette.ribbon} transform="rotate(18 27 10)" />
      <circle cx="22" cy="11" r="2.6" fill={palette.ribbon} />
      <circle cx="22" cy="27" r="4.5" fill="#FFF3D2" opacity="0.85" />
    </svg>
  );
}
