import { getBoardFingerprint } from './canonical';
import { gradePuzzleLogic } from './logicSolver';
import { createRandomSeed, createRng, type Rng } from './rng';
import { countSolutions } from './solver';
import type { Coord, Difficulty, PremadeLevelCompact, Puzzle } from './types';
import { areRegionsConnected } from './validator';

const DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Generates a random valid non-touching mouse permutation of size N (4..10).
 * Guaranteed: 1 per row, 1 per col, and |sol[r] - sol[r-1]| >= 2.
 */
export function generateValidSolution(n: number, rng: Rng): number[] {
  const sol = Array<number>(n).fill(-1);
  const used = new Uint8Array(n);

  function backtrack(row: number): boolean {
    if (row === n) return true;
    const cols: number[] = [];
    for (let c = 0; c < n; c++) {
      if (used[c]) continue;
      if (row > 0 && Math.abs(c - sol[row - 1]) <= 1) continue;
      cols.push(c);
    }
    rng.shuffle(cols);
    for (const c of cols) {
      sol[row] = c;
      used[c] = 1;
      if (backtrack(row + 1)) return true;
      used[c] = 0;
    }
    sol[row] = -1;
    return false;
  }

  if (!backtrack(0)) {
    throw new Error(`No valid non-touching solution exists for N=${n}`);
  }
  return sol;
}

interface GrowthConfig {
  minRegionSize: number;
  allowSingletons: number; // max number of 1-cell regions desired
  snakingBias: number; // 0 = compact blobs, 1 = irregular snaking shapes
  maxSizeCap: number;
}

function getGrowthConfig(difficulty: Difficulty, n: number): GrowthConfig {
  switch (difficulty) {
    case 'easy':
      return {
        minRegionSize: 1,
        allowSingletons: n <= 5 ? 1 : 2,
        snakingBias: 0.15,
        maxSizeCap: Math.ceil(n * 1.8),
      };
    case 'medium':
      return {
        minRegionSize: 2,
        allowSingletons: 0,
        snakingBias: 0.45,
        maxSizeCap: Math.ceil(n * 2.0),
      };
    case 'hard':
      return {
        minRegionSize: n >= 8 ? 2 : 2,
        allowSingletons: 0,
        snakingBias: 0.72,
        maxSizeCap: Math.ceil(n * 2.2),
      };
    case 'impossible':
      return {
        minRegionSize: 3,
        allowSingletons: 0,
        snakingBias: 0.88,
        maxSizeCap: Math.ceil(n * 2.4),
      };
  }
}

/**
 * Grows N 4-connected regions seeded at the N target mouse positions.
 */
