import type { ThemeId } from '../data/palettes';
import type { AvatarId, FrameId } from '../data/profileData';
import type { Difficulty } from '../engine/types';
import type { GameState } from './gameReducer';

export type InputMode = 'double-tap' | 'mode-toggle';

export interface PlayerProfile {
  name: string;
  avatarId: AvatarId;
  frameId: FrameId;
  countryCode: string;
}

export interface UserSettings {
  theme: ThemeId;
  showPatterns: boolean;
  autoX: boolean;
  inputMode: InputMode;
  activeTool: 'x' | 'mouse';
  soundEnabled: boolean;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  hapticsEnabled: boolean;
  zenMode: boolean;
  showTimer: boolean;
  equippedMouseId: string;
  varietyMix: boolean;
}

export interface CampaignRecord {
  bestTime: number;
  bestScore: number;
  flawless: boolean;
}

export interface DailyRecord {
  timeSec: number;
  livesLeft: number;
  hintsUsed: number;
  score: number;
  size: number;
  difficulty: Difficulty;
  flawless: boolean;
}

export interface PlayerStats {
  totalSolved: number;
  flawlessSolved: number;
  totalMicePlaced: number;
  totalScore: number;
  leagueStars: number;
  solvedByDifficulty: Record<Difficulty, number>;
  bestTimeByDifficulty: Partial<Record<Difficulty, number>>;
  currentDailyStreak: number;
  bestDailyStreak: number;
  lastDailyDate: string | null;
}

export interface PersistedData {
  version: 1;
  profile: PlayerProfile;
  settings: UserSettings;
  stats: PlayerStats;
  highestCampaignLevel: number;
  completedCampaign: Record<number, CampaignRecord>;
  completedDaily: Record<string, DailyRecord>;
  /** Canonical hashes of played/generated random boards so they never repeat */
  seenFingerprints: string[];
  /** Auto-saved in-progress game session */
  activeGame: GameState | null;
  activeMode: 'campaign' | 'quick' | 'daily';
  tutorialSeen: boolean;
}

export const STORAGE_KEY = 'mousedoku_save_v1';
const MAX_STORED_FINGERPRINTS = 5000;

export function createDefaultProfile(): PlayerProfile {
  return {
    name: 'Player',
    avatarId: 'mouse-classic',
    frameId: 'gold-crown',
    countryCode: 'US',
  };
}

export function createDefaultSettings(): UserSettings {
  return {
    theme: 'classic',
    showPatterns: false,
    autoX: true,
    inputMode: 'double-tap',
    activeTool: 'x',
    soundEnabled: true,
    musicEnabled: false,
    voiceEnabled: true,
    hapticsEnabled: true,
    zenMode: false,
    showTimer: false,
    equippedMouseId: 'pip',
    varietyMix: false,
  };
}

export function createDefaultStats(): PlayerStats {
  return {
    totalSolved: 0,
    flawlessSolved: 0,
    totalMicePlaced: 0,
    totalScore: 0,
    leagueStars: 0,
    solvedByDifficulty: {
      easy: 0,
      medium: 0,
      hard: 0,
      impossible: 0,
    },
    bestTimeByDifficulty: {},
    currentDailyStreak: 0,
    bestDailyStreak: 0,
    lastDailyDate: null,
  };
}

export function createDefaultPersistedData(): PersistedData {
  return {
    version: 1,
    profile: createDefaultProfile(),
    settings: createDefaultSettings(),
    stats: createDefaultStats(),
    highestCampaignLevel: 0,
    completedCampaign: {},
    completedDaily: {},
    seenFingerprints: [],
    activeGame: null,
    activeMode: 'campaign',
    tutorialSeen: false,
  };
}

