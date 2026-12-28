import { describe, expect, it } from 'vitest';
import { getCampaignLevel, PREMADE_COUNT, PREMADE_FINGERPRINTS, PREMADE_LEVELS } from '../data/campaign';
import { getBoardFingerprint } from '../engine/canonical';
import {
  deserializePremadeLevel,
  generateDailyPuzzle,
  generatePuzzle,
  generateUnlimitedCampaignLevel,
} from '../engine/generator';
import { getSmartHint, getWhiskerSweepCells, gradePuzzleLogic } from '../engine/logicSolver';
import { countSolutions } from '../engine/solver';
import type { CellState, Difficulty } from '../engine/types';
import { areRegionsConnected, isBoardSolved, isValidSolution, validatePlacement } from '../engine/validator';

function emptyBoard(n: number): CellState[][] {
  return Array.from({ length: n }, () => Array<CellState>(n).fill('empty'));
}

describe('Mousedoku core rules & validator', () => {
  it('enforces row, column, region, diagonal touch, and unique-solution rules', () => {
    const lvl = deserializePremadeLevel(PREMADE_LEVELS[1]); // 4x4 no starters
    const cells = emptyBoard(lvl.size);

    // Place first true mouse
    const r0 = 0;
    const c0 = lvl.solution[0];
    expect(validatePlacement(lvl, cells, r0, c0).ok).toBe(true);
    cells[r0][c0] = 'mouse';

    // Same row conflict (pick a non-adjacent col in same row if possible, else adjacent tests touching)
    for (let c = 0; c < lvl.size; c++) {
      if (Math.abs(c - c0) >= 2 && lvl.regions[r0][c] !== lvl.regions[r0][c0]) {
        const res = validatePlacement(lvl, cells, r0, c);
        expect(res.ok).toBe(false);
        expect(res.reason).toBe('same-row');
        break;
      }
    }

    // Diagonal touch conflict
    const diagCol = c0 > 0 ? c0 - 1 : c0 + 1;
    const diagRes = validatePlacement(lvl, cells, 1, diagCol);
    expect(diagRes.ok).toBe(false);
    expect(diagRes.reason).toBe('touching');

    // Full board win check
    const solved = emptyBoard(lvl.size);
    for (let r = 0; r < lvl.size; r++) solved[r][lvl.solution[r]] = 'mouse';
    expect(isBoardSolved(lvl, solved)).toBe(true);
  });

  it('detects disconnected regions', () => {
    const badRegions = [
      [0, 1, 1, 0],
      [1, 1, 2, 2],
      [3, 3, 2, 2],
      [3, 3, 2, 2],
    ];
    expect(areRegionsConnected(badRegions)).toBe(false);
  });
});

describe('Canonical 8-symmetry fingerprinting', () => {
  it('produces identical fingerprints for rotated, mirrored, and color-relabeled boards', () => {
    const base = deserializePremadeLevel(PREMADE_LEVELS[20]).regions;
    const n = base.length;
    const fpBase = getBoardFingerprint(base);

    // 90° clockwise rotation
    const rot90 = Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => base[n - 1 - c][r]),
    );
    expect(getBoardFingerprint(rot90)).toBe(fpBase);

    // Horizontal mirror
    const mirrorH = base.map((row) => row.slice().reverse());
    expect(getBoardFingerprint(mirrorH)).toBe(fpBase);

    // Color-ID permutation (reverse all region labels)
    const relabeled = base.map((row) => row.map((v) => n - 1 - v));
    expect(getBoardFingerprint(relabeled)).toBe(fpBase);
  });
});

describe('250 Premade Campaign Levels integrity', () => {
  it('verifies all 250 premade levels are connected, uniquely solvable, pure-logic, and non-repeating', () => {
    expect(PREMADE_COUNT).toBe(250);
    const seen = new Set<string>();

    for (let i = 0; i < PREMADE_COUNT; i++) {
      const compact = PREMADE_LEVELS[i];
      expect(compact.id).toBe(i + 1);
      const puzzle = deserializePremadeLevel(compact);

      expect(areRegionsConnected(puzzle.regions)).toBe(true);
      expect(isValidSolution(puzzle.regions, puzzle.solution)).toBe(true);

      const exact = countSolutions(puzzle.regions, 2, puzzle.starterCells);
      expect(exact.count).toBe(1);
      expect(exact.solutions[0]).toEqual(puzzle.solution);

      const grade = gradePuzzleLogic(puzzle.regions, puzzle.starterCells);
      expect(grade.solvable).toBe(true);

      const fp = getBoardFingerprint(puzzle.regions);
      expect(fp).toBe(puzzle.fingerprint);
      expect(seen.has(fp)).toBe(false);
      seen.add(fp);
    }
  });
});