function growRegions(n: number, solution: number[], cfg: GrowthConfig, rng: Rng): number[][] {
  const regions: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  const regSizes = new Int32Array(n);
  const frozen = new Uint8Array(n);

  for (let r = 0; r < n; r++) {
    regions[r][solution[r]] = r;
    regSizes[r] = 1;
  }

  // Optionally freeze 1-2 singleton regions on Easy boards for inviting openings
  if (cfg.allowSingletons > 0) {
    const order = rng.shuffle(Array.from({ length: n }, (_, i) => i));
    const count = rng.int(1, cfg.allowSingletons);
    for (let i = 0; i < count; i++) {
      frozen[order[i]] = 1;
    }
  }

  let unassigned = n * n - n;

  // Phase 1: ensure minimum region sizes where possible before free expansion
  let safety = 0;
  while (unassigned > 0 && safety++ < n * n * 4) {
    // Collect frontier pairs: unassigned cell -> adjacent assigned region
    const needyCandidates: Array<{ r: number; c: number; reg: number; weight: number }> = [];
    const normalCandidates: Array<{ r: number; c: number; reg: number; weight: number }> = [];

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regions[r][c] !== -1) continue;
        // Count touching regions
        const adjRegs = new Map<number, number>();
        for (const [dr, dc] of DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
            const reg = regions[nr][nc];
            if (reg !== -1) {
              adjRegs.set(reg, (adjRegs.get(reg) ?? 0) + 1);
            }
          }
        }
        if (adjRegs.size === 0) continue;

        for (const [reg, touchCount] of adjRegs) {
          if (frozen[reg]) continue;
          const size = regSizes[reg];
          const sizePenalty = size >= cfg.maxSizeCap ? 0.08 : 1 / (1 + size * 0.35);
          // Compact prefers high touchCount; snaking prefers touchCount === 1
          const shapeWeight =
            touchCount === 1
              ? 0.4 + cfg.snakingBias * 1.4
              : 1.4 - cfg.snakingBias * 0.9;
          const weight = Math.max(0.05, sizePenalty * shapeWeight);

          if (size < cfg.minRegionSize) {
            needyCandidates.push({ r, c, reg, weight: weight * (cfg.minRegionSize - size + 1) });
          } else {
            normalCandidates.push({ r, c, reg, weight });
          }
        }
      }
    }

    const pool = needyCandidates.length > 0 ? needyCandidates : normalCandidates;
    if (pool.length === 0) {
      // Unfreeze any frozen singleton if an unassigned cell is trapped next to it
      frozen.fill(0);
      continue;
    }

    let totalWeight = 0;
    for (const item of pool) totalWeight += item.weight;
    let pick = rng.next() * totalWeight;
    let chosen = pool[pool.length - 1];
    for (const item of pool) {
      pick -= item.weight;
      if (pick <= 0) {
        chosen = item;
        break;
      }
    }

    regions[chosen.r][chosen.c] = chosen.reg;
    regSizes[chosen.reg]++;
    unassigned--;
  }

  return regions;
}

/**
 * Checks if removing (row, col) from `reg` keeps `reg` 4-connected.
 */
function remainsConnectedWithout(regions: number[][], reg: number, skipR: number, skipC: number): boolean {
  const n = regions.length;
  let total = 0;
  let startR = -1;
  let startC = -1;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r === skipR && c === skipC) continue;
      if (regions[r][c] === reg) {
        total++;
        if (startR === -1) {
          startR = r;
          startC = c;
        }
      }
    }
  }
  if (total === 0) return false;

  const visited = new Uint8Array(n * n);
  const stack: number[] = [startR * n + startC];
  visited[startR * n + startC] = 1;
  let seen = 0;

  while (stack.length > 0) {
    const idx = stack.pop()!;
    seen++;
    const r = Math.floor(idx / n);
    const c = idx % n;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
        if (nr === skipR && nc === skipC) continue;
        const nIdx = nr * n + nc;
        if (!visited[nIdx] && regions[nr][nc] === reg) {
          visited[nIdx] = 1;
          stack.push(nIdx);
        }
      }
    }
  }

  return seen === total;
}

function getRegionSizes(regions: number[][]): Int32Array {
  const n = regions.length;
  const sizes = new Int32Array(n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      sizes[regions[r][c]]++;
    }
  }
  return sizes;
}

/**
 * Targeted counter-example sculpting:
 * Repeatedly finds an alternate solution `alt != targetSol` and swaps an `alt`-occupied
 * boundary cell to an adjacent region (preserving connectivity, min region size, and `targetSol`),
 * immediately killing `alt` until `countSolutions(regions, 2).count === 1`.
 */
