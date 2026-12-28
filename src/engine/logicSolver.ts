import type { CellState, Coord, HintResult, LogicGradeResult, LogicTier, Puzzle } from './types';
import { getBlockedCells, isAdjacent } from './validator';

/**
 * Tiered human-logic deduction solver for Mousedoku.
 * - Grades generated puzzles into human-logic difficulty tiers (Tier 1 to Tier 4).
 * - Powers Smart Hints with clear, step-by-step explanations on the player's live board.
 */

interface DeductionState {
  n: number;
  regions: number[][];
  /** open[r][c] === true means (r, c) is still a possible mouse candidate */
  open: boolean[][];
  placedRow: number[]; // col or -1
  placedCol: boolean[];
  placedReg: boolean[];
}

function createInitialState(regions: number[][], starterCells: ReadonlyArray<Coord>): DeductionState {
  const n = regions.length;
  const open: boolean[][] = Array.from({ length: n }, () => Array(n).fill(true));
  const placedRow = Array<number>(n).fill(-1);
  const placedCol = Array<boolean>(n).fill(false);
  const placedReg = Array<boolean>(n).fill(false);

  const state: DeductionState = { n, regions, open, placedRow, placedCol, placedReg };
  for (const sc of starterCells) {
    applyMouse(state, sc.row, sc.col);
  }
  return state;
}

function cloneState(s: DeductionState): DeductionState {
  return {
    n: s.n,
    regions: s.regions,
    open: s.open.map((row) => row.slice()),
    placedRow: s.placedRow.slice(),
    placedCol: s.placedCol.slice(),
    placedReg: s.placedReg.slice(),
  };
}

function applyMouse(s: DeductionState, row: number, col: number): void {
  const reg = s.regions[row][col];
  s.placedRow[row] = col;
  s.placedCol[col] = true;
  s.placedReg[reg] = true;
  s.open[row][col] = false;
  for (const cell of getBlockedCells(s.regions, row, col)) {
    s.open[cell.row][cell.col] = false;
  }
}

function getOpenInRegion(s: DeductionState, reg: number): Coord[] {
  const out: Coord[] = [];
  for (let r = 0; r < s.n; r++) {
    for (let c = 0; c < s.n; c++) {
      if (s.regions[r][c] === reg && s.open[r][c]) out.push({ row: r, col: c });
    }
  }
  return out;
}

function getOpenInRow(s: DeductionState, row: number): Coord[] {
  const out: Coord[] = [];
  for (let c = 0; c < s.n; c++) {
    if (s.open[row][c]) out.push({ row, col: c });
  }
  return out;
}

function getOpenInCol(s: DeductionState, col: number): Coord[] {
  const out: Coord[] = [];
  for (let r = 0; r < s.n; r++) {
    if (s.open[r][col]) out.push({ row: r, col });
  }
  return out;
}

function hasContradiction(s: DeductionState): boolean {
  for (let r = 0; r < s.n; r++) {
    if (s.placedRow[r] === -1 && getOpenInRow(s, r).length === 0) return true;
  }
  for (let c = 0; c < s.n; c++) {
    if (!s.placedCol[c] && getOpenInCol(s, c).length === 0) return true;
  }
  for (let reg = 0; reg < s.n; reg++) {
    if (!s.placedReg[reg] && getOpenInRegion(s, reg).length === 0) return true;
  }
  return false;
}

function isStateSolved(s: DeductionState): boolean {
  for (let r = 0; r < s.n; r++) {
    if (s.placedRow[r] === -1) return false;
  }
  return true;
}

function coordLabel(c: Coord): string {
  return `R${c.row + 1} C${c.col + 1}`;
}

/**
 * Tier 1: Single remaining legal candidate in a region, row, or column.
 */
