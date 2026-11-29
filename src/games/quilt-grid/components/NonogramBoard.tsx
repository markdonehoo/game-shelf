import { useCallback, useMemo, useRef } from 'react';
import { computeSatisfiedClues } from '../engine';
import type { CellMark, QuiltPuzzle, QuiltTool } from '../types';

interface NonogramBoardProps {
  puzzle: QuiltPuzzle;
  cells: CellMark[];
  tool: QuiltTool;
  isCompleted: boolean;
  mistakeIndices: number[];
  hintCellIndex: number | null;
  onBeginStroke: () => void;
  onPaintCell: (index: number, mark: CellMark) => void;
}

export function NonogramBoard({
  puzzle,
  cells,
  tool,
  isCompleted,
  mistakeIndices,
  hintCellIndex,
  onBeginStroke,
  onPaintCell,
}: NonogramBoardProps) {
  const n = puzzle.size;
  const mistakeSet = useMemo(() => new Set(mistakeIndices), [mistakeIndices]);

  // Drag-painting state stored in refs for ultra-responsive pointer tracking
  const dragRef = useRef<{
    active: boolean;
    targetMark: CellMark;
    onlyOn: CellMark | null;
    visited: Set<number>;
  }>({
    active: false,
    targetMark: 1,
    onlyOn: null,
    visited: new Set(),
  });

  const rowMeta = useMemo(
    () =>
      puzzle.rowClues.map((clues, r) => {
        const line: CellMark[] = [];
        for (let c = 0; c < n; c++) line.push(cells[r * n + c]);
        return computeSatisfiedClues(line, clues);
      }),
    [cells, n, puzzle.rowClues]
  );

  const colMeta = useMemo(
    () =>
      puzzle.colClues.map((clues, c) => {
        const line: CellMark[] = [];
        for (let r = 0; r < n; r++) line.push(cells[r * n + c]);
        return computeSatisfiedClues(line, clues);
      }),
    [cells, n, puzzle.colClues]
  );

  const startDrag = useCallback(
    (idx: number, effectiveTool: QuiltTool) => {
      if (isCompleted) return;
      const current = cells[idx];
      let targetMark: CellMark;
      let onlyOn: CellMark | null = null;

      if (effectiveTool === 'fill') {
        if (current === 1) {
          targetMark = 0;
          onlyOn = 1;
        } else if (current === 2) {
          // Tapping an X while in Fill mode gently clears the X (or fills? clearing X is safest)
          targetMark = 0;
          onlyOn = 2;
        } else {
          targetMark = 1;
          onlyOn = 0;
        }
      } else {
        if (current === 2) {
          targetMark = 0;
          onlyOn = 2;
        } else if (current === 1) {
          // Don't accidentally overwrite filled stitches during Mark-X drags unless starting right on one
          targetMark = 2;
          onlyOn = 1;
        } else {
          targetMark = 2;
          onlyOn = 0;
        }
      }

      onBeginStroke();
      dragRef.current = {
        active: true,
        targetMark,
        onlyOn,
        visited: new Set([idx]),
      };
      onPaintCell(idx, targetMark);
    },
    [cells, isCompleted, onBeginStroke, onPaintCell]
  );

  const continueDragAtPoint = useCallback(
    (clientX: number, clientY: number) => {
      const drag = dragRef.current;
      if (!drag.active || isCompleted) return;
      const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
      const cellEl = el?.closest?.('[data-cell-idx]') as HTMLElement | null;
      if (!cellEl) return;
      const idx = Number(cellEl.dataset.cellIdx);
      if (Number.isNaN(idx) || drag.visited.has(idx)) return;

      const current = cells[idx];
      if (drag.onlyOn !== null && current !== drag.onlyOn) return;

      drag.visited.add(idx);
      onPaintCell(idx, drag.targetMark);
    },
    [cells, isCompleted, onPaintCell]
  );

  const endDrag = useCallback(() => {
    dragRef.current.active = false;
    dragRef.current.visited.clear();
  }, []);

  // Size-tuned visual dimensions so 5x5, 8x8, and 10x10 all feel spacious & crisp
  const maxBoardWidth =
    n === 5 ? 'max-w-[430px]' : n === 8 ? 'max-w-[500px]' : 'max-w-[560px]';
  const clueColWidth =
    n === 5
      ? 'w-[58px] sm:w-[70px]'
      : n === 8
        ? 'w-[76px] sm:w-[92px]'
        : 'w-[86px] sm:w-[106px]';
  const clueTextSize =
    n === 5
      ? 'text-sm sm:text-base'
      : n === 8
        ? 'text-xs sm:text-sm'
        : 'text-[11px] sm:text-xs';
  const midGuide = n === 10 ? 5 : n === 8 ? 4 : -1;

  return (
    <div
      className={`mx-auto w-full select-none rounded-3xl border border-oak bg-card p-3 shadow-xs sm:p-4 ${maxBoardWidth}`}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Row: Empty Corner + Column Clues */}
      <div className="flex items-end">
        <div className={`shrink-0 ${clueColWidth} pb-2 pr-2`}>
          <div className="rounded-xl border border-oak/70 bg-linen/80 px-2 py-1 text-center text-[10px] font-extrabold uppercase tracking-wider text-ink-soft">
            {n}×{n}
          </div>
        </div>

        <div
          className="grid flex-1"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {puzzle.colClues.map((clues, c) => {
            const { satisfied, lineComplete } = colMeta[c];
            const rightGuide =
              midGuide > 0 && c === midGuide - 1 ? 'mr-[1px]' : '';
            return (
              <div
                key={c}
                className={`mb-1.5 flex flex-col items-center justify-end gap-0.5 rounded-t-xl py-1.5 transition-colors ${rightGuide} ${
                  lineComplete && !isCompleted
                    ? 'bg-emerald-soft/65'
                    : c % 2 === 0
                      ? 'bg-linen/55'
                      : 'bg-transparent'
                }`}
              >
                {clues.map((num, idx) => (
                  <span
                    key={idx}
                    className={`font-bold leading-none transition-opacity ${clueTextSize} ${
                      satisfied[idx] || isCompleted
                        ? 'text-ink-soft/45 line-through'
                        : 'text-ink'
                    }`}
                  >
                    {num}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Rows: Row Clue + Grid Row */}
      <div
        className="touch-none"
        onPointerMove={(e) => {
          if (dragRef.current.active) {
            continueDragAtPoint(e.clientX, e.clientY);
          }
        }}
      >
        {puzzle.rowClues.map((clues, r) => {
          const { satisfied, lineComplete } = rowMeta[r];
          const isMidRowBorder = midGuide > 0 && r === midGuide - 1;

          return (
            <div key={r} className="flex items-stretch">
              {/* Row Clue Strip */}
              <div
                className={`mr-1.5 flex shrink-0 items-center justify-end gap-1.5 rounded-l-xl px-2 transition-colors ${clueColWidth} ${
                  lineComplete && !isCompleted
                    ? 'bg-emerald-soft/65'
                    : r % 2 === 0
                      ? 'bg-linen/55'
                      : 'bg-transparent'
                }`}
              >
                {clues.map((num, idx) => (
                  <span
                    key={idx}
                    className={`font-bold leading-none transition-opacity ${clueTextSize} ${
                      satisfied[idx] || isCompleted
                        ? 'text-ink-soft/45 line-through'
                        : 'text-ink'
                    }`}
                  >
                    {num}
                  </span>
                ))}
              </div>

              {/* Row Cells */}
              <div
                className="grid flex-1"
                style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: n }, (_, c) => {
                  const idx = r * n + c;
                  const mark = cells[idx];
                  const colorKey = puzzle.colorGrid[r][c];
                  const revealColor =
                    colorKey !== '.' ? puzzle.palette[colorKey] : null;
                  const isMistake = !isCompleted && mistakeSet.has(idx);
                  const isHint = !isCompleted && hintCellIndex === idx;
                  const isMidColBorder = midGuide > 0 && c === midGuide - 1;

                  const borderTop =
                    r === 0 ? 'border-t-2 border-t-ink/70' : 'border-t border-t-oak';
                  const borderLeft =
                    c === 0 ? 'border-l-2 border-l-ink/70' : 'border-l border-l-oak';
                  const borderRight =
                    c === n - 1
                      ? 'border-r-2 border-r-ink/70'
                      : isMidColBorder
                        ? 'border-r-[2.5px] border-r-ink/45'
                        : '';
                  const borderBottom =
                    r === n - 1
                      ? 'border-b-2 border-b-ink/70'
                      : isMidRowBorder
                        ? 'border-b-[2.5px] border-b-ink/45'
                        : '';

                  return (
                    <div
                      key={c}
                      role="button"
                      tabIndex={0}
                      data-cell-idx={idx}
                      aria-label={`Row ${r + 1}, Column ${c + 1}, ${
                        mark === 1 ? 'filled' : mark === 2 ? 'crossed out' : 'empty'
                      }`}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        const effTool: QuiltTool =
                          e.button === 2 ? 'cross' : tool;
                        startDrag(idx, effTool);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          startDrag(idx, tool);
                          endDrag();
                        }
                      }}
                      style={
                        isCompleted && revealColor
                          ? { backgroundColor: revealColor }
                          : undefined
                      }
                      className={`relative flex aspect-square cursor-pointer items-center justify-center transition-colors duration-200 focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-crimson ${borderTop} ${borderLeft} ${borderRight} ${borderBottom} ${
                        isCompleted
                          ? revealColor
                            ? ''
                            : 'bg-[#FAF4E8]'
                          : isMistake
                            ? 'bg-coral-soft ring-2 ring-inset ring-coral z-10'
                            : mark === 1
                              ? 'bg-crimson'
                              : 'bg-card hover:bg-card-warm'
                      } ${isHint ? 'ps-hint-pulse z-10' : ''}`}
                    >
                      {/* Subtle stitched inner thread sheen on filled cells */}
                      {!isCompleted && mark === 1 && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[14%] rounded-[3px] border border-dashed border-white/30"
                        />
                      )}

                      {/* Crisp Mark-X symbol */}
                      {!isCompleted && mark === 2 && (
                        <span
                          aria-hidden="true"
                          className={`font-extrabold leading-none ${
                            isMistake ? 'text-coral' : 'text-ink-soft/75'
                          } ${
                            n === 5
                              ? 'text-xl sm:text-2xl'
                              : n === 8
                                ? 'text-base sm:text-lg'
                                : 'text-sm sm:text-base'
                          }`}
                        >
                          ✕
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