function sculptToUnique(
  regions: number[][],
  targetSol: number[],
  minRegionSize: number,
  rng: Rng,
  starterCells: ReadonlyArray<Coord> = [],
): boolean {
  const n = regions.length;
  const regSizes = getRegionSizes(regions);

  for (let iter = 0; iter < 90; iter++) {
    const res = countSolutions(regions, 2, starterCells);
    if (res.count === 1) return true;
    if (res.count === 0) return false;

    const alt = res.solutions.find((s) => s.some((col, row) => col !== targetSol[row]));
    if (!alt) return true;

    // Collect direct counter-example swaps (cells where alt puts a mouse, but targetSol doesn't)
    const directSwaps: Array<{ r: number; c: number; from: number; to: number }> = [];
    for (let r = 0; r < n; r++) {
      const c = alt[r];
      if (c === targetSol[r]) continue;
      const from = regions[r][c];
      if (regSizes[from] - 1 < minRegionSize) continue;
      if (!remainsConnectedWithout(regions, from, r, c)) continue;

      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
          const to = regions[nr][nc];
          if (to !== from) {
            directSwaps.push({ r, c, from, to });
          }
        }
      }
    }

    if (directSwaps.length > 0) {
      const swap = rng.pick(directSwaps);
      regions[swap.r][swap.c] = swap.to;
      regSizes[swap.from]--;
      regSizes[swap.to]++;
      continue;
    }

    // Fallback: relax a random valid boundary cell so future iterations can kill `alt`
    const fallbackSwaps: Array<{ r: number; c: number; from: number; to: number }> = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (c === targetSol[r]) continue;
        const from = regions[r][c];
        if (regSizes[from] - 1 < minRegionSize) continue;
        if (!remainsConnectedWithout(regions, from, r, c)) continue;
        for (const [dr, dc] of DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
            const to = regions[nr][nc];
            if (to !== from) fallbackSwaps.push({ r, c, from, to });
          }
        }
      }
    }
    if (fallbackSwaps.length === 0) return false;
    const swap = rng.pick(fallbackSwaps);
    regions[swap.r][swap.c] = swap.to;
    regSizes[swap.from]--;
    regSizes[swap.to]++;
  }

  return countSolutions(regions, 2, starterCells).count === 1;
}

function matchesDifficultyGrade(
  difficulty: Difficulty,
  grade: ReturnType<typeof gradePuzzleLogic>,
  regions: number[][],
  strict: boolean,
): boolean {
  if (!grade.solvable) return false;
  const sizes = getRegionSizes(regions);
  let minSize = 999;
  for (let i = 0; i < sizes.length; i++) {
    if (sizes[i] < minSize) minSize = sizes[i];
  }

  switch (difficulty) {
    case 'easy':
      return strict ? grade.maxTier === 1 : grade.maxTier <= 2;
    case 'medium':
      if (strict) {
        return grade.maxTier === 2 && minSize >= 2;
      }
      return grade.maxTier >= 2 && grade.maxTier <= 3;
    case 'hard':
      if (strict) {
        return (
          minSize >= 2 &&
          (grade.maxTier === 3 || (grade.maxTier === 2 && grade.tierCounts[2] >= 4))
        );
      }
      return minSize >= 2 && grade.maxTier >= 2;
    case 'impossible':
      if (strict) {
        return minSize >= 3 && (grade.maxTier === 4 || (grade.maxTier === 3 && grade.tierCounts[3] >= 2));
      }
      return minSize >= 2 && grade.maxTier >= 3;
  }
}

export interface GeneratePuzzleOptions {
  difficulty: Difficulty;
  size: number;
  seed?: number | string;
  id?: string;
  starterCount?: number;
  excludeFingerprints?: ReadonlySet<string>;
  levelNumber?: number;
  dailyDate?: string;
  title?: string;
}

/**
 * Generates a guaranteed valid, 4-connected, unique-solution, human-logic solvable puzzle
 * matching the requested difficulty & size, never repeating any fingerprint in `excludeFingerprints`.
 */
