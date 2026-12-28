import { useCallback, useRef, useState } from 'react';
import { getMouseById, type MouseCompanion } from '../data/mice';
import { THEME_PALETTES } from '../data/palettes';
import type { Coord } from '../engine/types';
import type { GameAction, GameState } from '../state/gameReducer';
import type { UserSettings } from '../state/storage';
import { MouseSvg } from './MouseSvg';

interface BoardProps {
  game: GameState;
  settings: UserSettings;
  unlockedMice: MouseCompanion[];
  isGenerating: boolean;
  dispatch: (action: GameAction) => void;
}

function RegionPattern({ regionIdx, color }: { regionIdx: number; color: string }) {
  const id = `pat-reg-${regionIdx}`;
  return (
    <svg className="cell-pattern" aria-hidden="true">
      <defs>
        {regionIdx === 0 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.5" fill={color} />
          </pattern>
        )}
        {regionIdx === 1 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={color} strokeWidth="2" />
          </pattern>
        )}
        {regionIdx === 2 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={color} strokeWidth="2" />
          </pattern>
        )}
        {regionIdx === 3 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 5 H10 M5 0 V10" stroke={color} strokeWidth="1.2" />
          </pattern>
        )}
        {regionIdx === 4 && (
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="3" fill="none" stroke={color} strokeWidth="1.3" />
          </pattern>
        )}
        {regionIdx === 5 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10 L5 0 L10 10" fill="none" stroke={color} strokeWidth="1.3" />
          </pattern>
        )}
        {regionIdx === 6 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
            <line x1="0" y1="4" x2="8" y2="4" stroke={color} strokeWidth="1.6" />
          </pattern>
        )}
        {regionIdx === 7 && (
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
            <line x1="4" y1="0" x2="4" y2="8" stroke={color} strokeWidth="1.6" />
          </pattern>
        )}
        {regionIdx === 8 && (
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
            <rect x="3" y="3" width="4" height="4" fill={color} />
          </pattern>
        )}
        {regionIdx === 9 && (
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
            <polygon points="6,1 11,6 6,11 1,6" fill="none" stroke={color} strokeWidth="1.3" />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function Board({ game, settings, unlockedMice, isGenerating, dispatch }: BoardProps) {
  const { puzzle, cells, draft, isDraftMode, activeHint, lastError, lastPlacedCell, lastAutoXCells } =
    game;
  const n = puzzle.size;
  const palette = THEME_PALETTES[settings.theme];
  const equippedMouse = getMouseById(settings.equippedMouseId);

  // Drag / swipe X state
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

  // Double-tap tracker (for Meowdoku classic double-tap-to-place)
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

  const commitSingleTap = useCallback(
    (row: number, col: number) => {
      if (game.status !== 'playing') return;
      if (cells[row][col] === 'mouse') return;

      if (isDraftMode) {
        const cur = draft[row][col];
        if (settings.inputMode === 'mode-toggle') {
          if (settings.activeTool === 'mouse') {
            dispatch({
              type: 'DRAFT_SET_CELL',
              row,
              col,
              value: cur === 'mouse' ? 'none' : 'mouse',
            });
          } else {
            dispatch({
              type: 'DRAFT_SET_CELL',
              row,
              col,
              value: cur === 'x' ? 'none' : 'x',
            });
          }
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

      // Classic Meowdoku input: single-tap marks X, quick double-tap commits Mouse!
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
    if (e.button === 2) return; // handled by contextMenu
    if (game.status !== 'playing') return;
    if (cells[row][col] === 'mouse') return;

    const canDragX =
      !isDraftMode &&
      (settings.inputMode === 'double-tap' || settings.activeTool === 'x');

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
  const autoXSet = new Set(lastAutoXCells.map((c) => `${c.row},${c.col}`));
  const starterSet = new Set(puzzle.starterCells.map((c) => `${c.row},${c.col}`));

  return (
    <div
      className="board-wrap"
      onPointerMove={handleBoardPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={finishDrag}
    >
      <div
        id="mousedoku-board"
        className="board-grid"
        role="grid"
        aria-label={`Mousedoku ${n} by ${n} puzzle board`}
        style={{
          gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
        }}
      >
        {puzzle.regions.map((rowRegs, r) =>
          rowRegs.map((reg, c) => {
            const key = `${r},${c}`;
            let displayCell = cells[r][c];
            if (dragPreview && dragPreview.keys.has(key) && displayCell !== 'mouse') {
              displayCell = dragPreview.target;
            }
            const draftVal = draft[r][c];

            const topDiff = r > 0 && puzzle.regions[r - 1][c] !== reg;
            const bottomDiff = r < n - 1 && puzzle.regions[r + 1][c] !== reg;
            const leftDiff = c > 0 && puzzle.regions[r][c - 1] !== reg;
            const rightDiff = c < n - 1 && puzzle.regions[r][c + 1] !== reg;

            const isErrorCell = lastError?.cell.row === r && lastError?.cell.col === c;
            const isConflictCell = conflictSet.has(key);
            const isHintTarget = hintTargetSet.has(key);
            const isHintHighlight = hintHighlightSet.has(key) && !isHintTarget;
            const isJustPlaced =
              lastPlacedCell?.row === r && lastPlacedCell?.col === c && displayCell === 'mouse';
            const isAutoX = autoXSet.has(key) && displayCell === 'x';
            const isStarter = starterSet.has(key);

            const classNames = [
              'board-cell',
              isErrorCell ? 'board-cell--error' : '',
              isConflictCell ? 'board-cell--conflict' : '',
              isHintTarget ? 'board-cell--hint-target' : '',
              isHintHighlight ? 'board-cell--hint-highlight' : '',
              isStarter ? 'board-cell--starter' : '',
            ]
              .filter(Boolean)
              .join(' ');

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
                style={{
                  backgroundColor: palette.regionColors[reg % palette.regionColors.length],
                  borderTop:
                    r === 0
                      ? 'none'
                      : topDiff
                        ? `2.5px solid ${palette.borderRegion}`
                        : `1px solid ${palette.borderInner}`,
                  borderLeft:
                    c === 0
                      ? 'none'
                      : leftDiff
                        ? `2.5px solid ${palette.borderRegion}`
                        : `1px solid ${palette.borderInner}`,
                  borderRight:
                    c === n - 1
                      ? 'none'
                      : rightDiff
                        ? `1px solid ${palette.borderRegion}`
                        : 'none',
                  borderBottom:
                    r === n - 1
                      ? 'none'
                      : bottomDiff
                        ? `1px solid ${palette.borderRegion}`
                        : 'none',
                }}
                onPointerDown={(e) => handlePointerDown(r, c, e)}
                onContextMenu={(e) => handleContextMenu(r, c, e)}
                onKeyDown={(e) => handleKeyDown(r, c, e)}
              >
                {settings.showPatterns && (
                  <RegionPattern regionIdx={reg % 10} color={palette.xColor} />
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
                    className={`cell-x ${isAutoX ? 'cell-x--auto' : ''}`}
                    aria-hidden="true"
                  >
                    <line
                      x1="5"
                      y1="5"
                      x2="19"
                      y2="19"
                      stroke={palette.xColor}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <line
                      x1="19"
                      y1="5"
                      x2="5"
                      y2="19"
                      stroke={palette.xColor}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                {displayCell === 'empty' && draftVal === 'x' && (
                  <svg viewBox="0 0 24 24" className="cell-x cell-x--draft" aria-hidden="true">
                    <line
                      x1="5"
                      y1="5"
                      x2="19"
                      y2="19"
                      stroke={palette.xColor}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <line
                      x1="19"
                      y1="5"
                      x2="5"
                      y2="19"
                      stroke={palette.xColor}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                {displayCell === 'empty' && draftVal === 'mouse' && (
                  <MouseSvg mouse={getMouseForRegion(reg)} draft />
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
          <span>Crafting a fresh cheese board…</span>
        </div>
      )}
    </div>
  );
}
