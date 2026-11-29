import { ArrowLeftRight, Delete } from 'lucide-react';
import type { CrosswordDirection } from '../types';

interface CrosswordKeyboardProps {
  direction: CrosswordDirection;
  disabled?: boolean;
  onPressLetter: (letter: string) => void;
  onBackspace: () => void;
  onToggleDirection: () => void;
}

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export function CrosswordKeyboard({
  direction,
  disabled = false,
  onPressLetter,
  onBackspace,
  onToggleDirection,
}: CrosswordKeyboardProps) {
  return (
    <section
      aria-label="Touch crossword keyboard"
      className="shelf-card rounded-3xl p-3 sm:p-4"
    >
      <div className="flex flex-col gap-2">
        {KEY_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="flex items-center justify-center gap-1 sm:gap-1.5"
          >
            {rowIdx === 2 && (
              <button
                type="button"
                disabled={disabled}
                onClick={onToggleDirection}
                aria-label={`Switch direction (currently ${direction})`}
                title="Switch between Across and Down"
                className="inline-flex h-[48px] min-w-[62px] items-center justify-center gap-1 rounded-xl border border-slate-ink/25 bg-slate-ink-soft px-2.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-ink transition hover:bg-slate-ink hover:text-white active:scale-95 disabled:opacity-45 sm:h-[52px] sm:min-w-[82px]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>{direction === 'across' ? 'Across' : 'Down'}</span>
              </button>
            )}

            {row.map((letter) => (
              <button
                key={letter}
                type="button"
                disabled={disabled}
                onClick={() => onPressLetter(letter)}
                className="flex h-[48px] flex-1 max-w-[54px] items-center justify-center rounded-xl border border-oak bg-card text-base font-extrabold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-95 disabled:opacity-45 sm:h-[52px] sm:text-lg"
              >
                {letter}
              </button>
            ))}

            {rowIdx === 2 && (
              <button
                type="button"
                disabled={disabled}
                onClick={onBackspace}
                aria-label="Backspace"
                className="inline-flex h-[48px] min-w-[56px] items-center justify-center rounded-xl border border-oak bg-linen px-3 text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-95 disabled:opacity-45 sm:h-[52px] sm:min-w-[74px]"
              >
                <Delete className="h-5 w-5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