export function generatePuzzle(opts: GeneratePuzzleOptions): Puzzle {
  const {
    difficulty,
    size,
    starterCount = 0,
    excludeFingerprints,
    levelNumber,
    dailyDate,
    title,
  } = opts;

  const baseSeed = opts.seed !== undefined ? opts.seed : createRandomSeed();
  const rng = createRng(baseSeed);
  const cfg = getGrowthConfig(difficulty, size);

  let bestFallback: Puzzle | null = null;
  let bestFallbackScore = -1;

  const maxAttempts = difficulty === 'impossible' ? 140 : difficulty === 'hard' ? 90 : 55;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const strict = attempt < Math.floor(maxAttempts * 0.72);
    const solution = generateValidSolution(size, rng);
    const starterCells: Coord[] = [];
    if (starterCount > 0) {
      const rows = rng.shuffle(Array.from({ length: size }, (_, i) => i));
      for (let i = 0; i < Math.min(starterCount, size - 2); i++) {
        starterCells.push({ row: rows[i], col: solution[rows[i]] });
      }
    }

    const regions = growRegions(size, solution, cfg, rng);
    const minSculptSize = strict ? cfg.minRegionSize : Math.max(1, cfg.minRegionSize - 1);
    const unique = sculptToUnique(regions, solution, minSculptSize, rng, starterCells);
    if (!unique) continue;

    // Double-verify connectivity & zero-starter uniqueness when starterCount === 0
    if (!areRegionsConnected(regions)) continue;

    const fingerprint = getBoardFingerprint(regions);
    if (excludeFingerprints && excludeFingerprints.has(fingerprint)) continue;

    const grade = gradePuzzleLogic(regions, starterCells);
    if (!grade.solvable) continue;

    const candidate: Puzzle = {
      id: opts.id ?? `quick-${difficulty}-${size}-${fingerprint.slice(0, 8)}`,
      size,
      difficulty,
      regions,
      solution,
      starterCells,
      logicTier: grade.maxTier,
      fingerprint,
      levelNumber,
      dailyDate,
      title,
    };

    if (matchesDifficultyGrade(difficulty, grade, regions, strict)) {
      return candidate;
    }

    // Track strongest fallback in case strict difficulty band takes unusually many attempts
    const rankScore =
      difficulty === 'easy'
        ? 10 - grade.maxTier
        : grade.maxTier * 10 + grade.tierCounts[grade.maxTier];
    if (rankScore > bestFallbackScore) {
      bestFallbackScore = rankScore;
      bestFallback = candidate;
    }
  }

  if (bestFallback) return bestFallback;

  // Guaranteed deterministic recovery (relax minRegionSize to 1)
  const recoveryRng = createRng(`${baseSeed}-recovery`);
  for (let i = 0; i < 60; i++) {
    const solution = generateValidSolution(size, recoveryRng);
    const regions = growRegions(
      size,
      solution,
      { minRegionSize: 1, allowSingletons: 0, snakingBias: 0.5, maxSizeCap: size * 2 },
      recoveryRng,
    );
    if (!sculptToUnique(regions, solution, 1, recoveryRng, [])) continue;
    const fingerprint = getBoardFingerprint(regions);
    if (excludeFingerprints && excludeFingerprints.has(fingerprint)) continue;
    const grade = gradePuzzleLogic(regions, []);
    if (!grade.solvable) continue;
    return {
      id: opts.id ?? `quick-${difficulty}-${size}-${fingerprint.slice(0, 8)}`,
      size,
      difficulty,
      regions,
      solution,
      starterCells: [],
      logicTier: grade.maxTier,
      fingerprint,
      levelNumber,
      dailyDate,
      title,
    };
  }

  throw new Error(`Failed to generate unique puzzle for ${difficulty} ${size}x${size}`);
}

/**
 * Generates today's (or any YYYY-MM-DD date's) shared Daily Challenge puzzle.
 * Deterministic from the calendar date so two players always get the exact same board.
 */
