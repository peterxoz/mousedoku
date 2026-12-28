/**
 * Computes a canonical symmetry-invariant fingerprint for any N×N region layout.
 * Two boards that are rotated (0/90/180/270°), mirrored, or have relabeled region colors
 * will produce the EXACT same fingerprint, ensuring random levels never repeat.
 */

function fnv1a64Hex(input: string): string {
  // Two independent 32-bit FNV-1a lanes for a compact 16-hex-char (64-bit) digest
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5 ^ 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i & 0xff) << 3);
    h2 = Math.imul(h2, 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function encodeNormalized(n: number, getRegion: (r: number, c: number) => number): string {
  const map = new Int8Array(n).fill(-1);
  let nextId = 0;
  let out = `${n}:`;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const orig = getRegion(r, c);
      let mapped = map[orig];
      if (mapped === -1) {
        mapped = nextId++;
        map[orig] = mapped;
      }
      out += mapped.toString(36);
    }
  }
  return out;
}

export function getCanonicalBoardString(regions: number[][]): string {
  const n = regions.length;
  const transforms: Array<(r: number, c: number) => number> = [
    (r, c) => regions[r][c],
    (r, c) => regions[n - 1 - c][r],
    (r, c) => regions[n - 1 - r][n - 1 - c],
    (r, c) => regions[c][n - 1 - r],
    (r, c) => regions[r][n - 1 - c],
    (r, c) => regions[n - 1 - r][c],
    (r, c) => regions[c][r],
    (r, c) => regions[n - 1 - c][n - 1 - r],
  ];

  let best = '';
  for (let i = 0; i < transforms.length; i++) {
    const candidate = encodeNormalized(n, transforms[i]);
    if (best === '' || candidate < best) {
      best = candidate;
    }
  }
  return best;
}

export function getBoardFingerprint(regions: number[][]): string {
  return fnv1a64Hex(getCanonicalBoardString(regions));
}
