import { describe, expect, it } from 'vitest';
import { soundEngine } from '../audio/soundEngine';
import { getMouseById, getUnlockedMice, MOUSE_COMPANIONS } from '../data/mice';
import { THEME_LIST, THEME_PALETTES } from '../data/palettes';
import {
  COUNTRY_OPTIONS,
  getAvatarById,
  getCountryByCode,
  getCurrentLeagueIndex,
  getFrameById,
  LEAGUE_TIERS,
  PROFILE_AVATARS,
  PROFILE_FRAMES,
} from '../data/profileData';
import { createRng, hashStringToSeed } from '../engine/rng';
import { buildDailyShareText } from '../state/storage';
import { emitFxBurst, emitFxConfettiCannon, haptics, subscribeFx } from '../utils/haptics';

describe('Mouse companions & unlock milestones', () => {
  it('always unlocks starter mouse Pip, defines spriteFilter on all 12, and unlocks all at high stats', () => {
    for (const m of MOUSE_COMPANIONS) {
      expect(typeof m.spriteFilter).toBe('string');
      expect(m.spriteFilter.length).toBeGreaterThan(0);
    }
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

describe('Profile avatars, frames, countries, and Mouse League tiers', () => {
  it('exposes 8 avatars, 6 unlockable frames, 16 flags including Mousedoku, and 5 ascending league tiers', () => {
    expect(PROFILE_AVATARS.length).toBe(8);
    expect(getAvatarById('unknown').id).toBe('mouse-classic');

    expect(PROFILE_FRAMES.length).toBe(6);
    expect(getFrameById('unknown').id).toBe('gold-crown');
    expect(PROFILE_FRAMES.filter((f) => f.unlockCheck(0, 0)).length).toBe(2);
    expect(PROFILE_FRAMES.filter((f) => f.unlockCheck(30, 5)).length).toBe(6);

    expect(COUNTRY_OPTIONS.length).toBe(16);
    expect(getCountryByCode('MD').label).toBe('Mousedoku');
    expect(getCountryByCode('ZZ').code).toBe('US');

    expect(LEAGUE_TIERS.length).toBe(5);
    expect(getCurrentLeagueIndex(0)).toBe(0);
    expect(getCurrentLeagueIndex(10)).toBe(1);
    expect(getCurrentLeagueIndex(25)).toBe(2);
    expect(getCurrentLeagueIndex(50)).toBe(3);
    expect(getCurrentLeagueIndex(120)).toBe(4);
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

describe('Deterministic RNG, Haptics, FX Bus & SoundEngine safety', () => {
  it('produces repeatable sequences from the same string seed', () => {
    const r1 = createRng('mousedoku-test-seed');
    const r2 = createRng(hashStringToSeed('mousedoku-test-seed'));
    const seq1 = Array.from({ length: 10 }, () => r1.int(1, 100));
    const seq2 = Array.from({ length: 10 }, () => r2.int(1, 100));
    expect(seq1).toEqual(seq2);
  });

  it('dispatches haptic pulses and FX bus bursts safely in headless Node', () => {
    const pulses: string[] = [];
    const unsubH = haptics.subscribePulse((k) => pulses.push(k));
    haptics.setEnabled(true);
    haptics.tap();
    haptics.placeMouse(3);
    haptics.mistake();
    haptics.outOfCheese();
    haptics.win();
    expect(pulses).toEqual(['tap', 'mouse', 'mistake', 'lose', 'win']);
    unsubH();

    const fxEvents: string[] = [];
    const unsubFx = subscribeFx((ev) => fxEvents.push(ev.type));
    emitFxBurst({ x: 100, y: 100, kind: 'mouse' });
    emitFxConfettiCannon();
    expect(fxEvents).toEqual(['burst', 'confetti-cannon']);
    unsubFx();
  });

  it('safely no-ops SoundEngine 4-channel controls & all v3 foley cues without AudioContext', () => {
    soundEngine.configure({
      sfxEnabled: true,
      musicEnabled: true,
      voiceEnabled: true,
      hapticsEnabled: true,
    });
    expect(() => {
      soundEngine.playMarkX();
      soundEngine.playSwipeTick(3);
      soundEngine.playEraseX();
      soundEngine.playPlaceMouse(2);
      soundEngine.playMascotGiggle();
      soundEngine.playMistake();
      soundEngine.playLose();
      soundEngine.playHint();
      soundEngine.playSweep();
      soundEngine.playReveal();
      soundEngine.playUndo();
      soundEngine.playBoardDrop(8);
      soundEngine.playLineClear();
      soundEngine.playToggle(true);
      soundEngine.playToggle(false);
      soundEngine.playWin();
    }).not.toThrow();
    soundEngine.configure({
      sfxEnabled: false,
      musicEnabled: false,
      voiceEnabled: false,
      hapticsEnabled: false,
    });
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
