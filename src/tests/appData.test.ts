import { describe, expect, it } from 'vitest';
import { soundEngine } from '../audio/soundEngine';
import { getMouseById, getUnlockedMice, MOUSE_COMPANIONS } from '../data/mice';
import { THEME_LIST, THEME_PALETTES } from '../data/palettes';
import { createRng, hashStringToSeed } from '../engine/rng';
import { buildDailyShareText } from '../state/storage';

describe('Mouse companions & unlock milestones', () => {
  it('always unlocks starter mouse Pip and unlocks all 12 companions at high stats', () => {
    const emptyUnlocked = getUnlockedMice({
      totalSolved: 0,
      flawlessSolved: 0,
      highestCampaignLevel: 0,
      bestDailyStreak: 0,
      dailyCompletedCount: 0,
      solvedByDifficulty: { easy: 0, medium: 0, hard: 0, impossible: 0 },
    });
    expect(emptyUnlocked.map((m) => m.id)).toEqual(['pip']);
    expect(getMouseById('unknown-id').id).toBe('pip');

    const fullUnlocked = getUnlockedMice({
      totalSolved: 50,
      flawlessSolved: 10,
      highestCampaignLevel: 100,
      bestDailyStreak: 14,
      dailyCompletedCount: 14,
      solvedByDifficulty: { easy: 15, medium: 15, hard: 15, impossible: 5 },
    });
    expect(fullUnlocked.length).toBe(MOUSE_COMPANIONS.length);
  });
});

describe('Theme palettes', () => {
  it('defines 10 distinct colors for every theme', () => {
    expect(THEME_LIST.length).toBe(4);
    for (const theme of THEME_LIST) {
      expect(THEME_PALETTES[theme.id]).toBe(theme);
      expect(theme.regionColors.length).toBe(10);
      expect(new Set(theme.regionColors).size).toBe(10);
    }
  });
});

describe('Deterministic RNG & SoundEngine safety', () => {
  it('produces repeatable sequences from the same string seed', () => {
    const r1 = createRng('mousedoku-test-seed');
    const r2 = createRng(hashStringToSeed('mousedoku-test-seed'));
    const seq1 = Array.from({ length: 10 }, () => r1.int(1, 100));
    const seq2 = Array.from({ length: 10 }, () => r2.int(1, 100));
    expect(seq1).toEqual(seq2);
  });

  it('safely no-ops SoundEngine in headless Node environments without AudioContext', () => {
    soundEngine.setEnabled(true);
    expect(() => {
      soundEngine.playMarkX();
      soundEngine.playEraseX();
      soundEngine.playPlaceMouse(2);
      soundEngine.playMistake();
      soundEngine.playHint();
      soundEngine.playSweep();
      soundEngine.playWin();
    }).not.toThrow();
    soundEngine.setEnabled(false);
    expect(() => soundEngine.playWin()).not.toThrow();
  });

  it('formats spoiler-free daily share text cleanly', () => {
    const text = buildDailyShareText('2026-12-28', {
      timeSec: 85,
      livesLeft: 3,
      hintsUsed: 0,
      score: 1200,
      size: 8,
      difficulty: 'hard',
      flawless: true,
    });
    expect(text).toContain('2026-12-28');
    expect(text).toContain('8×8 Hard');
    expect(text).toContain('1:25');
    expect(text).toContain('🧀🧀🧀');
  });
});
