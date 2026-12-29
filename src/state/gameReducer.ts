import { getSmartHint, getWhiskerSweepCells } from '../engine/logicSolver';
import {
  DIFFICULTY_META,
  type CellState,
  type Coord,
  type DraftCellState,
  type HintResult,
  type Puzzle,
} from '../engine/types';
import { getBlockedCells, isBoardSolved, validatePlacement } from '../engine/validator';

export interface HistorySnapshot {
  cells: CellState[][];
  draft: DraftCellState[][];
}

export interface ErrorFeedback {
  id: number;
  message: string;
  cell: Coord;
  conflictCells: Coord[];
}

export interface GameState {
  puzzle: Puzzle;
  cells: CellState[][];
  draft: DraftCellState[][];
  isDraftMode: boolean;
  lives: number;
  maxLives: number;
  goldenChallenge: boolean;
  mistakes: number;
  hintsUsed: number;
  combo: number;
  bestCombo: number;
  score: number;
  elapsedSec: number;
  status: 'playing' | 'won' | 'lost';
  history: HistorySnapshot[];
  activeHint: HintResult | null;
  lastError: ErrorFeedback | null;
  lastPlacedCell: Coord | null;
  lastEarnedPoints: number;
  lastMarkedXCells: Coord[];
  lastAutoXCells: Coord[];
  lastSweepCells: Coord[];
  /** Increments on every new board or reset to drive the gravity tile entrance wave */
  boardAnimSeq: number;
  /** Incremented whenever a sound/feedback event should fire */
  eventSeq: number;
  lastEvent:
    | 'none'
    | 'mark-x'
    | 'erase-x'
    | 'place-mouse'
    | 'mistake'
    | 'hint'
    | 'sweep'
    | 'undo'
    | 'win'
    | 'lose';
}

export type GameAction =
  | { type: 'LOAD_PUZZLE'; puzzle: Puzzle; autoX: boolean; goldenChallenge?: boolean }
  | { type: 'TOGGLE_X'; row: number; col: number }
  | { type: 'BATCH_SET_X'; coords: Coord[]; target: 'x' | 'empty' }
  | { type: 'PLACE_MOUSE'; row: number; col: number; autoX: boolean; zenMode: boolean }
  | { type: 'TOGGLE_DRAFT_MODE' }
  | { type: 'DRAFT_SET_CELL'; row: number; col: number; value: DraftCellState }
  | { type: 'CLEAR_DRAFT' }
  | { type: 'APPLY_DRAFT'; autoX: boolean; zenMode: boolean }
  | { type: 'UNDO' }
  | { type: 'RESET_BOARD'; autoX: boolean }
  | { type: 'REFILL_LIVES'; amount?: number }
  | { type: 'SHOW_SMART_HINT' }
  | { type: 'APPLY_SMART_HINT'; autoX: boolean }
  | { type: 'DISMISS_HINT' }
  | { type: 'USE_WHISKER_SWEEP' }
  | { type: 'USE_CHEESE_REVEAL'; autoX: boolean }
  | { type: 'TICK_TIMER' }
  | { type: 'CLEAR_ERROR' };

const MAX_HISTORY = 80;

function cloneCells(cells: CellState[][]): CellState[][] {
  return cells.map((row) => row.slice());
}

function cloneDraft(draft: DraftCellState[][]): DraftCellState[][] {
  return draft.map((row) => row.slice());
}

function emptyDraft(size: number): DraftCellState[][] {
  return Array.from({ length: size }, () => Array<DraftCellState>(size).fill('none'));
}

