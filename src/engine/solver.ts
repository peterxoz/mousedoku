/**
 * Fast exact bitmask + MRV + unit-propagation solver for Mousedoku (One-Star Battle).
 * Proves unique solvability (`countSolutions(regions, 2).count === 1`) in sub-millisecond time
 * for grids up to 10×10.
 */

export interface SolveCountResult {
  count: number;
  solutions: number[][];
}

export function countSolutions(
  regions: number[][],
  limit = 2,
  fixedMice: ReadonlyArray<{ row: number; col: number }> = [],
): SolveCountResult {
  const n = regions.length;
  const fullMask = (1 << n) - 1;

  // Precompute region masks per row: regRowMask[reg * n + r] = bitmask of cols in row r belonging to reg
  const regRowMask = new Int32Array(n * n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const reg = regions[r][c];
      regRowMask[reg * n + r] |= 1 << c;
    }
  }

  const solutions: number[][] = [];
  let count = 0;

  const initRowMask = new Int32Array(n).fill(fullMask);
  const initSol = new Int8Array(n).fill(-1);
  let initPlacedRows = 0;
  let initPlacedCols = 0;
  let initPlacedRegs = 0;

  function placeOnState(
    rowMask: Int32Array,
    sol: Int8Array,
    r: number,
    c: number,
    placedRows: number,
    placedCols: number,
    placedRegs: number,
  ): { ok: boolean; placedRows: number; placedCols: number; placedRegs: number } {
    const colBit = 1 << c;
    if ((rowMask[r] & colBit) === 0) {
      return { ok: false, placedRows, placedCols, placedRegs };
    }
    const reg = regions[r][c];
    const rowBit = 1 << r;
    const regBit = 1 << reg;

    if ((placedRows & rowBit) || (placedCols & colBit) || (placedRegs & regBit)) {
      return { ok: false, placedRows, placedCols, placedRegs };
    }

    sol[r] = c;
    placedRows |= rowBit;
    placedCols |= colBit;
    placedRegs |= regBit;
    rowMask[r] = colBit;

    const adjMask = colBit | (c > 0 ? 1 << (c - 1) : 0) | (c < n - 1 ? 1 << (c + 1) : 0);
    const regOffset = reg * n;

    for (let rr = 0; rr < n; rr++) {
      if (rr === r) continue;
      let kill = colBit | regRowMask[regOffset + rr];
      if (rr === r - 1 || rr === r + 1) {
        kill |= adjMask;
      }
      rowMask[rr] &= ~kill;
      if ((placedRows & (1 << rr)) === 0 && rowMask[rr] === 0) {
        return { ok: false, placedRows, placedCols, placedRegs };
      }
    }

    return { ok: true, placedRows, placedCols, placedRegs };
  }

  // Apply any pre-placed fixed mice
  for (const fm of fixedMice) {
    const res = placeOnState(
      initRowMask,
      initSol,
      fm.row,
      fm.col,
      initPlacedRows,
      initPlacedCols,
      initPlacedRegs,
    );
    if (!res.ok) return { count: 0, solutions: [] };
    initPlacedRows = res.placedRows;
    initPlacedCols = res.placedCols;
    initPlacedRegs = res.placedRegs;
  }

  function popcount(x: number): number {
    let v = x;
    let c = 0;
    while (v) {
      v &= v - 1;
      c++;
    }
    return c;
  }

  function ctz(bit: number): number {
    return 31 - Math.clz32(bit);
  }

  function search(
    inRowMask: Int32Array,
    inSol: Int8Array,
    placedRows: number,
    placedCols: number,
    placedRegs: number,
  ): void {
    if (count >= limit) return;

    const rowMask = new Int32Array(inRowMask);
    const sol = new Int8Array(inSol);

    // Unit propagation loop (forced rows, columns, and regions)
    let changed = true;
    while (changed) {
      changed = false;
      if (placedRows === fullMask) {
        count++;
        solutions.push(Array.from(sol));
        return;
      }

      // 1. Check rows
      for (let r = 0; r < n; r++) {
        if (placedRows & (1 << r)) continue;
        const m = rowMask[r];
        if (m === 0) return;
        if ((m & (m - 1)) === 0) {
          const c = ctz(m);
          const res = placeOnState(rowMask, sol, r, c, placedRows, placedCols, placedRegs);
          if (!res.ok) return;
          placedRows = res.placedRows;
          placedCols = res.placedCols;
          placedRegs = res.placedRegs;
          changed = true;
          break;
        }
      }
      if (changed) continue;

      // 2. Check columns
      for (let c = 0; c < n; c++) {
        if (placedCols & (1 << c)) continue;
        const colBit = 1 << c;
        let hitCount = 0;
        let lastR = -1;
        for (let r = 0; r < n; r++) {
          if ((placedRows & (1 << r)) === 0 && (rowMask[r] & colBit)) {
            hitCount++;
            lastR = r;
            if (hitCount > 1) break;
          }
        }
        if (hitCount === 0) return;
        if (hitCount === 1) {
          const res = placeOnState(rowMask, sol, lastR, c, placedRows, placedCols, placedRegs);
          if (!res.ok) return;
          placedRows = res.placedRows;
          placedCols = res.placedCols;
          placedRegs = res.placedRegs;
          changed = true;
          break;
        }
      }
      if (changed) continue;

      // 3. Check regions
      for (let reg = 0; reg < n; reg++) {
        if (placedRegs & (1 << reg)) continue;
        const offset = reg * n;
        let hitCount = 0;
        let lastR = -1;
        let lastC = -1;
        for (let r = 0; r < n; r++) {
          if (placedRows & (1 << r)) continue;
          const m = rowMask[r] & regRowMask[offset + r];
          if (m !== 0) {
            const pc = popcount(m);
            hitCount += pc;
            if (hitCount > 1) break;
            lastR = r;
            lastC = ctz(m);
          }
        }
        if (hitCount === 0) return;
        if (hitCount === 1) {
          const res = placeOnState(rowMask, sol, lastR, lastC, placedRows, placedCols, placedRegs);
          if (!res.ok) return;
          placedRows = res.placedRows;
          placedCols = res.placedCols;
          placedRegs = res.placedRegs;
          changed = true;
          break;
        }
      }
    }

    if (placedRows === fullMask) {
      count++;
      solutions.push(Array.from(sol));
      return;
    }

    // MRV selection across unplaced rows and unplaced regions
    let bestKind: 'row' | 'reg' = 'row';
    let bestIdx = -1;
    let bestCount = 999;

    for (let r = 0; r < n; r++) {
      if (placedRows & (1 << r)) continue;
      const pc = popcount(rowMask[r]);
      if (pc < bestCount) {
        bestCount = pc;
        bestKind = 'row';
        bestIdx = r;
        if (pc === 2) break;
      }
    }

    if (bestCount > 2) {
      for (let reg = 0; reg < n; reg++) {
        if (placedRegs & (1 << reg)) continue;
        const offset = reg * n;
        let pc = 0;
        for (let r = 0; r < n; r++) {
          if (placedRows & (1 << r)) continue;
          pc += popcount(rowMask[r] & regRowMask[offset + r]);
          if (pc >= bestCount) break;
        }
        if (pc < bestCount) {
          bestCount = pc;
          bestKind = 'reg';
          bestIdx = reg;
          if (pc === 2) break;
        }
      }
    }

    if (bestKind === 'row') {
      const r = bestIdx;
      let m = rowMask[r];
      while (m !== 0 && count < limit) {
        const bit = m & -m;
        m ^= bit;
        const c = ctz(bit);
        const nextRowMask = new Int32Array(rowMask);
        const nextSol = new Int8Array(sol);
        const res = placeOnState(nextRowMask, nextSol, r, c, placedRows, placedCols, placedRegs);
        if (res.ok) {
          search(nextRowMask, nextSol, res.placedRows, res.placedCols, res.placedRegs);
        }
      }
    } else {
      const reg = bestIdx;
      const offset = reg * n;
      for (let r = 0; r < n && count < limit; r++) {
        if (placedRows & (1 << r)) continue;
        let m = rowMask[r] & regRowMask[offset + r];
        while (m !== 0 && count < limit) {
          const bit = m & -m;
          m ^= bit;
          const c = ctz(bit);
          const nextRowMask = new Int32Array(rowMask);
          const nextSol = new Int8Array(sol);
          const res = placeOnState(nextRowMask, nextSol, r, c, placedRows, placedCols, placedRegs);
          if (res.ok) {
            search(nextRowMask, nextSol, res.placedRows, res.placedCols, res.placedRegs);
          }
        }
      }
    }
  }

  search(initRowMask, initSol, initPlacedRows, initPlacedCols, initPlacedRegs);
  return { count, solutions };
}

export function solvePuzzle(regions: number[][]): number[] | null {
  const res = countSolutions(regions, 2);
  return res.count === 1 ? res.solutions[0] : null;
}
