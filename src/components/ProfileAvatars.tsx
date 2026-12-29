import { useId } from 'react';
import type { MouseCompanion } from '../data/mice';
import {
  getAvatarById,
  getFrameById,
  type AvatarId,
  type FrameId,
} from '../data/profileData';

/**
 * 8 kawaii illustrated 2D sticker Profile Avatars matching Meowdoku's photo-4.png
 * (waving paws, expressive grins/brows, rosy radial blush, glossy catchlights, rich shading).
 */
export function ProfileAvatarSvg({
  avatarId,
  size = 48,
}: {
  avatarId: AvatarId;
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const meta = getAvatarById(avatarId);

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <clipPath id={`av-clip-${uid}`}>
          <rect width="64" height="64" rx="14" />
        </clipPath>
        <radialGradient id={`av-bg-${uid}`} cx="50%" cy="35%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.06" />
        </radialGradient>
        <radialGradient id={`av-blush-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF8E9B" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#FF8E9B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#av-clip-${uid})`}>
        <rect width="64" height="64" rx="14" fill={meta.bg} />
        <rect width="64" height="64" rx="14" fill={`url(#av-bg-${uid})`} />

        {avatarId === 'mouse-classic' && (
          <g>
            {/* Plump shoulders */}
            <path d="M16 64 C16 51, 48 51, 48 64 Z" fill="#463E42" />
            <ellipse cx="32" cy="59" rx="10" ry="7" fill="#FFFDFB" />
            {/* Round ears with blush inner scoops */}
            <circle cx="17" cy="21" r="11" fill="#4B4347" stroke="#2F282C" strokeWidth="1.6" />
            <circle cx="17.6" cy="21.6" r="6.4" fill="#F8B9C0" />
            <circle cx="47" cy="21" r="11" fill="#4B4347" stroke="#2F282C" strokeWidth="1.6" />
            <circle cx="46.4" cy="21.6" r="6.4" fill="#F8B9C0" />
            {/* Head */}
            <ellipse cx="32" cy="36" rx="19.5" ry="17.2" fill="#4B4347" stroke="#2F282C" strokeWidth="1.6" />
            {/* White face blaze & plush cheeks */}
            <path
              d="M32 22 C35 28, 36.5 34, 42 36 C49 38, 51 46, 44 50 C39 53, 25 53, 20 50 C13 46, 15 38, 22 36 C27.5 34, 29 28, 32 22 Z"
              fill="#FFFDFB"
            />
            {/* Rosy radial blush */}
            <ellipse cx="19.5" cy="43" rx="5.4" ry="3.4" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="44.5" cy="43" rx="5.4" ry="3.4" fill={`url(#av-blush-${uid})`} />
            {/* Big sparkling glossy eyes */}
            <circle cx="24" cy="36.5" r="4.1" fill="#231914" />
            <circle cx="24" cy="37.2" r="2.5" fill="#59331C" />
            <circle cx="24" cy="36.5" r="1.7" fill="#18100C" />
            <circle cx="25.5" cy="35" r="1.45" fill="#FFFFFF" />
            <circle cx="22.8" cy="38.2" r="0.65" fill="#FFFFFF" opacity="0.85" />

            <circle cx="40" cy="36.5" r="4.1" fill="#231914" />
            <circle cx="40" cy="37.2" r="2.5" fill="#59331C" />
            <circle cx="40" cy="36.5" r="1.7" fill="#18100C" />
            <circle cx="41.5" cy="35" r="1.45" fill="#FFFFFF" />
            <circle cx="38.8" cy="38.2" r="0.65" fill="#FFFFFF" opacity="0.85" />
            {/* Tiny pink nose & sweet w-smile */}
            <ellipse cx="32" cy="41.4" rx="2.7" ry="1.9" fill="#F08390" />
            <path
              d="M27.6 44.6 Q29.8 47 32 44.6 Q34.2 47 36.4 44.6"
              fill="none"
              stroke="#4B342A"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Delicate whiskers */}
            <g stroke="#7A655D" strokeWidth="1.1" strokeLinecap="round" opacity="0.65">
              <line x1="17" y1="40.5" x2="9" y2="38.5" />
              <line x1="16.5" y1="43.5" x2="9" y2="44.5" />
              <line x1="47" y1="40.5" x2="55" y2="38.5" />
              <line x1="47.5" y1="43.5" x2="55" y2="44.5" />
            </g>
            {/* Two adorable paws pressed together under chin */}
            <ellipse cx="26.5" cy="54.5" rx="5.2" ry="4.4" fill="#FFFDFB" stroke="#3A3134" strokeWidth="1.5" />
            <ellipse cx="37.5" cy="54.5" rx="5.2" ry="4.4" fill="#FFFDFB" stroke="#3A3134" strokeWidth="1.5" />
            <path d="M25 53.5 V56 M28 53.5 V56 M36 53.5 V56 M39 53.5 V56" stroke="#CBB9B2" strokeWidth="1" strokeLinecap="round" />
          </g>
        )}

        {avatarId === 'panda' && (
          <g>
            {/* Round black panda ears */}
            <circle cx="17" cy="18" r="8.5" fill="#2A2729" />
            <circle cx="47" cy="18" r="8.5" fill="#2A2729" />
            {/* Chubby white torso & head */}
            <path d="M13 54 C13 44, 51 44, 51 54 L53 64 L11 64 Z" fill="#2A2729" />
            <ellipse cx="32" cy="35" rx="20.5" ry="17.5" fill="#FFFFFF" stroke="#2A2729" strokeWidth="1.6" />
            {/* Soft cool top shadow */}
            <path d="M15 26 C20 18, 44 18, 49 26" fill="none" stroke="#F0F2EC" strokeWidth="2.5" strokeLinecap="round" />
            {/* Expressive dark eye patches */}
            <ellipse cx="22.5" cy="35" rx="6.8" ry="5.4" fill="#2A2729" transform="rotate(-12 22.5 35)" />
            <ellipse cx="41.5" cy="35" rx="6.8" ry="5.4" fill="#2A2729" transform="rotate(12 41.5 35)" />
            {/* Bright glossy eyes with cool furrowed eyelids */}
            <circle cx="23.5" cy="35.8" r="2.5" fill="#FFFFFF" />
            <circle cx="24" cy="36" r="1.25" fill="#221D1F" />
            <circle cx="40.5" cy="35.8" r="2.5" fill="#FFFFFF" />
            <circle cx="40" cy="36" r="1.25" fill="#221D1F" />
            {/* Playful determined brow cuts */}
            <path d="M16 30 L28 33.4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M48 30 L36 33.4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            {/* Cheek blush */}
            <ellipse cx="17" cy="42.5" rx="4.2" ry="2.5" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="47" cy="42.5" rx="4.2" ry="2.5" fill={`url(#av-blush-${uid})`} />
            {/* Cute panda nose & smirk */}
            <ellipse cx="32" cy="41.5" rx="3.4" ry="2.3" fill="#2A2729" />
            <path d="M29 46.2 Q32 48.2 35.5 45.6" fill="none" stroke="#2A2729" strokeWidth="1.7" strokeLinecap="round" />
            {/* Crossed black arms & thoughtful paw raised near chin */}
            <path d="M14 55 C19 49, 32 49, 36 56 L30 62 L13 60 Z" fill="#2A2729" stroke="#181617" strokeWidth="1.2" />
            <ellipse cx="21" cy="51.5" rx="6" ry="5.2" fill="#2A2729" stroke="#FFFFFF" strokeWidth="1.1" />
            <ellipse cx="20.5" cy="51.8" rx="2.4" ry="1.8" fill="#F2AEBA" opacity="0.75" />
            <path d="M50 56 C44 50, 32 51, 28 57 L34 64 L52 63 Z" fill="#2A2729" stroke="#181617" strokeWidth="1.2" />
          </g>
        )}

        {avatarId === 'corgi' && (
          <g>
            {/* Perky pointed corgi ears */}
            <path d="M12 31 L14 9 C15 7, 18 7, 20 9 L30 22 Z" fill="#F29B38" stroke="#A65A16" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M15.5 25 L16.8 14 L24.5 22 Z" fill="#FAD2BE" />
            <path d="M52 31 L50 9 C49 7, 46 7, 44 9 L34 22 Z" fill="#F29B38" stroke="#A65A16" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M48.5 25 L47.2 14 L39.5 22 Z" fill="#FAD2BE" />
            {/* White chest + mint green kerchief */}
            <path d="M14 53 C14 45, 48 45, 48 53 L50 64 L12 64 Z" fill="#FFFDF9" />
            {/* Waving white paw on right */}
            <path
              d="M47 52 C51 44, 54 34, 58 36 C61 38, 59 49, 53 58 Z"
              fill="#FFFDF9"
              stroke="#C9A886"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <ellipse cx="56.4" cy="40.5" rx="2.4" ry="2.2" fill="#F8B4BE" />
            <circle cx="54.2" cy="38.2" r="1" fill="#F8B4BE" />
            <circle cx="57" cy="37.4" r="1" fill="#F8B4BE" />
            {/* Head */}
            <ellipse cx="31" cy="36" rx="19.5" ry="16.5" fill="#F29B38" stroke="#A65A16" strokeWidth="1.5" />
            {/* Corgi white muzzle + forehead blaze */}
            <path
              d="M31 20 C33.5 26, 35 31, 42 33 C49 35, 50 44, 44 49 C39 52.5, 23 52.5, 18 49 C12 44, 13 35, 20 33 C27 31, 28.5 26, 31 20 Z"
              fill="#FFFDF9"
            />
            {/* Rosy cheeks */}
            <ellipse cx="19" cy="41.5" rx="4.4" ry="2.7" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="43" cy="41.5" rx="4.4" ry="2.7" fill={`url(#av-blush-${uid})`} />
            {/* Joyful glossy eyes */}
            <circle cx="23.5" cy="35" r="3.2" fill="#2A1B12" />
            <circle cx="24.6" cy="33.8" r="1.2" fill="#FFFFFF" />
            <circle cx="38.5" cy="35" r="3.2" fill="#2A1B12" />
            <circle cx="39.6" cy="33.8" r="1.2" fill="#FFFFFF" />
            {/* Nose + big happy smile */}
            <ellipse cx="31" cy="40" rx="3.4" ry="2.3" fill="#3B2418" />
            <ellipse cx="30.2" cy="39.3" rx="1.1" ry="0.6" fill="#FFFFFF" opacity="0.5" />
            <path d="M25.5 44.5 Q31 49.5 36.5 44.5" fill="none" stroke="#4D2F20" strokeWidth="2" strokeLinecap="round" />
            {/* Fresh green bandana */}
            <path d="M18 52 Q31 56 44 52 L31 63 Z" fill="#52B765" stroke="#2D7E3D" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M23 55 Q31 57.5 39 55" fill="none" stroke="#A6EAB2" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {avatarId === 'gator' && (
          <g>
            {/* Cute spiky back ridge */}
            <path d="M47 28 L53 26 L50 34 L56 34 L52 42 L57 44 L51 50" fill="#3C9D38" stroke="#266E23" strokeWidth="1.2" strokeLinejoin="round" />
            {/* Gator body */}
            <path d="M21 44 C21 38, 49 38, 49 48 L52 64 L18 64 Z" fill="#4BB844" stroke="#266E23" strokeWidth="1.5" />
            {/* Ridged butter-yellow belly */}
            <path d="M26 49 C26 46, 42 46, 42 50 L44 64 L24 64 Z" fill="#FCE072" />
            <path d="M26 54 H42 M25.5 59 H43" stroke="#DFB53C" strokeWidth="1.4" strokeLinecap="round" />
            {/* Cute snout & head */}
            <path
              d="M9 33 C9 25, 19 23, 27 23 L41 23 C49 23, 52 30, 50 39 C48 46, 39 48, 28 47 C16 46, 9 41, 9 33 Z"
              fill="#4BB844"
              stroke="#266E23"
              strokeWidth="1.5"
            />
            {/* Raised gator eyes — left bright glossy, right cheerful wink! */}
            <circle cx="29" cy="21" r="6.8" fill="#4BB844" stroke="#266E23" strokeWidth="1.5" />
            <circle cx="42" cy="21" r="6.8" fill="#4BB844" stroke="#266E23" strokeWidth="1.5" />
            <circle cx="29" cy="21.2" r="4.4" fill="#FFFFFF" />
            <circle cx="28.2" cy="21.4" r="2.5" fill="#1C291B" />
            <circle cx="27.3" cy="20.2" r="1" fill="#FFFFFF" />
            <circle cx="42" cy="21.2" r="4.4" fill="#FFFFFF" />
            <path d="M39.2 21.8 Q42 18.6 44.8 21.8" fill="none" stroke="#1C291B" strokeWidth="2" strokeLinecap="round" />
            {/* Nostrils */}
            <circle cx="14.5" cy="30" r="1.4" fill="#236120" />
            <circle cx="19.2" cy="29.6" r="1.3" fill="#236120" />
            {/* Cheek blush */}
            <ellipse cx="44" cy="35" rx="4" ry="2.4" fill={`url(#av-blush-${uid})`} />
            {/* Big toothy friendly grin */}
            <path d="M12 37.5 Q27 42.5 42 37.5" fill="none" stroke="#236120" strokeWidth="2" strokeLinecap="round" />
            <polygon points="16,38.8 18.8,43.8 21.6,39.5" fill="#FFFFFF" stroke="#236120" strokeWidth="1" strokeLinejoin="round" />
            <polygon points="27,40.4 30,45.2 33,40.4" fill="#FFFFFF" stroke="#236120" strokeWidth="1" strokeLinejoin="round" />
            {/* Waving little thumbs-up claw */}
            <path
              d="M17 53 C12 52, 9 47, 12 43 C14 40, 18 42, 18 46 C20 45, 22 47, 21 51 Z"
              fill="#57C44F"
              stroke="#266E23"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {avatarId === 'chick' && (
          <g>
            {/* Vibrant coral-red scalloped comb */}
            <path
              d="M25 18 C24 10, 31 8, 33 14 C35 9, 42 11, 40 18 C43 16, 45 20, 41 23 L25 22 Z"
              fill="#EF4E46"
              stroke="#B52B24"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Waving white wing on left */}
            <path
              d="M16 46 C7 41, 4 32, 9 29 C13 27, 19 32, 22 39 Z"
              fill="#FFFFFF"
              stroke="#D5C8B8"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Plump round snowy-white body */}
            <ellipse cx="35" cy="43" rx="21.5" ry="22" fill="#FFFFFF" stroke="#D5C8B8" strokeWidth="1.5" />
            {/* Warm cream belly */}
            <ellipse cx="35" cy="54" rx="14" ry="10.5" fill="#FAE7B8" />
            {/* Rosy cheeks */}
            <ellipse cx="22.5" cy="39.5" rx="4.4" ry="2.8" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="47.5" cy="39.5" rx="4.4" ry="2.8" fill={`url(#av-blush-${uid})`} />
            {/* Bright glossy eyes */}
            <circle cx="27" cy="34.5" r="3.1" fill="#2A1B12" />
            <circle cx="28" cy="33.3" r="1.15" fill="#FFFFFF" />
            <circle cx="43" cy="34.5" r="3.1" fill="#2A1B12" />
            <circle cx="44" cy="33.3" r="1.15" fill="#FFFFFF" />
            {/* Cute glossy golden beak */}
            <path
              d="M31 38.5 Q35 36.8 39 38.5 L35 45 Z"
              fill="#FAA726"
              stroke="#C97308"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <ellipse cx="34.2" cy="39.4" rx="1.6" ry="0.7" fill="#FFE49E" opacity="0.8" />
          </g>
        )}

        {avatarId === 'duck' && (
          <g>
            {/* Cozy bright blue hoodie with collar & drawstrings */}
            <path d="M11 52 C11 43, 53 43, 53 52 L57 64 L7 64 Z" fill="#3D95ED" stroke="#2268B5" strokeWidth="1.5" />
            <path d="M21 48 Q32 54 43 48" fill="none" stroke="#2268B5" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="26" y1="52" x2="25" y2="62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <line x1="38" y1="52" x2="39" y2="62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            {/* Plump white duck head */}
            <ellipse cx="31" cy="36" rx="17.5" ry="15.5" fill="#FFFFFF" stroke="#CFD9E6" strokeWidth="1.5" />
            {/* Backwards baseball cap (white dome + cobalt blue brim pointing right!) */}
            <path d="M14 29 C14 15, 47 15, 47 29 Z" fill="#FFFFFF" stroke="#3D95ED" strokeWidth="2.4" />
            <path d="M25 18.5 Q31 21 37 18.5" fill="none" stroke="#3D95ED" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="30.5" cy="16.5" r="2.4" fill="#3D95ED" />
            <path d="M36 24.5 L54 25.5 C56.5 25.7, 57 29.8, 54 30.2 L36 30 Z" fill="#3D95ED" stroke="#2268B5" strokeWidth="1.4" strokeLinejoin="round" />
            {/* Rosy blush */}
            <ellipse cx="19" cy="40.5" rx="3.8" ry="2.2" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="42" cy="40.5" rx="3.8" ry="2.2" fill={`url(#av-blush-${uid})`} />
            {/* Cool glossy eyes */}
            <circle cx="24" cy="34.5" r="2.9" fill="#231914" />
            <circle cx="25" cy="33.5" r="1.05" fill="#FFFFFF" />
            <circle cx="38" cy="34.5" r="2.9" fill="#231914" />
            <circle cx="39" cy="33.5" r="1.05" fill="#FFFFFF" />
            {/* Plump smiling golden duck bill */}
            <path
              d="M15 41.5 C15 37.2, 23 36.2, 31 37.5 C36 38.4, 38.5 40.5, 38 43.2 C37.2 46.8, 28 47.6, 20.5 46 C16.5 45, 15 43.4, 15 41.5 Z"
              fill="#FFBD36"
              stroke="#C97E0A"
              strokeWidth="1.4"
            />
            <path d="M18.5 42.2 Q26.5 44.5 34.5 41.8" fill="none" stroke="#B56D06" strokeWidth="1.3" strokeLinecap="round" />
            <ellipse cx="24" cy="39.2" rx="4.2" ry="1.2" fill="#FFE8A3" opacity="0.72" />
          </g>
        )}

        {avatarId === 'lion' && (
          <g>
            {/* Fluffy scalloped terracotta mane */}
            <g fill="#D86522" stroke="#9B4010" strokeWidth="1.3">
              <circle cx="31" cy="14" r="8.2" />
              <circle cx="43" cy="18" r="8.2" />
              <circle cx="50" cy="29" r="8.2" />
              <circle cx="49" cy="42" r="8.2" />
              <circle cx="41" cy="52" r="8.2" />
              <circle cx="29" cy="54" r="8.2" />
              <circle cx="18" cy="49" r="8.2" />
              <circle cx="12" cy="38" r="8.2" />
              <circle cx="13" cy="25" r="8.2" />
              <circle cx="20" cy="17" r="8.2" />
            </g>
            <circle cx="31" cy="35" r="19" fill="#D86522" />
            {/* Tiny festive party hat */}
            <polygon points="34,17 41,5 46,18" fill="#5EC971" stroke="#2D803E" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="41" cy="4.5" r="2.2" fill="#FFE052" />
            {/* Round golden ears */}
            <circle cx="18" cy="22" r="5.5" fill="#F9BE42" stroke="#B37010" strokeWidth="1.3" />
            <circle cx="18.3" cy="22.4" r="2.7" fill="#F7A894" />
            <circle cx="44" cy="22" r="5.5" fill="#F9BE42" stroke="#B37010" strokeWidth="1.3" />
            <circle cx="43.7" cy="22.4" r="2.7" fill="#F7A894" />
            {/* Golden face */}
            <circle cx="31" cy="36" r="15.8" fill="#FAD05A" stroke="#BA7612" strokeWidth="1.4" />
            {/* Rosy blush */}
            <ellipse cx="20.5" cy="38.5" rx="3.8" ry="2.3" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="41.5" cy="38.5" rx="3.8" ry="2.3" fill={`url(#av-blush-${uid})`} />
            {/* Happy glossy eyes */}
            <circle cx="25" cy="33.2" r="2.9" fill="#2A1B12" />
            <circle cx="26" cy="32.1" r="1.1" fill="#FFFFFF" />
            <circle cx="37" cy="33.2" r="2.9" fill="#2A1B12" />
            <circle cx="38" cy="32.1" r="1.1" fill="#FFFFFF" />
            {/* Nose + big open joyful grin */}
            <polygon points="28,36.8 34,36.8 31,40.4" fill="#8C421C" />
            <path d="M22.5 41.8 Q31 43.2 39.5 41.8 C38.5 49.5, 23.5 49.5, 22.5 41.8 Z" fill="#C9423B" stroke="#7A241E" strokeWidth="1.3" />
            <ellipse cx="31" cy="46.6" rx="4.4" ry="2.2" fill="#F78B8B" />
            {/* Waving golden paw */}
            <path
              d="M47 58 C50 51, 55 44, 59 47 C62 49, 59 58, 53 64 Z"
              fill="#FAD05A"
              stroke="#BA7612"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <ellipse cx="55.8" cy="51.5" rx="2.3" ry="2" fill="#E88B72" />
          </g>
        )}

        {avatarId === 'calico-mouse' && (
          <g>
            {/* Chubby curled tail peeking right */}
            <path d="M51 54 C57 52, 58 44, 53 41" fill="none" stroke="#3F363A" strokeWidth="4.2" strokeLinecap="round" />
            {/* Calico ears: left tangerine, right charcoal */}
            <circle cx="18" cy="21" r="10.2" fill="#F29E3E" stroke="#A65E14" strokeWidth="1.5" />
            <circle cx="18.4" cy="21.4" r="5.4" fill="#FAD2C0" />
            <circle cx="46" cy="21" r="10.2" fill="#3F363A" stroke="#241E21" strokeWidth="1.5" />
            <circle cx="45.6" cy="21.4" r="5.4" fill="#F5BDC6" />
            {/* Plump creamy calico body & head */}
            <path
              d="M11 45 C11 26, 20 18, 32 18 C44 18, 53 26, 53 45 C53 56, 48 64, 32 64 C16 64, 11 56, 11 45 Z"
              fill="#FFFBF4"
              stroke="#C9B8A8"
              strokeWidth="1.5"
            />
            {/* Calico forehead patches */}
            <path d="M16 25 C21 19, 28 19, 29 27 C24 29, 18 28, 16 25 Z" fill="#F29E3E" />
            <path d="M35 20 C44 20, 50 26, 51 35 C43 34, 37 29, 35 20 Z" fill="#3F363A" />
            <path d="M38 56 C44 53, 50 53, 52 60 L51 64 L36 64 Z" fill="#F29E3E" />
            {/* Cheek blush */}
            <ellipse cx="19" cy="39" rx="4.2" ry="2.5" fill={`url(#av-blush-${uid})`} />
            <ellipse cx="44" cy="39" rx="4.2" ry="2.5" fill={`url(#av-blush-${uid})`} />
            {/* Cute calm/smug bright eyes */}
            <circle cx="24" cy="34.5" r="2.8" fill="#2A1B12" />
            <circle cx="25" cy="33.5" r="1" fill="#FFFFFF" />
            <circle cx="38.5" cy="34.5" r="2.8" fill="#2A1B12" />
            <circle cx="39.5" cy="33.5" r="1" fill="#FFFFFF" />
            {/* Pink nose & gentle smile */}
            <ellipse cx="31.2" cy="38.5" rx="2.6" ry="1.8" fill="#EC8490" />
            <path d="M27.8 41.8 Q31.2 44.2 34.6 41.8" fill="none" stroke="#6B4C3E" strokeWidth="1.5" strokeLinecap="round" />
            {/* Cute raised paw showing pink toe beans */}
            <ellipse cx="41" cy="50" rx="6.6" ry="6" fill="#FFFDF9" stroke="#C9B8A8" strokeWidth="1.4" />
            <ellipse cx="41" cy="51.4" rx="2.7" ry="2" fill="#F7A7B2" />
            <circle cx="38.2" cy="48.2" r="1.15" fill="#F7A7B2" />
            <circle cx="41" cy="47.2" r="1.15" fill="#F7A7B2" />
            <circle cx="43.8" cy="48.2" r="1.15" fill="#F7A7B2" />
          </g>
        )}
      </g>
    </svg>
  );
}

