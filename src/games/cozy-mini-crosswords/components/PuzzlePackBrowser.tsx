import { ArrowRight, CheckCircle2, Clock, Coffee, Grid3x3 } from 'lucide-react';
import {
  CROSSWORD_THEMES,
  MINI_CROSSWORDS,
  THEME_LABEL_MAP,
  getNextUnsolvedPuzzle,
  getPuzzlesByTheme,
} from '../engine';
import type {
  CrosswordThemeId,
  MiniCrosswordPuzzle,
  SavedCrosswordProgress,
} from '../types';

interface PuzzlePackBrowserProps {
  selectedTheme: CrosswordThemeId;
  progressByPuzzle: Record<string, SavedCrosswordProgress>;
  onSelectTheme: (theme: CrosswordThemeId) => void;
  onOpenPuzzle: (puzzle: MiniCrosswordPuzzle) => void;
}

export function PuzzlePackBrowser({
  selectedTheme,
  progressByPuzzle,
  onSelectTheme,
  onOpenPuzzle,
}: PuzzlePackBrowserProps) {
  const completedIds = new Set(
    Object.entries(progressByPuzzle)
      .filter(([, p]) => p.completed)
      .map(([id]) => id)
  );

  const visiblePuzzles = getPuzzlesByTheme(selectedTheme);
  const nextUnsolved =
    getNextUnsolvedPuzzle(completedIds, selectedTheme) ?? MINI_CROSSWORDS[0];

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-5xl flex-col gap-6">
      {/* Warm Pack Hero */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-slate-ink" />
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-widest text-slate-ink">
              Zero Timers · 5×5 Quick Cup &amp; 7×7 Afternoon Grids
            </p>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Cozy Mini Crosswords
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
              36 bite-sized, strictly validated crosswords with warm, approachable clues—zero
              obscure crosswordese, zero rush, and every puzzle saved offline right here.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
            <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-ink/25 bg-slate-ink-soft px-4 py-2 text-sm font-bold text-slate-ink">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {completedIds.size} / {MINI_CROSSWORDS.length} Solved
              </span>
            </span>

            <button
              type="button"
              onClick={() => onOpenPuzzle(nextUnsolved)}
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-slate-ink px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-slate-ink-hover active:scale-[0.98]"
            >
              <Coffee className="h-5 w-5" />
              <span>Play Mini #{nextUnsolved.puzzleNumber}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Theme Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {CROSSWORD_THEMES.map((theme) => {
          const active = selectedTheme === theme.id;
          const solvedInTheme = getPuzzlesByTheme(theme.id).filter((p) =>
            completedIds.has(p.id)
          ).length;

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              aria-pressed={active}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-bold transition active:scale-95 sm:text-sm ${
                active
                  ? 'border-slate-ink bg-slate-ink text-white shadow-2xs'
                  : 'border-oak bg-card text-ink-muted hover:border-oak-strong hover:text-ink'
              }`}
            >
              <span>{theme.shortLabel}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  active ? 'bg-white/20 text-white' : 'bg-linen-deep text-ink-muted'
                }`}
              >
                {solvedInTheme}/{theme.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Puzzle Grid Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visiblePuzzles.map((puzzle) => {
          const prog = progressByPuzzle[puzzle.id];
          const isDone = Boolean(prog?.completed);
          const hasLetters =
            !isDone && prog && Object.keys(prog.letters ?? {}).length > 0;

          return (
            <button
              key={puzzle.id}
              type="button"
              onClick={() => onOpenPuzzle(puzzle)}
              className={`shelf-card shelf-card-interactive flex flex-col justify-between rounded-3xl p-5 text-left ${
                isDone ? 'border-teal-deep/35' : ''
              }`}
            >
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-ink/20 bg-slate-ink-soft px-2.5 py-0.5 text-[11px] font-extrabold text-slate-ink">
                    <Grid3x3 className="h-3 w-3" />
                    {puzzle.sizeLabel}
                  </span>

                  {isDone ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-teal-deep/25 bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-teal-deep">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Solved
                    </span>
                  ) : hasLetters ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/30 bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-amber-honey">
                      <Clock className="h-3.5 w-3.5" />
                      In Progress
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-ink-soft">
                      #{puzzle.puzzleNumber}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-lg font-bold text-ink">
                  {puzzle.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-ink-muted">
                  {THEME_LABEL_MAP[puzzle.theme]} · {puzzle.across.length} Across,{' '}
                  {puzzle.down.length} Down
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-oak/75 pt-3 text-xs font-bold text-slate-ink">
                <span>
                  {isDone ? 'Review Grid' : hasLetters ? 'Continue Mini' : 'Open Mini'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