function pushHistory(state: GameState): HistorySnapshot[] {
  const next = state.history.concat({
    cells: cloneCells(state.cells),
    draft: cloneDraft(state.draft),
  });
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

function applyAutoXAround(
  puzzle: Puzzle,
  cells: CellState[][],
  row: number,
  col: number,
): Coord[] {
  const newlyMarked: Coord[] = [];
  for (const blocked of getBlockedCells(puzzle.regions, row, col)) {
    if (cells[blocked.row][blocked.col] === 'empty') {
      cells[blocked.row][blocked.col] = 'x';
      newlyMarked.push(blocked);
    }
  }
  return newlyMarked;
}

export function createInitialGameState(
  puzzle: Puzzle,
  autoX: boolean,
  boardAnimSeq = 1,
  goldenChallenge = false,
): GameState {
  const n = puzzle.size;
  const cells: CellState[][] = Array.from({ length: n }, () => Array<CellState>(n).fill('empty'));
  for (const sc of puzzle.starterCells) {
    cells[sc.row][sc.col] = 'mouse';
    if (autoX) {
      applyAutoXAround(puzzle, cells, sc.row, sc.col);
    }
  }

  const maxLives = goldenChallenge ? 1 : 3;

  return {
    puzzle,
    cells,
    draft: emptyDraft(n),
    isDraftMode: false,
    lives: maxLives,
    maxLives,
    goldenChallenge,
    mistakes: 0,
    hintsUsed: 0,
    combo: 0,
    bestCombo: 0,
    score: 0,
    elapsedSec: 0,
    status: 'playing',
    history: [],
    activeHint: null,
    lastError: null,
    lastPlacedCell: null,
    lastEarnedPoints: 0,
    lastMarkedXCells: [],
    lastAutoXCells: [],
    lastSweepCells: [],
    boardAnimSeq,
    eventSeq: 0,
    lastEvent: 'none',
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_PUZZLE':
      return createInitialGameState(
        action.puzzle,
        action.autoX,
        (state.boardAnimSeq ?? 0) + 1,
        Boolean(action.goldenChallenge),
      );

    case 'TICK_TIMER':
      if (state.status !== 'playing') return state;
      return { ...state, elapsedSec: state.elapsedSec + 1 };

    case 'CLEAR_ERROR':
      return state.lastError ? { ...state, lastError: null } : state;

    case 'DISMISS_HINT':
      return state.activeHint ? { ...state, activeHint: null } : state;

    case 'TOGGLE_DRAFT_MODE':
      if (state.status !== 'playing') return state;
      return { ...state, isDraftMode: !state.isDraftMode, lastError: null };

    case 'DRAFT_SET_CELL': {
      if (state.status !== 'playing') return state;
      if (state.cells[action.row][action.col] === 'mouse') return state;
      if (state.draft[action.row][action.col] === action.value) return state;
      const nextDraft = cloneDraft(state.draft);
      nextDraft[action.row][action.col] = action.value;
      return {
        ...state,
        history: pushHistory(state),
        draft: nextDraft,
        lastMarkedXCells: action.value === 'x' ? [{ row: action.row, col: action.col }] : [],
        lastAutoXCells: [],
        lastSweepCells: [],
        lastEarnedPoints: 0,
        eventSeq: state.eventSeq + 1,
        lastEvent: action.value === 'none' ? 'erase-x' : 'mark-x',
      };
    }

    case 'CLEAR_DRAFT': {
      if (state.status !== 'playing') return state;
      const hasAny = state.draft.some((row) => row.some((v) => v !== 'none'));
      if (!hasAny) return { ...state, isDraftMode: false };
      return {
        ...state,
        history: pushHistory(state),
        draft: emptyDraft(state.puzzle.size),
        isDraftMode: false,
      };
    }

    case 'APPLY_DRAFT': {
      if (state.status !== 'playing') return state;
      const n = state.puzzle.size;
      const draftXs: Coord[] = [];
      const draftMice: Coord[] = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (state.cells[r][c] === 'mouse') continue;
          if (state.draft[r][c] === 'x') draftXs.push({ row: r, col: c });
          if (state.draft[r][c] === 'mouse') draftMice.push({ row: r, col: c });
        }
      }
      if (draftXs.length === 0 && draftMice.length === 0) {
        return { ...state, isDraftMode: false };
      }

      let cur: GameState = {
        ...state,
        history: pushHistory(state),
        draft: emptyDraft(n),
        isDraftMode: false,
      };
      const nextCells = cloneCells(cur.cells);
      for (const pos of draftXs) {
        if (nextCells[pos.row][pos.col] === 'empty') {
          nextCells[pos.row][pos.col] = 'x';
        }
      }
      cur = { ...cur, cells: nextCells, lastMarkedXCells: draftXs };

      for (const pos of draftMice) {
        if (cur.status !== 'playing') break;
        cur = gameReducer(cur, {
          type: 'PLACE_MOUSE',
          row: pos.row,
          col: pos.col,
          autoX: action.autoX,
          zenMode: action.zenMode,
        });
      }
      return cur;
    }

    case 'TOGGLE_X': {
      if (state.status !== 'playing') return state;
      const current = state.cells[action.row][action.col];
      if (current === 'mouse') return state;
      const nextVal: CellState = current === 'x' ? 'empty' : 'x';
      const nextCells = cloneCells(state.cells);
      nextCells[action.row][action.col] = nextVal;
      return {
        ...state,
        history: pushHistory(state),
        cells: nextCells,
        activeHint: null,
        lastError: null,
        lastPlacedCell: null,
        lastEarnedPoints: 0,
        lastMarkedXCells: nextVal === 'x' ? [{ row: action.row, col: action.col }] : [],
        lastAutoXCells: [],
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: nextVal === 'x' ? 'mark-x' : 'erase-x',
      };
    }

    case 'BATCH_SET_X': {
      if (state.status !== 'playing' || action.coords.length === 0) return state;
      const newlyMarked: Coord[] = [];
      let changed = false;
      const nextCells = cloneCells(state.cells);
      for (const { row, col } of action.coords) {
        if (nextCells[row][col] === 'mouse') continue;
        if (nextCells[row][col] !== action.target) {
          nextCells[row][col] = action.target;
          changed = true;
          if (action.target === 'x') newlyMarked.push({ row, col });
        }
      }
      if (!changed) return state;
      return {
        ...state,
        history: pushHistory(state),
        cells: nextCells,
        activeHint: null,
        lastError: null,
        lastPlacedCell: null,
        lastEarnedPoints: 0,
        lastMarkedXCells: newlyMarked,
        lastAutoXCells: [],
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: action.target === 'x' ? 'mark-x' : 'erase-x',
      };
    }

    case 'PLACE_MOUSE': {
      if (state.status !== 'playing') return state;
      const { row, col, autoX, zenMode } = action;
      if (state.cells[row][col] === 'mouse') return state;

      const check = validatePlacement(state.puzzle, state.cells, row, col);
      if (!check.ok) {
        const effectiveZen = zenMode && !state.goldenChallenge;
        const nextMistakes = state.mistakes + 1;
        const nextLives = effectiveZen ? state.lives : Math.max(0, state.lives - 1);
        const lost = !effectiveZen && nextLives <= 0;

        const nextCells = cloneCells(state.cells);
        const markedMistake: Coord[] = [];
        if (nextCells[row][col] === 'empty') {
          nextCells[row][col] = 'x';
          markedMistake.push({ row, col });
        }

        return {
          ...state,
          cells: nextCells,
          lives: nextLives,
          mistakes: nextMistakes,
          combo: 0,
          status: lost ? 'lost' : 'playing',
          activeHint: null,
          lastPlacedCell: null,
          lastEarnedPoints: 0,
          lastMarkedXCells: markedMistake,
          lastAutoXCells: [],
          lastSweepCells: [],
          lastError: {
            id: state.eventSeq + 1,
            message: check.message ?? 'A mouse cannot go there!',
            cell: { row, col },
            conflictCells: check.conflictCells ?? [],
          },
          eventSeq: state.eventSeq + 1,
          lastEvent: lost ? 'lose' : 'mistake',
        };
      }

      const nextCells = cloneCells(state.cells);
      nextCells[row][col] = 'mouse';
      const nextDraft = cloneDraft(state.draft);
      nextDraft[row][col] = 'none';

      const autoXCells = autoX ? applyAutoXAround(state.puzzle, nextCells, row, col) : [];
      const nextCombo = state.combo + 1;
      const nextBestCombo = Math.max(state.bestCombo, nextCombo);
      const basePts = DIFFICULTY_META[state.puzzle.difficulty].basePoints;
      const challengeMult = state.goldenChallenge ? 2 : 1;
      const earned = Math.round(
        (basePts + state.puzzle.size * 22) * (1 + (nextCombo - 1) * 0.25) * challengeMult,
      );
      const solved = isBoardSolved(state.puzzle, nextCells);
      const flawlessBonus =
        solved && state.mistakes === 0 && state.hintsUsed === 0
          ? Math.round(basePts * 2 * challengeMult)
          : 0;

      return {
        ...state,
        cells: nextCells,
        draft: nextDraft,
        combo: nextCombo,
        bestCombo: nextBestCombo,
        score: state.score + earned + flawlessBonus,
        status: solved ? 'won' : 'playing',
        activeHint: null,
        lastError: null,
        lastPlacedCell: { row, col },
        lastEarnedPoints: earned + flawlessBonus,
        lastMarkedXCells: [],
        lastAutoXCells: autoXCells,
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: solved ? 'win' : 'place-mouse',
      };
    }

    case 'UNDO': {
      if (state.status !== 'playing' || state.history.length === 0) return state;
      const prev = state.history[state.history.length - 1];
      const mergedCells = cloneCells(prev.cells);
      const n = state.puzzle.size;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (state.cells[r][c] === 'mouse') {
            mergedCells[r][c] = 'mouse';
          }
        }
      }
      return {
        ...state,
        cells: mergedCells,
        draft: cloneDraft(prev.draft),
        history: state.history.slice(0, -1),
        activeHint: null,
        lastError: null,
        lastPlacedCell: null,
        lastEarnedPoints: 0,
        lastMarkedXCells: [],
        lastAutoXCells: [],
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: 'undo',
      };
    }

    case 'RESET_BOARD':
      return createInitialGameState(
        state.puzzle,
        action.autoX,
        (state.boardAnimSeq ?? 0) + 1,
        state.goldenChallenge,
      );

    case 'REFILL_LIVES': {
      if (state.status !== 'lost') return state;
      const nextLives =
        action.amount !== undefined
          ? Math.max(1, Math.min(state.maxLives, action.amount))
          : state.maxLives;
      return {
        ...state,
        lives: nextLives,
        status: 'playing',
        lastError: null,
        combo: 0,
      };
    }

    case 'SHOW_SMART_HINT': {
      if (state.status !== 'playing') return state;
      const hint = getSmartHint(state.puzzle, state.cells);
      if (!hint) return state;
      return {
        ...state,
        activeHint: hint,
        hintsUsed: state.hintsUsed + 1,
        combo: 0,
        lastError: null,
        lastPlacedCell: null,
        lastEarnedPoints: 0,
        lastMarkedXCells: [],
        lastAutoXCells: [],
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: 'hint',
      };
    }

    case 'APPLY_SMART_HINT': {
      if (state.status !== 'playing' || !state.activeHint) return state;
      const hint = state.activeHint;
      if (hint.kind === 'fix-wrong-x') {
        const nextCells = cloneCells(state.cells);
        for (const pos of hint.targetCells) {
          if (nextCells[pos.row][pos.col] === 'x') {
            nextCells[pos.row][pos.col] = 'empty';
          }
        }
        return {
          ...state,
          history: pushHistory(state),
          cells: nextCells,
          activeHint: null,
          lastPlacedCell: null,
          lastEarnedPoints: 0,
          lastMarkedXCells: [],
          lastAutoXCells: [],
          lastSweepCells: [],
          eventSeq: state.eventSeq + 1,
          lastEvent: 'erase-x',
        };
      }
      if (hint.kind === 'mark-x') {
        const nextCells = cloneCells(state.cells);
        const swept: Coord[] = [];
        for (const pos of hint.targetCells) {
          if (nextCells[pos.row][pos.col] === 'empty') {
            nextCells[pos.row][pos.col] = 'x';
            swept.push(pos);
          }
        }
        return {
          ...state,
          history: pushHistory(state),
          cells: nextCells,
          activeHint: null,
          lastPlacedCell: null,
          lastEarnedPoints: 0,
          lastMarkedXCells: [],
          lastAutoXCells: [],
          lastSweepCells: swept,
          eventSeq: state.eventSeq + 1,
          lastEvent: 'sweep',
        };
      }
      const target = hint.targetCells[0];
      const nextCells = cloneCells(state.cells);
      nextCells[target.row][target.col] = 'mouse';
      const autoXCells = action.autoX
        ? applyAutoXAround(state.puzzle, nextCells, target.row, target.col)
        : [];
      const solved = isBoardSolved(state.puzzle, nextCells);
      return {
        ...state,
        cells: nextCells,
        activeHint: null,
        status: solved ? 'won' : 'playing',
        lastPlacedCell: target,
        lastEarnedPoints: 0,
        lastMarkedXCells: [],
        lastAutoXCells: autoXCells,
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: solved ? 'win' : 'place-mouse',
      };
    }

    case 'USE_WHISKER_SWEEP': {
      if (state.status !== 'playing') return state;
      const targets = getWhiskerSweepCells(state.puzzle, state.cells, 3);
      if (targets.length === 0) return state;
      const nextCells = cloneCells(state.cells);
      for (const pos of targets) {
        nextCells[pos.row][pos.col] = 'x';
      }
      return {
        ...state,
        history: pushHistory(state),
        cells: nextCells,
        hintsUsed: state.hintsUsed + 1,
        combo: 0,
        activeHint: null,
        lastError: null,
        lastPlacedCell: null,
        lastEarnedPoints: 0,
        lastMarkedXCells: [],
        lastAutoXCells: [],
        lastSweepCells: targets,
        eventSeq: state.eventSeq + 1,
        lastEvent: 'sweep',
      };
    }

    case 'USE_CHEESE_REVEAL': {
      if (state.status !== 'playing') return state;
      const n = state.puzzle.size;
      let best: Coord | null = null;
      let bestOpenCount = 999;

      for (let r = 0; r < n; r++) {
        const c = state.puzzle.solution[r];
        if (state.cells[r][c] === 'mouse') continue;
        const reg = state.puzzle.regions[r][c];
        let openCount = 0;
        for (let rr = 0; rr < n; rr++) {
          for (let cc = 0; cc < n; cc++) {
            if (state.puzzle.regions[rr][cc] === reg && state.cells[rr][cc] === 'empty') {
              openCount++;
            }
          }
        }
        if (openCount < bestOpenCount) {
          bestOpenCount = openCount;
          best = { row: r, col: c };
        }
      }

      if (!best) return state;

      const nextCells = cloneCells(state.cells);
      nextCells[best.row][best.col] = 'mouse';
      const autoXCells = action.autoX
        ? applyAutoXAround(state.puzzle, nextCells, best.row, best.col)
        : [];
      const solved = isBoardSolved(state.puzzle, nextCells);

      return {
        ...state,
        cells: nextCells,
        hintsUsed: state.hintsUsed + 1,
        combo: 0,
        status: solved ? 'won' : 'playing',
        activeHint: null,
        lastError: null,
        lastPlacedCell: best,
        lastEarnedPoints: 0,
        lastMarkedXCells: [],
        lastAutoXCells: autoXCells,
        lastSweepCells: [],
        eventSeq: state.eventSeq + 1,
        lastEvent: solved ? 'win' : 'place-mouse',
      };
    }

    default:
      return state;
  }
}