function MiniCornerPaw({ color = '#F493A4' }: { color?: string }) {
  return (
    <svg viewBox="0 0 18 18" width="14" height="14" aria-hidden="true">
      <circle cx="9" cy="9" r="8.2" fill="#FFFDFB" stroke="#F0B542" strokeWidth="1.4" />
      <ellipse cx="9" cy="11.2" rx="3.4" ry="2.5" fill={color} />
      <circle cx="5.5" cy="7.6" r="1.45" fill={color} />
      <circle cx="9" cy="6.2" r="1.55" fill={color} />
      <circle cx="12.5" cy="7.6" r="1.45" fill={color} />
    </svg>
  );
}

/**
 * Framed Avatar widget matching Meowdoku's photo-1.png & photo-4.png with sculpted top crown/ornament,
 * corner pink paw prints, bottom golden jingle bell on gold-crown, vibrant multi-stop rim, and purple level tag.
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
  const uid = useId().replace(/:/g, '');
  const frame = getFrameById(frameId);
  const showPaws =
    frame.accent === 'crown' || frame.accent === 'bow' || frame.accent === 'cheese';
  const showBell = frame.accent === 'crown';
  const showEars = frame.accent === 'crown' || frame.accent === 'cheese';

  return (
    <span
      className={`framed-avatar framed-avatar--${frame.accent}`}
      style={{
        width: size,
        height: size,
        borderColor: frame.borderColor,
        background: frame.bgGradient,
        boxShadow: `0 4px 12px rgba(102, 64, 34, 0.18), inset 0 1.5px 0 rgba(255, 255, 255, 0.8), 0 0 0 1.5px ${frame.borderColor}40`,
      }}
    >
      {/* Cute subtle rounded ear-corners on royal frames */}
      {showEars && (
        <>
          <span
            className="frame-ear-bump frame-ear-bump--left"
            style={{
              position: 'absolute',
              top: -5,
              left: 3,
              width: 12,
              height: 10,
              borderRadius: '50% 50% 0 0',
              background: frame.borderColor,
              border: '1.5px solid #D98F1E',
              pointerEvents: 'none',
            }}
            aria-hidden="true"
          />
          <span
            className="frame-ear-bump frame-ear-bump--right"
            style={{
              position: 'absolute',
              top: -5,
              right: 3,
              width: 12,
              height: 10,
              borderRadius: '50% 50% 0 0',
              background: frame.borderColor,
              border: '1.5px solid #D98F1E',
              pointerEvents: 'none',
            }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Top sculpted ornament */}
      {frame.accent === 'crown' && (
        <svg className="frame-ornament-top" viewBox="0 0 32 16" width="26" height="13" aria-hidden="true">
          <defs>
            <linearGradient id={`fr-cr-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF29A" />
              <stop offset="55%" stopColor="#FAC032" />
              <stop offset="100%" stopColor="#CC7E0D" />
            </linearGradient>
          </defs>
          <path
            d="M4 14.5 L2.5 5 L10 9.5 L16 2.5 L22 9.5 L29.5 5 L28 14.5 Z"
            fill={`url(#fr-cr-${uid})`}
            stroke="#9C5B0B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="2.5" r="1.8" fill="#FFF6BE" stroke="#9C5B0B" strokeWidth="0.9" />
          <circle cx="16" cy="11" r="1.7" fill="#E84B5B" />
        </svg>
      )}
      {frame.accent === 'bow' && (
        <svg className="frame-ornament-top" viewBox="0 0 32 16" width="26" height="13" aria-hidden="true">
          <ellipse cx="10" cy="8.5" rx="7" ry="4.5" fill="#F26B8A" stroke="#B53856" strokeWidth="1.2" transform="rotate(-10 10 8.5)" />
          <ellipse cx="22" cy="8.5" rx="7" ry="4.5" fill="#F26B8A" stroke="#B53856" strokeWidth="1.2" transform="rotate(10 22 8.5)" />
          <circle cx="16" cy="8.5" r="3.2" fill="#FFE8EF" stroke="#B53856" strokeWidth="1.2" />
        </svg>
      )}
      {frame.accent === 'leaf' && (
        <svg className="frame-ornament-top" viewBox="0 0 32 16" width="26" height="13" aria-hidden="true">
          <path d="M16 13 C10 6, 4 6, 3 11 C8 14, 13 14, 16 13 Z" fill="#5CB65F" stroke="#347536" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M16 13 C22 6, 28 6, 29 11 C24 14, 19 14, 16 13 Z" fill="#77D17A" stroke="#347536" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="16" cy="12" r="2.2" fill="#FFE169" />
        </svg>
      )}
      {frame.accent === 'stars' && (
        <svg className="frame-ornament-top" viewBox="0 0 32 16" width="26" height="13" aria-hidden="true">
          <polygon points="16,1.2 18,5.6 22.8,6.2 19.2,9.4 20.1,14 16,11.7 11.9,14 12.8,9.4 9.2,6.2 14,5.6" fill="#FFE052" stroke="#C7820A" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="6.5" cy="9.5" r="1.7" fill="#A5BEFF" />
          <circle cx="25.5" cy="9.5" r="1.7" fill="#A5BEFF" />
        </svg>
      )}
      {frame.accent === 'cheese' && (
        <svg className="frame-ornament-top" viewBox="0 0 32 16" width="26" height="13" aria-hidden="true">
          <path d="M6 14 L16 2.5 L26 14 Z" fill="#FCC83E" stroke="#A6620B" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="15" cy="10.2" r="1.7" fill="#D18310" />
          <circle cx="19.5" cy="11.8" r="1.2" fill="#D18310" />
        </svg>
      )}

      <ProfileAvatarSvg avatarId={avatarId} size={size - 8} />

      {/* Bottom corner pink paw prints matching Meowdoku's photo-1.png & photo-4.png */}
      {showPaws && size >= 44 && (
        <>
          <span
            className="frame-corner-paw frame-corner-paw--left"
            style={{
              position: 'absolute',
              left: -5,
              bottom: -5,
              lineHeight: 0,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 1px 1.5px rgba(70, 40, 18, 0.25))',
            }}
            aria-hidden="true"
          >
            <MiniCornerPaw />
          </span>
          <span
            className="frame-corner-paw frame-corner-paw--right"
            style={{
              position: 'absolute',
              right: -5,
              bottom: -5,
              lineHeight: 0,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 1px 1.5px rgba(70, 40, 18, 0.25))',
            }}
            aria-hidden="true"
          >
            <MiniCornerPaw />
          </span>
        </>
      )}

      {/* Tiny golden jingle bell & ribbon at bottom center on gold-crown */}
      {showBell && size >= 44 && (
        <span
          className="frame-ornament-bottom"
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -7,
            transform: 'translateX(-50%)',
            lineHeight: 0,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 1px 2px rgba(80, 42, 16, 0.28))',
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 26 16" width="22" height="14">
            <ellipse cx="8" cy="7.5" rx="5.2" ry="3.2" fill="#F26B8A" stroke="#B53856" strokeWidth="1" transform="rotate(-14 8 7.5)" />
            <ellipse cx="18" cy="7.5" rx="5.2" ry="3.2" fill="#F26B8A" stroke="#B53856" strokeWidth="1" transform="rotate(14 18 7.5)" />
            <circle cx="13" cy="9.5" r="4.6" fill="#FFD449" stroke="#B5720C" strokeWidth="1.2" />
            <circle cx="11.6" cy="8.1" r="1.4" fill="#FFF7C8" opacity="0.85" />
            <path d="M10.2 10.6 Q13 12 15.8 10.6" fill="none" stroke="#9B5B08" strokeWidth="1.1" strokeLinecap="round" />
            <circle cx="13" cy="11.2" r="1" fill="#8C4E06" />
          </svg>
        </span>
      )}

      {levelBadge !== undefined && (
        <span
          className="avatar-level-tag"
          style={{
            background: frame.badgeColor,
            border: '1.5px solid #FFFFFF',
          }}
        >
          {levelBadge}
        </span>
      )}
    </span>
  );
}

