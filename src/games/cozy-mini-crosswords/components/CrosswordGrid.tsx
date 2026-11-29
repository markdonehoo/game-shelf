import { buildCellNumberMap, cellKey, getClueCells } from '../engine';
import type {
  CellCoord,
  CrosswordClue,
  CrosswordDirection,
  MiniCrosswordPuzzle,
} from '../types';

interface CrosswordGridProps {
  puzzle: MiniCrosswordPuzzle;
  letters: Record<string, string>;
  activeCell: CellCoord;
  activeClue: CrosswordClue | null;
  direction: CrosswordDirection;
  checkedStatus: Record<string, 'correct' | 'wrong'>;
  revealedCells: ReadonlySet<string>;
  isSolved: boolean;
  onTapCell: (row: number, col: number) => void;
}

export function CrosswordGrid({
  puzzle,
  letters,
  activeCell,
  activeClue,
  direction,
  checkedStatus,
  revealedCells,
  isSolved,
  onTapCell,
}: CrosswordGridProps) {
  const numberMap = buildCellNumberMap(puzzle);
  const wordCellSet = new Set(
    activeClue
      ? getClueCells(activeClue, direction).map((c) => cellKey(c.row, c.col))
      : []
  );

  const isSeven = puzzle.size === 7;
  const maxWidthClass = isSeven ? 'max-w-[448px]' : 'max-w-[380px]';

  return (
    <div className={`mx-auto w-full ${maxWidthClass}`}>
      <div
        role="grid"
        aria-label={`${puzzle.title} ${puzzle.size} by ${puzzle.size} crossword grid`}
        className="grid overflow-hidden rounded-2xl border-2 border-navy-deep bg-navy-deep p-[2px] shadow-sm"
        style={{
          gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
          gap: '2px',
        }}
      >
        {puzzle.grid.map((rowStr, r) =>
          rowStr.split('').map((targetCh, c) => {
            const key = cellKey(r, c);
            if (targetCh === '#') {
              return (
                <div
                  key={key}
                  aria-hidden="true"
                  className="aspect-square rounded-[3px] bg-navy-deep"
                />
              );
            }

            const num = numberMap[key];
            const letter = letters[key] ?? '';
            const isSelected = activeCell.row === r && activeCell.col === c;
            const isInWord = wordCellSet.has(key);
            const status = checkedStatus[key];
            const isRevealed = revealedCells.has(key);

            let bgClass = 'bg-[#FFFDF8] hover:bg-linen/70';
            if (isSolved) {
              bgClass = 'bg-teal-soft/80';
            } else if (isSelected) {
              bgClass = 'bg-amber-glow/85 ring-2 ring-inset ring-amber-honey';
            } else if (isInWord) {
              bgClass = 'bg-slate-ink-soft';
            }

            let textClass = 'text-ink';
            if (status === 'wrong') {
              textClass = 'text-rust';
              if (!isSelected) bgClass = 'bg-rust-soft/85';
            } else if (isRevealed) {
              textClass = 'text-teal-deep';
            } else if (status === 'correct' || isSolved) {
              textClass = 'text-teal-deep';
            }

            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                onClick={() => onTapCell(r, c)}
                aria-label={`Row ${r + 1}, Column ${c + 1}${
                  num ? `, clue ${num}` : ''
                }${letter ? `, letter ${letter}` : ', empty'}`}
                className={`relative flex aspect-square items-center justify-center rounded-[4px] transition-colors select-none focus:outline-none ${bgClass}`}
              >
                {num !== undefined && (
                  <span
                    className={`pointer-events-none absolute left-1 top-0.5 font-sans font-extrabold leading-none text-ink-muted ${
                      isSeven ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs'
                    }`}
                  >
                    {num}
                  </span>
                )}

                {isRevealed && !isSolved && (
                  <span
                    className="pointer-events-none absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-teal-deep"
                    aria-hidden="true"
                  />
                )}

                {status === 'wrong' && (
                  <span
                    className="pointer-events-none absolute inset-x-1 bottom-1 h-0.5 rounded-full bg-rust"
                    aria-hidden="true"
                  />
                )}

                <span
                  className={`font-sans font-extrabold uppercase leading-none ${textClass} ${
                    isSeven
                      ? 'pt-1.5 text-xl sm:text-2xl'
                      : 'pt-1.5 text-2xl sm:text-3xl'
                  }`}
                >
                  {letter}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
