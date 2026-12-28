import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatePuzzle, serializePremadeLevel } from '../src/engine/generator.ts';
import { gradePuzzleLogic } from '../src/engine/logicSolver.ts';
import { countSolutions } from '../src/engine/solver.ts';
import type { Difficulty, PremadeLevelCompact } from '../src/engine/types.ts';
import { areRegionsConnected, isValidSolution } from '../src/engine/validator.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/premadeLevels.json');

const MILESTONE_TITLES: Record<number, string> = {
  1: 'First Nibbles (Tutorial)',
  10: 'Pantry Scout',
  25: 'Crumb Collector',
  50: 'Cheddar Gate',
  75: 'Whisker Trail',
  100: 'Century Cheese Vault',
  125: 'Gouda Alcove',
  150: 'The Gouda Labyrinth',
  175: 'Midnight Burrow',
  200: 'Royal Pantry',
  225: 'Roquefort Spire',
  250: 'The Grand Roquefort',
};

function specForLevel(level: number): { difficulty: Difficulty; size: number; starterCount: number } {
  if (level === 1) return { difficulty: 'easy', size: 4, starterCount: 1 };
  if (level <= 3) return { difficulty: 'easy', size: 4, starterCount: 0 };
  if (level <= 20) return { difficulty: 'easy', size: 5, starterCount: 0 };
  if (level <= 50) return { difficulty: 'easy', size: 6, starterCount: 0 };
  if (level <= 65) return { difficulty: 'medium', size: 6, starterCount: 0 };
  if (level <= 115) return { difficulty: 'medium', size: 7, starterCount: 0 };
  if (level <= 155) return { difficulty: 'hard', size: 8, starterCount: 0 };
  if (level <= 185) return { difficulty: 'hard', size: 9, starterCount: 0 };
  if (level <= 215) return { difficulty: 'impossible', size: 9, starterCount: 0 };
  return { difficulty: 'impossible', size: 10, starterCount: 0 };
}

const started = Date.now();
const seenFingerprints = new Set<string>();
const levels: PremadeLevelCompact[] = [];

const tierStats: Record<string, Record<number, number>> = {
  easy: { 1: 0, 2: 0, 3: 0, 4: 0 },
  medium: { 1: 0, 2: 0, 3: 0, 4: 0 },
  hard: { 1: 0, 2: 0, 3: 0, 4: 0 },
  impossible: { 1: 0, 2: 0, 3: 0, 4: 0 },
};

for (let id = 1; id <= 250; id++) {
  const { difficulty, size, starterCount } = specForLevel(id);
  const puzzle = generatePuzzle({
    difficulty,
    size,
    starterCount,
    seed: `mousedoku-premade-v1-level-${id}`,
    id: `campaign-${id}`,
    levelNumber: id,
    excludeFingerprints: seenFingerprints,
    title: MILESTONE_TITLES[id],
  });

  // Strict independent verification of every generated premade level
  if (!areRegionsConnected(puzzle.regions)) {
    throw new Error(`Level ${id} failed connectivity check!`);
  }
  if (!isValidSolution(puzzle.regions, puzzle.solution)) {
    throw new Error(`Level ${id} failed solution rule check!`);
  }
  const exact = countSolutions(puzzle.regions, 2, puzzle.starterCells);
  if (exact.count !== 1) {
    throw new Error(`Level ${id} does not have a unique solution (found ${exact.count})!`);
  }
  const grade = gradePuzzleLogic(puzzle.regions, puzzle.starterCells);
  if (!grade.solvable) {
    throw new Error(`Level ${id} is not solvable by pure logic!`);
  }
  if (seenFingerprints.has(puzzle.fingerprint)) {
    throw new Error(`Level ${id} repeated fingerprint ${puzzle.fingerprint}!`);
  }

  seenFingerprints.add(puzzle.fingerprint);
  tierStats[difficulty][puzzle.logicTier]++;
  levels.push(serializePremadeLevel(puzzle, id));

  if (id % 50 === 0 || id === 1) {
    console.log(`Generated & verified ${id}/250 (${difficulty} ${size}x${size}, tier ${puzzle.logicTier}) in ${Date.now() - started}ms`);
  }
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(levels), 'utf8');

const bytes = fs.statSync(OUT_FILE).size;
console.log(`\nDone! Wrote ${levels.length} verified unique premade levels (${(bytes / 1024).toFixed(1)} KB) in ${((Date.now() - started) / 1000).toFixed(2)}s`);
console.log('Logic tier breakdown by difficulty:', JSON.stringify(tierStats));