/**
 * Dramatic Pixar 3D crying mouse hugging a glowing cracked Golden Cheese Wedge (matching photo-2.png!).
 */
export function CryingMouseMascot({ mouse }: { mouse: MouseCompanion }) {
  return (
    <div
      className="crying-mouse-3d-wrap crying-mouse-svg"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-hidden="true"
    >
      {/* Warm pulsing golden glow radiating behind the cracked cheese */}
      <span
        className="crying-cheese-glow"
        style={{
          position: 'absolute',
          left: '22%',
          right: '22%',
          top: '44%',
          bottom: '16%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 214, 88, 0.62) 0%, rgba(246, 166, 35, 0.28) 48%, rgba(246, 166, 35, 0) 76%)',
          filter: 'blur(10px)',
          pointerEvents: 'none',
        }}
      />

      <img
        src="./art/mouse-crying.webp"
        alt=""
        draggable={false}
        decoding="async"
        className="crying-mouse-img"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          userSelect: 'none',
          filter:
            mouse.spriteFilter === 'none'
              ? 'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.36))'
              : `${mouse.spriteFilter} drop-shadow(0 12px 24px rgba(0, 0, 0, 0.36))`,
        }}
      />

      {/* Animated shimmering crystal tear glints aligned to eye tear streams */}
      <svg
        viewBox="0 0 389 512"
        className="crying-tear-overlay"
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
        <g className="tear-drop tear-drop--left">
          <ellipse cx="147" cy="216" rx="5.5" ry="9" fill="#E3F5FF" opacity="0.88" />
          <path d="M147 196 L149 203 L156 205 L149 207 L147 214 L145 207 L138 205 L145 203 Z" fill="#FFFFFF" opacity="0.92" />
        </g>
        <g className="tear-drop tear-drop--right">
          <ellipse cx="272" cy="198" rx="5.5" ry="9" fill="#E3F5FF" opacity="0.88" />
          <path d="M272 178 L274 185 L281 187 L274 189 L272 196 L270 189 L263 187 L270 185 Z" fill="#FFFFFF" opacity="0.92" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Pixar 3D plush braided yarn orb & golden/turquoise feather Streak Emblem matching photo-9.png!
 */
