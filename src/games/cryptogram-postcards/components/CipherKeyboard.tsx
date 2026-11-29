import { ArrowRight, Delete } from 'lucide-react';

interface CipherKeyboardProps {
  /** Maps uppercase plaintext letter -> cipher letter it is currently assigned to */
  usedPlainToCipher: Record<string, string>;
  /** Currently selected cipher letter */
  selectedCipher: string | null;
  /** Whether the selected cipher letter is locked by a revealed hint */
  selectedIsLocked: boolean;
  /** Current guessed plaintext letter for the selected cipher */
  selectedGuess: string | undefined;
  onPressLetter: (letter: string) => void;
  onBackspace: () => void;
  onJumpNextEmpty: () => void;
}

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export function CipherKeyboard({
  usedPlainToCipher,
  selectedCipher,
  selectedIsLocked,
  selectedGuess,
  onPressLetter,
  onBackspace,
  onJumpNextEmpty,
}: CipherKeyboardProps) {
  const disabled = !selectedCipher || selectedIsLocked;

  return (
    <section
      aria-label="Touch letter keyboard"
      className="shelf-card rounded-3xl p-3 sm:p-4"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="text-xs font-semibold text-ink-muted">
          {selectedCipher ? (
            selectedIsLocked ? (
              <span>
                Cipher <strong className="font-bold text-amber-honey">{selectedCipher}</strong> is
                confirmed as <strong className="font-bold text-ink">{selectedGuess}</strong> — tap
                another square to continue
              </span>
            ) : (
              <span>
                Assigning letter for cipher{' '}
                <strong className="rounded-md bg-terracotta-soft px-1.5 py-0.5 font-extrabold text-terracotta">
                  {selectedCipher}
                </strong>{' '}
                <span className="hidden sm:inline">(tap below or type on your keyboard)</span>
              </span>
            )
          ) : (
            <span>Tap any letter square above to begin decoding</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal-soft ring-1 ring-teal-deep/40" />
          <span>Already assigned</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {KEY_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="flex items-center justify-center gap-1 sm:gap-1.5"
          >
            {row.map((letter) => {
              const assignedCipher = usedPlainToCipher[letter];
              const isAssignedHere =
                Boolean(selectedCipher) && assignedCipher === selectedCipher;
              const isAssignedElsewhere =
                Boolean(assignedCipher) && assignedCipher !== selectedCipher;

              return (
                <button
                  key={letter}
                  type="button"
                  disabled={disabled}
                  onClick={() => onPressLetter(letter)}
                  aria-label={
                    assignedCipher
                      ? `${letter}, currently assigned to cipher ${assignedCipher}`
                      : `Assign letter ${letter}`
                  }
                  className={`relative flex h-[48px] flex-1 max-w-[56px] flex-col items-center justify-center rounded-xl border text-base font-extrabold transition active:scale-95 sm:h-[52px] sm:text-lg ${
                    disabled
                      ? 'cursor-not-allowed border-oak/60 bg-linen/70 text-ink-soft'
                      : isAssignedHere
                        ? 'border-terracotta bg-terracotta text-white shadow-xs'
                        : isAssignedElsewhere
                          ? 'border-teal-deep/30 bg-teal-soft/75 text-teal-deep hover:bg-teal-soft'
                          : 'border-oak bg-card text-ink shadow-2xs hover:border-oak-strong hover:bg-card-warm'
                  }`}
                >
                  <span className="leading-none">{letter}</span>
                  {assignedCipher && (
                    <span
                      className={`mt-0.5 text-[9px] font-bold leading-none ${
                        isAssignedHere ? 'text-white/90' : 'text-teal-deep/80'
                      }`}
                    >
                      ={assignedCipher}
                    </span>
                  )}
                </button>
              );
            })}

            {rowIdx === 2 && (
              <>
                <button
                  type="button"
                  disabled={!selectedCipher}
                  onClick={onBackspace}
                  aria-label="Clear selected letter"
                  title="Clear selected letter (Backspace)"
                  className="inline-flex h-[48px] min-w-[54px] items-center justify-center gap-1 rounded-xl border border-oak bg-linen px-2.5 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-95 disabled:opacity-45 sm:h-[52px] sm:min-w-[74px]"
                >
                  <Delete className="h-4 w-4" />
                  <span className="hidden sm:inline">Clear</span>
                </button>

                <button
                  type="button"
                  onClick={onJumpNextEmpty}
                  aria-label="Jump to next blank letter"
                  title="Jump to next blank letter (Tab)"
                  className="inline-flex h-[48px] min-w-[54px] items-center justify-center gap-1 rounded-xl border border-navy-deep/25 bg-navy-soft/80 px-2.5 text-xs font-bold text-navy-deep transition hover:bg-navy-soft active:scale-95 sm:h-[52px] sm:min-w-[76px]"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
