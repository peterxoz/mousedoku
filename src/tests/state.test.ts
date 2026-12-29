import { describe, expect, it } from 'vitest';
import { getCampaignLevel } from '../data/campaign';
import { createInitialGameState, gameReducer } from '../state/gameReducer';
import {
  computeDailyStreak,
  createDefaultPersistedData,
  exportSaveCode,
  importSaveCode,
  loadPersistedData,
  savePersistedData,
} from '../state/storage';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, val: string) => {
      map.set(key, val);
    },
  };
}

describe('Game reducer mechanics', () => {
  it('handles X toggle, batch swipe-X as a single undo step, and preserves confirmed mice on undo', () => {
    const puzzle = getCampaignLevel(2); // 4x4
    let state = createInitialGameState(puzzle, false);

    // Batch swipe 2 non-solution cells
    const wrongCells = [];
    for (let c = 0; c < puzzle.size; c++) {
      if (c !== puzzle.solution[0]) wrongCells.push({ row: 0, col: c });
    }
    state = gameReducer(state, {
      type: 'BATCH_SET_X',
      coords: wrongCells.slice(0, 2),
      target: 'x',
    });
    expect(state.cells[0][wrongCells[0].col]).toBe('x');
    expect(state.cells[0][wrongCells[1].col]).toBe('x');
    expect(state.history.length).toBe(1);

    // Place a valid mouse
    state = gameReducer(state, {
      type: 'PLACE_MOUSE',
      row: 0,
      col: puzzle.solution[0],
      autoX: false,
      zenMode: false,
    });
    expect(state.cells[0][puzzle.solution[0]]).toBe('mouse');

    // Undo should revert the batch X mark while preserving the confirmed mouse
    state = gameReducer(state, { type: 'UNDO' });
    expect(state.cells[0][wrongCells[0].col]).toBe('empty');
    expect(state.cells[0][wrongCells[1].col]).toBe('empty');
    expect(state.cells[0][puzzle.solution[0]]).toBe('mouse');
  });

  it('auto-marks blocked cells when Auto-X is on, builds combo, and detects win', () => {
    const puzzle = getCampaignLevel(2);
    let state = createInitialGameState(puzzle, true);

    state = gameReducer(state, {
      type: 'PLACE_MOUSE',
      row: 0,
      col: puzzle.solution[0],
      autoX: true,
      zenMode: false,
    });
    expect(state.combo).toBe(1);
    expect(state.lastAutoXCells.length).toBeGreaterThan(0);

    // Complete remaining rows
    for (let r = 1; r < puzzle.size; r++) {
      state = gameReducer(state, {
        type: 'PLACE_MOUSE',
        row: r,
        col: puzzle.solution[r],
        autoX: true,
        zenMode: false,
      });
    }
    expect(state.status).toBe('won');
    expect(state.combo).toBe(puzzle.size);
    expect(state.score).toBeGreaterThan(0);
  });

  it('deducts cheese lives on wrong placement, loses at 0, refills cleanly, and respects Zen Mode', () => {
    const puzzle = getCampaignLevel(2);
    let state = createInitialGameState(puzzle, false);

    // Find 3 wrong cells
    const wrong: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < puzzle.size && wrong.length < 3; r++) {
      for (let c = 0; c < puzzle.size && wrong.length < 3; c++) {
        if (puzzle.solution[r] !== c) wrong.push({ row: r, col: c });
      }
    }

    // Zen mode should NOT deduct lives
    const zenAfter = gameReducer(state, {
      type: 'PLACE_MOUSE',
      row: wrong[0].row,
      col: wrong[0].col,
      autoX: false,
      zenMode: true,
    });
    expect(zenAfter.lives).toBe(3);
    expect(zenAfter.status).toBe('playing');

    // Normal mode loses all 3 lives
    for (const pos of wrong) {
      state = gameReducer(state, {
        type: 'PLACE_MOUSE',
        row: pos.row,
        col: pos.col,
        autoX: false,
        zenMode: false,
      });
    }
    expect(state.lives).toBe(0);
    expect(state.status).toBe('lost');

    // Partial refill ("Get 1 Cheese" on Out of Cheese screen)
    const lostAgain = gameReducer(
      createInitialGameState(puzzle, false, 1, true),
      {
        type: 'PLACE_MOUSE',
        row: wrong[0].row,
        col: wrong[0].col,
        autoX: false,
        zenMode: true, // Golden Cheese enforces 1-life stakes even if Zen Mode is on
      },
    );
    expect(lostAgain.maxLives).toBe(1);
    expect(lostAgain.lives).toBe(0);
    expect(lostAgain.status).toBe('lost');

    const refilledOne = gameReducer(lostAgain, { type: 'REFILL_LIVES', amount: 1 });
    expect(refilledOne.lives).toBe(1);
    expect(refilledOne.status).toBe('playing');
  });

  it('awards 2x score multiplier in Golden Cheese Challenge mode', () => {
    const puzzle = getCampaignLevel(2);
    const classic = gameReducer(createInitialGameState(puzzle, false), {
      type: 'PLACE_MOUSE',
      row: 0,
      col: puzzle.solution[0],
      autoX: false,
      zenMode: false,
    });
    const golden = gameReducer(
      createInitialGameState(puzzle, false, 1, true),
      {
        type: 'PLACE_MOUSE',
        row: 0,
        col: puzzle.solution[0],
        autoX: false,
        zenMode: false,
      },
    );
    expect(golden.score).toBe(classic.score * 2);
    expect(golden.lastEarnedPoints).toBe(classic.lastEarnedPoints * 2);
  });

  it('supports Sketch/Draft mode safely without risking lives until Apply', () => {
    const puzzle = getCampaignLevel(2);
    let state = createInitialGameState(puzzle, false);
    state = gameReducer(state, { type: 'TOGGLE_DRAFT_MODE' });
    expect(state.isDraftMode).toBe(true);

    // Put a draft mouse on a wrong cell — must NOT lose a life
    const wrongCol = (puzzle.solution[0] + 1) % puzzle.size;
    state = gameReducer(state, {
      type: 'DRAFT_SET_CELL',
      row: 0,
      col: wrongCol,
      value: 'mouse',
    });
    expect(state.lives).toBe(3);
    expect(state.draft[0][wrongCol]).toBe('mouse');

    // Clear draft exits cleanly with 3 lives intact
    state = gameReducer(state, { type: 'CLEAR_DRAFT' });
    expect(state.isDraftMode).toBe(false);
    expect(state.lives).toBe(3);
    expect(state.draft[0][wrongCol]).toBe('none');

    // Draft a correct mouse and Apply
    state = gameReducer(state, { type: 'TOGGLE_DRAFT_MODE' });
    state = gameReducer(state, {
      type: 'DRAFT_SET_CELL',
      row: 0,
      col: puzzle.solution[0],
      value: 'mouse',
    });
    state = gameReducer(state, { type: 'APPLY_DRAFT', autoX: true, zenMode: false });
    expect(state.cells[0][puzzle.solution[0]]).toBe('mouse');
    expect(state.lives).toBe(3);
  });

  it('applies Smart Hint, Whisker Sweep, and Cheese Reveal while resetting combo', () => {
    const puzzle = getCampaignLevel(12);
    let state = createInitialGameState(puzzle, true);
    state = gameReducer(state, {
      type: 'PLACE_MOUSE',
      row: 0,
      col: puzzle.solution[0],
      autoX: true,
      zenMode: false,
    });
    expect(state.combo).toBe(1);

    state = gameReducer(state, { type: 'SHOW_SMART_HINT' });
    expect(state.activeHint).not.toBeNull();
    expect(state.combo).toBe(0);
    expect(state.hintsUsed).toBe(1);

    state = gameReducer(state, { type: 'APPLY_SMART_HINT', autoX: true });
    expect(state.activeHint).toBeNull();

    state = gameReducer(state, { type: 'USE_WHISKER_SWEEP' });
    expect(state.hintsUsed).toBe(2);

    const miceBefore = state.cells.flat().filter((c) => c === 'mouse').length;
    state = gameReducer(state, { type: 'USE_CHEESE_REVEAL', autoX: true });
    const miceAfter = state.cells.flat().filter((c) => c === 'mouse').length;
    expect(miceAfter).toBe(miceBefore + 1);
  });
});