export function StreakEmblemSvg({ size = 140 }: { size?: number }) {
  return (
    <img
      src="./art/streak-emblem.webp"
      alt=""
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      className="streak-emblem-svg streak-emblem-img"
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'block',
        userSelect: 'none',
        filter: 'drop-shadow(0 6px 12px rgba(176, 98, 16, 0.22))',
      }}
      aria-hidden="true"
    />
  );
}

/**
 * Ultra-glossy 3D-shaded Pixar-style Gift Box SVG with mouse-ear bow, jingle bell,
 * and front golden paw/cheese seal badge (matching photo-5.png & photo-9.png).
 */
export function GiftBoxSvg({
  color = 'gold',
  size = 38,
}: {
  color?: 'red' | 'blue' | 'green' | 'gold';
  size?: number;
}) {
  const uid = useId().replace(/:/g, '');

  const palette = {
    red: {
      boxHi: '#FF7064',
      boxMid: '#EE4C40',
      boxLo: '#C52920',
      lidHi: '#FF867A',
      lidLo: '#E33B30',
      ribHi: '#FFE985',
      ribMid: '#F9C432',
      ribLo: '#CE860E',
      sealFill: '#FFF2C4',
      sealStroke: '#D48C16',
      sealInk: '#D94235',
    },
    blue: {
      boxHi: '#74B9FF',
      boxMid: '#4893ED',
      boxLo: '#2669C4',
      lidHi: '#8ECAFF',
      lidLo: '#3B82DE',
      ribHi: '#F0F7FF',
      ribMid: '#C2DEFF',
      ribLo: '#7BA8DF',
      sealFill: '#EAF5FF',
      sealStroke: '#5994D6',
      sealInk: '#2F72C4',
    },
    green: {
      boxHi: '#93E67F',
      boxMid: '#63C454',
      boxLo: '#3B9631',
      lidHi: '#A8F096',
      lidLo: '#53B545',
      ribHi: '#F3FFE8',
      ribMid: '#D0F5B8',
      ribLo: '#7DB865',
      sealFill: '#F2FFE6',
      sealStroke: '#5FA84D',
      sealInk: '#3D8C32',
    },
    gold: {
      boxHi: '#FFE478',
      boxMid: '#F9BD2E',
      boxLo: '#D4830B',
      lidHi: '#FFEC94',
      lidLo: '#EDAA18',
      ribHi: '#FF7B6B',
      ribMid: '#EE4B3E',
      ribLo: '#BA281E',
      sealFill: '#FFF6D4',
      sealStroke: '#D18210',
      sealInk: '#D97B0E',
    },
  }[color];

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="gift-box-svg" aria-hidden="true">
      <defs>
        <filter id={`gb-sh-${uid}`} x="-16%" y="-14%" width="132%" height="134%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#5C3210" floodOpacity="0.24" />
        </filter>
        <linearGradient id={`gb-box-${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor={palette.boxHi} />
          <stop offset="55%" stopColor={palette.boxMid} />
          <stop offset="100%" stopColor={palette.boxLo} />
        </linearGradient>
        <linearGradient id={`gb-lid-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.lidHi} />
          <stop offset="100%" stopColor={palette.lidLo} />
        </linearGradient>
        <linearGradient id={`gb-rib-${uid}`} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor={palette.ribHi} />
          <stop offset="55%" stopColor={palette.ribMid} />
          <stop offset="100%" stopColor={palette.ribLo} />
        </linearGradient>
      </defs>

      <g filter={`url(#gb-sh-${uid})`}>
        {/* Soft grounded floor shadow */}
        <ellipse cx="24" cy="43.5" rx="16" ry="2.8" fill="rgba(74, 42, 18, 0.16)" />

        {/* Box base */}
        <rect x="7.5" y="19" width="33" height="23.5" rx="6" fill={`url(#gb-box-${uid})`} />
        {/* Lid overhang cast shadow */}
        <rect x="7.5" y="19.5" width="33" height="4.2" fill="#3B1C08" opacity="0.16" />

        {/* Glossy vertical satin ribbon on box */}
        <rect x="20.2" y="19" width="7.6" height="23.5" fill={`url(#gb-rib-${uid})`} />
        <line x1="22" y1="20" x2="22" y2="41.5" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.45" />

        {/* Beveled rounded lid */}
        <rect x="5" y="12.5" width="38" height="9" rx="4.2" fill={`url(#gb-lid-${uid})`} />
        <rect x="7.5" y="13.8" width="33" height="2.6" rx="1.3" fill="#FFFFFF" opacity="0.34" />
        {/* Ribbon wrap across lid */}
        <rect x="20" y="12.5" width="8" height="9" rx="1.5" fill={`url(#gb-rib-${uid})`} />

        {/* Sculpted mouse-ear bow loops on top */}
        <path
          d="M23.5 13 C18 4, 8 4.5, 9.5 11.5 C10.8 16, 18 15.5, 23.5 13.5 Z"
          fill={`url(#gb-rib-${uid})`}
          stroke={palette.ribLo}
          strokeWidth="1"
        />
        <path
          d="M24.5 13 C30 4, 40 4.5, 38.5 11.5 C37.2 16, 30 15.5, 24.5 13.5 Z"
          fill={`url(#gb-rib-${uid})`}
          stroke={palette.ribLo}
          strokeWidth="1"
        />
        <ellipse cx="14.6" cy="9.2" rx="2.8" ry="1.3" fill="#FFFFFF" opacity="0.52" transform="rotate(-18 14.6 9.2)" />
        <ellipse cx="33.4" cy="9.2" rx="2.8" ry="1.3" fill="#FFFFFF" opacity="0.52" transform="rotate(18 33.4 9.2)" />
        {/* Center knot + tiny gleaming golden bell */}
        <circle cx="24" cy="12.2" r="3.4" fill={palette.ribHi} stroke={palette.ribLo} strokeWidth="1" />
        <circle cx="24" cy="15.8" r="2.4" fill="#FFE066" stroke="#B5720C" strokeWidth="0.9" />
        <circle cx="23.3" cy="15.1" r="0.7" fill="#FFFFFF" opacity="0.9" />

        {/* Front raised circular paw/cheese seal badge */}
        <circle cx="24" cy="31" r="6.4" fill={palette.sealFill} stroke={palette.sealStroke} strokeWidth="1.4" />
        <ellipse cx="24" cy="32.4" rx="2.6" ry="2" fill={palette.sealInk} />
        <circle cx="21.3" cy="29.4" r="1.15" fill={palette.sealInk} />
        <circle cx="24" cy="28.3" r="1.2" fill={palette.sealInk} />
        <circle cx="26.7" cy="29.4" r="1.15" fill={palette.sealInk} />
      </g>
    </svg>
  );
}

