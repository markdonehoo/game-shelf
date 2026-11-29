import {
  BOX_OF,
  COL_OF,
  ROW_OF,
  hasNote,
} from '../engine';
import type { InputMode, SudokuHint } from '../types';

interface SudokuBoardProps {
  givens: number[];
  values: number[];
  notes: number[];
  selectedCell: number;
  activeDigit: number | null;
  mode: InputMode;
  highlightConflicts: boolean;
  ruleConflicts: boolean[];
  peerUsedMasks: number[];
  activeHint: SudokuHint | null;
  isCompleted: boolean;
  onSelectCell: (index: number) => void;
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function SudokuBoard({
  givens,
  values,
  notes,
  selectedCell,
  activeDigit,
  mode,
  highlightConflicts,
  ruleConflicts,
  peerUsedMasks,
  activeHint,
  isCompleted,
  onSelectCell,
}: SudokuBoardProps) {
  const selRow = ROW_OF[selectedCell];
  const selCol = COL_OF[selectedCell];
  const selBox = BOX_OF[selectedCell];

  const hintSet = activeHint ? new Set(activeHint.highlightCells) : null;

  return (
    <div
      className={`relative mx-auto w-full max-w-[540px] select-none rounded-2xl p-1.5 sm:p-2 transition-colors ${
        mode === 'pencil'
          ? 'border-2 border-dashed border-amber-honey/75 bg-amber-soft/75'
          : 'border border-oak-strong bg-indigo-ink/10'
      }`}
    >
      {/* 9x9 Grid Container */}
      <div
        role="grid"
        aria-label="Sudoku 9 by 9 board"
        className="grid aspect-square w-full grid-cols-9 grid-rows-9 overflow-hidden rounded-xl border-[2.5px] border-ink/75 bg-card shadow-sm"
      >
        {values.map((val, idx) => {
          const row = ROW_OF[idx];
          const col = COL_OF[idx];
          const box = BOX_OF[idx];
          const isGiven = givens[idx] !== 0;
          const isSelected = idx === selectedCell;
          const isPeer =
            !isSelected && (row === selRow || col === selCol || box === selBox);
          const isMatchingValue =
            activeDigit !== null && val !== 0 && val === activeDigit;
          const isConflict = highlightConflicts && ruleConflicts[idx];
          const isHintTarget = activeHint?.cellIndex === idx;
          const isHintContext =
            !isHintTarget && hintSet !== null && hintSet.has(idx);

          // Thick 3x3 borders vs subtle inner grid lines
          const borderRight =
            col === 8
              ? ''
              : col === 2 || col === 5
                ? 'border-r-[2.5px] border-r-ink/65'
                : 'border-r border-r-oak';
          const borderBottom =
            row === 8
              ? ''
              : row === 2 || row === 5
                ? 'border-b-[2.5px] border-b-ink/65'
                : 'border-b border-b-oak';

          // Background priority (calm, readable hierarchy)
          let bgClass = 'bg-card';
          if (isCompleted) {
            bgClass = (Math.floor(row / 3) + Math.floor(col / 3)) % 2 === 0
              ? 'bg-emerald-soft/45'
              : 'bg-card';
          } else if (isSelected) {
            bgClass =
              mode === 'pencil'
                ? 'bg-amber-soft/95'
                : 'bg-indigo-ink-soft';
          } else if (isConflict) {
            bgClass = 'bg-coral-soft';
          } else if (isHintTarget) {
            bgClass = 'bg-amber-soft';
          } else if (isMatchingValue) {
            bgClass = 'bg-amber-glow/35';
          } else if (isHintContext) {
            bgClass = 'bg-teal-soft/55';
          } else if (isPeer) {
            bgClass = 'bg-[#F2ECE0]';
          }

          // Focus ring styling reflects Pen vs Pencil mode unmistakably
          let ringClass = '';
          if (isSelected && !isCompleted) {
            ringClass =
              mode === 'pencil'
                ? 'ring-[2.5px] ring-inset ring-amber-honey z-10'
                : 'ring-[2.5px] ring-inset ring-indigo-ink z-10';
          } else if (isHintTarget) {
            ringClass = 'ps-hint-pulse ring-[2.5px] ring-inset ring-amber-honey z-10';
          } else if (isMatchingValue && !isConflict) {
            ringClass = 'ring-1 ring-inset ring-amber-honey/55';
          }

          // Placed digit color
          let digitColor = isGiven
            ? 'text-ink font-extrabold'
            : 'text-indigo-ink font-bold';
          if (isConflict) {
            digitColor = isGiven
              ? 'text-coral font-extrabold'
              : 'text-coral font-bold';
          }

          const cellNoteMask = notes[idx];
          const peerUsed = peerUsedMasks[idx];

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              aria-selected={isSelected}
              aria-label={`Row ${row + 1}, Column ${col + 1}${
                val !== 0
                  ? `, ${val}${isGiven ? ' (given)' : ''}`
                  : cellNoteMask !== 0
                    ? `, notes ${DIGITS.filter((d) => hasNote(cellNoteMask, d)).join(' ')}`
                    : ', empty'
              }`}
              onClick={() => onSelectCell(idx)}
              className={`relative flex h-full w-full items-center justify-center p-0.5 transition-colors duration-100 focus:outline-none ${borderRight} ${borderBottom} ${bgClass} ${ringClass}`}
            >
              {/* Subtle dashed inner cue when selected in Pencil mode */}
              {isSelected && mode === 'pencil' && !isCompleted && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-dashed border-amber-honey/80"
                />
              )}

              {val !== 0 ? (
                <span
                  className={`font-serif text-[clamp(1.2rem,4.6vw,2rem)] leading-none ${digitColor}`}
                >
                  {val}
                </span>
              ) : (
                /* Fixed 3x3 Pencil Notes Mini-Grid (1 top-left -> 9 bottom-right) */
                <span
                  aria-hidden="true"
                  className="grid h-full w-full grid-cols-3 grid-rows-3 place-items-center"
                >
                  {DIGITS.map((d) => {
                    const present = hasNote(cellNoteMask, d);
                    if (!present) {
                      return <span key={d} className="h-full w-full" />;
                    }
                    const isMatchedNote = activeDigit === d;
                    const isClashingNote =
                      highlightConflicts && (peerUsed & (1 << (d - 1))) !== 0;

                    return (
                      <span
                        key={d}
                        className={`flex h-[88%] w-[88%] items-center justify-center rounded-[3px] text-[clamp(0.56rem,1.8vw,0.78rem)] leading-none transition-colors ${
                          isClashingNote
                            ? 'bg-coral-soft font-bold text-coral line-through decoration-coral/70'
                            : isMatchedNote
                              ? 'bg-amber-glow font-extrabold text-ink shadow-2xs ring-1 ring-amber-honey/60'
                              : 'font-semibold text-ink-muted'
                        }`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
