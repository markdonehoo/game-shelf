import { Sparkles } from 'lucide-react';

interface WordTileGridProps {
  words: string[];
  selectedWords: string[];
  shakingWords: string[];
  hintedWords: string[];
  disabled: boolean;
  onToggleWord: (word: string) => void;
}

function getWordSizeClass(word: string): string {
  const longestToken = Math.max(
    ...word.split(/\s+/).map((part) => part.length)
  );
  if (longestToken >= 13 || word.length >= 16) {
    return 'text-[11px] sm:text-xs leading-tight';
  }
  if (longestToken >= 10 || word.length >= 13) {
    return 'text-xs sm:text-sm leading-tight';
  }
  if (longestToken >= 8 || word.length >= 10) {
    return 'text-xs sm:text-[15px] leading-snug';
  }
  return 'text-sm sm:text-base leading-snug';
}

export function WordTileGrid({
  words,
  selectedWords,
  shakingWords,
  hintedWords,
  disabled,
  onToggleWord,
}: WordTileGridProps) {
  const selectedSet = new Set(selectedWords);
  const shakingSet = new Set(shakingWords);
  const hintedSet = new Set(hintedWords);

  return (
    <div
      role="group"
      aria-label="Remaining word tiles"
      className="grid grid-cols-4 gap-2 sm:gap-3"
    >
      {words.map((word) => {
        const isSelected = selectedSet.has(word);
        const isShaking = shakingSet.has(word);
        const isHinted = hintedSet.has(word);

        return (
          <button
            key={word}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            onClick={() => onToggleWord(word)}
            className={`relative flex min-h-[76px] sm:min-h-[88px] w-full select-none items-center justify-center rounded-2xl px-2 py-2.5 text-center font-extrabold tracking-wide transition-all duration-150 active:scale-[0.97] disabled:cursor-default ${
              isShaking ? 'animate-gentle-shake' : ''
            } ${
              isSelected
                ? 'bg-ink text-card shadow-md -translate-y-0.5 ring-2 ring-amber-glow'
                : isHinted
                  ? 'border-2 border-dashed border-amber-honey bg-amber-soft/90 text-ink shadow-xs hover:bg-amber-soft'
                  : 'border border-oak-strong/80 bg-card text-ink shadow-2xs hover:border-orchid/60 hover:bg-card-warm'
            }`}
          >
            {isHinted && (
              <span
                aria-hidden="true"
                className={`absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                  isSelected
                    ? 'bg-amber-glow text-ink'
                    : 'bg-amber-glow/75 text-ink'
                }`}
              >
                <Sparkles className="h-2.5 w-2.5" />
                Pair
              </span>
            )}
            <span
              className={`break-words [hyphens:none] ${getWordSizeClass(word)}`}
            >
              {word}
            </span>
          </button>
        );
      })}
    </div>
  );
}
