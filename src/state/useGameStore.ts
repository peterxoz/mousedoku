import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getCampaignLevel, PREMADE_FINGERPRINTS } from '../data/campaign';
import { getUnlockedMice, type MouseCompanion, type UnlockStatsView } from '../data/mice';
import { THEME_PALETTES } from '../data/palettes';
import { generateDailyPuzzle, generatePuzzle } from '../engine/generator';
import { DIFFICULTY_META, type Difficulty, type Puzzle } from '../engine/types';
import type { WorkerRequest, WorkerResponse } from '../engine/worker';
import { createInitialGameState, gameReducer, type GameAction, type GameState } from './gameReducer';
import {
  computeDailyStreak,
  getLocalDateString,
  importSaveCode,
  loadPersistedData,
  savePersistedData,
  type PersistedData,
  type UserSettings,
} from './storage';

export type GameMode = 'campaign' | 'quick' | 'daily';

export function useGameStore() {
  const [persisted, setPersisted] = useState<PersistedData>(() => loadPersistedData());
  const [mode, setMode] = useState<GameMode>(() => persisted.activeMode ?? 'campaign');
  const [isGenerating, setIsGenerating] = useState(false);
  const [newlyUnlockedMice, setNewlyUnlockedMice] = useState<MouseCompanion[]>([]);

  const initialGameState = useMemo<GameState>(() => {
    if (persisted.activeGame && persisted.activeGame.puzzle) {
      return persisted.activeGame;
    }
    const startLevel = Math.max(1, persisted.highestCampaignLevel + 1);
    const puzzle = getCampaignLevel(startLevel, new Set(persisted.seenFingerprints));
    return createInitialGameState(puzzle, persisted.settings.autoX);
    // Only compute once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [game, dispatch] = useReducer(gameReducer, initialGameState);

  // Sync sound, music, voice, and haptics settings with audio engine
  useEffect(() => {
    soundEngine.configure({
      sfxEnabled: persisted.settings.soundEnabled,
      musicEnabled: persisted.settings.musicEnabled,
      voiceEnabled: persisted.settings.voiceEnabled,
      hapticsEnabled: persisted.settings.hapticsEnabled,
    });
  }, [
    persisted.settings.soundEnabled,
    persisted.settings.musicEnabled,
    persisted.settings.voiceEnabled,
    persisted.settings.hapticsEnabled,
  ]);

  // Play sound effects on reducer event transitions
  const lastSoundSeqRef = useRef(game.eventSeq);
  useEffect(() => {
    if (game.eventSeq === lastSoundSeqRef.current) return;
    lastSoundSeqRef.current = game.eventSeq;
    switch (game.lastEvent) {
      case 'mark-x':
        soundEngine.playMarkX();
        break;
      case 'erase-x':
        soundEngine.playEraseX();
        break;
      case 'undo':
        soundEngine.playUndo();
        break;
      case 'place-mouse':
        if (game.lastEarnedPoints > 0 || game.combo > 0) {
          soundEngine.playPlaceMouse(game.combo);
        }
        break;
      case 'mistake':
        soundEngine.playMistake();
        break;
      case 'lose':
        soundEngine.playLose();
        break;
      case 'hint':
        soundEngine.playHint();
        break;
      case 'sweep':
        soundEngine.playSweep();
        break;
      case 'win':
        soundEngine.playWin();
        break;
      default:
        break;
    }
  }, [game.eventSeq, game.lastEvent, game.combo, game.lastEarnedPoints]);

  // Web Worker for non-blocking random puzzle generation + pre-buffer
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(1);
  const pendingRef = useRef<Map<number, (puzzle: Puzzle) => void>>(new Map());
  const bufferRef = useRef<Map<string, Puzzle>>(new Map());

  useEffect(() => {
    if (typeof Worker === 'undefined') return;
    try {
      const worker = new Worker(new URL('../engine/worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const res = event.data;
        const resolver = pendingRef.current.get(res.reqId);
        if (resolver) {
          pendingRef.current.delete(res.reqId);
          if (res.ok) resolver(res.puzzle);
        }
      };
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
    }
  }, []);

  const getExcludedFingerprints = useCallback(
    (extra?: string[]): string[] => {
      const set = new Set<string>(PREMADE_FINGERPRINTS);
      for (const fp of persisted.seenFingerprints) set.add(fp);
      set.add(game.puzzle.fingerprint);
      if (extra) {
        for (const fp of extra) set.add(fp);
      }
      return Array.from(set);
    },
    [persisted.seenFingerprints, game.puzzle.fingerprint],
  );

  const requestQuickPuzzleAsync = useCallback(
    (difficulty: Difficulty, size: number, excludeList: string[]): Promise<Puzzle> => {
      const worker = workerRef.current;
      if (!worker) {
        return Promise.resolve(
          generatePuzzle({
            difficulty,
            size,
            excludeFingerprints: new Set(excludeList),
          }),
        );
      }
      const reqId = reqIdRef.current++;
      return new Promise<Puzzle>((resolve) => {
        pendingRef.current.set(reqId, resolve);
        const req: WorkerRequest = {
          reqId,
          kind: 'quick',
          difficulty,
          size,
          excludeFingerprints: excludeList,
        };
        worker.postMessage(req);
      });
    },
    [],
  );

  const prewarmQuickBuffer = useCallback(
    (difficulty: Difficulty, size: number, extraExcluded?: string[]) => {
      const key = `${difficulty}-${size}`;
      if (bufferRef.current.has(key)) return;
      const exclude = getExcludedFingerprints(extraExcluded);
      void requestQuickPuzzleAsync(difficulty, size, exclude).then((puzzle) => {
        bufferRef.current.set(key, puzzle);
      });
    },
    [getExcludedFingerprints, requestQuickPuzzleAsync],
  );

  // Record puzzle fingerprint into seenFingerprints when a new non-premade board loads
  const rememberFingerprint = useCallback((fp: string) => {
    if (PREMADE_FINGERPRINTS.has(fp)) return;
    setPersisted((prev) => {
      if (prev.seenFingerprints.includes(fp)) return prev;
      return {
        ...prev,
        seenFingerprints: [...prev.seenFingerprints, fp],
      };
    });
  }, []);

  // Auto-save persisted state + live board on every change
  useEffect(() => {
    const payload: PersistedData = {
      ...persisted,
      activeGame: game,
      activeMode: mode,
    };
    savePersistedData(payload);
  }, [persisted, game, mode]);

  // Live elapsed timer while playing (pauses automatically when tab hidden)
  useEffect(() => {
    if (game.status !== 'playing') return;
    const interval = window.setInterval(() => {
      if (!document.hidden) {
        dispatch({ type: 'TICK_TIMER' });
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [game.status]);

  // Handle Win transition: update stats, campaign/daily progress, streaks, and mouse unlocks!
  const processedWinIdRef = useRef<string | null>(
    initialGameState.status === 'won' ? initialGameState.puzzle.id : null,
  );

  useEffect(() => {
    if (game.status !== 'won') {
      if (processedWinIdRef.current === game.puzzle.id) {
        processedWinIdRef.current = null;
      }
      return;
    }
    if (processedWinIdRef.current === game.puzzle.id) return;
    processedWinIdRef.current = game.puzzle.id;

    const { puzzle, elapsedSec, mistakes, hintsUsed, score, lives } = game;
    const flawless = mistakes === 0 && hintsUsed === 0;

    setPersisted((prev) => {
      const prevUnlockView: UnlockStatsView = {
        totalSolved: prev.stats.totalSolved,
        flawlessSolved: prev.stats.flawlessSolved,
        highestCampaignLevel: prev.highestCampaignLevel,
        bestDailyStreak: prev.stats.bestDailyStreak,
        dailyCompletedCount: Object.keys(prev.completedDaily).length,
        solvedByDifficulty: prev.stats.solvedByDifficulty,
      };
      const prevUnlockedIds = new Set(getUnlockedMice(prevUnlockView).map((m) => m.id));

      const starsEarned =
        (game.goldenChallenge ? 3 : puzzle.difficulty === 'impossible' ? 3 : puzzle.difficulty === 'hard' ? 2 : 1) +
        (flawless ? 1 : 0);

      const nextStats = {
        ...prev.stats,
        totalSolved: prev.stats.totalSolved + 1,
        flawlessSolved: prev.stats.flawlessSolved + (flawless ? 1 : 0),
        totalMicePlaced: prev.stats.totalMicePlaced + puzzle.size,
        totalScore: (prev.stats.totalScore ?? 0) + score,
        leagueStars: (prev.stats.leagueStars ?? 0) + starsEarned,
        solvedByDifficulty: {
          ...prev.stats.solvedByDifficulty,
          [puzzle.difficulty]: prev.stats.solvedByDifficulty[puzzle.difficulty] + 1,
        },
        bestTimeByDifficulty: {
          ...prev.stats.bestTimeByDifficulty,
          [puzzle.difficulty]:
            prev.stats.bestTimeByDifficulty[puzzle.difficulty] !== undefined
              ? Math.min(prev.stats.bestTimeByDifficulty[puzzle.difficulty]!, elapsedSec)
              : elapsedSec,
        },
      };

      let nextHighestCampaign = prev.highestCampaignLevel;
      const nextCompletedCampaign = { ...prev.completedCampaign };
      if (puzzle.levelNumber !== undefined) {
        const lvl = puzzle.levelNumber;
        nextHighestCampaign = Math.max(nextHighestCampaign, lvl);
        const existing = nextCompletedCampaign[lvl];
        nextCompletedCampaign[lvl] = {
          bestTime: existing ? Math.min(existing.bestTime, elapsedSec) : elapsedSec,
          bestScore: existing ? Math.max(existing.bestScore, score) : score,
          flawless: existing ? existing.flawless || flawless : flawless,
        };
      }

      const nextCompletedDaily = { ...prev.completedDaily };
      if (puzzle.dailyDate) {
        const existing = nextCompletedDaily[puzzle.dailyDate];
        nextCompletedDaily[puzzle.dailyDate] = {
          timeSec: existing ? Math.min(existing.timeSec, elapsedSec) : elapsedSec,
          livesLeft: existing ? Math.max(existing.livesLeft, lives) : lives,
          hintsUsed: existing ? Math.min(existing.hintsUsed, hintsUsed) : hintsUsed,
          score: existing ? Math.max(existing.score, score) : score,
          size: puzzle.size,
          difficulty: puzzle.difficulty,
          flawless: existing ? existing.flawless || flawless : flawless,
        };
        const todayStr = getLocalDateString();
        const currentStreak = computeDailyStreak(nextCompletedDaily, todayStr);
        nextStats.currentDailyStreak = currentStreak;
        nextStats.bestDailyStreak = Math.max(prev.stats.bestDailyStreak, currentStreak);
        nextStats.lastDailyDate = puzzle.dailyDate;
      }

      const nextSeen =
        !PREMADE_FINGERPRINTS.has(puzzle.fingerprint) &&
        !prev.seenFingerprints.includes(puzzle.fingerprint)
          ? [...prev.seenFingerprints, puzzle.fingerprint]
          : prev.seenFingerprints;

      const nextUnlockView: UnlockStatsView = {
        totalSolved: nextStats.totalSolved,
        flawlessSolved: nextStats.flawlessSolved,
        highestCampaignLevel: nextHighestCampaign,
        bestDailyStreak: nextStats.bestDailyStreak,
        dailyCompletedCount: Object.keys(nextCompletedDaily).length,
        solvedByDifficulty: nextStats.solvedByDifficulty,
      };
      const unlockedNow = getUnlockedMice(nextUnlockView).filter(
        (m) => !prevUnlockedIds.has(m.id),
      );
      if (unlockedNow.length > 0) {
        setNewlyUnlockedMice(unlockedNow);
      }

      return {
        ...prev,
        stats: nextStats,
        highestCampaignLevel: nextHighestCampaign,
        completedCampaign: nextCompletedCampaign,
        completedDaily: nextCompletedDaily,
        seenFingerprints: nextSeen,
      };
    });
  }, [game]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setPersisted((prev) => {
      const nextSettings: UserSettings = { ...prev.settings, ...patch };
      if (patch.theme && patch.showPatterns === undefined) {
        nextSettings.showPatterns = THEME_PALETTES[patch.theme].defaultPatterns;
      }
      return { ...prev, settings: nextSettings };
    });
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<PersistedData['profile']>) => {
      setPersisted((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [],
  );

  const markTutorialSeen = useCallback(() => {
    setPersisted((prev) => (prev.tutorialSeen ? prev : { ...prev, tutorialSeen: true }));
  }, []);

  const startCampaignLevel = useCallback(
    async (levelNumber: number) => {
      setNewlyUnlockedMice([]);
      setMode('campaign');
      if (levelNumber <= 250) {
        const puzzle = getCampaignLevel(levelNumber);
        dispatch({ type: 'LOAD_PUZZLE', puzzle, autoX: persisted.settings.autoX });
        return;
      }
      setIsGenerating(true);
      try {
        const exclude = getExcludedFingerprints();
        const worker = workerRef.current;
        let puzzle: Puzzle;
        if (worker) {
          const reqId = reqIdRef.current++;
          puzzle = await new Promise<Puzzle>((resolve) => {
            pendingRef.current.set(reqId, resolve);
            const req: WorkerRequest = {
              reqId,
              kind: 'endless',
              levelNumber,
              excludeFingerprints: exclude,
            };
            worker.postMessage(req);
          });
        } else {
          puzzle = getCampaignLevel(levelNumber, new Set(exclude));
        }
        rememberFingerprint(puzzle.fingerprint);
        dispatch({ type: 'LOAD_PUZZLE', puzzle, autoX: persisted.settings.autoX });
      } finally {
        setIsGenerating(false);
      }
    },
    [getExcludedFingerprints, persisted.settings.autoX, rememberFingerprint],
  );

  const startQuickPlay = useCallback(
    async (difficulty: Difficulty, requestedSize?: number, goldenChallenge = false) => {
      setNewlyUnlockedMice([]);
      setMode('quick');
      const size = requestedSize ?? DIFFICULTY_META[difficulty].defaultSize;
      const key = `${difficulty}-${size}`;
      const buffered = bufferRef.current.get(key);
      const exclude = getExcludedFingerprints();
      const excludeSet = new Set(exclude);

      if (buffered && !excludeSet.has(buffered.fingerprint)) {
        bufferRef.current.delete(key);
        rememberFingerprint(buffered.fingerprint);
        dispatch({
          type: 'LOAD_PUZZLE',
          puzzle: buffered,
          autoX: persisted.settings.autoX,
          goldenChallenge,
        });
        prewarmQuickBuffer(difficulty, size, [buffered.fingerprint]);
        return;
      }

      setIsGenerating(true);
      try {
        const puzzle = await requestQuickPuzzleAsync(difficulty, size, exclude);
        rememberFingerprint(puzzle.fingerprint);
        dispatch({
          type: 'LOAD_PUZZLE',
          puzzle,
          autoX: persisted.settings.autoX,
          goldenChallenge,
        });
        prewarmQuickBuffer(difficulty, size, [puzzle.fingerprint]);
      } finally {
        setIsGenerating(false);
      }
    },
    [
      getExcludedFingerprints,
      persisted.settings.autoX,
      prewarmQuickBuffer,
      rememberFingerprint,
      requestQuickPuzzleAsync,
    ],
  );

  const startDailyChallenge = useCallback(
    (dateStr = getLocalDateString()) => {
      setNewlyUnlockedMice([]);
      setMode('daily');
      const puzzle = generateDailyPuzzle(dateStr);
      dispatch({ type: 'LOAD_PUZZLE', puzzle, autoX: persisted.settings.autoX });
    },
    [persisted.settings.autoX],
  );

  const restoreFromSaveCode = useCallback((code: string): boolean => {
    const imported = importSaveCode(code);
    if (!imported) return false;
    setPersisted(imported);
    const lvl = Math.max(1, imported.highestCampaignLevel + 1);
    const puzzle = getCampaignLevel(lvl, new Set(imported.seenFingerprints));
    dispatch({ type: 'LOAD_PUZZLE', puzzle, autoX: imported.settings.autoX });
    setMode('campaign');
    return true;
  }, []);

  const unlockStatsView: UnlockStatsView = useMemo(
    () => ({
      totalSolved: persisted.stats.totalSolved,
      flawlessSolved: persisted.stats.flawlessSolved,
      highestCampaignLevel: persisted.highestCampaignLevel,
      bestDailyStreak: persisted.stats.bestDailyStreak,
      dailyCompletedCount: Object.keys(persisted.completedDaily).length,
      solvedByDifficulty: persisted.stats.solvedByDifficulty,
    }),
    [persisted.stats, persisted.highestCampaignLevel, persisted.completedDaily],
  );

  const unlockedMice = useMemo(() => getUnlockedMice(unlockStatsView), [unlockStatsView]);

  const dispatchGame = useCallback((action: GameAction) => {
    dispatch(action);
  }, []);

  return {
    persisted,
    profile: persisted.profile,
    settings: persisted.settings,
    stats: persisted.stats,
    mode,
    game,
    isGenerating,
    unlockedMice,
    newlyUnlockedMice,
    clearNewlyUnlocked: () => setNewlyUnlockedMice([]),
    dispatchGame,
    updateSettings,
    updateProfile,
    markTutorialSeen,
    startCampaignLevel,
    startQuickPlay,
    startDailyChallenge,
    restoreFromSaveCode,
  };
}