function findTier1Step(s: DeductionState): HintResult | null {
  // Prefer smallest / single-candidate regions first (matches optimal human scan order)
  for (let reg = 0; reg < s.n; reg++) {
    if (s.placedReg[reg]) continue;
    const cells = getOpenInRegion(s, reg);
    if (cells.length === 1) {
      const target = cells[0];
      return {
        kind: 'place-mouse',
        tier: 1,
        technique: 'Only Spot in Region',
        explanation: `This colored region has only one legal spot left at ${coordLabel(target)}, so a mouse must go there!`,
        targetCells: [target],
        highlightCells: [target],
      };
    }
  }

  for (let r = 0; r < s.n; r++) {
    if (s.placedRow[r] !== -1) continue;
    const cells = getOpenInRow(s, r);
    if (cells.length === 1) {
      const target = cells[0];
      return {
        kind: 'place-mouse',
        tier: 1,
        technique: 'Only Spot in Row',
        explanation: `Row ${r + 1} has only one legal spot left at ${coordLabel(target)}, so a mouse must go there!`,
        targetCells: [target],
        highlightCells: Array.from({ length: s.n }, (_, c) => ({ row: r, col: c })),
      };
    }
  }

  for (let c = 0; c < s.n; c++) {
    if (s.placedCol[c]) continue;
    const cells = getOpenInCol(s, c);
    if (cells.length === 1) {
      const target = cells[0];
      return {
        kind: 'place-mouse',
        tier: 1,
        technique: 'Only Spot in Column',
        explanation: `Column ${c + 1} has only one legal spot left at ${coordLabel(target)}, so a mouse must go there!`,
        targetCells: [target],
        highlightCells: Array.from({ length: s.n }, (_, r) => ({ row: r, col: c })),
      };
    }
  }

  return null;
}

/**
 * Tier 2:
 *  - Region locked to a single row or column
 *  - Row or column locked to a single region
 *  - Shared-neighbor elimination (cell attacks all remaining candidates of a region)
 */
function findTier2Step(s: DeductionState): HintResult | null {
  // 2a. Region locked to one row / column
  for (let reg = 0; reg < s.n; reg++) {
    if (s.placedReg[reg]) continue;
    const cells = getOpenInRegion(s, reg);
    if (cells.length < 2) continue;

    const firstRow = cells[0].row;
    if (cells.every((cell) => cell.row === firstRow)) {
      const elim = getOpenInRow(s, firstRow).filter((cell) => s.regions[cell.row][cell.col] !== reg);
      if (elim.length > 0) {
        return {
          kind: 'mark-x',
          tier: 2,
          technique: 'Region Locked to Row',
          explanation: `Every remaining spot of this region lies in Row ${firstRow + 1}, so Row ${firstRow + 1}'s mouse must live inside it. Mark the other spots in Row ${firstRow + 1} with X.`,
          targetCells: elim,
          highlightCells: cells,
        };
      }
    }

    const firstCol = cells[0].col;
    if (cells.every((cell) => cell.col === firstCol)) {
      const elim = getOpenInCol(s, firstCol).filter((cell) => s.regions[cell.row][cell.col] !== reg);
      if (elim.length > 0) {
        return {
          kind: 'mark-x',
          tier: 2,
          technique: 'Region Locked to Column',
          explanation: `Every remaining spot of this region lies in Column ${firstCol + 1}, so Column ${firstCol + 1}'s mouse must live inside it. Mark the other spots in Column ${firstCol + 1} with X.`,
          targetCells: elim,
          highlightCells: cells,
        };
      }
    }
  }

  // 2b. Row or Column locked to one region
  for (let r = 0; r < s.n; r++) {
    if (s.placedRow[r] !== -1) continue;
    const cells = getOpenInRow(s, r);
    if (cells.length < 2) continue;
    const reg = s.regions[cells[0].row][cells[0].col];
    if (cells.every((cell) => s.regions[cell.row][cell.col] === reg)) {
      const elim = getOpenInRegion(s, reg).filter((cell) => cell.row !== r);
      if (elim.length > 0) {
        return {
          kind: 'mark-x',
          tier: 2,
          technique: 'Row Locked to Region',
          explanation: `All open spots in Row ${r + 1} belong to the same colored region, so that region's mouse must be in Row ${r + 1}. Cross out the rest of that region.`,
          targetCells: elim,
          highlightCells: cells,
        };
      }
    }
  }

  for (let c = 0; c < s.n; c++) {
    if (s.placedCol[c]) continue;
    const cells = getOpenInCol(s, c);
    if (cells.length < 2) continue;
    const reg = s.regions[cells[0].row][cells[0].col];
    if (cells.every((cell) => s.regions[cell.row][cell.col] === reg)) {
      const elim = getOpenInRegion(s, reg).filter((cell) => cell.col !== c);
      if (elim.length > 0) {
        return {
          kind: 'mark-x',
          tier: 2,
          technique: 'Column Locked to Region',
          explanation: `All open spots in Column ${c + 1} belong to the same colored region, so that region's mouse must be in Column ${c + 1}. Cross out the rest of that region.`,
          targetCells: elim,
          highlightCells: cells,
        };
      }
    }
  }

  // 2c. Shared-neighbor / universal blocker elimination
  const unplacedRegions: Array<{ reg: number; cells: Coord[] }> = [];
  for (let reg = 0; reg < s.n; reg++) {
    if (s.placedReg[reg]) continue;
    const cells = getOpenInRegion(s, reg);
    if (cells.length >= 2 && cells.length <= 5) {
      unplacedRegions.push({ reg, cells });
    }
  }

  for (const { reg, cells } of unplacedRegions) {
    const elim: Coord[] = [];
    for (let r = 0; r < s.n; r++) {
      for (let c = 0; c < s.n; c++) {
        if (!s.open[r][c]) continue;
        if (s.regions[r][c] === reg) continue;
        const blocksAll = cells.every(
          (cand) => cand.row === r || cand.col === c || isAdjacent(r, c, cand.row, cand.col),
        );
        if (blocksAll) {
          elim.push({ row: r, col: c });
        }
      }
    }
    if (elim.length > 0) {
      return {
        kind: 'mark-x',
        tier: 2,
        technique: 'Shared Blocker',
        explanation: `Placing a mouse at ${elim.map(coordLabel).join(', ')} would touch or block every remaining spot of the highlighted region, so mark ${elim.length === 1 ? 'it' : 'them'} with X.`,
        targetCells: elim,
        highlightCells: cells,
      };
    }
  }

  return null;
}

