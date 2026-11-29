import { Lightbulb, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  buildLetterHintMatrix,
  orderHintCandidates,
  type WordHivePuzzle,
} from '../engine';

export type HintStage = 0 | 1 | 2 | 3;

interface GentleHintPanelProps {
  puzzle: WordHivePuzzle;
  remainingWords: string[];
  stage: HintStage;
  wordCursor: number;
  onAdvanceStage: () => void;
  onNextWord: () => void;
  onClose: () => void;
}

export function GentleHintPanel({
  puzzle,
  remainingWords,
  stage,
  wordCursor,
  onAdvanceStage,
  onNextWord,
  onClose,
}: GentleHintPanelProps) {
  if (stage === 0 || remainingWords.length === 0) return null;

  const matrix = buildLetterHintMatrix(remainingWords, puzzle.pangramSet);
  const ordered = orderHintCandidates(remainingWords, puzzle.pangramSet);
  const spotlightWord = ordered[wordCursor % ordered.length];
  const isSpotlightPangram = puzzle.pangramSet.has(spotlightWord);

  return (
    <div
      role="region"
      aria-label="Gentle Hint"
      className="animate-fade-up rounded-3xl border border-amber-honey/35 bg-amber-soft/65 p-4 shadow-xs sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-honey text-white">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">
              Gentle Hint · Step {stage} of 3
            </h3>
            <p className="text-xs text-ink-muted">
              {stage === 1 && 'Remaining starting letters & word lengths'}
              {stage === 2 && 'Spotlight on one unfound word'}
              {stage === 3 && 'Two-letter opening for this unfound word'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Hide hint"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-muted transition hover:bg-amber-honey/15 hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Stage 1: Starting letters & lengths overview */}
      {stage === 1 && (
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {matrix.map((row) => (
              <div
                key={row.letter}
                className="flex items-center gap-2.5 rounded-2xl border border-oak bg-card/90 px-3 py-2 text-sm"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-linen-deep font-bold uppercase text-ink">
                  {row.letter}
                </span>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-muted">
                  {row.lengths.map((item, idx) => (
                    <span
                      key={`${row.letter}-${item.length}-${idx}`}
                      className={`inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 ${
                        item.isPangram
                          ? 'bg-amber-soft font-bold text-amber-honey'
                          : 'bg-linen text-ink'
                      }`}
                    >
                      {item.length}
                      {item.isPangram && <span aria-label="pangram">★</span>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-ink-muted">
            Numbers show word lengths still waiting to be found (★ marks a pangram).
          </p>
        </div>
      )}

      {/* Stage 2 & 3: Single unfound word pattern */}
      {(stage === 2 || stage === 3) && spotlightWord && (
        <div className="rounded-2xl border border-oak bg-card/95 p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Unfound {spotlightWord.length}-letter word
            </span>
            {isSpotlightPangram && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-0.5 text-xs font-bold text-amber-honey">
                <Sparkles className="h-3.5 w-3.5" />
                Pangram!
              </span>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            aria-label={
              stage === 2
                ? `Starts with ${spotlightWord[0].toUpperCase()}, ${spotlightWord.length} letters`
                : `Starts with ${spotlightWord.slice(0, 2).toUpperCase()}, ${spotlightWord.length} letters`
            }
          >
            {spotlightWord.split('').map((ch, idx) => {
              const revealed = idx === 0 || (stage === 3 && idx === 1);
              return (
                <span
                  key={idx}
                  className={`flex h-10 w-9 items-center justify-center rounded-xl border text-lg font-extrabold uppercase ${
                    revealed
                      ? ch === puzzle.center
                        ? 'border-amber-honey bg-amber-honey text-white'
                        : 'border-teal-deep/35 bg-teal-soft text-teal-deep'
                      : 'border-oak bg-linen text-ink-soft'
                  }`}
                >
                  {revealed ? ch : '·'}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer actions */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAdvanceStage}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-honey px-4 py-2 text-xs font-bold text-white transition hover:bg-[#C27813] active:scale-[0.98]"
          >
            <Lightbulb className="h-4 w-4" />
            {stage === 1 && 'Nudge One Word'}
            {stage === 2 && 'Reveal 2nd Letter'}
            {stage === 3 && 'Back to Letter Overview'}
          </button>

          {(stage === 2 || stage === 3) && remainingWords.length > 1 && (
            <button
              type="button"
              onClick={onNextWord}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-oak bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-card-warm active:scale-[0.98]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Another Word
            </button>
          )}
        </div>

        <span className="text-xs font-medium text-ink-muted">
          {remainingWords.length} left in hive
        </span>
      </div>
    </div>
  );
}
