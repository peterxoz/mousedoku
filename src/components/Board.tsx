import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getMouseById, type MouseCompanion } from '../data/mice';
import { THEME_PALETTES } from '../data/palettes';
import type { Coord } from '../engine/types';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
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
  } = game;
  const n = puzzle.size;
  const palette = THEME_PALETTES[settings.theme] ?? THEME_PALETTES.classic;
  const equippedMouse = getMouseById(settings.equippedMouseId);

  // Gravity raindrop tile drop wave on new board or reset (matching photo-10!)
  const enterKey = `${puzzle.id}-${boardAnimSeq ?? 1}`;
  const [settledEnterKey, setSettledEnterKey] = useState<string | null>(null);
  useEffect(() => {
    const durationMs = Math.min(720, 420 + n * 28);
    const id = window.setTimeout(() => setSettledEnterKey(enterKey), durationMs);
    return () => window.clearTimeout(id);
  }, [enterKey, n]);
  const isEntering = settledEnterKey !== enterKey;

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startRow: number;
    startCol: number;
    target: 'x' | 'empty';
    moved: boolean;
    visited: Map<string, Coord>;
  } | null>(null);
  const [dragPreview, setDragPreview] = useState<{ keys: Set<string>; target: 'x' | 'empty' } | null>(
    null,
  );
  const lastTapRef = useRef<{ row: number; col: number; time: number } | null>(null);

  const getMouseForRegion = useCallback(
    (regionIdx: number): MouseCompanion => {
      if (settings.varietyMix && unlockedMice.length > 0) {
        return unlockedMice[regionIdx % unlockedMice.length];
      }
      return equippedMouse;
    },
    [equippedMouse, settings.varietyMix, unlockedMice],
  );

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

    const canDragX =
      !isDraftMode && (settings.inputMode === 'double-tap' || settings.activeTool === 'x');

    if (!canDragX) {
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
      target,
      moved: false,
      visited,
    };
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;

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
    }
    if (!drag.visited.has(key)) {
      drag.visited.set(key, { row: r, col: c });
      if (drag.moved) {
        soundEngine.playSwipeTick(drag.visited.size - 1);
        setDragPreview({ keys: new Set(drag.visited.keys()), target: drag.target });
      }
    } else if (drag.moved && !dragPreview) {
      setDragPreview({ keys: new Set(drag.visited.keys()), target: drag.target });
    }
  };

  const finishDrag = () => {
    const drag = dragRef.current;
    if (!drag || !drag.active) return;
    dragRef.current = null;
    setDragPreview(null);

    if (drag.moved && drag.visited.size > 1) {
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

  const tileGap = n >= 9 ? 2.5 : n >= 7 ? 3 : 4;
  const tileRadius = n >= 9 ? 5 : n >= 7 ? 6 : 8;

  return (
    <div
      className="board-shell"
      onPointerMove={handleBoardPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={finishDrag}
    >
      {/* Docked top white tab: neutral cream silhouettes during drop-in, vivid color once landed! */}
      <div className="region-tray" aria-label="Color regions progress">
        {regionProgress.map((item, idx) => (
          <div
            key={item.reg}
            className={`region-tray-slot ${isEntering ? 'region-tray-slot--enter' : ''}`}
            style={{ '--slot-delay': `${idx * 26}ms` } as CSSProperties}
          >
            <RegionProgressMouse
              color={isEntering && !item.solved ? '#EFE6DD' : item.color}
              solved={item.solved}
              mouse={getMouseForRegion(item.reg)}
            />
          </div>
        ))}
      </div>

      {/* Crisp white rounded board card with soft rounded matte tiles */}
      <div className="board-card" style={{ backgroundColor: palette.boardBg }}>
        <div
          id="mousedoku-board"
          className="board-grid"
          role="grid"
          aria-label={`Mousedoku ${n} by ${n} puzzle board`}
          style={{
            gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
            gap: `${tileGap}px`,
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
              const isInJustClearedLine =
                Boolean(lastPlacedCell) &&
                !isJustPlaced &&
                (lastPlacedCell!.row === r || lastPlacedCell!.col === c);
              const isFreshManualX = markedXSet.has(key) && displayCell === 'x';
              const isAutoX = autoXSet.has(key) && displayCell === 'x';
              const sweepIdx = sweepIndexMap.get(key);
              const isSweptX = sweepIdx !== undefined && displayCell === 'x';
              const isStarter = starterSet.has(key);

              const autoXDelayMs =
                isAutoX && lastPlacedCell
                  ? Math.min(
                      (Math.abs(r - lastPlacedCell.row) + Math.abs(c - lastPlacedCell.col)) * 22,
                      220,
                    )
                  : isSweptX
                    ? sweepIdx * 80
                    : 0;

              // Bottom rows drop in first with column stagger (matching photo-10 raindrop gravity!)
              const dropDelayMs = Math.min(
                (n - 1 - r) * 28 + ((c * 3 + r) % 4) * 22,
                320,
              );
              const winDelayMs = r * 70;

              const classNames = [
                'board-cell',
                isEntering ? 'board-cell--raindrop' : '',
                isDraggedOver ? 'board-cell--dragging' : '',
                isErrorCell ? 'board-cell--error' : '',
                isConflictCell ? 'board-cell--conflict' : '',
                isHintTarget ? 'board-cell--hint-target' : '',
                isHintHighlight ? 'board-cell--hint-highlight' : '',
                isStarter ? 'board-cell--starter' : '',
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
                  onContextMenu={(e) => handleContextMenu(r, c, e)}
                  onKeyDown={(e) => handleKeyDown(r, c, e)}
                >
                  {settings.showPatterns && (
                    <RegionPattern regionIdx={reg % 10} color={palette.patternColor} />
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
                      key={isFreshManualX || isAutoX || isSweptX ? `x-${eventSeq}` : 'x-static'}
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
