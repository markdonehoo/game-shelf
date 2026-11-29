import { useState } from 'react';
import { Eye, EyeOff, Feather, PenLine } from 'lucide-react';
import type { StoryGenre, StoryLine } from '../types';

interface StorybookPageProps {
  title: string;
  genre?: StoryGenre;
  dateLabel?: string;
  players: string[];
  lines: StoryLine[];
  /** Staggered accordion paper-unfold reveal animation */
  animateUnfold?: boolean;
  /** Optional editable title handler (used on Grand Unfolding & archive editing) */
  onChangeTitle?: (nextTitle: string) => void;
}

export function StorybookPage({
  title,
  genre,
  dateLabel,
  players,
  lines,
  animateUnfold = false,
  onChangeTitle,
}: StorybookPageProps) {
  const [showAllAuthors, setShowAllAuthors] = useState(false);
  const [tappedLineId, setTappedLineId] = useState<string | null>(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  return (
    <article className="shelf-card relative overflow-hidden rounded-3xl border-2 border-[#D7C4AC] bg-[#FFFDF7]">
      {/* Warm bookbinding ribbon header */}
      <div className="h-2.5 w-full bg-gradient-to-r from-sepia via-[#B88454] to-sepia" />

      <div className="p-5 sm:p-8 lg:p-10">
        {/* Inner decorative parchment frame */}
        <div className="rounded-2xl border border-dashed border-[#D8C5AE] bg-[#FFFDF8] p-5 sm:p-8">
          {/* Storybook Meta + Author Toggle */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-oak/80 pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sepia">
              <Feather className="h-4 w-4" />
              <span>{genre ? `${genre} Tale` : 'Family Storybook'}</span>
              {dateLabel && (
                <>
                  <span className="text-oak-strong">·</span>
                  <span className="text-ink-soft">{dateLabel}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowAllAuthors((prev) => !prev)}
              aria-pressed={showAllAuthors}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                showAllAuthors
                  ? 'border-sepia bg-sepia-soft text-sepia'
                  : 'border-oak bg-linen text-ink-muted hover:border-oak-strong hover:text-ink'
              }`}
            >
              {showAllAuthors ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              <span>{showAllAuthors ? 'Authors Visible' : 'Show Authors'}</span>
            </button>
          </div>

          {/* Story Title (editable if onChangeTitle provided) */}
          <div className="mb-6 text-center">
            {onChangeTitle && isEditingTitle ? (
              <div className="mx-auto flex max-w-lg flex-col items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={title}
                  onChange={(e) => onChangeTitle(e.target.value)}
                  onBlur={() => setIsEditingTitle(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setIsEditingTitle(false);
                  }}
                  aria-label="Edit story title"
                  className="min-h-[48px] w-full rounded-2xl border-2 border-sepia bg-card px-4 text-center font-serif text-2xl font-bold text-ink focus:outline-none sm:text-3xl"
                />
                <span className="text-xs font-semibold text-ink-soft">
                  Press Enter or tap outside when finished
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                  {title || 'Our Unfolded Story'}
                </h2>
                {onChangeTitle && (
                  <button
                    type="button"
                    onClick={() => setIsEditingTitle(true)}
                    className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-sepia transition hover:bg-sepia-soft"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    <span>Rename Story Title</span>
                  </button>
                )}
              </div>
            )}

            <p className="mt-2 text-xs font-semibold text-ink-soft">
              Co-authored by {players.join(' · ')}
            </p>
          </div>

          {/* Woven Story Lines (Staggered Fold-Open Reveal) */}
          <div className="mx-auto flex max-w-2xl flex-col gap-3.5">
            {lines.map((line, idx) => {
              const isTapped = tappedLineId === line.id;
              return (
                <div
                  key={line.id}
                  onClick={() =>
                    setTappedLineId((prev) => (prev === line.id ? null : line.id))
                  }
                  style={
                    animateUnfold
                      ? { animationDelay: `${Math.min(idx * 130, 1400)}ms` }
                      : undefined
                  }
                  className={`group relative cursor-pointer rounded-2xl px-3.5 py-2.5 transition ${
                    animateUnfold ? 'fs-unfold-line' : ''
                  } ${
                    isTapped
                      ? 'bg-sepia-soft/75'
                      : 'hover:bg-linen/70'
                  }`}
                  title="Tap or hover to see who wrote this line"
                >
                  <p
                    className={`font-serif text-lg leading-relaxed text-ink sm:text-xl ${
                      idx === 0
                        ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-4xl first-letter:font-bold first-letter:leading-none first-letter:text-sepia'
                        : ''
                    }`}
                  >
                    {line.text}
                  </p>

                  {/* Subtle author pill on hover, tap, or when Show Authors is on */}
                  <div
                    className={`mt-1.5 flex items-center gap-2 transition-opacity ${
                      showAllAuthors || isTapped
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <span className="inline-flex items-center rounded-full border border-oak bg-card px-2.5 py-0.5 text-[11px] font-bold text-sepia">
                      {line.isOpening ? 'Opening Line' : `— ${line.author}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Classic Storybook Ending Ornament */}
          <div className="mt-7 flex flex-col items-center gap-1 border-t border-oak/75 pt-5 text-center">
            <span className="font-serif text-lg font-bold tracking-[0.25em] text-sepia/80">
              — THE END —
            </span>
            <span className="text-[11px] font-medium text-ink-soft">
              Tip: Tap or hover any paragraph above to see who wrote it
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
