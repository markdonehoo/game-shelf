import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Grid2x2,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Undo2,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  ALL_QUILT_PUZZLES,
  applyAutoCrossLines,
  computeQuiltHint,
  createEmptyProgress,
  findMistakeIndices,
  getQuiltPuzzleById,
  isQuiltSolved,
} from './engine';
import { loadQuiltState, saveQuiltState } from './storage';
import {
  SIZE_META,
  THEME_META,
  type CellMark,
  type QuiltBoardProgress,
  type QuiltPuzzle,
  type QuiltSize,
  type QuiltStorageState,
  type QuiltTool,
} from './types';
import { NonogramBoard } from './components/NonogramBoard';
import { QuiltGalleryModal } from './components/QuiltGalleryModal';
import { QuiltSquareArt } from './components/QuiltSquareArt';

export function QuiltGridGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<QuiltStorageState>(() => loadQuiltState());
  const [tool, setTool] = useState<QuiltTool>('fill');
  const [undoStack, setUndoStack] = useState<CellMark[][]>([]);
  const [mistakeIndices, setMistakeIndices] = useState<number[]>([]);
  const [hintCellIndex, setHintCellIndex] = useState<number | null>(null);
  const [statusToast, setStatusToast] = useState<{
    kind: 'info' | 'hint' | 'clean' | 'mistake';
    text: string;
  } | null>(null);
  const [modalTab, setModalTab] = useState<'gallery' | 'patterns' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveQuiltState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const puzzle: QuiltPuzzle = useMemo(
    () => getQuiltPuzzleById(store.activePuzzleId) ?? ALL_QUILT_PUZZLES[0],
    [store.activePuzzleId]
  );

  const progress: QuiltBoardProgress = useMemo(() => {
    const existing = store.inProgressById[puzzle.id];
    if (
      existing &&
      existing.puzzleId === puzzle.id &&
      existing.cells.length === puzzle.size * puzzle.size
    ) {
      return existing;
    }
    return createEmptyProgress(puzzle);
  }, [puzzle, store.inProgressById]);

  const updateProgress = useCallback(
    (
      targetPuzzle: QuiltPuzzle,
      updater: (prev: QuiltBoardProgress) => QuiltBoardProgress
    ) => {
      setStore((prev) => {
        const current =
          prev.inProgressById[targetPuzzle.id] ??
          createEmptyProgress(targetPuzzle);
        const next = updater(current);
        const completedIds =
          next.isCompleted && !prev.completedIds.includes(targetPuzzle.id)
            ? [...prev.completedIds, targetPuzzle.id]
            : prev.completedIds;

        return {
          ...prev,
          completedIds,
          inProgressById: {
            ...prev.inProgressById,
            [targetPuzzle.id]: next,
          },
        };
      });
    },
    []
  );

  const handleSelectPuzzle = useCallback((nextPuzzle: QuiltPuzzle) => {
    setStore((prev) => ({
      ...prev,
      activePuzzleId: nextPuzzle.id,
    }));
    setUndoStack([]);
    setMistakeIndices([]);
    setHintCellIndex(null);
    setStatusToast(null);
    setConfirmReset(false);
    setModalTab(null);
  }, []);

  const handleSwitchSize = useCallback(
    (size: QuiltSize) => {
      const completedSet = new Set(store.completedIds);
      const ofSize = ALL_QUILT_PUZZLES.filter((p) => p.size === size);
      const nextUnsolved =
        ofSize.find((p) => !completedSet.has(p.id)) ?? ofSize[0];
      if (nextUnsolved) {
        handleSelectPuzzle(nextUnsolved);
      }
    },
    [handleSelectPuzzle, store.completedIds]
  );

  const handleNextUnsolved = useCallback(() => {
    const completedSet = new Set(store.completedIds);
    const sameSize = ALL_QUILT_PUZZLES.filter((p) => p.size === puzzle.size);
    const nextInSize = sameSize.find(
      (p) => !completedSet.has(p.id) && p.id !== puzzle.id
    );
    if (nextInSize) {
      handleSelectPuzzle(nextInSize);
      return;
    }
    const anyUnsolved = ALL_QUILT_PUZZLES.find(
      (p) => !completedSet.has(p.id) && p.id !== puzzle.id
    );
    if (anyUnsolved) {
      handleSelectPuzzle(anyUnsolved);
      return;
    }
    const idx = ALL_QUILT_PUZZLES.findIndex((p) => p.id === puzzle.id);
    handleSelectPuzzle(ALL_QUILT_PUZZLES[(idx + 1) % ALL_QUILT_PUZZLES.length]);
  }, [handleSelectPuzzle, puzzle.id, puzzle.size, store.completedIds]);

  const handleBeginStroke = useCallback(() => {
    if (progress.isCompleted) return;
    setUndoStack((prev) => [...prev.slice(-79), [...progress.cells]]);
    setMistakeIndices([]);
    setHintCellIndex(null);
    setStatusToast(null);
  }, [progress.cells, progress.isCompleted]);

  const handlePaintCell = useCallback(
    (index: number, mark: CellMark) => {
      updateProgress(puzzle, (prev) => {
        if (prev.isCompleted) return prev;
        if (prev.cells[index] === mark) return prev;
        let nextCells = [...prev.cells];
        nextCells[index] = mark;

        if (store.autoCrossLines && mark === 1) {
          nextCells = applyAutoCrossLines(puzzle, nextCells);
        }

        const solved = isQuiltSolved(puzzle, nextCells);
        if (solved) {
          nextCells = nextCells.map((c) => (c === 0 ? 2 : c));
        }

        return {
          ...prev,
          cells: nextCells,
          isCompleted: solved,
        };
      });
    },
    [puzzle, store.autoCrossLines, updateProgress]
  );

  const handleUndo = useCallback(() => {
    if (progress.isCompleted || undoStack.length === 0) return;
    const previousCells = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setMistakeIndices([]);
    setHintCellIndex(null);
    setStatusToast(null);
    updateProgress(puzzle, (prev) => ({
      ...prev,
      cells: previousCells,
    }));
  }, [progress.isCompleted, puzzle, undoStack, updateProgress]);

  const handleCheckMistakes = useCallback(() => {
    if (progress.isCompleted) return;
    const mistakes = findMistakeIndices(puzzle, progress.cells);
    setMistakeIndices(mistakes);
    if (mistakes.length === 0) {
      setStatusToast({
        kind: 'clean',
        text: 'Spotless stitching! Every square marked so far is right on track.',
      });
    } else {
      setStatusToast({
        kind: 'mistake',
        text: `Found ${mistakes.length} ${
          mistakes.length === 1 ? 'square' : 'squares'
        } to revisit (highlighted in coral).`,
      });
    }
  }, [progress.cells, progress.isCompleted, puzzle]);

  const handleClearMistakes = useCallback(() => {
    if (mistakeIndices.length === 0 || progress.isCompleted) return;
    setUndoStack((prev) => [...prev.slice(-79), [...progress.cells]]);
    const badSet = new Set(mistakeIndices);
    updateProgress(puzzle, (prev) => ({
      ...prev,
      cells: prev.cells.map((c, idx) => (badSet.has(idx) ? 0 : c)),
    }));
    setMistakeIndices([]);
    setStatusToast({
      kind: 'clean',
      text: 'Cleared those slipped squares — fresh linen ready!',
    });
  }, [mistakeIndices, progress.cells, progress.isCompleted, puzzle, updateProgress]);

  const handleGentleHint = useCallback(() => {
    if (progress.isCompleted) return;
    const hint = computeQuiltHint(puzzle, progress.cells);
    if (!hint) return;

    const idx = hint.row * puzzle.size + hint.col;
    const mark: CellMark = hint.action === 'fill' ? 1 : 2;
    setUndoStack((prev) => [...prev.slice(-79), [...progress.cells]]);
    setMistakeIndices([]);

    updateProgress(puzzle, (prev) => {
      let nextCells = [...prev.cells];
      nextCells[idx] = mark;
      if (store.autoCrossLines && mark === 1) {
        nextCells = applyAutoCrossLines(puzzle, nextCells);
      }
      const solved = isQuiltSolved(puzzle, nextCells);
      if (solved) {
        nextCells = nextCells.map((c) => (c === 0 ? 2 : c));
      }
      return {
        ...prev,
        cells: nextCells,
        isCompleted: solved,
        hintsUsed: prev.hintsUsed + 1,
      };
    });

    setHintCellIndex(idx);
    setStatusToast({ kind: 'hint', text: hint.message });
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHintCellIndex(null);
    }, 2400);
  }, [
    progress.cells,
    progress.isCompleted,
    puzzle,
    store.autoCrossLines,
    updateProgress,
  ]);

  const handleResetPuzzle = useCallback(() => {
    setUndoStack([]);
    setMistakeIndices([]);
    setHintCellIndex(null);
    setStatusToast(null);
    setConfirmReset(false);
    updateProgress(puzzle, () => createEmptyProgress(puzzle));
  }, [puzzle, updateProgress]);

  const handleToggleAutoCross = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      autoCrossLines: !prev.autoCrossLines,
    }));
  }, []);

  // Keyboard shortcuts: Space/X swaps Fill & Mark-X, Z undoes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalTab) return;
      if (e.key === ' ' || e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        setTool((prev) => (prev === 'fill' ? 'cross' : 'fill'));
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, modalTab]);

  const isUnlockedBefore = store.completedIds.includes(puzzle.id);
  const showTitle = progress.isCompleted || isUnlockedBefore;
  const themeMeta = THEME_META[puzzle.theme];
  const sizeMeta = SIZE_META[puzzle.size];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Shelf</span>
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                Quilt Grid
              </h2>
              <span className="rounded-full border border-crimson/25 bg-crimson-soft px-2.5 py-0.5 text-xs font-bold text-crimson">
                {showTitle
                  ? puzzle.title
                  : `${themeMeta.shortLabel} #${puzzle.number}`}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              {sizeMeta.label} ({sizeMeta.badge}) · {store.completedIds.length}/
              {ALL_QUILT_PUZZLES.length} quilt squares unlocked
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setModalTab('gallery')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-crimson px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-crimson-hover active:scale-[0.98]"
          >
            <Grid2x2 className="h-4 w-4" />
            <span>
              Quilt Gallery ({store.completedIds.length}/
              {ALL_QUILT_PUZZLES.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setModalTab('patterns')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-crimson/25 bg-crimson-soft px-3.5 py-2 text-sm font-bold text-crimson transition hover:bg-crimson hover:text-white"
          >
            <BookOpen className="h-4 w-4" />
            <span>Patterns</span>
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-coral/35 bg-coral-soft px-3 py-1.5">
              <span className="text-xs font-bold text-coral">Clear square?</span>
              <button
                type="button"
                onClick={handleResetPuzzle}
                className="min-h-[34px] rounded-xl bg-coral px-2.5 py-1 text-xs font-bold text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[34px] rounded-xl px-2 py-1 text-xs font-bold text-ink-muted"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3 py-2 text-sm font-semibold text-ink-muted transition hover:border-oak-strong hover:text-ink"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Size Quick Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-oak bg-card/90 px-3 py-2 shadow-2xs">
        <div
          role="tablist"
          aria-label="Quilt square sizes"
          className="flex flex-wrap items-center gap-1.5"
        >
          {([5, 8, 10] as const).map((sz) => {
            const active = puzzle.size === sz;
            const totalOfSize = ALL_QUILT_PUZZLES.filter(
              (p) => p.size === sz
            ).length;
            const doneOfSize = ALL_QUILT_PUZZLES.filter(
              (p) => p.size === sz && store.completedIds.includes(p.id)
            ).length;
            return (
              <button
                key={sz}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  if (!active) handleSwitchSize(sz);
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-crimson text-white shadow-2xs'
                    : 'bg-linen/80 text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                <span>
                  {SIZE_META[sz].badge} {SIZE_META[sz].label}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-card text-ink-soft'
                  }`}
                >
                  {doneOfSize}/{totalOfSize}
                </span>
              </button>
            );
          })}
        </div>

        <span className="px-2 text-xs font-semibold text-ink-soft">
          Theme: <strong className="text-ink-muted">{themeMeta.label}</strong>
        </span>
      </div>

      {/* Main Play Workspace: Grid Left, Tactile Stitch Tools Right */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* Left Column: Completion Banner / Status Toast / Nonogram Board */}
        <div className="flex flex-col gap-4">
          {/* Solved Quilt Reveal Banner */}
          {progress.isCompleted && (
            <div
              role="status"
              className="animate-gentle-pop flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald/30 bg-emerald-soft/80 px-5 py-4 shadow-xs"
            >
              <div className="flex items-center gap-4">
                <div className="overflow-hidden rounded-2xl border-2 border-card shadow-sm">
                  <QuiltSquareArt puzzle={puzzle} className="h-16 w-16" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-emerald">
                    <Sparkles className="h-3.5 w-3.5" />
                    Quilt Square Unlocked!
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ink">
                    {puzzle.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {puzzle.caption}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalTab('gallery')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-emerald/35 bg-card px-4 py-2 text-xs font-bold text-emerald transition hover:bg-emerald-soft"
                >
                  <Grid2x2 className="h-4 w-4" />
                  <span>View Quilt</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextUnsolved}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-emerald px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-hover active:scale-[0.98]"
                >
                  <span>Next Square</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Friendly Feedback Toast (Mistakes / Gentle Hint) */}
          {statusToast && !progress.isCompleted && (
            <div
              role="status"
              className={`animate-fade-up flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xs ${
                statusToast.kind === 'mistake'
                  ? 'border-coral/40 bg-coral-soft text-coral'
                  : statusToast.kind === 'clean'
                    ? 'border-emerald/35 bg-emerald-soft text-emerald'
                    : 'border-amber-honey/45 bg-amber-soft/90 text-ink'
              }`}
            >
              <span>{statusToast.text}</span>
              <div className="flex items-center gap-2">
                {statusToast.kind === 'mistake' && mistakeIndices.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearMistakes}
                    className="rounded-xl bg-coral px-3 py-1.5 text-xs font-bold text-white hover:bg-coral-hover"
                  >
                    Clear Mistakes
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setStatusToast(null);
                    setMistakeIndices([]);
                  }}
                  aria-label="Dismiss message"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-ink/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Interactive Touch-and-Drag Nonogram Board */}
          <NonogramBoard
            puzzle={puzzle}
            cells={progress.cells}
            tool={tool}
            isCompleted={progress.isCompleted}
            mistakeIndices={mistakeIndices}
            hintCellIndex={hintCellIndex}
            onBeginStroke={handleBeginStroke}
            onPaintCell={handlePaintCell}
          />
        </div>

        {/* Right Column: Fill vs. Mark-X Toggle & Stress-Free Helpers */}
        <aside className="flex flex-col gap-4">
          {/* Big Tactile Fill vs. Mark-X Mode Switcher */}
          <div className="rounded-3xl border border-oak bg-card p-3.5 shadow-xs">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Stitch Tool
              </span>
              <span className="rounded-full border border-oak bg-linen px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                Space / X
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Fill square or Mark X tool"
              className="grid grid-cols-2 gap-2.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={tool === 'fill'}
                onClick={() => setTool('fill')}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2.5 text-sm font-bold transition active:scale-[0.97] ${
                  tool === 'fill'
                    ? 'bg-crimson text-white shadow-sm ring-2 ring-crimson/30'
                    : 'border border-oak bg-linen/70 text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-base">
                  <Square
                    className={`h-4 w-4 ${
                      tool === 'fill' ? 'fill-white text-white' : ''
                    }`}
                  />
                  Fill Square
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    tool === 'fill' ? 'text-white/85' : 'text-ink-soft'
                  }`}
                >
                  Tap or drag to stitch
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={tool === 'cross'}
                onClick={() => setTool('cross')}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2.5 text-sm font-bold transition active:scale-[0.97] ${
                  tool === 'cross'
                    ? 'border-2 border-dashed border-ink bg-card-warm text-ink shadow-sm ring-2 ring-oak-strong'
                    : 'border-2 border-dashed border-oak-strong/75 bg-card text-ink-muted hover:border-ink/40 hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-base">
                  <X className="h-4 w-4 stroke-[2.75]" />
                  Mark ✘
                </span>
                <span className="text-[11px] font-medium text-ink-soft">
                  Rule out blanks
                </span>
              </button>
            </div>
          </div>

          {/* Action Helpers: Undo, Check Mistakes, Gentle Hint */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0 || progress.isCompleted}
              className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Undo2 className="h-4 w-4 text-crimson" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={handleCheckMistakes}
              disabled={progress.isCompleted}
              className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShieldCheck className="h-4 w-4 text-teal-deep" />
              <span>Check</span>
            </button>

            <button
              type="button"
              onClick={handleGentleHint}
              disabled={progress.isCompleted}
              className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border border-amber-honey/45 bg-amber-soft/85 px-2 py-2 text-xs font-bold text-ink transition hover:bg-amber-soft active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Lightbulb className="h-4 w-4 text-amber-honey" />
              <span>Gentle Hint</span>
            </button>
          </div>

          {/* Auto-Cross Completed Lines Toggle */}
          <div className="rounded-3xl border border-oak bg-card p-3.5 shadow-xs">
            <button
              type="button"
              role="switch"
              aria-checked={store.autoCrossLines}
              onClick={handleToggleAutoCross}
              className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-2xl px-2 py-1 text-left transition hover:bg-linen/70"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" />
                <div>
                  <div className="text-sm font-bold text-ink">
                    Auto-Cross Finished Lines
                  </div>
                  <div className="text-xs text-ink-muted">
                    Fills remaining blanks with ✘ when a row or column is done
                  </div>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  store.autoCrossLines ? 'bg-crimson' : 'bg-oak-strong'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    store.autoCrossLines ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </div>

          {/* Cozy How-to-Play Note */}
          <div className="rounded-3xl border border-oak/75 bg-card-warm/75 p-4 text-xs leading-relaxed text-ink-muted">
            <p className="font-bold text-ink">How Quilt Grid Works</p>
            <p className="mt-1">
              Numbers beside each row and column tell you the lengths of
              consecutive stitched blocks in order, separated by at least one
              blank square. Swipe smoothly across rows to paint, and watch your
              finished pattern bloom into full quilt color!
            </p>
          </div>
        </aside>
      </div>

      {/* Quilt Gallery & Pattern Book Modal */}
      {modalTab && (
        <QuiltGalleryModal
          currentPuzzleId={puzzle.id}
          completedIds={store.completedIds}
          inProgressById={store.inProgressById}
          initialTab={modalTab}
          onSelectPuzzle={handleSelectPuzzle}
          onClose={() => setModalTab(null)}
        />
      )}
    </main>
  );
}
