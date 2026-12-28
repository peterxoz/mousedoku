# Mousedoku

An ad-free, cozy mouse-and-cheese logic puzzle web app (PWA) with 250 verified premade levels, unlimited non-repeating procedural boards, and a shared date-seeded Daily Cheese Challenge.

## Features

- **Core Rules:** Place 1 mouse per colored region, 1 per row and column, with no two mice touching (including diagonally). Every board is verified for one unique logical solution—never guessing.
- **250 Premade Levels + Unlimited Endless Mode:** Guided progression from a `4×4` tutorial up to `10×10` Impossible puzzles, continuing infinitely at Level 251+.
- **4 Difficulties & Scaling Board Sizes:** Easy (`5×5`, `6×6`), Medium (`6×6`, `7×7`), Hard (`8×8`, `9×9`), and Impossible (`9×9`, `10×10`), with 8-symmetry canonical deduplication so random boards never repeat.
- **Zero Friction & Offline PWA:** No ads, no paywalls, no accounts. Installable to iPhone and Android home screens with automatic local save and copy/paste backup codes.
- **Cozy Custom Art & Helpers:** 12 unlockable hand-coded SVG mouse companions, 4 themes (including Dark Mode and Colorblind-Safe patterns), Smart Hints, Sketch Mode, Whisker Sweep, Auto-X, and optional Web Audio sound effects.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Building

```bash
npm test
npm run lint
npm run build
```
