export type MouseAccessory =
  | 'none'
  | 'cheese-crumb'
  | 'scarf'
  | 'chef-hat'
  | 'bow'
  | 'leaf'
  | 'glasses'
  | 'beret'
  | 'flower'
  | 'bandana'
  | 'star-pin'
  | 'crown';

export interface MouseCompanion {
  id: string;
  name: string;
  title: string;
  bio: string;
  furColor: string;
  furShade: string;
  earInner: string;
  noseColor: string;
  cheekColor: string;
  accentColor: string;
  accessory: MouseAccessory;
  unlockLabel: string;
  unlockCheck: (stats: UnlockStatsView) => boolean;
}

export interface UnlockStatsView {
  totalSolved: number;
  flawlessSolved: number;
  highestCampaignLevel: number;
  bestDailyStreak: number;
  dailyCompletedCount: number;
  solvedByDifficulty: Record<'easy' | 'medium' | 'hard' | 'impossible', number>;
}

export const MOUSE_COMPANIONS: MouseCompanion[] = [
  {
    id: 'pip',
    name: 'Pip',
    title: 'Field Mouse',
    bio: 'Your starter companion who loves warm sunbeams and crisp logic.',
    furColor: '#C8B8A6',
    furShade: '#A99682',
    earInner: '#F4C2C2',
    noseColor: '#E58A94',
    cheekColor: '#F6B4B8',
    accentColor: '#F4B942',
    accessory: 'none',
    unlockLabel: 'Unlocked from the start',
    unlockCheck: () => true,
  },
  {
    id: 'cheddar',
    name: 'Cheddar',
    title: 'Golden Nibbler',
    bio: 'Always spots the smallest colored region before anyone else.',
    furColor: '#E8B86D',
    furShade: '#CC984B',
    earInner: '#F9D6C1',
    noseColor: '#D97B6C',
    cheekColor: '#F4A98E',
    accentColor: '#F6C84C',
    accessory: 'cheese-crumb',
    unlockLabel: 'Solve 3 puzzles',
    unlockCheck: (s) => s.totalSolved >= 3,
  },
  {
    id: 'mochi',
    name: 'Mochi',
    title: 'Snowy Puff',
    bio: 'Soft as flour, patient as a teapot waiting to whistle.',
    furColor: '#F2ECE4',
    furShade: '#D9CFC2',
    earInner: '#F7C9CF',
    noseColor: '#E88F9A',
    cheekColor: '#F8BCC4',
    accentColor: '#E06D53',
    accessory: 'bow',
    unlockLabel: 'Reach Campaign Level 10',
    unlockCheck: (s) => s.highestCampaignLevel >= 10,
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    title: 'Pantry Baker',
    bio: 'Measures every row and column twice before placing a paw.',
    furColor: '#CFA07A',
    furShade: '#B07F58',
    earInner: '#F2C3B3',
    noseColor: '#8B5A42',
    cheekColor: '#EDAC98',
    accentColor: '#FFFFFF',
    accessory: 'chef-hat',
    unlockLabel: 'Earn 3 flawless solves',
    unlockCheck: (s) => s.flawlessSolved >= 3,
  },
  {
    id: 'clover',
    name: 'Clover',
    title: 'Meadow Scout',
    bio: 'Tucks a fresh sprout behind one ear for good deductions.',
    furColor: '#B5AFA4',
    furShade: '#918B80',
    earInner: '#EDC4BF',
    noseColor: '#D88488',
    cheekColor: '#F1B4B2',
    accentColor: '#6EA86B',
    accessory: 'leaf',
    unlockLabel: 'Complete your first Daily Challenge',
    unlockCheck: (s) => s.dailyCompletedCount >= 1,
  },
  {
    id: 'pebble',
    name: 'Pebble',
    title: 'Scholar Mouse',
    bio: 'Never misses a diagonal corner behind those round spectacles.',
    furColor: '#9AA3AD',
    furShade: '#78828E',
    earInner: '#E8BFC6',
    noseColor: '#C47B86',
    cheekColor: '#EAB4BD',
    accentColor: '#5B4636',
    accessory: 'glasses',
    unlockLabel: 'Solve 5 Medium puzzles',
    unlockCheck: (s) => s.solvedByDifficulty.medium >= 5,
  },
  {
    id: 'nutmeg',
    name: 'Nutmeg',
    title: 'Cozy Knitter',
    bio: 'Wears a warm knitted scarf during chilly evening boards.',
    furColor: '#B37A54',
    furShade: '#8E5B39',
    earInner: '#EEBFA8',
    noseColor: '#633B28',
    cheekColor: '#E5A38C',
    accentColor: '#C95B48',
    accessory: 'scarf',
    unlockLabel: 'Reach Campaign Level 25',
    unlockCheck: (s) => s.highestCampaignLevel >= 25,
  },
  {
    id: 'brie',
    name: 'Brie',
    title: 'Parisian Artist',
    bio: 'Sketches bold X marks across rows with effortless flair.',
    furColor: '#EFE4D2',
    furShade: '#D3C3AA',
    earInner: '#F4C5C1',
    noseColor: '#D98682',
    cheekColor: '#F5B5B0',
    accentColor: '#4A7C7E',
    accessory: 'beret',
    unlockLabel: 'Reach a 3-day Daily Streak',
    unlockCheck: (s) => s.bestDailyStreak >= 3,
  },
  {
    id: 'olive',
    name: 'Olive',
    title: 'Garden Dreamer',
    bio: 'Loves calm puzzles and blooming buttercups.',
    furColor: '#C4B393',
    furShade: '#A29070',
    earInner: '#F2C5BB',
    noseColor: '#B86E66',
    cheekColor: '#EEB0A6',
    accentColor: '#F2C14E',
    accessory: 'flower',
    unlockLabel: 'Solve 5 Hard puzzles',
    unlockCheck: (s) => s.solvedByDifficulty.hard >= 5,
  },
  {
    id: 'waffles',
    name: 'Waffles',
    title: 'Trail Explorer',
    bio: 'Always ready to map out snaking 9×9 cheese labyrinths.',
    furColor: '#D89B5B',
    furShade: '#B67B3E',
    earInner: '#F6CCA8',
    noseColor: '#7A462B',
    cheekColor: '#EDA988',
    accentColor: '#3E826C',
    accessory: 'bandana',
    unlockLabel: 'Reach Campaign Level 50',
    unlockCheck: (s) => s.highestCampaignLevel >= 50,
  },
  {
    id: 'truffle',
    name: 'Truffle',
    title: 'Midnight Stargazer',
    bio: 'Spots chain contradictions even in the deepest dark burrow.',
    furColor: '#695E58',
    furShade: '#4C433E',
    earInner: '#D6A6A6',
    noseColor: '#E59B9E',
    cheekColor: '#D9999B',
    accentColor: '#F7C948',
    accessory: 'star-pin',
    unlockLabel: 'Solve an Impossible puzzle',
    unlockCheck: (s) => s.solvedByDifficulty.impossible >= 1,
  },
  {
    id: 'roquefort',
    name: 'Roquefort',
    title: 'Grand Cheese Monarch',
    bio: 'Keeper of the Golden Cheese Vault and master of pure logic.',
    furColor: '#E6DDD0',
    furShade: '#C7BBAE',
    earInner: '#F5C4C4',
    noseColor: '#D87D86',
    cheekColor: '#F3B2B6',
    accentColor: '#F4B942',
    accessory: 'crown',
    unlockLabel: 'Solve 25 puzzles or reach a 7-day streak',
    unlockCheck: (s) => s.totalSolved >= 25 || s.bestDailyStreak >= 7,
  },
];

export function getMouseById(id: string): MouseCompanion {
  return MOUSE_COMPANIONS.find((m) => m.id === id) ?? MOUSE_COMPANIONS[0];
}

export function getUnlockedMice(stats: UnlockStatsView): MouseCompanion[] {
  return MOUSE_COMPANIONS.filter((m) => m.unlockCheck(stats));
}
