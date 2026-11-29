import { useState } from 'react';
import { ArrowDownAZ, Clock3, Crown, Sparkles } from 'lucide-react';
import { scoreWord, type WordHivePuzzle } from '../engine';

interface FoundWordsPanelProps {
  puzzle: WordHivePuzzle;
  foundWords: string[];
  lastFoundWord: string | null;
}

export function FoundWordsPanel({
  puzzle,
  foundWords,
  lastFoundWord,
}: FoundWordsPanelProps) {
  const [sortBy, setSortBy] = useState<'recent' | 'alpha'>('recent');

  const foundPangramCount = foundWords.filter((w) => puzzle.pangramSet.has(w)).length;
  const totalPangrams = puzzle.pangrams.length;
  const isComplete = foundWords.length === puzzle.validWords.length;

  const displayedWords =
    sortBy === 'alpha'
      ? [...foundWords].sort((a, b) => a.localeCompare(b))
      : [...foundWords].reverse();

  return (
    <aside
      aria-label="Found words"
      className="shelf-card flex flex-col rounded-3xl p-5 sm:p-6 lg:h-full"
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-oak pb-3.5">
        <div>
          <h3 className="font-serif text-xl font-bold text-ink">
            Found Words
          </h3>
          <p className="mt-0.5 text-sm text-ink-muted">
            <strong className="font-bold text-ink">{foundWords.length}</strong> of{' '}
            {puzzle.validWords.length} words ·{' '}
            <span className="font-semibold text-amber-honey">
              {foundPangramCount}/{totalPangrams}{' '}
              {totalPangrams === 1 ? 'pangram' : 'pangrams'}
            </span>
          </p>
        </div>

        {/* Sort toggle */}
        <div
          className="inline-flex rounded-2xl border border-oak bg-linen p-1"
          role="group"
          aria-label="Sort found words"
        >
          <button
            type="button"
            onClick={() => setSortBy('recent')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              sortBy === 'recent'
                ? 'bg-card text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Clock3 className="h-3.5 w-3.5" />
            Recent
          </button>
          <button
            type="button"
            onClick={() => setSortBy('alpha')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              sortBy === 'alpha'
                ? 'bg-card text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <ArrowDownAZ className="h-3.5 w-3.5" />
            A–Z
          </button>
        </div>
      </div>

      {/* Completion banner */}
      {isComplete && (
        <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-amber-honey/35 bg-amber-soft px-4 py-3 text-sm font-bold text-ink">
          <Crown className="h-5 w-5 shrink-0 text-amber-honey" />
          <span>Queen Bee! You discovered every word in this hive.</span>
        </div>
      )}

      {/* Scrollable Words List */}
      {displayedWords.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-oak-strong/70 bg-linen/50 px-5 py-10 text-center">
          <p className="font-serif text-lg font-semibold text-ink">
            Your word notebook is open
          </p>
          <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
            Tap the honeycomb letters or type on your keyboard. Every word must be 4+
            letters and include{' '}
            <strong className="font-bold text-amber-honey">
              {puzzle.center.toUpperCase()}
            </strong>
            .
          </p>
        </div>
      ) : (
        <div className="cozy-scroll max-h-[300px] flex-1 overflow-y-auto pr-1 lg:max-h-[430px]">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {displayedWords.map((word) => {
              const isPangram = puzzle.pangramSet.has(word);
              const pts = scoreWord(word, puzzle.pangramSet);
              const isLatest = word === lastFoundWord;
              return (
                <li
                  key={word}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-sm transition ${
                    isLatest ? 'animate-gentle-pop' : ''
                  } ${
                    isPangram
                      ? 'border-amber-honey/55 bg-amber-soft font-bold text-ink shadow-xs'
                      : 'border-oak/85 bg-linen/70 font-semibold text-ink'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5 truncate capitalize">
                    {isPangram && (
                      <Sparkles
                        className="h-3.5 w-3.5 shrink-0 text-amber-honey"
                        aria-label="Pangram"
                      />
                    )}
                    <span className="truncate">{word}</span>
                  </span>
                  <span
                    className={`shrink-0 text-xs font-bold ${
                      isPangram ? 'text-amber-honey' : 'text-ink-soft'
                    }`}
                  >
                    +{pts}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
