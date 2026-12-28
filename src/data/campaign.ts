import premadeData from './premadeLevels.json';
import { deserializePremadeLevel, generateUnlimitedCampaignLevel } from '../engine/generator';
import type { PremadeLevelCompact, Puzzle } from '../engine/types';

export const PREMADE_LEVELS: readonly PremadeLevelCompact[] = premadeData as PremadeLevelCompact[];
export const PREMADE_COUNT = PREMADE_LEVELS.length;

export const PREMADE_FINGERPRINTS: ReadonlySet<string> = new Set(
  PREMADE_LEVELS.map((lvl) => lvl.fp),
);

export function getCampaignLevel(
  levelNumber: number,
  excludeFingerprints?: ReadonlySet<string>,
): Puzzle {
  const safeLevel = Math.max(1, Math.floor(levelNumber));
  if (safeLevel <= PREMADE_COUNT) {
    return deserializePremadeLevel(PREMADE_LEVELS[safeLevel - 1]);
  }
  const merged = new Set<string>(PREMADE_FINGERPRINTS);
  if (excludeFingerprints) {
    for (const fp of excludeFingerprints) merged.add(fp);
  }
  return generateUnlimitedCampaignLevel(safeLevel, merged);
}

export function getPremadeMeta(levelNumber: number): PremadeLevelCompact | null {
  if (levelNumber < 1 || levelNumber > PREMADE_COUNT) return null;
  return PREMADE_LEVELS[levelNumber - 1];
}
