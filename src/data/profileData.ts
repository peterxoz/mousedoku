export type AvatarId =
  | 'mouse-classic'
  | 'panda'
  | 'corgi'
  | 'gator'
  | 'chick'
  | 'duck'
  | 'lion'
  | 'calico-mouse';

export type FrameId =
  | 'gold-crown'
  | 'cozy-wood'
  | 'berry-bow'
  | 'meadow-leaf'
  | 'sky-ribbon'
  | 'royal-cheese';

export interface ProfileAvatar {
  id: AvatarId;
  name: string;
  bg: string;
}

export interface ProfileFrame {
  id: FrameId;
  name: string;
  borderColor: string;
  bgGradient: string;
  badgeColor: string;
  accent: 'crown' | 'wood' | 'bow' | 'leaf' | 'stars' | 'cheese';
  unlockLabel: string;
  unlockCheck: (solved: number, streak: number) => boolean;
}

export interface CountryOption {
  code: string;
  label: string;
  flag: string;
}

export interface LeagueTier {
  id: string;
  name: string;
  requiredStars: number;
  furColor: string;
  furShade: string;
  earInner: string;
  badgeColor: string;
  pedestalColor: string;
}

export const PROFILE_AVATARS: ProfileAvatar[] = [
  { id: 'mouse-classic', name: 'Pip', bg: '#E3F0EC' },
  { id: 'panda', name: 'Bamboo', bg: '#E5F2DA' },
  { id: 'corgi', name: 'Sunny', bg: '#FFF1BF' },
  { id: 'gator', name: 'Snappy', bg: '#DCF3DC' },
  { id: 'chick', name: 'Peep', bg: '#DFF3FB' },
  { id: 'duck', name: 'Quackers', bg: '#FFF0B8' },
  { id: 'lion', name: 'Leo', bg: '#FAD9D4' },
  { id: 'calico-mouse', name: 'Cheddar', bg: '#E6DEF7' },
];

export const PROFILE_FRAMES: ProfileFrame[] = [
  {
    id: 'gold-crown',
    name: 'Golden Crown',
    borderColor: '#F4BA43',
    bgGradient: 'linear-gradient(180deg, #FFF4D2 0%, #FDE4A4 100%)',
    badgeColor: '#8A6CD6',
    accent: 'crown',
    unlockLabel: 'Unlocked',
    unlockCheck: () => true,
  },
  {
    id: 'cozy-wood',
    name: 'Pantry Wood',
    borderColor: '#B57B4C',
    bgGradient: 'linear-gradient(180deg, #FBF1E4 0%, #EEDAC2 100%)',
    badgeColor: '#8C5835',
    accent: 'wood',
    unlockLabel: 'Unlocked',
    unlockCheck: () => true,
  },
  {
    id: 'berry-bow',
    name: 'Berry Ribbon',
    borderColor: '#E57A93',
    bgGradient: 'linear-gradient(180deg, #FFEBF0 0%, #FAD0DB 100%)',
    badgeColor: '#D65170',
    accent: 'bow',
    unlockLabel: 'Solve 3 boards',
    unlockCheck: (solved) => solved >= 3,
  },
  {
    id: 'meadow-leaf',
    name: 'Clover Wreath',
    borderColor: '#69B06B',
    bgGradient: 'linear-gradient(180deg, #ECF9EC 0%, #CEEBCF 100%)',
    badgeColor: '#488B4A',
    accent: 'leaf',
    unlockLabel: 'Solve 10 boards',
    unlockCheck: (solved) => solved >= 10,
  },
  {
    id: 'sky-ribbon',
    name: 'Starlight Blue',
    borderColor: '#7A96EE',
    bgGradient: 'linear-gradient(180deg, #EEF2FF 0%, #D4DFFB 100%)',
    badgeColor: '#5B77D8',
    accent: 'stars',
    unlockLabel: '3-day streak',
    unlockCheck: (_, streak) => streak >= 3,
  },
  {
    id: 'royal-cheese',
    name: 'Royal Cheese',
    borderColor: '#F29B1E',
    bgGradient: 'linear-gradient(180deg, #FFF5CC 0%, #FBD674 100%)',
    badgeColor: '#D9720A',
    accent: 'cheese',
    unlockLabel: 'Solve 25 boards',
    unlockCheck: (solved) => solved >= 25,
  },
];

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'US', label: 'US', flag: '🇺🇸' },
  { code: 'MD', label: 'Mousedoku', flag: '🐭' },
  { code: 'CA', label: 'CA', flag: '🇨🇦' },
  { code: 'GB', label: 'UK', flag: '🇬🇧' },
  { code: 'AU', label: 'AU', flag: '🇦🇺' },
  { code: 'DE', label: 'DE', flag: '🇩🇪' },
  { code: 'FR', label: 'FR', flag: '🇫🇷' },
  { code: 'ES', label: 'ES', flag: '🇪🇸' },
  { code: 'IT', label: 'IT', flag: '🇮🇹' },
  { code: 'JP', label: 'JP', flag: '🇯🇵' },
  { code: 'KR', label: 'KR', flag: '🇰🇷' },
  { code: 'BR', label: 'BR', flag: '🇧🇷' },
  { code: 'MX', label: 'MX', flag: '🇲🇽' },
  { code: 'NL', label: 'NL', flag: '🇳🇱' },
  { code: 'SE', label: 'SE', flag: '🇸🇪' },
  { code: 'IN', label: 'IN', flag: '🇮🇳' },
];

