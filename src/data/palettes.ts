export type ThemeId = 'classic' | 'pantry' | 'midnight' | 'colorblind';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  defaultPatterns: boolean;
  /** 10 distinct region tile colors (indices 0..9) */
  regionColors: readonly string[];
  /** Chunky X mark color drawn on top of tiles */
  xColor: string;
  /** Color for optional accessibility patterns */
  patternColor: string;
  /** Board surface behind the rounded tile gaps */
  boardBg: string;
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  classic: {
    id: 'classic',
    name: 'Classic Cozy',
    description: 'Vibrant matte tiles on warm cream — faithful to the original',
    isDark: false,
    defaultPatterns: false,
    regionColors: [
      '#4E9F9A', // Teal
      '#566C9C', // Slate Indigo
      '#FCAEC6', // Soft Pink
      '#F0D46E', // Butter Yellow
      '#8B6CC4', // Soft Violet
      '#E29932', // Cheddar Orange
      '#9D6D4D', // Cocoa Brown
      '#C169AE', // Berry Orchid
      '#84CE79', // Mint Green
      '#6DC4EF', // Sky Blue
    ],
    xColor: '#FFFFFF',
    patternColor: 'rgba(255, 255, 255, 0.55)',
    boardBg: '#FFFFFF',
  },
  pantry: {
    id: 'pantry',
    name: 'Soft Pastel',
    description: 'Gentle pastel cheese shades on warm cream',
    isDark: false,
    defaultPatterns: false,
    regionColors: [
      '#F8D37B', // Honey Cheddar
      '#A8D493', // Fresh Sage
      '#8EC6E8', // Milk Sky
      '#F3A69E', // Berry Jam
      '#C2A8DF', // Lavender Tea
      '#F6B778', // Apricot Tart
      '#8DD2BE', // Mint Leaf
      '#DFC394', // Toasted Oat
      '#A2B3EA', // Cornflower
      '#EAACCE', // Rosehip
    ],
    xColor: '#FFFFFF',
    patternColor: 'rgba(74, 54, 40, 0.4)',
    boardBg: '#FFFFFF',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Burrow',
    description: 'Low-glare dark cocoa with rich candlelit tiles',
    isDark: true,
    defaultPatterns: false,
    regionColors: [
      '#3E8580', // Deep Teal
      '#465B87', // Night Slate
      '#BA6B85', // Dusty Rose
      '#B89A3F', // Candle Gold
      '#7258A4', // Twilight Violet
      '#B57424', // Spiced Amber
      '#7D553C', // Roasted Cocoa
      '#9A508B', // Plum Berry
      '#5A9B52', // Moss Green
      '#468FB8', // Dusk Sky
    ],
    xColor: '#FFF9F2',
    patternColor: 'rgba(255, 249, 242, 0.45)',
    boardBg: '#2C2420',
  },
  colorblind: {
    id: 'colorblind',
    name: 'Colorblind-Safe',
    description: 'High-contrast Okabe-Ito tiles with crisp geometric patterns',
    isDark: false,
    defaultPatterns: true,
    regionColors: [
      '#E69F00', // Orange
      '#56B4E9', // Sky Blue
      '#009E73', // Bluish Green
      '#D55E00', // Vermilion
      '#CC79A7', // Reddish Purple
      '#0072B2', // Blue
      '#C7B638', // Warm Gold
      '#8C6D46', // Earth Brown
      '#7A8B99', // Slate Gray
      '#4FA89B', // Seafoam
    ],
    xColor: '#FFFFFF',
    patternColor: 'rgba(255, 255, 255, 0.6)',
    boardBg: '#FFFFFF',
  },
};

export const THEME_LIST: ThemePalette[] = [
  THEME_PALETTES.classic,
  THEME_PALETTES.pantry,
  THEME_PALETTES.midnight,
  THEME_PALETTES.colorblind,
];