/**
 * Generates all index combinations of length k from arr.
 */
function combinations<T>(arr: T[], k: number): T[][] {
  const result: T[][] = [];
  const combo: T[] = [];
  function backtrack(start: number) {
    if (combo.length === k) {
      result.push(combo.slice());
      return;
    }
    for (let i = start; i <= arr.length - (k - combo.length); i++) {
      combo.push(arr[i]);
      backtrack(i + 1);
      combo.pop();
    }
  }
  backtrack(0);
  return result;
}

/**
 * Tier 3:
 *  - K regions confined to K rows or K columns (K = 2, 3)
 *  - K rows or K columns confined to K regions (K = 2, 3)
 */
function findTier3Step(s: DeductionState): HintResult | null {
  const openRegions: Array<{ reg: number; cells: Coord[]; rowMask: number; colMask: number }> = [];
  for (let reg = 0; reg < s.n; reg++) {
    if (s.placedReg[reg]) continue;
    const cells = getOpenInRegion(s, reg);
    if (cells.length === 0) continue;
    let rowMask = 0;
    let colMask = 0;
    for (const cell of cells) {
      rowMask |= 1 << cell.row;
      colMask |= 1 << cell.col;
    }
    openRegions.push({ reg, cells, rowMask, colMask });
  }

  const popcount = (x: number) => {
    let v = x;
    let c = 0;
    while (v) {
      v &= v - 1;
      c++;
    }
    return c;
  };

  for (const k of [2, 3]) {
    if (openRegions.length <= k) continue;

    // 3a. K regions confined to K rows
    const rowCandidates = openRegions.filter((item) => popcount(item.rowMask) <= k);
    if (rowCandidates.length >= k) {
      for (const group of combinations(rowCandidates, k)) {
        let unionRows = 0;
        const regSet = new Set<number>();
        for (const item of group) {
          unionRows |= item.rowMask;
          regSet.add(item.reg);
        }
        if (popcount(unionRows) === k) {
          const elim: Coord[] = [];
          const rowNums: number[] = [];
          for (let r = 0; r < s.n; r++) {
            if ((unionRows & (1 << r)) === 0) continue;
            rowNums.push(r + 1);
            for (let c = 0; c < s.n; c++) {
              if (s.open[r][c] && !regSet.has(s.regions[r][c])) {
                elim.push({ row: r, col: c });
              }
            }
          }
          if (elim.length > 0) {
            return {
              kind: 'mark-x',
              tier: 3,
              technique: `${k} Regions Claim ${k} Rows`,
              explanation: `Those ${k} highlighted regions fit entirely inside Rows ${rowNums.join(' & ')}, claiming all ${k} mice for those rows. Cross out every other spot in Rows ${rowNums.join(' & ')}.`,
              targetCells: elim,
              highlightCells: group.flatMap((g) => g.cells),
            };
          }
        }
      }
    }

    // 3b. K regions confined to K columns
    const colCandidates = openRegions.filter((item) => popcount(item.colMask) <= k);
    if (colCandidates.length >= k) {
      for (const group of combinations(colCandidates, k)) {
        let unionCols = 0;
        const regSet = new Set<number>();
        for (const item of group) {
          unionCols |= item.colMask;
          regSet.add(item.reg);
        }
        if (popcount(unionCols) === k) {
          const elim: Coord[] = [];
          const colNums: number[] = [];
          for (let c = 0; c < s.n; c++) {
            if ((unionCols & (1 << c)) === 0) continue;
            colNums.push(c + 1);
            for (let r = 0; r < s.n; r++) {
              if (s.open[r][c] && !regSet.has(s.regions[r][c])) {
                elim.push({ row: r, col: c });
              }
            }
          }
          if (elim.length > 0) {
            return {
              kind: 'mark-x',
              tier: 3,
              technique: `${k} Regions Claim ${k} Columns`,
              explanation: `Those ${k} highlighted regions fit entirely inside Columns ${colNums.join(' & ')}, claiming all ${k} mice for those columns. Cross out every other spot in Columns ${colNums.join(' & ')}.`,
              targetCells: elim,
              highlightCells: group.flatMap((g) => g.cells),
            };
          }
        }
      }
    }

    // 3c. K rows confined to K regions
    const openRows: Array<{ row: number; cells: Coord[]; regMask: number }> = [];
    for (let r = 0; r < s.n; r++) {
      if (s.placedRow[r] !== -1) continue;
      const cells = getOpenInRow(s, r);
      let regMask = 0;
      for (const cell of cells) regMask |= 1 << s.regions[cell.row][cell.col];
      if (popcount(regMask) <= k) openRows.push({ row: r, cells, regMask });
    }
    if (openRows.length >= k) {
      for (const group of combinations(openRows, k)) {
        let unionRegs = 0;
        const rowSet = new Set<number>();
        for (const item of group) {
          unionRegs |= item.regMask;
          rowSet.add(item.row);
        }
        if (popcount(unionRegs) === k) {
          const elim: Coord[] = [];
          for (let reg = 0; reg < s.n; reg++) {
            if ((unionRegs & (1 << reg)) === 0) continue;
            for (const cell of getOpenInRegion(s, reg)) {
              if (!rowSet.has(cell.row)) elim.push(cell);
            }
          }
          if (elim.length > 0) {
            const rowNums = group.map((g) => g.row + 1);
            return {
              kind: 'mark-x',
              tier: 3,
              technique: `${k} Rows Claim ${k} Regions`,
              explanation: `Rows ${rowNums.join(' & ')} can only use those ${k} colored regions, so those regions must place their mice inside those rows. Cross out their remaining spots elsewhere.`,
              targetCells: elim,
              highlightCells: group.flatMap((g) => g.cells),
            };
          }
        }
      }
    }

    // 3d. K columns confined to K regions
    const openCols: Array<{ col: number; cells: Coord[]; regMask: number }> = [];
    for (let c = 0; c < s.n; c++) {
      if (s.placedCol[c]) continue;
      const cells = getOpenInCol(s, c);
      let regMask = 0;
      for (const cell of cells) regMask |= 1 << s.regions[cell.row][cell.col];
      if (popcount(regMask) <= k) openCols.push({ col: c, cells, regMask });
    }
    if (openCols.length >= k) {
      for (const group of combinations(openCols, k)) {
        let unionRegs = 0;
        const colSet = new Set<number>();
        for (const item of group) {
          unionRegs |= item.regMask;
          colSet.add(item.col);
        }
        if (popcount(unionRegs) === k) {
          const elim: Coord[] = [];
          for (let reg = 0; reg < s.n; reg++) {
            if ((unionRegs & (1 << reg)) === 0) continue;
            for (const cell of getOpenInRegion(s, reg)) {
              if (!colSet.has(cell.col)) elim.push(cell);
            }
          }
          if (elim.length > 0) {
            const colNums = group.map((g) => g.col + 1);
            return {
              kind: 'mark-x',
              tier: 3,
              technique: `${k} Columns Claim ${k} Regions`,
              explanation: `Columns ${colNums.join(' & ')} can only use those ${k} colored regions, so those regions must place their mice inside those columns. Cross out their remaining spots elsewhere.`,
              targetCells: elim,
              highlightCells: group.flatMap((g) => g.cells),
            };
          }
        }
      }
    }
  }

  return null;
}