/**
 * Pixar 3D League Trophy Figurine art matching Meowdoku's photo-5.png leaderboard tiers:
 * - iron: grey-white mouse holding puzzle notebook on iron pedestal
 * - bronze: cinnamon mouse on bronze pedestal
 * - silver: bright metallic silver-blue finish on iron figurine
 * - gold: royal crowned golden mouse holding cheese star on gold pedestal
 * - roquefort: majestic royal amethyst-pearl finish on gold figurine
 */
export function LeagueFigurineArt({
  tierId,
  locked = false,
  size = 132,
  className = '',
}: {
  tierId: string;
  locked?: boolean;
  size?: number;
  className?: string;
}) {
  const tierConfig: Record<string, { src: string; filter: string; glow: string }> = {
    iron: {
      src: './art/league-iron.webp',
      filter: '',
      glow: 'rgba(138, 144, 152, 0.24)',
    },
    bronze: {
      src: './art/league-bronze.webp',
      filter: '',
      glow: 'rgba(204, 134, 78, 0.28)',
    },
    silver: {
      src: './art/league-iron.webp',
      filter: 'brightness(1.16) contrast(1.06) saturate(0.75)',
      glow: 'rgba(148, 178, 218, 0.34)',
    },
    gold: {
      src: './art/league-gold.webp',
      filter: '',
      glow: 'rgba(248, 194, 58, 0.38)',
    },
    roquefort: {
      src: './art/league-gold.webp',
      filter: 'sepia(0.22) hue-rotate(218deg) saturate(1.22) brightness(1.06) contrast(1.04)',
      glow: 'rgba(164, 126, 232, 0.38)',
    },
  };

  const config = tierConfig[tierId] ?? tierConfig.iron;
  const composedFilter = [
    config.filter,
    locked ? 'grayscale(0.72) opacity(0.72)' : '',
    'drop-shadow(0 8px 14px rgba(68, 42, 20, 0.24))',
  ]
    .filter(Boolean)
    .join(' ');

  const boxWidth = Math.round(size * 0.76);

  return (
    <span
      className={[
        'league-figurine-wrap',
        locked ? 'league-figurine-wrap--locked' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: boxWidth,
        height: size,
        lineHeight: 0,
      }}
      aria-hidden="true"
    >
      {!locked && (
        <span
          className="league-figurine-glow"
          style={{
            position: 'absolute',
            inset: '12% 4%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${config.glow} 0%, transparent 72%)`,
            filter: 'blur(8px)',
            pointerEvents: 'none',
          }}
        />
      )}
      <img
        src={config.src}
        alt=""
        width={boxWidth}
        height={size}
        draggable={false}
        decoding="async"
        className={`league-figurine-img ${locked ? 'league-figurine-img--locked' : ''}`}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          userSelect: 'none',
          filter: composedFilter,
        }}
      />
    </span>
  );
}
