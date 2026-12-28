/**
 * Deterministic PRNG (Mulberry32) + string hashing utilities.
 * Guarantees identical puzzles across devices for Daily Challenges and Campaign levels.
 */

export interface Rng {
  next: () => number;
  int: (min: number, maxInclusive: number) => number;
  shuffle: <T>(arr: T[]) => T[];
  pick: <T>(arr: readonly T[]) => T;
}

export function hashStringToSeed(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function createRng(seedInput: number | string): Rng {
  let state = typeof seedInput === 'string' ? hashStringToSeed(seedInput) : seedInput >>> 0;
  if (state === 0) state = 0x9e3779b9;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, maxInclusive: number): number => {
    return min + Math.floor(next() * (maxInclusive - min + 1));
  };

  const shuffle = <T>(arr: T[]): T[] => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  const pick = <T>(arr: readonly T[]): T => {
    return arr[Math.floor(next() * arr.length)];
  };

  return { next, int, shuffle, pick };
}

export function createRandomSeed(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] || 0x12345678;
  }
  return ((Date.now() ^ (Math.random() * 0xffffffff)) >>> 0) || 0x12345678;
}
