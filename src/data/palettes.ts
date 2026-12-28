export type ThemeId = 'pantry' | 'meadow' | 'midnight' | 'colorblind';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  defaultPatterns: boolean;
  /** 10 distinct region fill colors (indices 0..9) */
  regionColors: readonly string[];
  /** Distinct accent stroke/pattern ink over region cells */
  xColor: string;
  borderOuter: string;
  borderRegion: string;
  borderInner: string;
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  pantry: {
    id: 'pantry',
    name: 'Warm Pantry',
    description: 'Cozy cream paper & warm pastel cheese hues',
    isDark: false,
    defaultPatterns: false,
    regionColors: [
      '#FCE09B', // Honey Cheddar
      '#C6E2B5', // Fresh Sage
      '#B8DBF0', // Milk Sky
      '#F8C3BE', // Berry Jam
      '#DAC7EC', // Lavender Tea
      '#FBD0A0', // Apricot Tart
      '#B4E4D4', // Mint Leaf
      '#F3DFB8', // Toasted Oat
      '#C2CEF2', // Cornflower
      '#F3C7DF', // Rosehip
    ],
    xColor: '#6D523E',
    borderOuter: '#3F2D20',
    borderRegion: '#4A3628',
    borderInner: 'rgba(74, 54, 40, 0.22)',
  },
  meadow: {
    id: 'meadow',
    name: 'Pastel Meadow',
    description: 'Crisp sunlit botanical shades on soft linen',
    isDark: false,
    defaultPatterns: false,
    regionColors: [
      '#D6EBC1', // Clover Green
      '#FBE59F', // Buttercup
      '#BEE3EA', // Brook Blue
      '#F7C9C0', // Poppy Petal
      '#E2D1F0', // Wisteria
      '#FCD5AA', // Marigold
      '#BCE5CE', // Fern Mint
      '#EADCC4', // Birch Sand
      '#C7D7F5', // Morning Sky
      '#F5CCE2', // Wild Rose
    ],
    xColor: '#485A4B',
    borderOuter: '#2E3D31',
    borderRegion: '#394A3D',
    borderInner: 'rgba(57, 74, 61, 0.22)',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Burrow',
    description: 'Warm low-glare dark wood & candlelit earth tones',
    isDark: true,
    defaultPatterns: false,
    regionColors: [
      '#6E572C', // Candle Cheddar
      '#3B5942', // Moss Burrow
      '#33526B', // Slate Brook
      '#6E3E40', // Spiced Berry
      '#584B3F', // Toasted Walnut
      '#734E32', // Cinnamon
      '#2E5A54', // Pine Teal
      '#645B35', // Olive Gold
      '#3E4F6B', // Dusk Blue
      '#6B4254', // Plum Jam
    ],
    xColor: '#EADBC8',
    borderOuter: '#14100D',
    borderRegion: '#1D1713',
    borderInner: 'rgba(245, 232, 214, 0.16)',
  },
  colorblind: {
    id: 'colorblind',
    name: 'Colorblind-Safe',
    description: 'High-contrast Okabe-Ito palette with subtle region patterns',
    isDark: false,
    defaultPatterns: true,
    regionColors: [
      '#F5D26B', // Clear Yellow
      '#7CC4EB', // Sky Blue
      '#EFA662', // Warm Orange
      '#7FD1B2', // Bluish Green
      '#E79DC2', // Soft Magenta
      '#D9E592', // Pale Lime
      '#B5BFE8', // Cool Steel
      '#F3B79A', // Peach Vermilion
      '#DCD6CC', // Warm Stone
      '#9ADBE0', // Ice Cyan
    ],
    xColor: '#2B231C',
    borderOuter: '#1F1812',
    borderRegion: '#261E17',
    borderInner: 'rgba(38, 30, 23, 0.26)',
  },
};

export const THEME_LIST: ThemePalette[] = [
  THEME_PALETTES.pantry,
  THEME_PALETTES.meadow,
  THEME_PALETTES.midnight,
  THEME_PALETTES.colorblind,
];
