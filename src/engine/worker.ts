import { generatePuzzle, generateUnlimitedCampaignLevel } from './generator';
import type { Difficulty, Puzzle } from './types';

export type WorkerRequest =
  | {
      reqId: number;
      kind: 'quick';
      difficulty: Difficulty;
      size: number;
      excludeFingerprints: string[];
    }
  | {
      reqId: number;
      kind: 'endless';
      levelNumber: number;
      excludeFingerprints: string[];
    };

export type WorkerResponse =
  | { reqId: number; ok: true; puzzle: Puzzle }
  | { reqId: number; ok: false; error: string };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  try {
    const exclude = new Set(req.excludeFingerprints);
    const puzzle =
      req.kind === 'quick'
        ? generatePuzzle({
            difficulty: req.difficulty,
            size: req.size,
            excludeFingerprints: exclude,
          })
        : generateUnlimitedCampaignLevel(req.levelNumber, exclude);

    const response: WorkerResponse = { reqId: req.reqId, ok: true, puzzle };
    self.postMessage(response);
  } catch (err) {
    const response: WorkerResponse = {
      reqId: req.reqId,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
    self.postMessage(response);
  }
};