describe('Persistence, daily streaks, and save code backup', () => {
  it('saves and restores active board and stats via storage and recovers from corrupted JSON', () => {
    const storage = createMemoryStorage();
    const data = createDefaultPersistedData();
    const puzzle = getCampaignLevel(5);
    data.highestCampaignLevel = 4;
    data.stats.totalSolved = 4;
    data.stats.leagueStars = 15;
    data.profile.name = 'Dad & Kid';
    data.profile.avatarId = 'corgi';
    data.profile.countryCode = 'MD';
    data.seenFingerprints = ['abc123def4560000'];
    data.activeGame = createInitialGameState(puzzle, true);

    expect(savePersistedData(data, storage)).toBe(true);
    const loaded = loadPersistedData(storage);
    expect(loaded.highestCampaignLevel).toBe(4);
    expect(loaded.stats.totalSolved).toBe(4);
    expect(loaded.stats.leagueStars).toBe(15);
    expect(loaded.profile.name).toBe('Dad & Kid');
    expect(loaded.profile.avatarId).toBe('corgi');
    expect(loaded.profile.countryCode).toBe('MD');
    expect(loaded.seenFingerprints).toEqual(['abc123def4560000']);
    expect(loaded.activeGame?.puzzle.id).toBe(puzzle.id);

    // Corrupted JSON falls back safely to defaults
    storage.setItem('mousedoku_save_v1', '{broken json');
    const recovered = loadPersistedData(storage);
    expect(recovered.version).toBe(1);
    expect(recovered.stats.totalSolved).toBe(0);
    expect(recovered.profile.avatarId).toBe('mouse-classic');
  });

  it('computes consecutive daily streaks accurately', () => {
    const rec = {
      timeSec: 42,
      livesLeft: 3,
      hintsUsed: 0,
      score: 300,
      size: 8,
      difficulty: 'hard' as const,
      flawless: true,
    };
    const streak = computeDailyStreak(
      {
        '2026-12-26': rec,
        '2026-12-27': rec,
        '2026-12-28': rec,
      },
      '2026-12-28',
    );
    expect(streak).toBe(3);

    // Gap breaks streak
    const broken = computeDailyStreak(
      {
        '2026-12-25': rec,
        '2026-12-27': rec,
        '2026-12-28': rec,
      },
      '2026-12-28',
    );
    expect(broken).toBe(2);
  });

  it('round-trips device transfer save codes cleanly including profile and rejects invalid codes', () => {
    const data = createDefaultPersistedData();
    data.highestCampaignLevel = 42;
    data.stats.totalSolved = 50;
    data.stats.leagueStars = 64;
    data.settings.theme = 'midnight';
    data.settings.musicEnabled = true;
    data.profile.name = 'CheddarPro';
    data.profile.avatarId = 'panda';
    data.profile.frameId = 'royal-cheese';
    data.profile.countryCode = 'JP';

    const code = exportSaveCode(data);
    expect(code.startsWith('MD1-')).toBe(true);

    const restored = importSaveCode(code);
    expect(restored).not.toBeNull();
    expect(restored!.highestCampaignLevel).toBe(42);
    expect(restored!.stats.totalSolved).toBe(50);
    expect(restored!.stats.leagueStars).toBe(64);
    expect(restored!.settings.theme).toBe('midnight');
    expect(restored!.settings.musicEnabled).toBe(true);
    expect(restored!.profile.name).toBe('CheddarPro');
    expect(restored!.profile.avatarId).toBe('panda');
    expect(restored!.profile.frameId).toBe('royal-cheese');
    expect(restored!.profile.countryCode).toBe('JP');

    expect(importSaveCode('not-a-valid-code')).toBeNull();
  });
});
