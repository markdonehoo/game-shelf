import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  autoCleanPeerNotes,
  computeGentleHint,
  computePeerUsedMasks,
  computeRuleConflicts,
  countPlacedDigits,
  createActiveGame,
  generateFreshPuzzle,
  getPuzzlesByDifficulty,
  isBoardSolved,
  parseGridString,
  toggleNoteBit,
} from './engine';
import {
  getTotalCompleted,
  loadSudokuState,
  saveSudokuState,
} from './storage';
import {
  DIFFICULTY_META,
  DIFFICULTY_ORDER,
  type ActiveSudokuGame,
  type InputMode,
  type SudokuDifficulty,
  type SudokuHint,
  type SudokuPuzzle,
  type SudokuStorageState,
} from './types';
import { SudokuBoard } from './components/SudokuBoard';
import { NumberPadPanel } from './components/NumberPadPanel';
import { PuzzleBrowserModal } from './components/PuzzleBrowserModal';

function pickInitialPuzzle(
  difficulty: SudokuDifficulty,
  completedIds: string[],
  nextSeed: number
): SudokuPuzzle {
  const completedSet = new Set(completedIds);
  const bundled = getPuzzlesByDifficulty(difficulty);
  const nextUnsolved = bundled.find((p) => !completedSet.has(p.id));
  if (nextUnsolved) return nextUnsolved;
  return generateFreshPuzzle(difficulty, nextSeed);
}

function findFirstEmptyCell(values: number[]): number {
  const idx = values.findIndex((v) => v === 0);
  return idx === -1 ? 40 : idx;
}