function propagateUpToTier(s: DeductionState, maxTier: 1 | 2 | 3): boolean {
  let guard = 0;
  while (guard++ < 150) {
    if (hasContradiction(s)) return false;
    if (isStateSolved(s)) return true;

    const t1 = findTier1Step(s);
    if (t1) {
      applyMouse(s, t1.targetCells[0].row, t1.targetCells[0].col);
      continue;
    }
    if (maxTier >= 2) {
      const t2 = findTier2Step(s);
      if (t2) {
        for (const cell of t2.targetCells) s.open[cell.row][cell.col] = false;
        continue;
      }
    }
    if (maxTier >= 3) {
      const t3 = findTier3Step(s);
      if (t3) {
        for (const cell of t3.targetCells) s.open[cell.row][cell.col] = false;
        continue;
      }
    }
    break;
  }
  return !hasContradiction(s);
}

/**
 * Tier 4: 1-step logical contradiction (reductio ad absurdum).
 * Tests open candidates from the most constrained regions first so hints stay sharp and fast.
 */
function findTier4Step(s: DeductionState, propTier: 2 | 3 = 2): HintResult | null {
  // Gather open candidates ordered by smallest region size first
  const regionSizes = new Int32Array(s.n);
  for (let reg = 0; reg < s.n; reg++) {
    if (!s.placedReg[reg]) {
      regionSizes[reg] = getOpenInRegion(s, reg).length;
    }
  }

  const candidates: Coord[] = [];
  for (let r = 0; r < s.n; r++) {
    for (let c = 0; c < s.n; c++) {
      if (s.open[r][c]) candidates.push({ row: r, col: c });
    }
  }

  candidates.sort((a, b) => {
    const ra = regionSizes[s.regions[a.row][a.col]];
    const rb = regionSizes[s.regions[b.row][b.col]];
    return ra - rb;
  });

  for (const cand of candidates) {
    const test = cloneState(s);
    applyMouse(test, cand.row, cand.col);
    const alive = propagateUpToTier(test, propTier);
    if (!alive) {
      return {
        kind: 'mark-x',
        tier: 4,
        technique: 'Chain Contradiction',
        explanation: `If you placed a mouse at ${coordLabel(cand)}, following the forced moves leaves another region or line with zero legal spots. Therefore ${coordLabel(cand)} must be X!`,
        targetCells: [cand],
        highlightCells: [cand],
      };
    }
  }

  return null;
}

