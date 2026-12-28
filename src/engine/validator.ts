import type { CellState, Coord, PlacementValidationResult, Puzzle } from './types';

export function isAdjacent(r1: number, c1: number, r2: number, c2: number): boolean {
  const dr = Math.abs(r1 - r2);
  const dc = Math.abs(c1 - c2);
  return dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0);
}

/**
 * Checks whether all N regions (0..N-1) are non-empty, cover the N×N board,
 * and each forms a single 4-connected (orthogonal) component.
 */
export function areRegionsConnected(regions: number[][]): boolean {
  const n = regions.length;
  if (n < 4) return false;

  const cellsByRegion: Coord[][] = Array.from({ length: n }, () => []);
  for (let r = 0; r < n; r++) {
    if (!regions[r] || regions[r].length !== n) return false;
    for (let c = 0; c < n; c++) {
      const reg = regions[r][c];
      if (!Number.isInteger(reg) || reg < 0 || reg >= n) return false;
      cellsByRegion[reg].push({ row: r, col: c });
    }
  }

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let reg = 0; reg < n; reg++) {
    const cells = cellsByRegion[reg];
    if (cells.length === 0) return false;
    const visited = new Uint8Array(n * n);
    const queue: Coord[] = [cells[0]];
    visited[cells[0].row * n + cells[0].col] = 1;
    let count = 0;

    while (queue.length > 0) {
      const cur = queue.pop()!;
      count++;
      for (const [dr, dc] of dirs) {
        const nr = cur.row + dr;
        const nc = cur.col + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
          const idx = nr * n + nc;
          if (!visited[idx] && regions[nr][nc] === reg) {
            visited[idx] = 1;
            queue.push({ row: nr, col: nc });
          }
        }
      }
    }

    if (count !== cells.length) return false;
  }

  return true;
}

/**
 * Verifies a full solution array (solution[row] = col) obeys all 3 rules:
 * 1 per row, 1 per col, 1 per region, and no two mice touching (including diagonally).
 */
export function isValidSolution(regions: number[][], solution: number[]): boolean {
  const n = regions.length;
  if (solution.length !== n) return false;

  const usedCols = new Uint8Array(n);
  const usedRegions = new Uint8Array(n);

  for (let r = 0; r < n; r++) {
    const c = solution[r];
    if (!Number.isInteger(c) || c < 0 || c >= n) return false;
    if (usedCols[c]) return false;
    usedCols[c] = 1;

    const reg = regions[r][c];
    if (reg < 0 || reg >= n || usedRegions[reg]) return false;
    usedRegions[reg] = 1;

    if (r > 0 && Math.abs(solution[r] - solution[r - 1]) <= 1) {
      return false;
    }
  }

  return true;
}

/**
 * Returns every other cell blocked by placing a mouse at (row, col):
 * same row, same col, same colored region, and all 8 surrounding neighbors.
 */
export function getBlockedCells(regions: number[][], row: number, col: number): Coord[] {
  const n = regions.length;
  const reg = regions[row][col];
  const seen = new Uint8Array(n * n);
  const blocked: Coord[] = [];

  const add = (r: number, c: number) => {
    if (r < 0 || r >= n || c < 0 || c >= n) return;
    if (r === row && c === col) return;
    const idx = r * n + c;
    if (!seen[idx]) {
      seen[idx] = 1;
      blocked.push({ row: r, col: c });
    }
  };

  for (let i = 0; i < n; i++) {
    add(row, i);
    add(i, col);
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      add(row + dr, col + dc);
    }
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (regions[r][c] === reg) {
        add(r, c);
      }
    }
  }

  return blocked;
}

/**
 * Validates a committed mouse placement against both local rules AND the puzzle's unique solution,
 * matching Meowdoku's exact validator semantics.
 */
export function validatePlacement(
  puzzle: Puzzle,
  cells: CellState[][],
  row: number,
  col: number,
): PlacementValidationResult {
  const n = puzzle.size;
  const targetRegion = puzzle.regions[row][col];

  // Check explicit local rule conflicts first so the player gets the clearest explanation
  const rowConflicts: Coord[] = [];
  const colConflicts: Coord[] = [];
  const regConflicts: Coord[] = [];
  const touchConflicts: Coord[] = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r === row && c === col) continue;
      if (cells[r][c] !== 'mouse') continue;
      if (r === row) rowConflicts.push({ row: r, col: c });
      if (c === col) colConflicts.push({ row: r, col: c });
      if (puzzle.regions[r][c] === targetRegion) regConflicts.push({ row: r, col: c });
      if (isAdjacent(row, col, r, c)) touchConflicts.push({ row: r, col: c });
    }
  }

  if (touchConflicts.length > 0) {
    return {
      ok: false,
      reason: 'touching',
      message: "Mice need personal space — they can't touch, not even diagonally!",
      conflictCells: touchConflicts,
    };
  }
  if (regConflicts.length > 0) {
    return {
      ok: false,
      reason: 'same-region',
      message: 'This colored region already has a mouse!',
      conflictCells: regConflicts,
    };
  }
  if (rowConflicts.length > 0) {
    return {
      ok: false,
      reason: 'same-row',
      message: 'This row already has a mouse!',
      conflictCells: rowConflicts,
    };
  }
  if (colConflicts.length > 0) {
    return {
      ok: false,
      reason: 'same-col',
      message: 'This column already has a mouse!',
      conflictCells: colConflicts,
    };
  }

  // Exact unique-solution check (matches Meowdoku: guessing an unforced spot costs a life)
  if (puzzle.solution[row] !== col) {
    return {
      ok: false,
      reason: 'unsolvable',
      message: 'No mouse fits here — placing one would leave the rest of the board unsolvable.',
      conflictCells: [{ row, col }],
    };
  }

  return { ok: true };
}

export function isBoardSolved(puzzle: Puzzle, cells: CellState[][]): boolean {
  const n = puzzle.size;
  let miceCount = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (cells[r][c] === 'mouse') {
        if (puzzle.solution[r] !== c) return false;
        miceCount++;
      }
    }
  }
  return miceCount === n;
}