export function CozySudokuGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<SudokuStorageState>(() => {
    const loaded = loadSudokuState();
    if (loaded.activeGame) return loaded;
    const diff = loaded.preferences.lastDifficulty;
    const puzzle = pickInitialPuzzle(
      diff,
      loaded.completedIds,
      loaded.nextSeedByDifficulty[diff]
    );
    return {
      ...loaded,
      activeGame: createActiveGame(puzzle),
    };
  });

  const activeGame = store.activeGame!;
  const [selectedCell, setSelectedCell] = useState<number>(() =>
    findFirstEmptyCell(activeGame.values)
  );
  const [mode, setMode] = useState<InputMode>('pen');
  const [highlightedDigit, setHighlightedDigit] = useState<number | null>(null);
  const [activeHint, setActiveHint] = useState<SudokuHint | null>(null);
  const [showBrowser, setShowBrowser] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Persist to localStorage whenever store updates
  useEffect(() => {
    saveSudokuState(store);
  }, [store]);

  const givens = useMemo(
    () => parseGridString(activeGame.puzzle.givens),
    [activeGame.puzzle.givens]
  );

  const digitCounts = useMemo(
    () => countPlacedDigits(activeGame.values),
    [activeGame.values]
  );

  const ruleConflicts = useMemo(
    () => computeRuleConflicts(activeGame.values),
    [activeGame.values]
  );

  const peerUsedMasks = useMemo(
    () => computePeerUsedMasks(activeGame.values),
    [activeGame.values]
  );

  // Effective digit highlighted across the whole board (placed digits + pencil notes)
  const effectiveActiveDigit =
    activeGame.values[selectedCell] !== 0
      ? activeGame.values[selectedCell]
      : highlightedDigit;

  const updateActiveGame = useCallback(
    (updater: (prev: ActiveSudokuGame) => ActiveSudokuGame) => {
      setStore((prev) => {
        if (!prev.activeGame) return prev;
        const nextGame = updater(prev.activeGame);
        let completedIds = prev.completedIds;
        let completedByDifficulty = prev.completedByDifficulty;

        if (!prev.activeGame.isCompleted && nextGame.isCompleted) {
          const id = nextGame.puzzle.id;
          if (!completedIds.includes(id)) {
            completedIds = [...completedIds, id];
            const diff = nextGame.puzzle.difficulty;
            completedByDifficulty = {
              ...completedByDifficulty,
              [diff]: (completedByDifficulty[diff] ?? 0) + 1,
            };
          }
        }

        return {
          ...prev,
          activeGame: nextGame,
          completedIds,
          completedByDifficulty,
        };
      });
    },
    []
  );

  const startPuzzle = useCallback((puzzle: SudokuPuzzle) => {
    const fresh = createActiveGame(puzzle);
    setStore((prev) => ({
      ...prev,
      activeGame: fresh,
      nextSeedByDifficulty: puzzle.generated
        ? {
            ...prev.nextSeedByDifficulty,
            [puzzle.difficulty]: Math.max(
              prev.nextSeedByDifficulty[puzzle.difficulty],
              puzzle.number + 1
            ),
          }
        : prev.nextSeedByDifficulty,
      preferences: {
        ...prev.preferences,
        lastDifficulty: puzzle.difficulty,
      },
    }));
    setSelectedCell(findFirstEmptyCell(fresh.values));
    setHighlightedDigit(null);
    setActiveHint(null);
    setConfirmReset(false);
    setShowBrowser(false);
  }, []);

  const handleStartNextInDifficulty = useCallback(
    (difficulty: SudokuDifficulty) => {
      const completedSet = new Set(store.completedIds);
      const bundled = getPuzzlesByDifficulty(difficulty);
      const nextBundled = bundled.find(
        (p) => !completedSet.has(p.id) && p.id !== activeGame.puzzle.id
      );
      if (nextBundled) {
        startPuzzle(nextBundled);
        return;
      }
      const nextSeed = store.nextSeedByDifficulty[difficulty] ?? 17;
      const generated = generateFreshPuzzle(difficulty, nextSeed);
      startPuzzle(generated);
    },
    [
      activeGame.puzzle.id,
      startPuzzle,
      store.completedIds,
      store.nextSeedByDifficulty,
    ]
  );

  const handleGenerateFresh = useCallback(
    (difficulty: SudokuDifficulty) => {
      const nextSeed = store.nextSeedByDifficulty[difficulty] ?? 17;
      const generated = generateFreshPuzzle(difficulty, nextSeed);
      startPuzzle(generated);
    },
    [startPuzzle, store.nextSeedByDifficulty]
  );

  const handleSelectCell = useCallback(
    (index: number) => {
      setSelectedCell(index);
      const val = activeGame.values[index];
      setHighlightedDigit(val !== 0 ? val : null);
    },
    [activeGame.values]
  );

  const applyDigitInput = useCallback(
    (digit: number, effectiveMode: InputMode) => {
      if (activeGame.isCompleted) return;
      const idx = selectedCell;
      const isGiven = givens[idx] !== 0;

      if (isGiven) {
        // Tapping a number while on a given cell simply spotlights that digit
        setHighlightedDigit(digit);
        return;
      }

      if (effectiveMode === 'pencil') {
        if (activeGame.values[idx] !== 0) {
          // Don't accidentally overwrite a placed number when in Pencil mode
          setHighlightedDigit(digit);
          return;
        }
        setActiveHint(null);
        setHighlightedDigit(digit);
        updateActiveGame((prev) => {
          const nextNotes = [...prev.notes];
          nextNotes[idx] = toggleNoteBit(nextNotes[idx], digit);
          return {
            ...prev,
            notes: nextNotes,
            undoStack: [
              ...prev.undoStack,
              { values: [...prev.values], notes: [...prev.notes] },
            ],
          };
        });
        return;
      }

      // Pen mode: place (or toggle off if same digit already placed)
      setActiveHint(null);
      updateActiveGame((prev) => {
        const snapshot = {
          values: [...prev.values],
          notes: [...prev.notes],
        };
        const nextValues = [...prev.values];
        let nextNotes = [...prev.notes];

        if (nextValues[idx] === digit) {
          nextValues[idx] = 0;
        } else {
          nextValues[idx] = digit;
          if (store.preferences.autoCleanNotes) {
            nextNotes = autoCleanPeerNotes(nextNotes, idx, digit);
          } else {
            nextNotes[idx] = 0;
          }
        }

        const solved = isBoardSolved(nextValues, prev.puzzle.solution);
        return {
          ...prev,
          values: nextValues,
          notes: nextNotes,
          undoStack: [...prev.undoStack, snapshot],
          isCompleted: solved,
        };
      });
      setHighlightedDigit(digit);
    },
    [
      activeGame.isCompleted,
      activeGame.values,
      givens,
      selectedCell,
      store.preferences.autoCleanNotes,
      updateActiveGame,
    ]
  );

  const handleDigitPress = useCallback(
    (digit: number) => {
      applyDigitInput(digit, mode);
    },
    [applyDigitInput, mode]
  );

  const handleErase = useCallback(() => {
    if (activeGame.isCompleted) return;
    const idx = selectedCell;
    if (givens[idx] !== 0) return;
    if (activeGame.values[idx] === 0 && activeGame.notes[idx] === 0) return;

    setActiveHint(null);
    updateActiveGame((prev) => {
      const snapshot = {
        values: [...prev.values],
        notes: [...prev.notes],
      };
      const nextValues = [...prev.values];
      const nextNotes = [...prev.notes];
      if (nextValues[idx] !== 0) {
        nextValues[idx] = 0;
      } else {
        nextNotes[idx] = 0;
      }
      return {
        ...prev,
        values: nextValues,
        notes: nextNotes,
        undoStack: [...prev.undoStack, snapshot],
      };
    });
    setHighlightedDigit(null);
  }, [
    activeGame.isCompleted,
    activeGame.notes,
    activeGame.values,
    givens,
    selectedCell,
    updateActiveGame,
  ]);

  const handleUndo = useCallback(() => {
    if (activeGame.isCompleted || activeGame.undoStack.length === 0) return;
    setActiveHint(null);
    updateActiveGame((prev) => {
      if (prev.undoStack.length === 0) return prev;
      const last = prev.undoStack[prev.undoStack.length - 1];
      return {
        ...prev,
        values: last.values,
        notes: last.notes,
        undoStack: prev.undoStack.slice(0, -1),
      };
    });
  }, [activeGame.isCompleted, activeGame.undoStack.length, updateActiveGame]);

  const handleRequestHint = useCallback(() => {
    if (activeGame.isCompleted) return;
    const hint = computeGentleHint(
      activeGame.values,
      activeGame.puzzle.givens,
      activeGame.puzzle.solution
    );
    if (!hint) return;
    setActiveHint(hint);
    setSelectedCell(hint.cellIndex);
    if (hint.kind !== 'mistake') {
      setHighlightedDigit(hint.digit);
    }
  }, [
    activeGame.isCompleted,
    activeGame.puzzle.givens,
    activeGame.puzzle.solution,
    activeGame.values,
  ]);

  const handleApplyHint = useCallback(() => {
    if (!activeHint || activeGame.isCompleted) return;
    const { cellIndex, digit, isFix } = activeHint;

    updateActiveGame((prev) => {
      const snapshot = {
        values: [...prev.values],
        notes: [...prev.notes],
      };
      const nextValues = [...prev.values];
      let nextNotes = [...prev.notes];

      if (isFix) {
        nextValues[cellIndex] = 0;
      } else {
        nextValues[cellIndex] = digit;
        if (store.preferences.autoCleanNotes) {
          nextNotes = autoCleanPeerNotes(nextNotes, cellIndex, digit);
        } else {
          nextNotes[cellIndex] = 0;
        }
      }

      const solved = isBoardSolved(nextValues, prev.puzzle.solution);
      return {
        ...prev,
        values: nextValues,
        notes: nextNotes,
        undoStack: [...prev.undoStack, snapshot],
        hintsUsed: prev.hintsUsed + 1,
        isCompleted: solved,
      };
    });

    setSelectedCell(cellIndex);
    setHighlightedDigit(isFix ? null : digit);
    setActiveHint(null);
  }, [
    activeGame.isCompleted,
    activeHint,
    store.preferences.autoCleanNotes,
    updateActiveGame,
  ]);

  const handleResetPuzzle = useCallback(() => {
    const fresh = createActiveGame(activeGame.puzzle);
    setStore((prev) => ({
      ...prev,
      activeGame: fresh,
    }));
    setSelectedCell(findFirstEmptyCell(fresh.values));
    setHighlightedDigit(null);
    setActiveHint(null);
    setConfirmReset(false);
  }, [activeGame.puzzle]);

  const handleToggleAutoClean = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        autoCleanNotes: !prev.preferences.autoCleanNotes,
      },
    }));
  }, []);

  const handleToggleConflicts = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        highlightConflicts: !prev.preferences.highlightConflicts,
      },
    }));
  }, []);

  // Full physical keyboard support (1-9, Shift+1-9, Space/N, Arrows, Backspace, Z, H)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showBrowser) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.key === ' ' || e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setMode((prev) => (prev === 'pen' ? 'pencil' : 'pen'));
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        const digit = Number(e.key);
        const effMode: InputMode = e.shiftKey
          ? mode === 'pen'
            ? 'pencil'
            : 'pen'
          : mode;
        applyDigitInput(digit, effMode);
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }

      if (
        (e.key === 'z' || e.key === 'Z') &&
        (e.metaKey || e.ctrlKey || !e.altKey)
      ) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleRequestHint();
        return;
      }

      const row = Math.floor(selectedCell / 9);
      const col = selectedCell % 9;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleSelectCell(((row + 8) % 9) * 9 + col);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleSelectCell(((row + 1) % 9) * 9 + col);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectCell(row * 9 + ((col + 8) % 9));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectCell(row * 9 + ((col + 1) % 9));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    applyDigitInput,
    handleErase,
    handleRequestHint,
    handleSelectCell,
    handleUndo,
    mode,
    selectedCell,
    showBrowser,
  ]);

  const selectedIsGiven = givens[selectedCell] !== 0;
  const canErase =
    !selectedIsGiven &&
    (activeGame.values[selectedCell] !== 0 ||
      activeGame.notes[selectedCell] !== 0);

  const filledCount = activeGame.values.filter((v) => v !== 0).length;
  const totalCompleted = getTotalCompleted(store.completedByDifficulty);
  const currentDiff = activeGame.puzzle.difficulty;
  const diffMeta = DIFFICULTY_META[currentDiff];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      {/* Top Game Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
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
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                Cozy Sudoku
              </h2>
              <span className="rounded-full border border-indigo-ink/25 bg-indigo-ink-soft px-2.5 py-0.5 text-xs font-bold text-indigo-ink">
                {diffMeta.label} #{activeGame.puzzle.number}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              {filledCount}/81 squares filled · {totalCompleted} solved overall
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBrowser(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-indigo-ink/25 bg-indigo-ink-soft px-4 py-2 text-sm font-bold text-indigo-ink transition hover:bg-indigo-ink hover:text-white active:scale-[0.98]"
          >
            <BookOpen className="h-4 w-4" />
            <span>Puzzle Book</span>
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-coral/35 bg-coral-soft px-3 py-1.5">
              <span className="text-xs font-bold text-coral">Clear board?</span>
              <button
                type="button"
                onClick={handleResetPuzzle}
                className="min-h-[34px] rounded-xl bg-coral px-2.5 py-1 text-xs font-bold text-white hover:bg-coral-hover"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[34px] rounded-xl px-2 py-1 text-xs font-bold text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-semibold text-ink-muted transition hover:border-oak-strong hover:text-ink"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Difficulty Tier Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-oak bg-card/85 px-3 py-2 shadow-2xs">
        <div
          role="tablist"
          aria-label="Difficulty tiers"
          className="flex flex-wrap items-center gap-1.5"
        >
          {DIFFICULTY_ORDER.map((diff) => {
            const isCurrent = diff === currentDiff;
            const count = store.completedByDifficulty[diff] ?? 0;
            return (
              <button
                key={diff}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => {
                  if (diff !== currentDiff) {
                    handleStartNextInDifficulty(diff);
                  }
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  isCurrent
                    ? 'bg-indigo-ink text-white shadow-2xs'
                    : 'bg-linen/70 text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                <span>{DIFFICULTY_META[diff].label}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      isCurrent
                        ? 'bg-white/20 text-white'
                        : 'bg-card text-ink-soft'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleStartNextInDifficulty(currentDiff)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-oak bg-linen px-3.5 py-1.5 text-xs font-bold text-ink transition hover:border-indigo-ink/40 hover:bg-indigo-ink-soft/60 hover:text-indigo-ink"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>New {diffMeta.label} Grid</span>
        </button>
      </div>

      {/* Main Play Workspace: Board on Left, Best-in-Class Notes & Number Pad on Right */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left Column: Banners + 9x9 Board */}
        <div className="flex flex-col gap-4">
          {/* Completion Celebration Banner */}
          {activeGame.isCompleted && (
            <div
              role="status"
              className="animate-gentle-pop flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald/30 bg-emerald-soft/85 px-5 py-4 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald text-white shadow-xs">
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-serif text-xl font-bold text-ink">
                    Nicely solved!
                  </h3>
                  <p className="text-sm text-ink-muted">
                    {diffMeta.label} #{activeGame.puzzle.number} complete
                    {activeGame.hintsUsed === 0
                      ? ' with zero hints!'
                      : ` · ${activeGame.hintsUsed} gentle ${
                          activeGame.hintsUsed === 1 ? 'hint' : 'hints'
                        } used`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleStartNextInDifficulty(currentDiff)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-emerald px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-hover active:scale-[0.98]"
              >
                <span>Next {diffMeta.label} Puzzle</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Gentle Hint Explanation Card (explains WHY before offering to fill) */}
          {activeHint && !activeGame.isCompleted && (
            <div
              role="status"
              className="animate-fade-up rounded-3xl border border-amber-honey/45 bg-amber-soft/90 px-5 py-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-glow/75 text-ink">
                    <Lightbulb className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-honey">
                      Gentle Hint
                    </div>
                    <h3 className="font-serif text-lg font-bold text-ink">
                      {activeHint.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {activeHint.explanation}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveHint(null)}
                  aria-label="Dismiss hint"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-muted hover:bg-amber-glow/35 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5 pl-12">
                <button
                  type="button"
                  onClick={handleApplyHint}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-indigo-ink px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-ink-hover active:scale-[0.98]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {activeHint.isFix
                      ? 'Clear This Square'
                      : `Fill in ${activeHint.digit}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveHint(null)}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-amber-honey/40 bg-card px-4 py-2 text-xs font-bold text-ink transition hover:bg-linen"
                >
                  Got It — I&apos;ll Place It
                </button>
              </div>
            </div>
          )}

          {/* The 9x9 Sudoku Grid */}
          <SudokuBoard
            givens={givens}
            values={activeGame.values}
            notes={activeGame.notes}
            selectedCell={selectedCell}
            activeDigit={effectiveActiveDigit}
            mode={mode}
            highlightConflicts={store.preferences.highlightConflicts}
            ruleConflicts={ruleConflicts}
            peerUsedMasks={peerUsedMasks}
            activeHint={activeHint}
            isCompleted={activeGame.isCompleted}
            onSelectCell={handleSelectCell}
          />

          {/* Compact keyboard & touch tip bar */}
          <p className="mx-auto max-w-[540px] text-center text-xs text-ink-soft">
            Tip: Tap any placed digit to spotlight every matching number and pencil
            mark. On a keyboard, press <strong className="text-ink-muted">Space</strong> or{' '}
            <strong className="text-ink-muted">N</strong> to switch Pen &amp; Pencil,{' '}
            <strong className="text-ink-muted">Arrows</strong> to move, and{' '}
            <strong className="text-ink-muted">Backspace</strong> to erase.
          </p>
        </div>

        {/* Right Column: Pen/Pencil Toggle, Smart Number Pad, Actions & Helpers */}
        <NumberPadPanel
          mode={mode}
          onChangeMode={setMode}
          digitCounts={digitCounts}
          activeDigit={effectiveActiveDigit}
          selectedCellValue={activeGame.values[selectedCell]}
          selectedCellIsGiven={selectedIsGiven}
          selectedCellNotes={activeGame.notes[selectedCell]}
          canUndo={activeGame.undoStack.length > 0}
          canErase={canErase}
          autoCleanNotes={store.preferences.autoCleanNotes}
          highlightConflicts={store.preferences.highlightConflicts}
          isCompleted={activeGame.isCompleted}
          onDigitPress={handleDigitPress}
          onUndo={handleUndo}
          onErase={handleErase}
          onHint={handleRequestHint}
          onToggleAutoClean={handleToggleAutoClean}
          onToggleConflicts={handleToggleConflicts}
        />
      </div>

      {/* Puzzle Book Modal */}
      {showBrowser && (
        <PuzzleBrowserModal
          currentPuzzleId={activeGame.puzzle.id}
          initialDifficulty={currentDiff}
          completedIds={store.completedIds}
          completedByDifficulty={store.completedByDifficulty}
          onSelectPuzzle={startPuzzle}
          onGenerateFresh={handleGenerateFresh}
          onClose={() => setShowBrowser(false)}
        />
      )}
    </main>
  );
}
