import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getMouseById, type MouseCompanion } from '../data/mice';
import { THEME_PALETTES } from '../data/palettes';
import type { Coord } from '../engine/types';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import { emitFxConfettiCannon, emitFxFromElement, emitFxTrail, haptics } from '../utils/haptics';
import { RegionProgressMouse } from './MousedokuArt';
import { MouseSvg } from './MouseSvg';
import { RegionPattern } from './RegionPattern';

interface BoardProps {
  game: GameState;
  settings: UserSettings;
  unlockedMice: MouseCompanion[];
  isGenerating: boolean;
  dispatch: (action: GameAction) => void;
}

const SPARKLE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const LONG_PRESS_MS = 380;
const LONG_PRESS_MOVE_TOLERANCE_PX = 10;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

export function Board({ game, settings, unlockedMice, isGenerating, dispatch }: BoardProps) {
  const {
    puzzle,
    cells,
    draft,
    isDraftMode,
    activeHint,
    lastError,
    lastPlacedCell,
    lastEarnedPoints,
    lastMarkedXCells,
    lastAutoXCells,
    lastSweepCells,
    boardAnimSeq,
    eventSeq,
    lastEvent,
  } = game;
  const n = puzzle.size;
  const palette = THEME_PALETTES[settings.theme] ?? THEME_PALETTES.classic;
  const equippedMouse = getMouseById(settings.equippedMouseId);

  const boardGridRef = useRef<HTMLDivElement | null>(null);
  const regionTrayRef = useRef<HTMLDivElement | null>(null);
  const fxTimersRef = useRef<Set<number>>(new Set());

  const scheduleFx = useCallback((fn: () => void, delayMs: number) => {
    if (delayMs <= 0) {
      fn();
      return;
    }
    const id = window.setTimeout(() => {
      fxTimersRef.current.delete(id);
      fn();
    }, delayMs);
    fxTimersRef.current.add(id);
  }, []);

  useEffect(() => {
    const timers = fxTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const getCellEl = useCallback((row: number, col: number): HTMLElement | null => {
    return (
      boardGridRef.current?.querySelector<HTMLElement>(
        `[data-cell-row="${row}"][data-cell-col="${col}"]`,
      ) ?? null
    );
  }, []);

  // Solved regions flip to mouse faces and sort to the front of the docked tray
  const regionProgress = useMemo(() => {
    const solvedRegs = new Set<number>();
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (cells[r][c] === 'mouse') {
          solvedRegs.add(puzzle.regions[r][c]);
        }
      }
    }
    const items = Array.from({ length: n }, (_, reg) => ({
      reg,
      solved: solvedRegs.has(reg),
      color: palette.regionColors[reg % palette.regionColors.length],
    }));
    items.sort((a, b) => Number(b.solved) - Number(a.solved) || a.reg - b.reg);
    return items;
  }, [cells, n, palette.regionColors, puzzle.regions]);

  const solvedRegionCount = useMemo(
    () => regionProgress.reduce((acc, item) => acc + (item.solved ? 1 : 0), 0),
    [regionProgress],
  );
  const unsolvedCount = n - solvedRegionCount;

  // Dramatic raindrop gravity tile drop wave on new board or reset (~780ms, bottom-row-first)
  const enterKey = `${puzzle.id}-${boardAnimSeq ?? 1}`;
  const [settledEnterKey, setSettledEnterKey] = useState<string | null>(null);
  const playedDropKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (playedDropKeyRef.current !== enterKey) {
      playedDropKeyRef.current = enterKey;
      soundEngine.playBoardDrop(n);
      haptics.boardCascade();
    }
    const enterDurationMs = 800;
    const id = window.setTimeout(() => setSettledEnterKey(enterKey), enterDurationMs);
    return () => window.clearTimeout(id);
  }, [enterKey, n]);
  const isEntering = settledEnterKey !== enterKey;

  // Board-wide mistake shake synced to lastError.id (async settle, zero sync setState in effect)
  const errorId = lastError?.id ?? null;
  const [settledShakeErrorId, setSettledShakeErrorId] = useState<number | null>(null);
  useEffect(() => {
    if (errorId === null) return;
    const id = window.setTimeout(() => setSettledShakeErrorId(errorId), 460);
    return () => window.clearTimeout(id);
  }, [errorId]);
  const isBoardShaking = errorId !== null && settledShakeErrorId !== errorId;

  // Orchestrate dramatic Canvas2D particle bursts, trails, kinetic recoil & haptics on every reducer event
  const lastFxSeqRef = useRef(eventSeq);
  useEffect(() => {
    if (eventSeq === lastFxSeqRef.current) return;
    lastFxSeqRef.current = eventSeq;

    const getRegionColor = (r: number, c: number) =>
      palette.regionColors[puzzle.regions[r][c] % palette.regionColors.length];

    if (lastEvent === 'place-mouse' || lastEvent === 'win') {
      if (lastPlacedCell) {
        const pr = lastPlacedCell.row;
        const pc = lastPlacedCell.col;
        const placedReg = puzzle.regions[pr][pc];
        const el = getCellEl(pr, pc);
        const regColor = getRegionColor(pr, pc);
        const isRevealed = lastEarnedPoints === 0 && game.combo === 0;

        if (isRevealed) {
          emitFxFromElement(el, 'reveal', { color: '#F6C445' });
          haptics.reveal();
        } else {
          const combo = game.combo;
          const label =
            combo >= 5
              ? `LEGENDARY ×${combo}`
              : combo === 4
                ? 'ON FIRE ×4!'
                : combo === 3
                  ? 'BRILLIANT ×3!'
                  : combo === 2
                    ? 'SWEET ×2!'
                    : undefined;
          emitFxFromElement(el, combo >= 2 ? 'combo' : 'mouse', {
            color: regColor,
            label,
          });
          haptics.placeMouse(combo);
          if (lastEvent === 'place-mouse' && combo >= 3) {
            soundEngine.playComboFever(combo);
          }
        }

        // Kinetic Neighbor Recoil Shockwave via WAAPI (zero re-renders, zero remounts)
        if (!prefersReducedMotion()) {
          const minR = Math.max(0, pr - 3);
          const maxR = Math.min(n - 1, pr + 3);
          const minC = Math.max(0, pc - 3);
          const maxC = Math.min(n - 1, pc + 3);
          for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
              const dist = Math.abs(r - pr) + Math.abs(c - pc);
              if (dist < 1 || dist > 3) continue;
              const neighborEl = getCellEl(r, c);
              if (!neighborEl || typeof neighborEl.animate !== 'function') continue;

              const dr = r - pr;
              const dc = c - pc;
              const len = Math.hypot(dc, dr) || 1;
              const pushPx = 3.5 / dist;
              const tx = (dc / len) * pushPx;
              const ty = (dr / len) * pushPx;
              const scaleKick = dist === 1 ? 0.945 : dist === 2 ? 0.972 : 0.986;
              const reboundScale = dist === 1 ? 1.028 : dist === 2 ? 1.014 : 1.006;

              neighborEl.animate(
                [
                  { transform: 'translate3d(0, 0, 0) scale(1)' },
                  {
                    transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scaleKick})`,
                    offset: 0.34,
                  },
                  {
                    transform: `translate3d(${(-tx * 0.25).toFixed(2)}px, ${(-ty * 0.25).toFixed(2)}px, 0) scale(${reboundScale})`,
                    offset: 0.72,
                  },
                  { transform: 'translate3d(0, 0, 0) scale(1)' },
                ],
                {
                  duration: 290 + dist * 28,
                  delay: (dist - 1) * 28,
                  easing: 'cubic-bezier(0.22, 1.45, 0.36, 1)',
                },
              );
            }
          }
        }

        // Flying Golden Orb Trail from placed mouse -> matching Region Tray slot
        const slotEl =
          regionTrayRef.current?.querySelector<HTMLElement>(
            `[data-region-slot="${placedReg}"]`,
          ) ?? null;
        if (el && slotEl) {
          emitFxTrail(el, slotEl, { color: regColor, duration: 0.36, variant: 'orb' });
          const landedCount = solvedRegionCount;
          scheduleFx(() => {
            soundEngine.playRegionOrbLand(landedCount);
            const liveSlotEl =
              regionTrayRef.current?.querySelector<HTMLElement>(
                `[data-region-slot="${placedReg}"]`,
              ) ?? slotEl;
            if (
              liveSlotEl &&
              typeof liveSlotEl.animate === 'function' &&
              !prefersReducedMotion()
            ) {
              liveSlotEl.animate(
                [
                  { transform: 'scale(1) translateY(0)' },
                  { transform: 'scale(1.36) translateY(-4px)', offset: 0.4 },
                  { transform: 'scale(0.92) translateY(1px)', offset: 0.72 },
                  { transform: 'scale(1) translateY(0)' },
                ],
                { duration: 340, easing: 'cubic-bezier(0.22, 1.55, 0.36, 1)' },
              );
            }
          }, 340);
        }

        // Sparkling line-clear wave radiating outward along the cleared row and column
        soundEngine.playLineClear();
        haptics.lineCleared();
        for (let d = 1; d < n; d++) {
          if (n >= 8 && d > 2 && d % 2 === 1) continue;
          const ring: Coord[] = [
            { row: pr, col: pc - d },
            { row: pr, col: pc + d },
            { row: pr - d, col: pc },
            { row: pr + d, col: pc },
          ];
          for (const pos of ring) {
            if (pos.row >= 0 && pos.row < n && pos.col >= 0 && pos.col < n) {
              scheduleFx(() => {
                const lineEl = getCellEl(pos.row, pos.col);
                if (lineEl) {
                  emitFxFromElement(lineEl, 'line-clear', {
                    color: getRegionColor(pos.row, pos.col),
                    count: 4,
                  });
                }
              }, d * 34);
            }
          }
        }
      }
      return;
    }

    if (lastEvent === 'mark-x') {
      haptics.markX();
      const targets = lastMarkedXCells.slice(0, 6);
      targets.forEach((pos, idx) => {
        scheduleFx(() => {
          emitFxFromElement(getCellEl(pos.row, pos.col), 'mark-x', {
            color: getRegionColor(pos.row, pos.col),
          });
        }, idx * 24);
      });
      return;
    }

    if (lastEvent === 'erase-x') {
      haptics.eraseX();
      return;
    }

    if (lastEvent === 'mistake' || lastEvent === 'lose') {
      if (lastEvent === 'lose') {
        haptics.outOfCheese();
      } else {
        haptics.mistake();
      }
      if (lastError) {
        emitFxFromElement(
          getCellEl(lastError.cell.row, lastError.cell.col),
          lastEvent === 'lose' ? 'lose' : 'mistake',
          { color: '#EF443E' },
        );
        lastError.conflictCells.forEach((pos) => {
          scheduleFx(() => {
            emitFxFromElement(getCellEl(pos.row, pos.col), 'mistake', {
              color: '#EF443E',
              count: 5,
            });
          }, 70);
        });
      }
      return;
    }

    if (lastEvent === 'hint') {
      haptics.hint();
      activeHint?.targetCells.forEach((pos, idx) => {
        scheduleFx(() => {
          emitFxFromElement(getCellEl(pos.row, pos.col), 'hint', { color: '#F6C445' });
        }, idx * 60);
      });
      return;
    }

    if (lastEvent === 'sweep') {
      haptics.sweep();
      lastSweepCells.forEach((pos, idx) => {
        scheduleFx(() => {
          emitFxFromElement(getCellEl(pos.row, pos.col), 'sweep', { color: '#F8C646' });
        }, idx * 85);
      });
      if (lastSweepCells.length >= 2) {
        for (let i = 1; i < lastSweepCells.length; i++) {
          const prev = lastSweepCells[i - 1];
          const curr = lastSweepCells[i];
          scheduleFx(() => {
            emitFxTrail(
              getCellEl(prev.row, prev.col),
              getCellEl(curr.row, curr.col),
              { color: '#F8C646', duration: 0.24, variant: 'sweep' },
            );
          }, (i - 1) * 85);
        }
      }
      return;
    }

    if (lastEvent === 'undo') {
      haptics.undo();
    }
  }, [
    activeHint,
    eventSeq,
    game.combo,
    getCellEl,
    lastEarnedPoints,
    lastError,
    lastEvent,
    lastMarkedXCells,
    lastPlacedCell,
    lastSweepCells,
    n,
    palette.regionColors,
    puzzle.regions,
    scheduleFx,
    solvedRegionCount,
  ]);

  // Dramatic Win Wave: confetti cannon + staggered star bursts on every solution mouse
  const celebratedWinKeyRef = useRef<string | null>(game.status === 'won' ? enterKey : null);
  useEffect(() => {
    if (game.status !== 'won') return;
    if (celebratedWinKeyRef.current === enterKey) return;
    celebratedWinKeyRef.current = enterKey;

    haptics.win();
    scheduleFx(() => {
      emitFxConfettiCannon();
    }, 110);

    for (let r = 0; r < n; r++) {
      const c = puzzle.solution[r];
      const regColor = palette.regionColors[puzzle.regions[r][c] % palette.regionColors.length];
      scheduleFx(() => {
        emitFxFromElement(getCellEl(r, c), 'win', { color: regColor });
      }, 75 + r * 72);
    }
  }, [enterKey, game.status, getCellEl, n, palette.regionColors, puzzle.regions, puzzle.solution, scheduleFx]);

  // Pointer drag-paint + mobile 380ms long-press-to-place-mouse state
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startRow: number;
    startCol: number;
    startX: number;
    startY: number;
    canDragX: boolean;
    target: 'x' | 'empty';
    moved: boolean;
    longPressTriggered: boolean;
    visited: Map<string, Coord>;
  } | null>(null);
  const [dragPreview, setDragPreview] = useState<{ keys: Set<string>; target: 'x' | 'empty' } | null>(
    null,
  );
  const [holdingCell, setHoldingCell] = useState<Coord | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const lastLongPressAtRef = useRef<number>(0);
  const lastPointerTypeRef = useRef<string>('mouse');
  const lastTapRef = useRef<{ row: number; col: number; time: number } | null>(null);

  // Tactile crosshair + region hover/focus guide
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number; reg: number } | null>(
    null,
  );

  // Interactive region tray ping highlight
  const [pingedRegion, setPingedRegion] = useState<number | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<number | null>(null);
  const regionPingTimerRef = useRef<number | null>(null);

  const cancelLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    setHoldingCell(null);
  }, []);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
      if (regionPingTimerRef.current !== null) {
        window.clearTimeout(regionPingTimerRef.current);
      }
    };
  }, []);

  const getMouseForRegion = useCallback(
    (regionIdx: number): MouseCompanion => {
      if (settings.varietyMix && unlockedMice.length > 0) {
        return unlockedMice[regionIdx % unlockedMice.length];
      }
      return equippedMouse;
    },
    [equippedMouse, settings.varietyMix, unlockedMice],
  );

  const handleRegionTrayPing = (reg: number, color: string, el: HTMLElement) => {
    soundEngine.playButtonTap();
    haptics.tap();
    emitFxFromElement(el, 'button', { color, count: 6 });
    setPingedRegion(reg);
    if (regionPingTimerRef.current !== null) {
      window.clearTimeout(regionPingTimerRef.current);
    }
    regionPingTimerRef.current = window.setTimeout(() => {
      setPingedRegion(null);
      regionPingTimerRef.current = null;
    }, 1150);
  };

  const commitSingleTap = useCallback(
    (row: number, col: number) => {
      if (game.status !== 'playing') return;
      if (cells[row][col] === 'mouse') return;

      if (isDraftMode) {
        const cur = draft[row][col];
        if (settings.inputMode === 'mode-toggle') {
          dispatch({
            type: 'DRAFT_SET_CELL',
            row,
            col,
            value:
              settings.activeTool === 'mouse'
                ? cur === 'mouse'
                  ? 'none'
                  : 'mouse'
                : cur === 'x'
                  ? 'none'
                  : 'x',
          });
        } else {
          const now = Date.now();
          const prev = lastTapRef.current;
          if (prev && prev.row === row && prev.col === col && now - prev.time < 340) {
            lastTapRef.current = null;
            dispatch({
              type: 'DRAFT_SET_CELL',
              row,
              col,
              value: cur === 'mouse' ? 'none' : 'mouse',
            });
          } else {
            lastTapRef.current = { row, col, time: now };
            dispatch({
              type: 'DRAFT_SET_CELL',
              row,
              col,
              value: cur === 'x' ? 'none' : 'x',
            });
          }
        }
        return;
      }

      if (settings.inputMode === 'mode-toggle') {
        if (settings.activeTool === 'mouse') {
          dispatch({
            type: 'PLACE_MOUSE',
            row,
            col,
            autoX: settings.autoX,
            zenMode: settings.zenMode,
          });
        } else {
          dispatch({ type: 'TOGGLE_X', row, col });
        }
        return;
      }

      const now = Date.now();
      const prev = lastTapRef.current;
      if (prev && prev.row === row && prev.col === col && now - prev.time < 340) {
        lastTapRef.current = null;
        dispatch({
          type: 'PLACE_MOUSE',
          row,
          col,
          autoX: settings.autoX,
          zenMode: settings.zenMode,
        });
      } else {
        lastTapRef.current = { row, col, time: now };
        dispatch({ type: 'TOGGLE_X', row, col });
      }
    },
    [
      cells,
      dispatch,
      draft,
      game.status,
      isDraftMode,
      settings.activeTool,
      settings.autoX,
      settings.inputMode,
      settings.zenMode,
    ],
  );

  const handlePointerDown = (row: number, col: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button === 2) return;
    if (game.status !== 'playing') return;
    if (cells[row][col] === 'mouse') return;

    lastPointerTypeRef.current = e.pointerType;
    cancelLongPress();

    const canDragX =
      !isDraftMode && (settings.inputMode === 'double-tap' || settings.activeTool === 'x');
    const canLongPressMouse = settings.inputMode === 'double-tap';

    if (!canDragX && !canLongPressMouse) {
      commitSingleTap(row, col);
      return;
    }

    const startVal = cells[row][col];
    const target: 'x' | 'empty' = startVal === 'x' ? 'empty' : 'x';
    const visited = new Map<string, Coord>();
    visited.set(`${row},${col}`, { row, col });

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startRow: row,
      startCol: col,
      startX: e.clientX,
      startY: e.clientY,
      canDragX,
      target,
      moved: false,
      longPressTriggered: false,
      visited,
    };

    // Mobile & thumb-friendly QoL: hold an unmoved square for 380ms in double-tap mode to place a Mouse
    if (canLongPressMouse) {
      setHoldingCell({ row, col });
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        setHoldingCell(null);
        const currentDrag = dragRef.current;
        if (
          !currentDrag ||
          !currentDrag.active ||
          currentDrag.moved ||
          currentDrag.startRow !== row ||
          currentDrag.startCol !== col
        ) {
          return;
        }
        currentDrag.longPressTriggered = true;
        currentDrag.active = false;
        lastLongPressAtRef.current = Date.now();
        lastTapRef.current = null;
        haptics.tap();

        if (isDraftMode) {
          dispatch({
            type: 'DRAFT_SET_CELL',
            row,
            col,
            value: draft[row][col] === 'mouse' ? 'none' : 'mouse',
          });
        } else {
          dispatch({
            type: 'PLACE_MOUSE',
            row,
            col,
            autoX: settings.autoX,
            zenMode: settings.zenMode,
          });
        }
      }, LONG_PRESS_MS);
    }
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (dx * dx + dy * dy > LONG_PRESS_MOVE_TOLERANCE_PX * LONG_PRESS_MOVE_TOLERANCE_PX) {
      cancelLongPress();
    }

    if (!drag.canDragX) return;

    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const cellEl = el?.closest<HTMLElement>('[data-cell-row]');
    if (!cellEl) return;

    const r = Number(cellEl.dataset.cellRow);
    const c = Number(cellEl.dataset.cellCol);
    if (!Number.isInteger(r) || !Number.isInteger(c)) return;
    if (cells[r][c] === 'mouse') return;

    const key = `${r},${c}`;
    if (r !== drag.startRow || c !== drag.startCol) {
      drag.moved = true;
      lastTapRef.current = null;
      cancelLongPress();
    }
    if (!drag.visited.has(key)) {
      drag.visited.set(key, { row: r, col: c });
      if (drag.moved) {
        const step = drag.visited.size - 1;
        soundEngine.playSwipeTick(step);
        haptics.swipeTick(step);
        if (drag.target === 'x') {
          emitFxFromElement(cellEl, 'mark-x', {
            color: palette.regionColors[puzzle.regions[r][c] % palette.regionColors.length],
            count: 3,
          });
        }
        setDragPreview({ keys: new Set(drag.visited.keys()), target: drag.target });
      }
    } else if (drag.moved && !dragPreview) {
      setDragPreview({ keys: new Set(drag.visited.keys()), target: drag.target });
    }
  };

  const finishDrag = () => {
    cancelLongPress();
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setDragPreview(null);

    if (drag.longPressTriggered || !drag.active) return;

    if (drag.canDragX && drag.moved && drag.visited.size > 1) {
      dispatch({
        type: 'BATCH_SET_X',
        coords: Array.from(drag.visited.values()),
        target: drag.target,
      });
    } else {
      commitSingleTap(drag.startRow, drag.startCol);
    }
  };

  const handleContextMenu = (row: number, col: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (game.status !== 'playing') return;
    if (cells[row][col] === 'mouse') return;
    // Prevent Android touch long-press contextmenu from double-firing after our 380ms long-press
    if (
      lastPointerTypeRef.current === 'touch' ||
      Date.now() - lastLongPressAtRef.current < 700
    ) {
      return;
    }
    if (isDraftMode) {
      dispatch({
        type: 'DRAFT_SET_CELL',
        row,
        col,
        value: draft[row][col] === 'mouse' ? 'none' : 'mouse',
      });
    } else {
      dispatch({
        type: 'PLACE_MOUSE',
        row,
        col,
        autoX: settings.autoX,
        zenMode: settings.zenMode,
      });
    }
  };

  const handleKeyDown = (row: number, col: number, e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const nr =
        e.key === 'ArrowUp'
          ? Math.max(0, row - 1)
          : e.key === 'ArrowDown'
            ? Math.min(n - 1, row + 1)
            : row;
      const nc =
        e.key === 'ArrowLeft'
          ? Math.max(0, col - 1)
          : e.key === 'ArrowRight'
            ? Math.min(n - 1, col + 1)
            : col;
      const nextEl = getCellEl(nr, nc);
      nextEl?.focus();
      return;
    }

    if (e.key === 'Escape') {
      setHoveredCell(null);
      setPingedRegion(null);
      return;
    }

    if (game.status !== 'playing') return;
    if (e.key === 'x' || e.key === 'X' || e.key === ' ') {
      e.preventDefault();
      if (isDraftMode) {
        dispatch({
          type: 'DRAFT_SET_CELL',
          row,
          col,
          value: draft[row][col] === 'x' ? 'none' : 'x',
        });
      } else {
        dispatch({ type: 'TOGGLE_X', row, col });
      }
    } else if (e.key === 'Enter' || e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      if (isDraftMode) {
        dispatch({
          type: 'DRAFT_SET_CELL',
          row,
          col,
          value: draft[row][col] === 'mouse' ? 'none' : 'mouse',
        });
      } else {
        dispatch({
          type: 'PLACE_MOUSE',
          row,
          col,
          autoX: settings.autoX,
          zenMode: settings.zenMode,
        });
      }
    }
  };

  const hintHighlightSet = new Set(
    (activeHint?.highlightCells ?? []).map((c) => `${c.row},${c.col}`),
  );
  const hintTargetSet = new Set(
    (activeHint?.targetCells ?? []).map((c) => `${c.row},${c.col}`),
  );
  const conflictSet = new Set(
    (lastError?.conflictCells ?? []).map((c) => `${c.row},${c.col}`),
  );
  const markedXSet = new Set((lastMarkedXCells ?? []).map((c) => `${c.row},${c.col}`));
  const autoXSet = new Set((lastAutoXCells ?? []).map((c) => `${c.row},${c.col}`));
  const sweepIndexMap = new Map<string, number>();
  (lastSweepCells ?? []).forEach((c, idx) => sweepIndexMap.set(`${c.row},${c.col}`, idx));
  const starterSet = new Set(puzzle.starterCells.map((c) => `${c.row},${c.col}`));

  const activeGuide = game.status === 'playing' ? hoveredCell : null;
  const activeRegionPing = pingedRegion ?? hoveredRegion;

  const comboTier =
    game.status === 'playing'
      ? game.combo >= 5
        ? 4
        : game.combo === 4
          ? 3
          : game.combo === 3
            ? 2
            : game.combo === 2
              ? 1
              : 0
      : 0;
  const justSolvedRegion =
    (lastEvent === 'place-mouse' || lastEvent === 'win') && lastPlacedCell
      ? puzzle.regions[lastPlacedCell.row][lastPlacedCell.col]
      : null;

  const tileGap = n >= 9 ? 2.5 : n >= 7 ? 3 : 4;
  const tileRadius = n >= 9 ? 5 : n >= 7 ? 6 : 8;
  const rowDropStep = n >= 9 ? 22 : n >= 7 ? 26 : 32;

  return (
    <div
      className="board-shell"
      onPointerMove={handleBoardPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={finishDrag}
    >
      {/* Docked top white tab: interactive region badges that ping their color tiles on hover/tap */}
      <div ref={regionTrayRef} className="region-tray" aria-label="Color regions progress">
        {regionProgress.map((item, idx) => {
          const isFinalUnsolved =
            !isEntering && unsolvedCount === 1 && game.status === 'playing' && !item.solved;
          return (
            <button
              key={item.reg}
              type="button"
              data-region-slot={item.reg}
              className={`region-tray-slot region-tray-slot-btn ${
                isEntering ? 'region-tray-slot--enter' : ''
              } ${activeRegionPing === item.reg ? 'region-tray-slot--active' : ''} ${
                isFinalUnsolved ? 'region-tray-slot--final' : ''
              }`}
              style={{ '--slot-delay': `${idx * 24}ms` } as CSSProperties}
              aria-label={`Region ${item.reg + 1}, ${item.solved ? 'solved' : 'unsolved'}. Tap to highlight region tiles`}
              title={`Highlight color region ${item.reg + 1}`}
              onClick={(e) => handleRegionTrayPing(item.reg, item.color, e.currentTarget)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHoveredRegion(item.reg);
              }}
              onPointerLeave={() => setHoveredRegion(null)}
            >
              <RegionProgressMouse
                color={item.color}
                solved={item.solved}
                mouse={getMouseForRegion(item.reg)}
              />
            </button>
          );
        })}
      </div>

      {/* Crisp white rounded board card with soft rounded matte tiles */}
      <div
        className={`board-card ${isBoardShaking ? 'board-card--shake' : ''} ${
          comboTier > 0 ? `board-card--combo-${comboTier}` : ''
        } ${game.status === 'won' ? 'board-card--won' : ''}`}
        style={{ backgroundColor: palette.boardBg }}
      >
        <div
          ref={boardGridRef}
          id="mousedoku-board"
          className="board-grid"
          role="grid"
          aria-label={`Mousedoku ${n} by ${n} puzzle board`}
          style={{
            gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
            gap: `${tileGap}px`,
          }}
          onPointerLeave={() => setHoveredCell(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setHoveredCell(null);
            }
          }}
        >
          {puzzle.regions.map((rowRegs, r) =>
            rowRegs.map((reg, c) => {
              const key = `${r},${c}`;
              const isDraggedOver = Boolean(dragPreview && dragPreview.keys.has(key));
              let displayCell = cells[r][c];
              if (dragPreview && dragPreview.keys.has(key) && displayCell !== 'mouse') {
                displayCell = dragPreview.target;
              }
              const draftVal = draft[r][c];

              const isErrorCell = lastError?.cell.row === r && lastError?.cell.col === c;
              const isConflictCell = conflictSet.has(key);
              const isHintTarget = hintTargetSet.has(key);
              const isHintHighlight = hintHighlightSet.has(key) && !isHintTarget;
              const isJustPlaced =
                lastPlacedCell?.row === r && lastPlacedCell?.col === c && displayCell === 'mouse';
              const isRevealedPlacement = isJustPlaced && lastEarnedPoints === 0 && game.combo === 0;
              const isInJustClearedLine =
                Boolean(lastPlacedCell) &&
                !isJustPlaced &&
                (lastPlacedCell!.row === r || lastPlacedCell!.col === c);
              const isJustSolvedRegionTile = justSolvedRegion !== null && reg === justSolvedRegion;
              const isFreshManualX = markedXSet.has(key) && displayCell === 'x';
              const isAutoX = autoXSet.has(key) && displayCell === 'x';
              const sweepIdx = sweepIndexMap.get(key);
              const isSweptX = sweepIdx !== undefined && displayCell === 'x';
              const isStarter = starterSet.has(key);
              const isHolding = holdingCell?.row === r && holdingCell?.col === c;

              const isHoveredSelf = activeGuide?.row === r && activeGuide?.col === c;
              const isGuideLine =
                Boolean(activeGuide) &&
                !isHoveredSelf &&
                (activeGuide!.row === r || activeGuide!.col === c);
              const isGuideRegion =
                Boolean(activeGuide) && !isHoveredSelf && activeGuide!.reg === reg;

              const isRegionPing = activeRegionPing !== null && activeRegionPing === reg;
              const isRegionDim = activeRegionPing !== null && activeRegionPing !== reg;

              const autoXDelayMs =
                isAutoX && lastPlacedCell
                  ? Math.min(
                      (Math.abs(r - lastPlacedCell.row) + Math.abs(c - lastPlacedCell.col)) * 22,
                      220,
                    )
                  : isSweptX
                    ? sweepIdx * 80
                    : 0;
              const sheenDelayMs =
                isJustSolvedRegionTile && lastPlacedCell
                  ? Math.min(
                      (Math.abs(r - lastPlacedCell.row) + Math.abs(c - lastPlacedCell.col)) * 30,
                      210,
                    )
                  : 0;

              // Bottom rows drop in first with lively column stagger (<= 240ms + 500ms anim = 740ms < 800ms settle)
              const dropDelayMs = Math.min(
                (n - 1 - r) * rowDropStep + ((c * 3 + r) % 4) * 16,
                240,
              );
              const winDelayMs = r * 70;

              const classNames = [
                'board-cell',
                isEntering ? 'board-cell--raindrop' : '',
                isDraggedOver ? 'board-cell--dragging' : '',
                isHolding ? 'board-cell--longpress' : '',
                isErrorCell ? 'board-cell--error' : '',
                isConflictCell ? 'board-cell--conflict' : '',
                isHintTarget ? 'board-cell--hint-target' : '',
                isHintHighlight ? 'board-cell--hint-highlight' : '',
                isStarter ? 'board-cell--starter' : '',
                isGuideLine ? 'board-cell--guide-line' : '',
                isGuideRegion ? 'board-cell--guide-region' : '',
                isRegionPing ? 'board-cell--region-ping' : '',
                isRegionDim ? 'board-cell--region-dim' : '',
              ]
                .filter(Boolean)
                .join(' ');

              const cellStyle = {
                backgroundColor: palette.regionColors[reg % palette.regionColors.length],
                borderRadius: `${tileRadius}px`,
                '--enter-delay': `${dropDelayMs}ms`,
                '--win-delay': `${winDelayMs}ms`,
              } as CSSProperties;

              return (
                <button
                  key={key}
                  type="button"
                  role="gridcell"
                  data-cell-row={r}
                  data-cell-col={c}
                  data-region={reg}
                  className={classNames}
                  aria-label={`Row ${r + 1}, Column ${c + 1}, Region ${reg + 1}, ${
                    displayCell === 'mouse'
                      ? 'mouse placed'
                      : displayCell === 'x'
                        ? 'marked X'
                        : 'empty'
                  }`}
                  style={cellStyle}
                  onPointerDown={(e) => handlePointerDown(r, c, e)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && game.status === 'playing') {
                      setHoveredCell({ row: r, col: c, reg });
                    }
                  }}
                  onFocus={() => {
                    if (game.status === 'playing') {
                      setHoveredCell({ row: r, col: c, reg });
                    }
                  }}
                  onContextMenu={(e) => handleContextMenu(r, c, e)}
                  onKeyDown={(e) => handleKeyDown(r, c, e)}
                >
                  {settings.showPatterns && (
                    <RegionPattern regionIdx={reg % 10} color={palette.patternColor} />
                  )}

                  {isJustSolvedRegionTile && (
                    <span
                      key={`reg-sheen-${eventSeq}`}
                      className="tile-region-sheen"
                      style={{ '--sheen-delay': `${sheenDelayMs}ms` } as CSSProperties}
                      aria-hidden="true"
                    />
                  )}

                  {isInJustClearedLine && (
                    <span
                      key={`glint-${eventSeq}`}
                      className="tile-line-glint"
                      style={{ animationDelay: `${autoXDelayMs}ms` }}
                      aria-hidden="true"
                    />
                  )}

                  {isSweptX && (
                    <span
                      key={`sweep-glow-${eventSeq}`}
                      className="tile-sweep-glow"
                      style={{ animationDelay: `${autoXDelayMs}ms` }}
                      aria-hidden="true"
                    />
                  )}

                  {isHolding && (
                    <svg className="tile-hold-ring" viewBox="0 0 40 40" aria-hidden="true">
                      <circle cx="20" cy="20" r="16" />
                    </svg>
                  )}

                  {isHintTarget && <span className="tile-hint-beacon" aria-hidden="true" />}

                  {isConflictCell && (
                    <span
                      key={`conflict-${errorId ?? 0}`}
                      className="tile-conflict-beacon"
                      aria-hidden="true"
                    />
                  )}

                  {isRevealedPlacement && (
                    <span
                      key={`reveal-beam-${eventSeq}`}
                      className="tile-reveal-beam"
                      aria-hidden="true"
                    />
                  )}

                  {isJustPlaced && (
                    <>
                      <span key={`ring-${eventSeq}`} className="tile-place-ring" aria-hidden="true" />
                      <span key={`burst-${eventSeq}`} className="tile-burst" aria-hidden="true">
                        {SPARKLE_ANGLES.map((deg) => (
                          <span
                            key={deg}
                            className="tile-burst-dot"
                            style={{ '--deg': `${deg}deg` } as CSSProperties}
                          />
                        ))}
                      </span>
                    </>
                  )}

                  {isJustPlaced && lastEarnedPoints > 0 && (
                    <span key={`pts-${eventSeq}`} className="tile-score-pop" aria-hidden="true">
                      +{lastEarnedPoints}
                    </span>
                  )}

                  {displayCell === 'mouse' && (
                    <MouseSvg
                      mouse={getMouseForRegion(reg)}
                      justPlaced={isJustPlaced}
                      celebrate={game.status === 'won'}
                    />
                  )}

                  {displayCell === 'x' && (
                    <svg
                      viewBox="0 0 24 24"
                      className={`cell-x ${
                        isAutoX || isSweptX
                          ? 'cell-x--ripple'
                          : isFreshManualX
                            ? 'cell-x--stamp'
                            : ''
                      }`}
                      style={
                        autoXDelayMs > 0
                          ? ({ animationDelay: `${autoXDelayMs}ms` } as CSSProperties)
                          : undefined
                      }
                      aria-hidden="true"
                    >
                      <line
                        x1="6"
                        y1="6"
                        x2="18"
                        y2="18"
                        stroke={palette.xColor}
                        strokeWidth="4.4"
                        strokeLinecap="round"
                      />
                      <line
                        x1="18"
                        y1="6"
                        x2="6"
                        y2="18"
                        stroke={palette.xColor}
                        strokeWidth="4.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}

                  {displayCell === 'empty' && draftVal === 'x' && (
                    <svg
                      viewBox="0 0 24 24"
                      className="cell-x cell-x--draft cell-x--stamp"
                      aria-hidden="true"
                    >
                      <line
                        x1="6"
                        y1="6"
                        x2="18"
                        y2="18"
                        stroke={palette.xColor}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="18"
                        y1="6"
                        x2="6"
                        y2="18"
                        stroke={palette.xColor}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}

                  {displayCell === 'empty' && draftVal === 'mouse' && (
                    <MouseSvg mouse={getMouseForRegion(reg)} draft justPlaced />
                  )}
                </button>
              );
            }),
          )}
        </div>

        {game.status === 'won' && <span className="board-win-shimmer" aria-hidden="true" />}

        {isGenerating && (
          <div className="board-loading-overlay" role="status" aria-live="polite">
            <div style={{ width: 54, height: 54 }}>
              <MouseSvg mouse={equippedMouse} celebrate />
            </div>
            <span>Setting up your board…</span>
          </div>
        )}
      </div>
    </div>
  );
}