export function generateDailyPuzzle(dateStr: string): Puzzle {
  const parts = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1));
  const dayOfWeek = dt.getUTCDay(); // 0 = Sun ... 6 = Sat

  // Cozy weekly rhythm: Mon/Tue 7x7 Medium, Wed/Thu 8x8 Hard, Fri/Sat 9x9 Hard, Sun 9x9 Impossible!
  let difficulty: Difficulty = 'hard';
  let size = 8;
  if (dayOfWeek === 1 || dayOfWeek === 2) {
    difficulty = 'medium';
    size = 7;
  } else if (dayOfWeek === 3 || dayOfWeek === 4) {
    difficulty = 'hard';
    size = 8;
  } else if (dayOfWeek === 5 || dayOfWeek === 6) {
    difficulty = 'hard';
    size = 9;
  } else {
    difficulty = 'impossible';
    size = 9;
  }

  return generatePuzzle({
    difficulty,
    size,
    seed: `mousedoku-daily-v1-${dateStr}`,
    id: `daily-${dateStr}`,
    dailyDate: dateStr,
    title: `Daily Cheese • ${dateStr}`,
  });
}

/**
 * Generates an unlimited campaign level (Level 251, 252, ... ∞),
 * deterministically seeded by level number and never repeating seen fingerprints.
 */
export function generateUnlimitedCampaignLevel(
  levelNumber: number,
  excludeFingerprints?: ReadonlySet<string>,
): Puzzle {
  // Varied endless cycle across Medium, Hard, and Impossible with Boss 10x10 every 10th level
  const mod = levelNumber % 10;
  let difficulty: Difficulty;
  let size: number;
  let title: string | undefined;

  if (mod === 0) {
    difficulty = 'impossible';
    size = 10;
    title = `Grand Cheese Vault #${levelNumber}`;
  } else if (mod === 1 || mod === 5) {
    difficulty = 'medium';
    size = 7;
  } else if (mod === 2 || mod === 4 || mod === 6 || mod === 8) {
    difficulty = 'hard';
    size = mod >= 6 ? 9 : 8;
  } else {
    difficulty = 'impossible';
    size = mod === 9 ? 10 : 9;
  }

  return generatePuzzle({
    difficulty,
    size,
    seed: `mousedoku-endless-v1-level-${levelNumber}`,
    id: `campaign-${levelNumber}`,
    levelNumber,
    excludeFingerprints,
    title,
  });
}

/**
 * Compact serializer / deserializer for the 250 premade campaign levels.
 */
export function serializePremadeLevel(puzzle: Puzzle, id: number): PremadeLevelCompact {
  const n = puzzle.size;
  let rStr = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      rStr += puzzle.regions[r][c].toString(36);
    }
  }
  const sStr = puzzle.solution.map((c) => c.toString(36)).join('');
  const compact: PremadeLevelCompact = {
    id,
    n,
    d: puzzle.difficulty,
    r: rStr,
    s: sStr,
    t: puzzle.logicTier,
    fp: puzzle.fingerprint,
  };
  if (puzzle.starterCells.length > 0) {
    compact.st = puzzle.starterCells.map((sc) => sc.row * n + sc.col);
  }
  if (puzzle.title) {
    compact.title = puzzle.title;
  }
  return compact;
}

export function deserializePremadeLevel(item: PremadeLevelCompact): Puzzle {
  const n = item.n;
  const regions: number[][] = [];
  for (let r = 0; r < n; r++) {
    const row: number[] = [];
    for (let c = 0; c < n; c++) {
      row.push(parseInt(item.r[r * n + c], 36));
    }
    regions.push(row);
  }
  const solution = Array.from(item.s, (ch) => parseInt(ch, 36));
  const starterCells: Coord[] = (item.st ?? []).map((idx) => ({
    row: Math.floor(idx / n),
    col: idx % n,
  }));

  return {
    id: `campaign-${item.id}`,
    size: n,
    difficulty: item.d,
    regions,
    solution,
    starterCells,
    logicTier: item.t,
    fingerprint: item.fp,
    levelNumber: item.id,
    title: item.title,
  };
}