/**
 * Grades a puzzle from start to finish using purely deductive human logic (Tiers 1–4).
 */
export function gradePuzzleLogic(
  regions: number[][],
  starterCells: ReadonlyArray<Coord> = [],
): LogicGradeResult {
  const s = createInitialState(regions, starterCells);
  const tierCounts: Record<LogicTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let maxTier: LogicTier = 1;
  let totalSteps = 0;

  let guard = 0;
  while (guard++ < 300) {
    if (hasContradiction(s)) {
      return { solvable: false, maxTier, tierCounts, totalSteps };
    }
    if (isStateSolved(s)) {
      return { solvable: true, maxTier, tierCounts, totalSteps };
    }

    const t1 = findTier1Step(s);
    if (t1) {
      applyMouse(s, t1.targetCells[0].row, t1.targetCells[0].col);
      tierCounts[1]++;
      totalSteps++;
      continue;
    }

    const t2 = findTier2Step(s);
    if (t2) {
      for (const cell of t2.targetCells) s.open[cell.row][cell.col] = false;
      tierCounts[2]++;
      totalSteps++;
      if (maxTier < 2) maxTier = 2;
      continue;
    }

    const t3 = findTier3Step(s);
    if (t3) {
      for (const cell of t3.targetCells) s.open[cell.row][cell.col] = false;
      tierCounts[3]++;
      totalSteps++;
      if (maxTier < 3) maxTier = 3;
      continue;
    }

    const t4 = findTier4Step(s, 2) ?? findTier4Step(s, 3);
    if (t4) {
      for (const cell of t4.targetCells) s.open[cell.row][cell.col] = false;
      tierCounts[4]++;
      totalSteps++;
      maxTier = 4;
      continue;
    }

    return { solvable: false, maxTier, tierCounts, totalSteps };
  }

  return { solvable: isStateSolved(s), maxTier, tierCounts, totalSteps };
}

