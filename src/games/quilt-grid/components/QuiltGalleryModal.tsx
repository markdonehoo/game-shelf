import { useState } from 'react';
import { CheckCircle2, Grid2x2, Lock, X } from 'lucide-react';
import { ALL_QUILT_PUZZLES } from '../engine';
import {
  SIZE_META,
  THEME_META,
  THEME_ORDER,
  type QuiltBoardProgress,
  type QuiltPuzzle,
  type QuiltSize,
  type QuiltThemeId,
} from '../types';
import { QuiltSquareArt } from './QuiltSquareArt';

interface QuiltGalleryModalProps {
  currentPuzzleId: string;
  completedIds: string[];
  inProgressById: Record<string, QuiltBoardProgress>;
  initialTab?: 'gallery' | 'patterns';
  onSelectPuzzle: (puzzle: QuiltPuzzle) => void;
  onClose: () => void;
}

export function QuiltGalleryModal({
  currentPuzzleId,
  completedIds,
  inProgressById,
  initialTab = 'gallery',
  onSelectPuzzle,
  onClose,
}: QuiltGalleryModalProps) {
  const [view, setView] = useState<'gallery' | 'patterns'>(initialTab);
  const [themeFilter, setThemeFilter] = useState<QuiltThemeId | 'all'>('all');
  const [sizeFilter, setSizeFilter] = useState<QuiltSize | 'all'>('all');

  const completedSet = new Set(completedIds);

  const filtered = ALL_QUILT_PUZZLES.filter((p) => {
    if (themeFilter !== 'all' && p.theme !== themeFilter) return false;
    if (sizeFilter !== 'all' && p.size !== sizeFilter) return false;
    return true;
  });

  const unlockedPuzzles = ALL_QUILT_PUZZLES.filter((p) =>
    completedSet.has(p.id)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Quilt Gallery and Pattern Book"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-oak bg-crimson-soft/55 px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              Quilt Gallery &amp; Pattern Book
            </h2>
            <p className="text-sm text-ink-muted">
              {completedIds.length} of {ALL_QUILT_PUZZLES.length} heirloom quilt
              squares unlocked and stitched together.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted transition hover:bg-linen hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs: Stitched Quilt Gallery vs. Pattern Book */}
        <div className="flex items-center justify-between gap-3 border-b border-oak bg-linen/70 px-6 py-3">
          <div className="inline-flex rounded-2xl border border-oak bg-card p-1">
            <button
              type="button"
              onClick={() => setView('gallery')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold transition ${
                view === 'gallery'
                  ? 'bg-crimson text-white shadow-2xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5" />
              <span>Quilt Gallery ({unlockedPuzzles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setView('patterns')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold transition ${
                view === 'patterns'
                  ? 'bg-crimson text-white shadow-2xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <span>Pattern Book ({ALL_QUILT_PUZZLES.length})</span>
            </button>
          </div>
        </div>

        <div className="cozy-scroll flex-1 overflow-y-auto px-6 py-5">
          {view === 'gallery' ? (
            <div>
              {unlockedPuzzles.length === 0 ? (
                <div className="mb-5 rounded-3xl border border-dashed border-crimson/35 bg-crimson-soft/35 px-6 py-8 text-center">
                  <h3 className="font-serif text-xl font-bold text-ink">
                    Your Quilt Blanket Awaits Its First Stitch!
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
                    Every puzzle you complete blooms into a colorful pixel-art
                    square and gets stitched right into this heirloom quilt. Tap
                    any square below to begin!
                  </p>
                </div>
              ) : (
                <p className="mb-4 text-xs font-semibold text-ink-muted">
                  Tap any unlocked quilt square to admire or replay it, or tap a
                  blank linen patch to stitch it next.
                </p>
              )}

              {/* Stitched Heirloom Quilt Grid (all 36 squares sewn together!) */}
              <div className="rounded-3xl border-4 border-dashed border-crimson/35 bg-[#EFE6D6] p-3 shadow-inner sm:p-4">
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {ALL_QUILT_PUZZLES.map((p) => {
                    const unlocked = completedSet.has(p.id);
                    const isCurrent = p.id === currentPuzzleId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectPuzzle(p)}
                        title={
                          unlocked
                            ? `${p.title} (${SIZE_META[p.size].badge})`
                            : `Locked ${SIZE_META[p.size].badge} — ${THEME_META[p.theme].shortLabel}`
                        }
                        className={`group relative aspect-square overflow-hidden rounded-lg border-2 transition hover:scale-[1.03] active:scale-[0.98] ${
                          isCurrent
                            ? 'border-crimson ring-2 ring-crimson/35'
                            : unlocked
                              ? 'border-card shadow-xs'
                              : 'border-dashed border-oak-strong bg-card/75 hover:border-crimson/55'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <QuiltSquareArt
                              puzzle={p}
                              className="h-full w-full"
                            />
                            <span className="absolute inset-x-0 bottom-0 bg-ink/65 px-1 py-0.5 text-center text-[9px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                              {p.title}
                            </span>
                          </>
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-1 text-center">
                            <Lock className="h-3.5 w-3.5 text-ink-soft/60" />
                            <span className="text-[10px] font-extrabold text-ink-muted">
                              {SIZE_META[p.size].badge}
                            </span>
                            <span className="truncate text-[9px] font-semibold text-ink-soft">
                              {THEME_META[p.theme].shortLabel}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setThemeFilter('all')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      themeFilter === 'all'
                        ? 'bg-crimson text-white'
                        : 'border border-oak bg-linen text-ink-muted hover:text-ink'
                    }`}
                  >
                    All Themes
                  </button>
                  {THEME_ORDER.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setThemeFilter(t)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        themeFilter === t
                          ? 'bg-crimson text-white'
                          : 'border border-oak bg-linen text-ink-muted hover:text-ink'
                      }`}
                    >
                      {THEME_META[t].shortLabel}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {(['all', 5, 8, 10] as const).map((sz) => (
                    <button
                      key={String(sz)}
                      type="button"
                      onClick={() => setSizeFilter(sz)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                        sizeFilter === sz
                          ? 'bg-ink text-white'
                          : 'border border-oak bg-card text-ink-muted hover:text-ink'
                      }`}
                    >
                      {sz === 'all' ? 'All Sizes' : `${sz}×${sz}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pattern Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filtered.map((p) => {
                  const unlocked = completedSet.has(p.id);
                  const isCurrent = p.id === currentPuzzleId;
                  const prog = inProgressById[p.id];
                  const started = Boolean(
                    prog && !prog.isCompleted && prog.cells.some((c) => c !== 0)
                  );

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPuzzle(p)}
                      className={`flex items-center gap-3.5 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                        isCurrent
                          ? 'border-crimson bg-crimson-soft/65 ring-2 ring-crimson/25'
                          : unlocked
                            ? 'border-emerald/35 bg-emerald-soft/45 hover:border-emerald/60'
                            : 'border-oak bg-card hover:border-crimson/45 hover:bg-card-warm'
                      }`}
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-oak bg-linen">
                        {unlocked ? (
                          <QuiltSquareArt puzzle={p} className="h-full w-full" />
                        ) : (
                          <span className="font-serif text-sm font-bold text-ink-muted">
                            {p.size}×{p.size}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-serif text-base font-bold text-ink">
                            {unlocked ? p.title : `Pattern #${p.number}`}
                          </span>
                          {unlocked && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" />
                          )}
                        </div>
                        <div className="text-xs font-semibold text-ink-muted">
                          {THEME_META[p.theme].shortLabel} ·{' '}
                          {SIZE_META[p.size].label} ({SIZE_META[p.size].badge})
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold text-ink-soft">
                          {unlocked
                            ? 'Unlocked in Quilt Gallery'
                            : started
                              ? 'In progress — tap to resume'
                              : 'Ready to stitch'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