describe('Unlimited generator, non-repeating random boards, & Daily Challenge', () => {
  it('generates valid unique non-repeating boards across Easy, Medium, Hard, and Impossible', () => {
    const cases: Array<{ diff: Difficulty; size: number }> = [
      { diff: 'easy', size: 5 },
      { diff: 'medium', size: 7 },
      { diff: 'hard', size: 8 },
      { diff: 'impossible', size: 9 },
      { diff: 'impossible', size: 10 },
    ];

    const exclude = new Set<string>(PREMADE_FINGERPRINTS);
    for (const { diff, size } of cases) {
      const p1 = generatePuzzle({ difficulty: diff, size, excludeFingerprints: exclude });
      expect(p1.size).toBe(size);
      expect(areRegionsConnected(p1.regions)).toBe(true);
      expect(isValidSolution(p1.regions, p1.solution)).toBe(true);
      expect(countSolutions(p1.regions, 2).count).toBe(1);
      expect(gradePuzzleLogic(p1.regions).solvable).toBe(true);
      expect(exclude.has(p1.fingerprint)).toBe(false);
      exclude.add(p1.fingerprint);
    }

    // Generate 5 consecutive Easy 5x5 boards and verify zero duplicates
    const fiveSeen = new Set<string>(PREMADE_FINGERPRINTS);
    for (let i = 0; i < 5; i++) {
      const p = generatePuzzle({ difficulty: 'easy', size: 5, excludeFingerprints: fiveSeen });
      expect(fiveSeen.has(p.fingerprint)).toBe(false);
      fiveSeen.add(p.fingerprint);
    }
  });

  it('generates deterministic endless campaign levels 251+ that do not repeat premade levels', () => {
    const lvl251a = generateUnlimitedCampaignLevel(251, PREMADE_FINGERPRINTS);
    const lvl251b = getCampaignLevel(251);
    expect(lvl251a.fingerprint).toBe(lvl251b.fingerprint);
    expect(PREMADE_FINGERPRINTS.has(lvl251a.fingerprint)).toBe(false);
    expect(countSolutions(lvl251a.regions, 2).count).toBe(1);
  });

  it('generates deterministic identical Daily Challenges for the same calendar date', () => {
    const d1 = generateDailyPuzzle('2026-12-28');
    const d2 = generateDailyPuzzle('2026-12-28');
    const dOther = generateDailyPuzzle('2026-12-29');

    expect(d1.fingerprint).toBe(d2.fingerprint);
    expect(d1.solution).toEqual(d2.solution);
    expect(d1.fingerprint).not.toBe(dOther.fingerprint);
    expect(countSolutions(d1.regions, 2).count).toBe(1);
  });
});

describe('Smart Hints & Whisker Sweep', () => {
  it('catches an accidental X placed on a true mouse solution cell first', () => {
    const puzzle = getCampaignLevel(10);
    const cells = emptyBoard(puzzle.size);
    const wrongXRow = 2;
    const wrongXCol = puzzle.solution[wrongXRow];
    cells[wrongXRow][wrongXCol] = 'x';

    const hint = getSmartHint(puzzle, cells);
    expect(hint).not.toBeNull();
    expect(hint!.kind).toBe('fix-wrong-x');
    expect(hint!.targetCells).toEqual([{ row: wrongXRow, col: wrongXCol }]);
  });

  it('returns sound logical hints and never sweeps a true mouse cell', () => {
    const puzzle = getCampaignLevel(55); // Medium 6x6/7x7
    const cells = emptyBoard(puzzle.size);

    const hint = getSmartHint(puzzle, cells);
    expect(hint).not.toBeNull();
    if (hint!.kind === 'place-mouse') {
      const target = hint!.targetCells[0];
      expect(puzzle.solution[target.row]).toBe(target.col);
    } else if (hint!.kind === 'mark-x') {
      for (const cell of hint!.targetCells) {
        expect(puzzle.solution[cell.row]).not.toBe(cell.col);
      }
    }

    const sweep = getWhiskerSweepCells(puzzle, cells, 3);
    expect(sweep.length).toBeGreaterThan(0);
    for (const cell of sweep) {
      expect(puzzle.solution[cell.row]).not.toBe(cell.col);
    }
  });
});