/**
 * Computes a Smart Hint for the player's current live board state:
 * 1. First catches any mistaken X placed on a true mouse solution cell.
 * 2. Otherwise returns the cleanest human-logical next deduction (Tier 1 -> 4).
 */
export function getSmartHint(puzzle: Puzzle, cells: CellState[][]): HintResult | null {
  const n = puzzle.size;

  // 1. Check if player accidentally crossed out a true mouse spot
  for (let r = 0; r < n; r++) {
    const c = puzzle.solution[r];
    if (cells[r][c] === 'x') {
      return {
        kind: 'fix-wrong-x',
        tier: 1,
        technique: 'Misplaced X Caught',
        explanation: `Hold on! You marked ${coordLabel({ row: r, col: c })} with an X, but a mouse actually belongs in that spot! Remove the X to get back on track.`,
        targetCells: [{ row: r, col: c }],
        highlightCells: [{ row: r, col: c }],
      };
    }
  }

  // 2. Build live deduction state from placed mice + valid player X marks
  const placed: Coord[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (cells[r][c] === 'mouse') placed.push({ row: r, col: c });
    }
  }
  if (placed.length === n) return null;

  const s = createInitialState(puzzle.regions, placed);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (cells[r][c] === 'x') s.open[r][c] = false;
    }
  }

  const step =
    findTier1Step(s) ??
    findTier2Step(s) ??
    findTier3Step(s) ??
    findTier4Step(s, 2) ??
    findTier4Step(s, 3);

  if (step) return step;

  // Ultimate safety fallback: reveal the most constrained remaining mouse from the unique solution
  for (let r = 0; r < n; r++) {
    const c = puzzle.solution[r];
    if (cells[r][c] !== 'mouse') {
      return {
        kind: 'place-mouse',
        tier: 4,
        technique: 'Master Deduction',
        explanation: `After working through all remaining region constraints, ${coordLabel({ row: r, col: c })} is guaranteed to hold a mouse!`,
        targetCells: [{ row: r, col: c }],
        highlightCells: [{ row: r, col: c }],
      };
    }
  }

  return null;
}

/**
 * Whisker Sweep helper: picks up to `maxMarks` empty cells that are provably NOT mice
 * (prioritizing the tightest open region that still has empty non-mouse cells).
 */
export function getWhiskerSweepCells(
  puzzle: Puzzle,
  cells: CellState[][],
  maxMarks = 3,
): Coord[] {
  const n = puzzle.size;
  const regionEmptyWrong: Map<number, Coord[]> = new Map();

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (cells[r][c] !== 'empty') continue;
      if (puzzle.solution[r] === c) continue;
      const reg = puzzle.regions[r][c];
      // Skip regions that already have their mouse placed
      let hasMouse = false;
      for (let rr = 0; rr < n && !hasMouse; rr++) {
        if (puzzle.regions[rr][puzzle.solution[rr]] === reg && cells[rr][puzzle.solution[rr]] === 'mouse') {
          hasMouse = true;
        }
      }
      if (hasMouse) continue;
      const list = regionEmptyWrong.get(reg) ?? [];
      list.push({ row: r, col: c });
      regionEmptyWrong.set(reg, list);
    }
  }

  // Sort open regions by fewest remaining empty cells (tightest first)
  const groups = Array.from(regionEmptyWrong.values()).sort((a, b) => a.length - b.length);
  const picked: Coord[] = [];
  for (const group of groups) {
    for (const cell of group) {
      picked.push(cell);
      if (picked.length >= maxMarks) return picked;
    }
  }

  // If all open regions are resolved, mark any remaining empty non-mouse cells
  if (picked.length < maxMarks) {
    for (let r = 0; r < n && picked.length < maxMarks; r++) {
      for (let c = 0; c < n && picked.length < maxMarks; c++) {
        if (cells[r][c] === 'empty' && puzzle.solution[r] !== c) {
          if (!picked.some((p) => p.row === r && p.col === c)) {
            picked.push({ row: r, col: c });
          }
        }
      }
    }
  }

  return picked;
}