export function loadPersistedData(storage: Pick<Storage, 'getItem'> | null = getSafeStorage()): PersistedData {
  const defaults = createDefaultPersistedData();
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return defaults;
    }
    const loadedSettings = {
      ...defaults.settings,
      ...(parsed.settings ?? {}),
    };
    const validThemes = new Set(['classic', 'pantry', 'midnight', 'colorblind']);
    if (!validThemes.has(loadedSettings.theme)) {
      loadedSettings.theme = 'classic';
    }
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
      },
      settings: loadedSettings,
      stats: {
        ...defaults.stats,
        ...(parsed.stats ?? {}),
        solvedByDifficulty: {
          ...defaults.stats.solvedByDifficulty,
          ...(parsed.stats?.solvedByDifficulty ?? {}),
        },
        bestTimeByDifficulty: {
          ...(parsed.stats?.bestTimeByDifficulty ?? {}),
        },
      },
      completedCampaign: parsed.completedCampaign ?? {},
      completedDaily: parsed.completedDaily ?? {},
      seenFingerprints: Array.isArray(parsed.seenFingerprints)
        ? parsed.seenFingerprints.slice(-MAX_STORED_FINGERPRINTS)
        : [],
      activeGame: parsed.activeGame
        ? {
            ...parsed.activeGame,
            goldenChallenge: Boolean(parsed.activeGame.goldenChallenge),
            lastEarnedPoints: parsed.activeGame.lastEarnedPoints ?? 0,
            lastMarkedXCells: parsed.activeGame.lastMarkedXCells ?? [],
            lastAutoXCells: parsed.activeGame.lastAutoXCells ?? [],
            lastSweepCells: parsed.activeGame.lastSweepCells ?? [],
            boardAnimSeq: parsed.activeGame.boardAnimSeq ?? 1,
          }
        : null,
      activeMode: parsed.activeMode ?? 'campaign',
      tutorialSeen: Boolean(parsed.tutorialSeen),
    };
  } catch {
    return defaults;
  }
}

export function savePersistedData(
  data: PersistedData,
  storage: Pick<Storage, 'setItem'> | null = getSafeStorage(),
): boolean {
  if (!storage) return false;
  try {
    const trimmed: PersistedData = {
      ...data,
      seenFingerprints:
        data.seenFingerprints.length > MAX_STORED_FINGERPRINTS
          ? data.seenFingerprints.slice(-MAX_STORED_FINGERPRINTS)
          : data.seenFingerprints,
      activeGame: data.activeGame
        ? {
            ...data.activeGame,
            history: data.activeGame.history.slice(-25),
          }
        : null,
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    return false;
  }
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Private browsing or blocked storage
  }
  return null;
}

/**
 * Formats local calendar date as YYYY-MM-DD (so Daily Challenges match local midnight).
 */
export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function computeDailyStreak(
  completedDaily: Record<string, DailyRecord>,
  todayStr: string,
): number {
  let cursor = completedDaily[todayStr] ? todayStr : addDaysToDateString(todayStr, -1);
  let streak = 0;
  while (completedDaily[cursor]) {
    streak++;
    cursor = addDaysToDateString(cursor, -1);
  }
  return streak;
}

/**
 * Compact base64 backup code for transferring progress between devices without accounts.
 */
export function exportSaveCode(data: PersistedData): string {
  const payload: Omit<PersistedData, 'activeGame'> = {
    version: 1,
    profile: data.profile,
    settings: data.settings,
    stats: data.stats,
    highestCampaignLevel: data.highestCampaignLevel,
    completedCampaign: data.completedCampaign,
    completedDaily: data.completedDaily,
    seenFingerprints: data.seenFingerprints.slice(-500),
    activeMode: data.activeMode,
    tutorialSeen: data.tutorialSeen,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'MD1-' + btoa(bin);
}

export function importSaveCode(code: string): PersistedData | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith('MD1-')) return null;
    const bin = atob(trimmed.slice(4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<PersistedData>;
    if (parsed.version !== 1 || !parsed.stats || !parsed.settings) return null;
    const defaults = createDefaultPersistedData();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      settings: { ...defaults.settings, ...parsed.settings },
      stats: {
        ...defaults.stats,
        ...parsed.stats,
        solvedByDifficulty: {
          ...defaults.stats.solvedByDifficulty,
          ...(parsed.stats.solvedByDifficulty ?? {}),
        },
      },
      activeGame: null,
    };
  } catch {
    return null;
  }
}

export function buildDailyShareText(dateStr: string, rec: DailyRecord): string {
  const cheeses =
    '🧀'.repeat(Math.max(0, rec.livesLeft)) + '⬜'.repeat(Math.max(0, 3 - rec.livesLeft));
  const mins = Math.floor(rec.timeSec / 60);
  const secs = String(rec.timeSec % 60).padStart(2, '0');
  const pure = rec.flawless ? ' ✨ Pure Logic' : '';
  return [
    `🐭 Mousedoku Daily · ${dateStr}`,
    `${rec.size}×${rec.size} ${rec.difficulty[0].toUpperCase() + rec.difficulty.slice(1)} · ⏱ ${mins}:${secs}`,
    `${cheeses}${pure}`,
  ].join('\n');
}