export const LEAGUE_TIERS: LeagueTier[] = [
  {
    id: 'iron',
    name: 'Iron',
    requiredStars: 0,
    furColor: '#5A5552',
    furShade: '#3A3533',
    earInner: '#E7B0B5',
    badgeColor: '#8B8785',
    pedestalColor: '#B8B0A8',
  },
  {
    id: 'bronze',
    name: 'Bronze',
    requiredStars: 10,
    furColor: '#CFA07A',
    furShade: '#A97750',
    earInner: '#F3C4B8',
    badgeColor: '#C57D48',
    pedestalColor: '#D9A77F',
  },
  {
    id: 'silver',
    name: 'Silver',
    requiredStars: 25,
    furColor: '#B9C3CE',
    furShade: '#8E9AA8',
    earInner: '#F4C6CD',
    badgeColor: '#7B90A6',
    pedestalColor: '#CBD4DE',
  },
  {
    id: 'gold',
    name: 'Gold',
    requiredStars: 50,
    furColor: '#F0BC52',
    furShade: '#CE9228',
    earInner: '#F9D5B8',
    badgeColor: '#E59A1C',
    pedestalColor: '#F5CF74',
  },
  {
    id: 'roquefort',
    name: 'Roquefort',
    requiredStars: 100,
    furColor: '#EFE6DA',
    furShade: '#CFC2B2',
    earInner: '#F6C2C7',
    badgeColor: '#8465D1',
    pedestalColor: '#D9CEF5',
  },
];

export function getAvatarById(id: string): ProfileAvatar {
  return PROFILE_AVATARS.find((a) => a.id === id) ?? PROFILE_AVATARS[0];
}

export function getFrameById(id: string): ProfileFrame {
  return PROFILE_FRAMES.find((f) => f.id === id) ?? PROFILE_FRAMES[0];
}

export function getCountryByCode(code: string): CountryOption {
  return COUNTRY_OPTIONS.find((c) => c.code === code) ?? COUNTRY_OPTIONS[0];
}

export function getCurrentLeagueIndex(stars: number): number {
  let idx = 0;
  for (let i = 0; i < LEAGUE_TIERS.length; i++) {
    if (stars >= LEAGUE_TIERS[i].requiredStars) idx = i;
  }
  return idx;
}
