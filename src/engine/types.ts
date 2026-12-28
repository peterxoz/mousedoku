export type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible';

export type CellState = 'empty' | 'x' | 'mouse';

export type DraftCellState = 'none' | 'x' | 'mouse';

export type LogicTier = 1 | 2 | 3 | 4;

export interface Coord {
  row: number;
  col: number;
}

export interface Puzzle {
  id: string;
  size: number;
  difficulty: Difficulty;
  regions: number[][];
  /** solution[row] = col */
  solution: number[];
  /** Optional pre-placed mice revealed at start (e.g. Level 1 tutorial) */
  starterCells: Coord[];
  logicTier: LogicTier;
  /** 8-symmetry + region-normalized canonical fingerprint */
  fingerprint: string;
  levelNumber?: number;
  dailyDate?: string;
  title?: string;
}

export interface PremadeLevelCompact {
  /** 1-based campaign level number */
  id: number;
  /** Grid dimension N */
  n: number;
  /** Difficulty tier */
  d: Difficulty;
  /** Row-major region indices encoded as base-36 single chars ('0'-'9') */
  r: string;
  /** Solution columns per row encoded as base-36 single chars */
  s: string;
  /** Optional starter cell indices (row * n + col) */
  st?: number[];
  /** Verified human-logic tier */
  t: LogicTier;
  /** Canonical symmetry-invariant fingerprint */
  fp: string;
  /** Optional flavor title for milestone levels */
  title?: string;
}

export type PlacementFailureReason =
  | 'same-row'
  | 'same-col'
  | 'same-region'
  | 'touching'
  | 'unsolvable';

export interface PlacementValidationResult {
  ok: boolean;
  reason?: PlacementFailureReason;
  message?: string;
  conflictCells?: Coord[];
}

export interface HintResult {
  kind: 'fix-wrong-x' | 'place-mouse' | 'mark-x';
  tier: LogicTier;
  technique: string;
  explanation: string;
  targetCells: Coord[];
  highlightCells: Coord[];
}

export interface LogicGradeResult {
  solvable: boolean;
  maxTier: LogicTier;
  tierCounts: Record<LogicTier, number>;
  totalSteps: number;
}

export const DIFFICULTY_META: Record<
  Difficulty,
  {
    label: string;
    cheeseTitle: string;
    sizes: number[];
    defaultSize: number;
    description: string;
    basePoints: number;
  }
> = {
  easy: {
    label: 'Easy',
    cheeseTitle: 'Nibbler',
    sizes: [5, 6],
    defaultSize: 6,
    description: 'Gentle 5×5 & 6×6 boards with crisp single-spot openings.',
    basePoints: 100,
  },
  medium: {
    label: 'Medium',
    cheeseTitle: 'Cheddar',
    sizes: [6, 7],
    defaultSize: 7,
    description: 'Cozy 6×6 & 7×7 boards featuring locked-line deductions.',
    basePoints: 160,
  },
  hard: {
    label: 'Hard',
    cheeseTitle: 'Gouda',
    sizes: [8, 9],
    defaultSize: 8,
    description: 'Clever 8×8 & 9×9 boards with region subsets and zero 1-cell freebies.',
    basePoints: 240,
  },
  impossible: {
    label: 'Impossible',
    cheeseTitle: 'Roquefort',
    sizes: [9, 10],
    defaultSize: 10,
    description: 'Wicked 9×9 & 10×10 pure-logic puzzles requiring deep chains — zero guessing.',
    basePoints: 360,
  },
};
