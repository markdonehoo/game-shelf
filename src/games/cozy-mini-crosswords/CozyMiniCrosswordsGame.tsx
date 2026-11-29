import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  FastForward,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  MINI_CROSSWORDS,
  THEME_LABEL_MAP,
  cellKey,
  findClueForCell,
  getClueCells,
  getFirstWhiteCell,
  getNextCellAfterInput,
  getNextUnsolvedPuzzle,
  getPrevCellInWord,
  getPuzzleById,
  isCrosswordSolved,
  stepToAdjacentClue,
} from './engine';
import { loadCrosswordState, saveCrosswordState } from './storage';
import type {
  CellCoord,
  CrosswordClue,
  CrosswordDirection,
  CrosswordPersistedState,
  MiniCrosswordPuzzle,
} from './types';
import { CrosswordGrid } from './components/CrosswordGrid';
import { CrosswordKeyboard } from './components/CrosswordKeyboard';
import { PuzzlePackBrowser } from './components/PuzzlePackBrowser';

export function CozyMiniCrosswordsGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<CrosswordPersistedState>(() =>
    loadCrosswordState()
  );
  const [view, setView] = useState<'browser' | 'play'>('browser');
  const [activePuzzleId, setActivePuzzleId] = useState<string>(
    () => persisted.activePuzzleId ?? MINI_CROSSWORDS[0].id
  );
  const [activeCell, setActiveCell] = useState<CellCoord>({ row: 0, col: 0 });
  const [direction, setDirection] = useState<CrosswordDirection>('across');
  const [checkedStatus, setCheckedStatus] = useState<
    Record<string, 'correct' | 'wrong'>
  >({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [helperNote, setHelperNote] = useState<{
    tone: 'good' | 'warn' | 'info';
    text: string;
  } | null>(null);

  const updatePersisted = useCallback(
    (updater: (prev: CrosswordPersistedState) => CrosswordPersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveCrosswordState(next);
        return next;
      });
    },
    []
  );

  const puzzle: MiniCrosswordPuzzle = useMemo(
    () => getPuzzleById(activePuzzleId) ?? MINI_CROSSWORDS[0],
    [activePuzzleId]
  );

  const saved = persisted.progressByPuzzle[puzzle.id];
  const letters = saved?.letters ?? {};
  const revealedCells = useMemo(
    () => new Set(saved?.revealedCells ?? []),
    [saved?.revealedCells]
  );
  const isSolved = Boolean(saved?.completed) || isCrosswordSolved(puzzle, letters);

  const completedIds = useMemo(
    () =>
      new Set(
        Object.entries(persisted.progressByPuzzle)
          .filter(([, p]) => p.completed)
          .map(([id]) => id)
      ),
    [persisted.progressByPuzzle]
  );

  // Determine the active clue cleanly (falling back to opposite direction if needed)
  const resolvedClueInfo = useMemo(() => {
    const primary = findClueForCell(puzzle, activeCell.row, activeCell.col, direction);
    if (primary) return { clue: primary, dir: direction };
    const altDir: CrosswordDirection = direction === 'across' ? 'down' : 'across';
    const alt = findClueForCell(puzzle, activeCell.row, activeCell.col, altDir);
    return { clue: alt ?? puzzle.across[0] ?? null, dir: alt ? altDir : 'across' };
  }, [puzzle, activeCell, direction]);

  const activeClue = resolvedClueInfo.clue;
  const effectiveDir = resolvedClueInfo.dir;

  const openPuzzle = useCallback(
    (target: MiniCrosswordPuzzle) => {
      const startCell = getFirstWhiteCell(target);
      const startHasAcross = Boolean(
        findClueForCell(target, startCell.row, startCell.col, 'across')
      );
      setActivePuzzleId(target.id);
      setActiveCell(startCell);
      setDirection(startHasAcross ? 'across' : 'down');
      setCheckedStatus({});
      setConfirmReset(false);
      setHelperNote(null);
      setView('play');
      updatePersisted((prev) => ({ ...prev, activePuzzleId: target.id }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updatePersisted]
  );

  const saveLetters = useCallback(
    (nextLetters: Record<string, string>, nextRevealed?: string[]) => {
      const solvedNow = isCrosswordSolved(puzzle, nextLetters);
      updatePersisted((prev) => {
        const existing = prev.progressByPuzzle[puzzle.id] ?? {
          letters: {},
          revealedCells: [],
          completed: false,
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          activePuzzleId: puzzle.id,
          progressByPuzzle: {
            ...prev.progressByPuzzle,
            [puzzle.id]: {
              letters: nextLetters,
              revealedCells: nextRevealed ?? existing.revealedCells,
              completed: existing.completed || solvedNow,
              completedAt:
                existing.completedAt ?? (solvedNow ? Date.now() : undefined),
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [puzzle, updatePersisted]
  );

  const handleTapCell = (row: number, col: number) => {
    if (puzzle.grid[row][col] === '#') return;

    if (activeCell.row === row && activeCell.col === col) {
      // Tapping active cell again toggles Across <-> Down if both exist
      const altDir: CrosswordDirection =
        effectiveDir === 'across' ? 'down' : 'across';
      if (findClueForCell(puzzle, row, col, altDir)) {
        setDirection(altDir);
      }
    } else {
      setActiveCell({ row, col });
      if (!findClueForCell(puzzle, row, col, direction)) {
        const altDir: CrosswordDirection =
          direction === 'across' ? 'down' : 'across';
        if (findClueForCell(puzzle, row, col, altDir)) {
          setDirection(altDir);
        }
      }
    }
  };

  const handleSelectClue = (clue: CrosswordClue, dir: CrosswordDirection) => {
    setDirection(dir);
    const cells = getClueCells(clue, dir);
    const firstEmpty = cells.find((c) => !letters[cellKey(c.row, c.col)]);
    setActiveCell(firstEmpty ?? cells[0]);
  };

  const handleStepClue = useCallback(
    (delta: 1 | -1) => {
      const next = stepToAdjacentClue(puzzle, activeClue, effectiveDir, delta);
      setDirection(next.direction);
      const cells = getClueCells(next.clue, next.direction);
      const firstEmpty = cells.find((c) => !letters[cellKey(c.row, c.col)]);
      setActiveCell(firstEmpty ?? cells[0]);
    },
    [puzzle, activeClue, effectiveDir, letters]
  );

  const handleToggleDirection = useCallback(() => {
    const altDir: CrosswordDirection =
      effectiveDir === 'across' ? 'down' : 'across';
    if (findClueForCell(puzzle, activeCell.row, activeCell.col, altDir)) {
      setDirection(altDir);
    }
  }, [puzzle, activeCell, effectiveDir]);

  const handleInputLetter = useCallback(
    (rawLetter: string) => {
      if (isSolved) return;
      const upper = rawLetter.toUpperCase();
      if (upper < 'A' || upper > 'Z') return;

      const key = cellKey(activeCell.row, activeCell.col);
      const nextLetters = { ...letters, [key]: upper };

      setCheckedStatus((prev) => {
        if (!(key in prev)) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      setHelperNote(null);
      saveLetters(nextLetters);

      if (activeClue && !isCrosswordSolved(puzzle, nextLetters)) {
        const nextCell = getNextCellAfterInput(
          puzzle,
          activeClue,
          effectiveDir,
          activeCell,
          nextLetters,
          persisted.autoSkipFilled
        );
        setActiveCell(nextCell);
      }
    },
    [
      isSolved,
      activeCell,
      letters,
      saveLetters,
      activeClue,
      puzzle,
      effectiveDir,
      persisted.autoSkipFilled,
    ]
  );

  const handleBackspace = useCallback(() => {
    if (isSolved) return;
    const key = cellKey(activeCell.row, activeCell.col);

    if (letters[key]) {
      const nextLetters = { ...letters };
      delete nextLetters[key];
      setCheckedStatus((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      saveLetters(nextLetters);
    } else if (activeClue) {
      const prevCell = getPrevCellInWord(activeClue, effectiveDir, activeCell);
      if (prevCell.row !== activeCell.row || prevCell.col !== activeCell.col) {
        const prevKey = cellKey(prevCell.row, prevCell.col);
        setActiveCell(prevCell);
        if (letters[prevKey]) {
          const nextLetters = { ...letters };
          delete nextLetters[prevKey];
          setCheckedStatus((prev) => {
            const copy = { ...prev };
            delete copy[prevKey];
            return copy;
          });
          saveLetters(nextLetters);
        }
      }
    }
  }, [isSolved, activeCell, letters, activeClue, effectiveDir, saveLetters]);

  const moveByArrow = useCallback(
    (dr: number, dc: number) => {
      const targetDir: CrosswordDirection = dc !== 0 ? 'across' : 'down';
      let r = activeCell.row + dr;
      let c = activeCell.col + dc;
      while (r >= 0 && r < puzzle.size && c >= 0 && c < puzzle.size) {
        if (puzzle.grid[r][c] !== '#') {
          setActiveCell({ row: r, col: c });
          if (findClueForCell(puzzle, r, c, targetDir)) {
            setDirection(targetDir);
          }
          return;
        }
        r += dr;
        c += dc;
      }
    },
    [activeCell, puzzle]
  );

  // Physical keyboard support
  useEffect(() => {
    if (view !== 'play' || isSolved) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleInputLetter(e.key.toUpperCase());
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveByArrow(0, 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveByArrow(0, -1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveByArrow(1, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveByArrow(-1, 0);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleToggleDirection();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        handleStepClue(e.shiftKey ? -1 : 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    view,
    isSolved,
    handleInputLetter,
    handleBackspace,
    moveByArrow,
    handleToggleDirection,
    handleStepClue,
  ]);

  const handleCheckLetter = () => {
    const key = cellKey(activeCell.row, activeCell.col);
    const val = letters[key];
    if (!val) {
      setHelperNote({
        tone: 'info',
        text: 'Type a letter into the highlighted square first to check it!',
      });
      return;
    }
    const target = puzzle.grid[activeCell.row][activeCell.col];
    const ok = val === target;
    setCheckedStatus((prev) => ({ ...prev, [key]: ok ? 'correct' : 'wrong' }));
    setHelperNote({
      tone: ok ? 'good' : 'warn',
      text: ok
        ? `Spot on! “${val}” belongs right in that square.`
        : `Not quite “${val}” — give that square another look!`,
    });
  };

  const handleCheckWord = () => {
    if (!activeClue) return;
    const cells = getClueCells(activeClue, effectiveDir);
    const filled = cells.filter((c) => Boolean(letters[cellKey(c.row, c.col)]));
    if (filled.length === 0) {
      setHelperNote({
        tone: 'info',
        text: 'Fill in a few letters in this word first, then tap Check Word!',
      });
      return;
    }
    let wrongCount = 0;
    const nextStatus = { ...checkedStatus };
    for (const c of filled) {
      const k = cellKey(c.row, c.col);
      const ok = letters[k] === puzzle.grid[c.row][c.col];
      nextStatus[k] = ok ? 'correct' : 'wrong';
      if (!ok) wrongCount++;
    }
    setCheckedStatus(nextStatus);
    setHelperNote({
      tone: wrongCount === 0 ? 'good' : 'warn',
      text:
        wrongCount === 0
          ? `Looking great! Every letter you’ve entered in ${activeClue.number}-${effectiveDir === 'across' ? 'Across' : 'Down'} is right.`
          : `${wrongCount} ${wrongCount === 1 ? 'letter' : 'letters'} in this word ${wrongCount === 1 ? 'needs' : 'need'} another look (underlined in coral).`,
    });
  };

  const handleRevealLetter = () => {
    if (isSolved) return;
    const key = cellKey(activeCell.row, activeCell.col);
    const answerLetter = puzzle.grid[activeCell.row][activeCell.col];
    if (answerLetter === '#') return;

    const nextLetters = { ...letters, [key]: answerLetter };
    const nextRevealed = revealedCells.has(key)
      ? Array.from(revealedCells)
      : [...Array.from(revealedCells), key];

    setCheckedStatus((prev) => ({ ...prev, [key]: 'correct' }));
    setHelperNote({
      tone: 'good',
      text: `Revealed letter “${answerLetter}” in the active square.`,
    });
    saveLetters(nextLetters, nextRevealed);

    if (activeClue && !isCrosswordSolved(puzzle, nextLetters)) {
      const nextCell = getNextCellAfterInput(
        puzzle,
        activeClue,
        effectiveDir,
        activeCell,
        nextLetters,
        persisted.autoSkipFilled
      );
      setActiveCell(nextCell);
    }
  };

  const handleResetPuzzle = () => {
    setCheckedStatus({});
    setHelperNote(null);
    setConfirmReset(false);
    setActiveCell(getFirstWhiteCell(puzzle));
    updatePersisted((prev) => {
      const nextMap = { ...prev.progressByPuzzle };
      delete nextMap[puzzle.id];
      return {
        ...prev,
        progressByPuzzle: nextMap,
      };
    });
  };

  const nextUnsolved = useMemo(
    () => getNextUnsolvedPuzzle(completedIds, persisted.selectedTheme, puzzle.id),
    [completedIds, persisted.selectedTheme, puzzle.id]
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {view === 'browser' ? (
        <PuzzlePackBrowser
          selectedTheme={persisted.selectedTheme}
          progressByPuzzle={persisted.progressByPuzzle}
          onSelectTheme={(selectedTheme) =>
            updatePersisted((prev) => ({ ...prev, selectedTheme }))
          }
          onOpenPuzzle={openPuzzle}
        />
      ) : (
        <div className="animate-fade-up flex flex-col gap-5">
          {/* Top Puzzle Header & Stress-Free Helpers */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setView('browser')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
              >
                <ArrowLeft className="h-4 w-4 text-slate-ink" />
                <span>All 36 Minis</span>
              </button>

              <div>
                <h2 className="font-serif text-xl font-bold leading-tight text-ink sm:text-2xl">
                  #{puzzle.puzzleNumber} · {puzzle.title}
                </h2>
                <p className="text-xs font-semibold text-ink-muted">
                  {THEME_LABEL_MAP[puzzle.theme]} · {puzzle.sizeLabel}
                </p>
              </div>
            </div>

            {/* Helper Tools */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  updatePersisted((prev) => ({
                    ...prev,
                    autoSkipFilled: !prev.autoSkipFilled,
                  }))
                }
                aria-pressed={persisted.autoSkipFilled}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  persisted.autoSkipFilled
                    ? 'border-teal-deep/30 bg-teal-soft text-teal-deep'
                    : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
                }`}
                title="Automatically skip over already-filled squares as you type"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  Auto-skip filled: {persisted.autoSkipFilled ? 'On' : 'Off'}
                </span>
              </button>

              {!isSolved && (
                <>
                  <button
                    type="button"
                    onClick={handleCheckLetter}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-slate-ink transition hover:border-oak-strong hover:bg-slate-ink-soft/60 active:scale-95"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Check Letter</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCheckWord}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-slate-ink transition hover:border-oak-strong hover:bg-slate-ink-soft/60 active:scale-95"
                  >
                    <span>Check Word</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRevealLetter}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-amber-honey/35 bg-amber-soft/80 px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-amber-soft active:scale-95"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-honey" />
                    <span>Reveal Letter</span>
                  </button>
                </>
              )}

              {confirmReset ? (
                <div className="inline-flex items-center gap-1 rounded-xl border border-rust/30 bg-rust-soft px-2 py-1">
                  <button
                    type="button"
                    onClick={handleResetPuzzle}
                    className="min-h-[32px] rounded-lg bg-rust px-2.5 py-1 text-xs font-bold text-white"
                  >
                    Reset Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[32px] rounded-lg px-2 py-1 text-xs font-bold text-ink-muted"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  disabled={Object.keys(letters).length === 0}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink disabled:opacity-40"
                  title="Reset Puzzle"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Warm Completion Banner */}
          {isSolved && (
            <section
              role="status"
              className="animate-gentle-pop shelf-card flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-teal-deep/45 bg-teal-soft/70 p-5 sm:flex-row sm:p-6"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-deep text-white shadow-xs">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-teal-deep">
                    Mini Crossword Complete!
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                    Splendidly solved — “{puzzle.title}”!
                  </h3>
                  <p className="text-sm text-ink-muted">
                    You’ve completed {completedIds.size} of {MINI_CROSSWORDS.length} cozy minis.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {nextUnsolved && (
                  <button
                    type="button"
                    onClick={() => openPuzzle(nextUnsolved)}
                    className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-slate-ink px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-slate-ink-hover active:scale-[0.98]"
                  >
                    <span>Next Unsolved Mini</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setView('browser')}
                  className="inline-flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border border-oak bg-card px-5 py-3 text-sm font-bold text-ink transition hover:border-oak-strong"
                >
                  <span>Browse Pack</span>
                </button>
              </div>
            </section>
          )}

          {/* Helper Toast Note */}
          {helperNote && !isSolved && (
            <div
              role="status"
              className={`animate-fade-up flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-sm font-semibold ${
                helperNote.tone === 'good'
                  ? 'border-teal-deep/30 bg-teal-soft/75 text-teal-deep'
                  : helperNote.tone === 'warn'
                    ? 'border-rust/30 bg-rust-soft/80 text-rust'
                    : 'border-slate-ink/25 bg-slate-ink-soft/75 text-ink'
              }`}
            >
              <span>{helperNote.text}</span>
              <button
                type="button"
                onClick={() => setHelperNote(null)}
                aria-label="Dismiss note"
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Main Workspace: Grid + Active Clue Banner + Keyboard + Clue Columns */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.85fr)]">
            {/* Left/Primary Column: Active Clue Banner + Grid + Touch Keyboard */}
            <div className="flex flex-col gap-4">
              {/* Prominent Active Clue Banner with Previous / Next Arrows */}
              {activeClue && (
                <div className="shelf-card flex items-center justify-between gap-2 rounded-2xl border-2 border-slate-ink/35 bg-slate-ink-soft/80 px-2.5 py-2.5 sm:px-4 sm:py-3">
                  <button
                    type="button"
                    onClick={() => handleStepClue(-1)}
                    aria-label="Previous clue"
                    className="inline-flex min-h-[46px] min-w-[46px] shrink-0 items-center justify-center rounded-xl border border-oak bg-card text-ink transition hover:border-slate-ink active:scale-95"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleDirection}
                    className="flex min-w-0 flex-1 flex-col items-center px-2 text-center"
                    title="Tap to toggle Across / Down"
                  >
                    <span className="mb-0.5 inline-flex items-center gap-1 rounded-full bg-slate-ink px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                      {activeClue.number}{' '}
                      {effectiveDir === 'across' ? 'Across' : 'Down'}
                    </span>
                    <span className="text-sm font-bold leading-snug text-ink sm:text-base">
                      {activeClue.clue}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepClue(1)}
                    aria-label="Next clue"
                    className="inline-flex min-h-[46px] min-w-[46px] shrink-0 items-center justify-center rounded-xl border border-oak bg-card text-ink transition hover:border-slate-ink active:scale-95"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}

              {/* Large High-Contrast Crossword Grid */}
              <section className="shelf-card rounded-3xl p-4 sm:p-6">
                <CrosswordGrid
                  puzzle={puzzle}
                  letters={letters}
                  activeCell={activeCell}
                  activeClue={activeClue}
                  direction={effectiveDir}
                  checkedStatus={checkedStatus}
                  revealedCells={revealedCells}
                  isSolved={isSolved}
                  onTapCell={handleTapCell}
                />
              </section>

              {/* On-Screen Touch Keyboard */}
              {!isSolved && (
                <CrosswordKeyboard
                  direction={effectiveDir}
                  onPressLetter={handleInputLetter}
                  onBackspace={handleBackspace}
                  onToggleDirection={handleToggleDirection}
                />
              )}
            </div>

            {/* Right Column: Full Across & Down Clue Lists */}
            <aside className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {(
                [
                  { label: 'Across', dir: 'across' as const, list: puzzle.across },
                  { label: 'Down', dir: 'down' as const, list: puzzle.down },
                ] as const
              ).map((group) => (
                <section
                  key={group.dir}
                  className="shelf-card overflow-hidden rounded-3xl"
                >
                  <div className="border-b border-oak bg-card-warm/80 px-4 py-2.5 font-serif text-base font-bold text-slate-ink">
                    {group.label}
                  </div>
                  <ul className="cozy-scroll max-h-[300px] divide-y divide-oak/60 overflow-y-auto p-2">
                    {group.list.map((clue) => {
                      const isCurrent =
                        activeClue?.number === clue.number &&
                        effectiveDir === group.dir;
                      const clueCells = getClueCells(clue, group.dir);
                      const isFilled = clueCells.every((c) =>
                        Boolean(letters[cellKey(c.row, c.col)])
                      );

                      return (
                        <li key={`${group.dir}-${clue.number}`}>
                          <button
                            type="button"
                            onClick={() => handleSelectClue(clue, group.dir)}
                            className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition ${
                              isCurrent
                                ? 'bg-slate-ink-soft font-bold text-ink ring-1 ring-slate-ink/35'
                                : 'text-ink-muted hover:bg-linen/80 hover:text-ink'
                            }`}
                          >
                            <span className="mt-0.5 w-5 shrink-0 font-extrabold text-slate-ink">
                              {clue.number}
                            </span>
                            <span
                              className={`flex-1 leading-snug ${
                                isFilled && !isCurrent ? 'opacity-65' : ''
                              }`}
                            >
                              {clue.clue}
                            </span>
                            {isFilled && (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-deep/70" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </aside>
          </div>
        </div>
      )}
    </main>
  );
}
