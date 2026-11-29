import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  ALL_BOARDS,
  computeNextHint,
  createInitialProgress,
  evaluateGuess,
  getBoardById,
  getBoardsByPack,
  getGroupByDifficulty,
  shuffleWords,
} from './engine';
import { loadConnectionsState, saveConnectionsState } from './storage';
import {
  CLASSIC_MAX_MISTAKES,
  PACK_META,
  PACK_ORDER,
  TIER_META,
  type BoardProgress,
  type ConnectionsBoard,
  type ConnectionsMode,
  type ConnectionsPackId,
  type ConnectionsStorageState,
  type GroupDifficulty,
} from './types';
import { CategoryBanner } from './components/CategoryBanner';
import { WordTileGrid } from './components/WordTileGrid';
import { PackBrowserModal } from './components/PackBrowserModal';

interface ToastMessage {
  kind: 'one-away' | 'info' | 'miss' | 'match';
  text: string;
}

export function ConnectionsGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<ConnectionsStorageState>(() =>
    loadConnectionsState()
  );
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [shakingWords, setShakingWords] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [showBrowser, setShowBrowser] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveConnectionsState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const showToast = useCallback((next: ToastMessage, durationMs = 2800) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(next);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, durationMs);
  }, []);

  const triggerShake = useCallback((words: string[]) => {
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    setShakingWords(words);
    shakeTimerRef.current = window.setTimeout(() => {
      setShakingWords([]);
    }, 420);
  }, []);

  const board: ConnectionsBoard = useMemo(
    () => getBoardById(store.activeBoardId) ?? ALL_BOARDS[0],
    [store.activeBoardId]
  );

  const progress: BoardProgress = useMemo(() => {
    const existing = store.inProgressByBoardId[board.id];
    if (existing && existing.boardId === board.id) return existing;
    return createInitialProgress(board);
  }, [board, store.inProgressByBoardId]);

  const updateBoardProgress = useCallback(
    (
      targetBoard: ConnectionsBoard,
      updater: (prev: BoardProgress) => BoardProgress,
      markCompleted = false
    ) => {
      setStore((prev) => {
        const current =
          prev.inProgressByBoardId[targetBoard.id] ??
          createInitialProgress(targetBoard);
        const updated = updater(current);
        const completedIds =
          markCompleted && !prev.completedIds.includes(targetBoard.id)
            ? [...prev.completedIds, targetBoard.id]
            : prev.completedIds;

        return {
          ...prev,
          completedIds,
          inProgressByBoardId: {
            ...prev.inProgressByBoardId,
            [targetBoard.id]: updated,
          },
        };
      });
    },
    []
  );

  const handleSelectBoard = useCallback((nextBoard: ConnectionsBoard) => {
    setStore((prev) => ({
      ...prev,
      activeBoardId: nextBoard.id,
    }));
    setSelectedWords([]);
    setShakingWords([]);
    setToast(null);
    setShowBrowser(false);
  }, []);

  const handleSwitchPack = useCallback(
    (pack: ConnectionsPackId) => {
      const packBoards = getBoardsByPack(pack);
      const completedSet = new Set(store.completedIds);
      const nextUnsolved =
        packBoards.find((b) => !completedSet.has(b.id)) ?? packBoards[0];
      if (nextUnsolved) {
        handleSelectBoard(nextUnsolved);
      }
    },
    [handleSelectBoard, store.completedIds]
  );

  const handleNextBoardInPack = useCallback(() => {
    const packBoards = getBoardsByPack(board.pack);
    const completedSet = new Set(store.completedIds);
    const currentIdx = packBoards.findIndex((b) => b.id === board.id);

    // Prefer next unsolved board after current in same pack, then any unsolved in pack, then next sequential
    for (let offset = 1; offset <= packBoards.length; offset++) {
      const candidate = packBoards[(currentIdx + offset) % packBoards.length];
      if (!completedSet.has(candidate.id) && candidate.id !== board.id) {
        handleSelectBoard(candidate);
        return;
      }
    }
    const nextSequential = packBoards[(currentIdx + 1) % packBoards.length];
    if (nextSequential) {
      handleSelectBoard(nextSequential);
    }
  }, [board.id, board.pack, handleSelectBoard, store.completedIds]);

  const handleReplayBoard = useCallback(() => {
    const fresh = createInitialProgress(board);
    setStore((prev) => ({
      ...prev,
      inProgressByBoardId: {
        ...prev.inProgressByBoardId,
        [board.id]: fresh,
      },
    }));
    setSelectedWords([]);
    setShakingWords([]);
    setToast(null);
  }, [board]);

  const handleChangeMode = useCallback((nextMode: ConnectionsMode) => {
    setStore((prev) => ({
      ...prev,
      mode: nextMode,
    }));
  }, []);

  const handleToggleWord = useCallback(
    (word: string) => {
      if (progress.status !== 'playing') return;
      setSelectedWords((prev) => {
        if (prev.includes(word)) {
          return prev.filter((w) => w !== word);
        }
        if (prev.length >= 4) return prev;
        return [...prev, word];
      });
    },
    [progress.status]
  );

  const handleShuffle = useCallback(() => {
    if (progress.status !== 'playing') return;
    updateBoardProgress(board, (prev) => ({
      ...prev,
      tileOrder: shuffleWords(prev.tileOrder),
    }));
  }, [board, progress.status, updateBoardProgress]);

  const handleDeselectAll = useCallback(() => {
    setSelectedWords([]);
  }, []);

  const handleGentleHint = useCallback(() => {
    if (progress.status !== 'playing') return;
    const nextHint = computeNextHint(board, progress);
    if (!nextHint) return;

    updateBoardProgress(board, (prev) => ({
      ...prev,
      hint: nextHint,
      hintsUsed: prev.hintsUsed + 1,
    }));
  }, [board, progress, updateBoardProgress]);

  const handleSubmit = useCallback(() => {
    if (progress.status !== 'playing' || selectedWords.length !== 4) return;

    const result = evaluateGuess(board, selectedWords, progress.guessHistory);

    if (result.kind === 'duplicate') {
      triggerShake(selectedWords);
      showToast({
        kind: 'info',
        text: 'Already tried those four words — no mistake counted!',
      });
      return;
    }

    if (result.kind === 'match') {
      const matchedGroup = result.group;
      const nextSolvedCount = progress.solvedDifficulties.length + 1;
      const didWin = nextSolvedCount === 4;

      updateBoardProgress(
        board,
        (prev) => {
          const solvedDifficulties = [
            ...prev.solvedDifficulties,
            matchedGroup.difficulty,
          ];
          const remaining = prev.tileOrder.filter(
            (w) => !matchedGroup.words.includes(w)
          );
          const clearHint =
            prev.hint?.difficulty === matchedGroup.difficulty
              ? null
              : prev.hint;

          return {
            ...prev,
            tileOrder: remaining,
            solvedDifficulties,
            guessHistory: [...prev.guessHistory, [...selectedWords].sort()],
            guessTiers: [...prev.guessTiers, result.tiers],
            status: solvedDifficulties.length === 4 ? 'won' : 'playing',
            hint: clearHint,
          };
        },
        didWin
      );

      setSelectedWords([]);
      if (didWin) {
        showToast(
          { kind: 'match', text: 'Board complete — nicely connected!' },
          3500
        );
      } else {
        showToast(
          { kind: 'match', text: `Found: ${matchedGroup.category}` },
          2200
        );
      }
      return;
    }

    // Incorrect guess (either 'one-away' or 'miss')
    const nextMistakes = progress.mistakesMade + 1;
    const outOfMistakes =
      store.mode === 'classic' && nextMistakes >= CLASSIC_MAX_MISTAKES;

    triggerShake(selectedWords);

    if (result.kind === 'one-away') {
      showToast(
        {
          kind: 'one-away',
          text: outOfMistakes
            ? 'One away — and that was your final Classic guess!'
            : 'One away! 3 of your 4 words belong together.',
        },
        3200
      );
    } else {
      showToast(
        {
          kind: 'miss',
          text: outOfMistakes
            ? 'Out of Classic tries — here are the four connections!'
            : 'Not quite a match — try shuffling for a fresh angle.',
        },
        2600
      );
    }

    updateBoardProgress(board, (prev) => {
      if (outOfMistakes) {
        const allDiffs: GroupDifficulty[] = [
          'yellow',
          'green',
          'blue',
          'purple',
        ];
        const remainingDiffs = allDiffs.filter(
          (d) => !prev.solvedDifficulties.includes(d)
        );
        return {
          ...prev,
          tileOrder: [],
          solvedDifficulties: [...prev.solvedDifficulties, ...remainingDiffs],
          mistakesMade: nextMistakes,
          guessHistory: [...prev.guessHistory, [...selectedWords].sort()],
          guessTiers: [...prev.guessTiers, result.tiers],
          status: 'revealed',
          hint: null,
        };
      }

      return {
        ...prev,
        mistakesMade: nextMistakes,
        guessHistory: [...prev.guessHistory, [...selectedWords].sort()],
        guessTiers: [...prev.guessTiers, result.tiers],
      };
    });

    if (outOfMistakes) {
      setSelectedWords([]);
    }
  }, [
    board,
    progress.guessHistory,
    progress.mistakesMade,
    progress.solvedDifficulties.length,
    progress.status,
    selectedWords,
    showToast,
    store.mode,
    triggerShake,
    updateBoardProgress,
  ]);

  // Keyboard shortcuts: Enter to Submit, Escape to Deselect
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showBrowser) return;
      if (e.key === 'Enter' && selectedWords.length === 4) {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Escape' && selectedWords.length > 0) {
        e.preventDefault();
        handleDeselectAll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDeselectAll, handleSubmit, selectedWords.length, showBrowser]);

  const solvedGroups = useMemo(
    () =>
      progress.solvedDifficulties
        .map((diff) => getGroupByDifficulty(board, diff))
        .filter((g): g is NonNullable<typeof g> => Boolean(g)),
    [board, progress.solvedDifficulties]
  );

  const activeHintGroup = useMemo(
    () =>
      progress.hint && progress.status === 'playing'
        ? getGroupByDifficulty(board, progress.hint.difficulty) ?? null
        : null,
    [board, progress.hint, progress.status]
  );

  const mistakesLeft = Math.max(0, CLASSIC_MAX_MISTAKES - progress.mistakesMade);
  const packMeta = PACK_META[board.pack];
  const isFinished = progress.status !== 'playing';
  const totalCompleted = store.completedIds.length;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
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
                Connections
              </h2>
              <span className="rounded-full border border-orchid/25 bg-orchid-soft px-2.5 py-0.5 text-xs font-bold text-orchid">
                {packMeta.shortLabel} #{board.number} · {board.title}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Group 16 words into 4 hidden categories · {totalCompleted}/
              {ALL_BOARDS.length} boards solved
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBrowser(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-orchid/25 bg-orchid-soft px-4 py-2 text-sm font-bold text-orchid transition hover:bg-orchid hover:text-white active:scale-[0.98]"
          >
            <BookOpen className="h-4 w-4" />
            <span>Packs ({ALL_BOARDS.length})</span>
          </button>

          <button
            type="button"
            onClick={handleReplayBoard}
            title="Restart this board"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-semibold text-ink-muted transition hover:border-oak-strong hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Pack Switcher + Relaxed / Classic Mode Toggle */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-oak bg-card/90 px-3.5 py-2.5 shadow-2xs">
        <div
          role="tablist"
          aria-label="Theme packs"
          className="flex flex-wrap items-center gap-1.5"
        >
          {PACK_ORDER.map((packId) => {
            const active = board.pack === packId;
            return (
              <button
                key={packId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  if (!active) handleSwitchPack(packId);
                }}
                className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-orchid text-white shadow-2xs'
                    : 'bg-linen/80 text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                {PACK_META[packId].shortLabel}
              </button>
            );
          })}
        </div>

        {/* Mode Switcher */}
        <div
          role="radiogroup"
          aria-label="Gameplay mode"
          className="inline-flex items-center rounded-xl border border-oak bg-linen p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={store.mode === 'relaxed'}
            onClick={() => handleChangeMode('relaxed')}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition ${
              store.mode === 'relaxed'
                ? 'bg-card text-ink shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Relaxed
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={store.mode === 'classic'}
            onClick={() => handleChangeMode('classic')}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition ${
              store.mode === 'classic'
                ? 'bg-card text-ink shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Classic (4 tries)
          </button>
        </div>
      </div>

      {/* Toast Feedback Slot (fixed min-height prevents layout jump) */}
      <div className="mb-3 flex min-h-[44px] items-center justify-center">
        {toast ? (
          <div
            role="status"
            className={`animate-gentle-pop inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold shadow-xs ${
              toast.kind === 'one-away'
                ? 'border-amber-honey/50 bg-amber-soft text-ink'
                : toast.kind === 'match'
                  ? 'border-emerald/35 bg-emerald-soft text-emerald'
                  : toast.kind === 'miss'
                    ? 'border-coral/35 bg-coral-soft text-coral'
                    : 'border-oak-strong bg-card text-ink'
            }`}
          >
            {toast.kind === 'one-away' && (
              <Sparkles className="h-4 w-4 text-amber-honey" />
            )}
            {toast.kind === 'match' && <Check className="h-4 w-4" />}
            <span>{toast.text}</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-ink-muted">
            {store.mode === 'classic' ? (
              <span className="inline-flex items-center gap-2">
                <span>Mistakes remaining:</span>
                <span className="inline-flex items-center gap-1.5">
                  {Array.from({ length: CLASSIC_MAX_MISTAKES }).map((_, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className={`h-3 w-3 rounded-full transition-all ${
                        i < mistakesLeft
                          ? 'bg-orchid scale-100'
                          : 'bg-oak-strong/60 scale-75'
                      }`}
                    />
                  ))}
                </span>
              </span>
            ) : (
              <span>
                Relaxed Mode · Unlimited tries · Tap 4 related words to submit
              </span>
            )}
          </div>
        )}
      </div>

      {/* Active Gentle Hint Card */}
      {activeHintGroup && progress.hint && (
        <div
          role="status"
          className="animate-fade-up mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-honey/45 bg-amber-soft/90 px-4 py-3 shadow-2xs"
        >
          <div className="flex items-start gap-2.5">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-honey" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-honey">
                  Gentle Hint
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    TIER_META[activeHintGroup.difficulty].bannerBg
                  } ${TIER_META[activeHintGroup.difficulty].bannerText}`}
                >
                  {TIER_META[activeHintGroup.difficulty].hintLabel}
                </span>
              </div>
              <div className="mt-0.5 font-serif text-base font-bold text-ink">
                Category: &ldquo;{activeHintGroup.category}&rdquo;
              </div>
              {progress.hint.stage === 'pair' && (
                <div className="mt-0.5 text-xs font-medium text-ink-muted">
                  Two matching words are highlighted with a golden Pair badge below.
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {progress.hint.stage === 'title' && (
              <button
                type="button"
                onClick={handleGentleHint}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-honey px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:opacity-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Highlight 2 Words
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                updateBoardProgress(board, (prev) => ({ ...prev, hint: null }))
              }
              aria-label="Hide hint"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-amber-glow/40 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Board Area: Solved Category Banners + Remaining 4x4 Tile Grid */}
      <div className="flex flex-col gap-2.5 sm:gap-3">
        {solvedGroups.map((group) => (
          <CategoryBanner key={group.difficulty} group={group} />
        ))}

        {progress.tileOrder.length > 0 && (
          <WordTileGrid
            words={progress.tileOrder}
            selectedWords={selectedWords}
            shakingWords={shakingWords}
            hintedWords={progress.hint?.highlightedWords ?? []}
            disabled={isFinished}
            onToggleWord={handleToggleWord}
          />
        )}
      </div>

      {/* Controls Bar (when playing) OR End-of-Board Summary (when complete/revealed) */}
      {!isFinished ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2.5 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97]"
          >
            <Shuffle className="h-4 w-4 text-orchid" />
            <span>Shuffle</span>
          </button>

          <button
            type="button"
            onClick={handleDeselectAll}
            disabled={selectedWords.length === 0}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2.5 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Deselect All</span>
          </button>

          <button
            type="button"
            onClick={handleGentleHint}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-amber-honey/45 bg-amber-soft/85 px-4 py-2.5 text-sm font-bold text-ink shadow-2xs transition hover:bg-amber-soft active:scale-[0.97]"
          >
            <Lightbulb className="h-4 w-4 text-amber-honey" />
            <span>
              {progress.hint?.stage === 'title' ? 'Pair Hint' : 'Gentle Hint'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedWords.length !== 4}
            className="inline-flex min-h-[52px] min-w-[144px] items-center justify-center gap-2 rounded-2xl bg-orchid px-6 py-2.5 text-base font-bold text-white shadow-sm transition hover:bg-orchid-hover active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-oak-strong disabled:text-ink-muted disabled:shadow-none"
          >
            <span>
              Submit{selectedWords.length > 0 ? ` (${selectedWords.length}/4)` : ''}
            </span>
          </button>
        </div>
      ) : (
        <section className="animate-gentle-pop mt-6 rounded-3xl border border-oak bg-card p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orchid-soft text-orchid">
            <Trophy className="h-6 w-6" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-ink">
            {progress.status === 'won'
              ? 'Splendid Connections!'
              : 'All Four Connections Revealed'}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            {progress.status === 'won'
              ? progress.mistakesMade === 0
                ? 'Solved cleanly with zero misses!'
                : `Solved in ${progress.guessHistory.length} guesses (${progress.mistakesMade} ${
                    progress.mistakesMade === 1 ? 'miss' : 'misses'
                  }).`
              : 'Want another go, or ready for the next board?'}
          </p>

          {/* Cozy Color-Tile Guess Mosaic */}
          {progress.guessTiers.length > 0 && (
            <div
              aria-label="Your guess history"
              className="mx-auto mt-4 flex flex-col items-center gap-1.5"
            >
              {progress.guessTiers.slice(-10).map((row, rowIdx) => (
                <div key={rowIdx} className="flex items-center gap-1.5">
                  {row.map((tier, colIdx) => (
                    <span
                      key={colIdx}
                      className={`h-4 w-4 rounded-[4px] ${TIER_META[tier].dotBg}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleNextBoardInPack}
              className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-orchid px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-orchid-hover active:scale-[0.98]"
            >
              <span>Next Board in {packMeta.shortLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleReplayBoard}
              className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border border-oak bg-linen px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-linen-deep"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Replay Board</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBrowser(true)}
              className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border border-oak bg-card px-5 py-2.5 text-sm font-bold text-ink-muted transition hover:text-ink"
            >
              <BookOpen className="h-4 w-4" />
              <span>Browse Packs</span>
            </button>
          </div>
        </section>
      )}

      {/* Pack Browser Modal */}
      {showBrowser && (
        <PackBrowserModal
          currentBoardId={board.id}
          initialPack={board.pack}
          completedIds={store.completedIds}
          inProgressByBoardId={store.inProgressByBoardId}
          onSelectBoard={handleSelectBoard}
          onClose={() => setShowBrowser(false)}
        />
      )}
    </main>
  );
}
