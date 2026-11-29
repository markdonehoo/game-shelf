import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  Delete,
  Flame,
  Infinity as InfinityIcon,
  Lightbulb,
  Plus,
  Shuffle,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  computeTotalScore,
  formatReadableDate,
  getDailyPuzzle,
  getDailySpecForDate,
  getEndlessPuzzle,
  getLocalDateKey,
  getRemainingWords,
  pickNextEndlessSpec,
  shuffleLetters,
  validateGuess,
  type WordHiveMode,
} from './engine';
import {
  getEffectiveDailyStreak,
  loadWordHiveState,
  saveWordHiveState,
  updateStreakForToday,
  type SavedEndlessProgress,
  type SavedPuzzleProgress,
  type WordHivePersistedState,
} from './storage';
import { Honeycomb } from './components/Honeycomb';
import { ProgressRanks } from './components/ProgressRanks';
import { GentleHintPanel, type HintStage } from './components/GentleHintPanel';
import { FoundWordsPanel } from './components/FoundWordsPanel';
import {
  CelebrationModal,
  type CelebrationPayload,
} from './components/CelebrationModal';

interface FeedbackBanner {
  id: number;
  tone: 'success' | 'pangram' | 'error' | 'info';
  text: string;
}

function createInitialDailyProgress(spec: string): SavedPuzzleProgress {
  return {
    spec,
    foundWords: [],
    outerOrder: spec.slice(1, 7).split(''),
    celebratedPangrams: [],
    celebratedQueenBee: false,
    updatedAt: Date.now(),
  };
}

function ensureStateInitialized(): WordHivePersistedState {
  const loaded = loadWordHiveState();
  const todayKey = getLocalDateKey();
  const todaySpec = getDailySpecForDate(todayKey);

  let changed = false;
  const dailySessions = { ...loaded.dailySessions };
  if (!dailySessions[todayKey] || dailySessions[todayKey].spec !== todaySpec) {
    dailySessions[todayKey] = createInitialDailyProgress(todaySpec);
    changed = true;
  }

  let endlessCurrent = loaded.endlessCurrent;
  let endlessUsedSpecs = [...loaded.endlessUsedSpecs];
  let stats = { ...loaded.stats };

  if (!endlessCurrent) {
    const nextSpec = pickNextEndlessSpec(endlessUsedSpecs, todaySpec);
    endlessCurrent = {
      ...createInitialDailyProgress(nextSpec),
      puzzleNumber: Math.max(1, stats.endlessPlayed + 1),
    };
    endlessUsedSpecs = [...endlessUsedSpecs, nextSpec];
    stats = { ...stats, endlessPlayed: Math.max(1, stats.endlessPlayed + 1) };
    changed = true;
  }

  const nextState: WordHivePersistedState = {
    ...loaded,
    dailySessions,
    endlessCurrent,
    endlessUsedSpecs,
    stats,
  };

  if (changed) {
    saveWordHiveState(nextState);
  }

  return nextState;
}

export function WordHiveGame(_props: GameViewProps) {
  const [todayKey] = useState<string>(() => getLocalDateKey());
  const [persisted, setPersisted] = useState<WordHivePersistedState>(() =>
    ensureStateInitialized()
  );
  const [input, setInput] = useState('');
  const [shaking, setShaking] = useState(false);
  const [highlightedLetter, setHighlightedLetter] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [lastFoundWord, setLastFoundWord] = useState<string | null>(null);
  const [hintStage, setHintStage] = useState<HintStage>(0);
  const [hintCursor, setHintCursor] = useState(0);
  const [celebration, setCelebration] = useState<CelebrationPayload | null>(null);
  const [confirmNewEndless, setConfirmNewEndless] = useState(false);

  const feedbackTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const mode: WordHiveMode = persisted.activeMode;

  const activePuzzle = useMemo(() => {
    if (mode === 'daily') {
      return getDailyPuzzle(todayKey);
    }
    const endless = persisted.endlessCurrent!;
    return getEndlessPuzzle(endless.spec, endless.puzzleNumber);
  }, [mode, todayKey, persisted.endlessCurrent]);

  const activeProgress: SavedPuzzleProgress = useMemo(() => {
    if (mode === 'daily') {
      return (
        persisted.dailySessions[todayKey] ??
        createInitialDailyProgress(activePuzzle.spec)
      );
    }
    return persisted.endlessCurrent!;
  }, [mode, persisted.dailySessions, persisted.endlessCurrent, todayKey, activePuzzle.spec]);

  const foundWords = activeProgress.foundWords;
  const outerOrder =
    activeProgress.outerOrder.length === 6
      ? activeProgress.outerOrder
      : activePuzzle.outer;

  const score = useMemo(
    () => computeTotalScore(foundWords, activePuzzle.pangramSet),
    [foundWords, activePuzzle.pangramSet]
  );

  const remainingWords = useMemo(
    () => getRemainingWords(activePuzzle, foundWords),
    [activePuzzle, foundWords]
  );

  const activeStreak = useMemo(
    () => getEffectiveDailyStreak(persisted.dailyStreak, todayKey),
    [persisted.dailyStreak, todayKey]
  );

  const updatePersisted = useCallback(
    (updater: (prev: WordHivePersistedState) => WordHivePersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveWordHiveState(next);
        return next;
      });
    },
    []
  );

  const showFeedback = useCallback(
    (tone: FeedbackBanner['tone'], text: string) => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setFeedback({ id: Date.now(), tone, text });
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 2400);
    },
    []
  );

  const triggerShake = useCallback(() => {
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 360);
    });
  }, []);

  const flashLetter = useCallback((letter: string) => {
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setHighlightedLetter(letter);
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedLetter(null);
    }, 150);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const handleAppendLetter = useCallback((letter: string) => {
    const ch = letter.toLowerCase();
    setInput((prev) => (prev.length >= 18 ? prev : prev + ch));
  }, []);

  const handleDelete = useCallback(() => {
    setInput((prev) => prev.slice(0, -1));
  }, []);

  const handleShuffle = useCallback(() => {
    const nextOrder = shuffleLetters(outerOrder);
    updatePersisted((prev) => {
      if (prev.activeMode === 'daily') {
        const current =
          prev.dailySessions[todayKey] ??
          createInitialDailyProgress(activePuzzle.spec);
        return {
          ...prev,
          dailySessions: {
            ...prev.dailySessions,
            [todayKey]: {
              ...current,
              outerOrder: nextOrder,
              updatedAt: Date.now(),
            },
          },
        };
      }
      if (!prev.endlessCurrent) return prev;
      return {
        ...prev,
        endlessCurrent: {
          ...prev.endlessCurrent,
          outerOrder: nextOrder,
          updatedAt: Date.now(),
        },
      };
    });
  }, [outerOrder, updatePersisted, todayKey, activePuzzle.spec]);

  const handleSwitchMode = useCallback(
    (nextMode: WordHiveMode) => {
      if (nextMode === mode) return;
      setInput('');
      setFeedback(null);
      setHintStage(0);
      setHintCursor(0);
      setConfirmNewEndless(false);
      updatePersisted((prev) => ({
        ...prev,
        activeMode: nextMode,
      }));
    },
    [mode, updatePersisted]
  );

  const startFreshEndlessHive = useCallback(() => {
    const todaySpec = getDailySpecForDate(todayKey);
    const currentSpec = persisted.endlessCurrent?.spec;
    const nextSpec = pickNextEndlessSpec(
      persisted.endlessUsedSpecs,
      currentSpec ?? todaySpec
    );

    setInput('');
    setFeedback(null);
    setHintStage(0);
    setHintCursor(0);
    setLastFoundWord(null);
    setConfirmNewEndless(false);

    updatePersisted((prev) => {
      const nextNum = (prev.endlessCurrent?.puzzleNumber ?? 0) + 1;
      const nextEndless: SavedEndlessProgress = {
        ...createInitialDailyProgress(nextSpec),
        puzzleNumber: nextNum,
      };
      // Reset used pool once we've cycled through 400+ puzzles so endless stays truly endless
      const nextUsed =
        prev.endlessUsedSpecs.length > 420
          ? [nextSpec]
          : [...prev.endlessUsedSpecs, nextSpec];

      return {
        ...prev,
        activeMode: 'endless',
        endlessCurrent: nextEndless,
        endlessUsedSpecs: nextUsed,
        stats: {
          ...prev.stats,
          endlessPlayed: prev.stats.endlessPlayed + 1,
        },
      };
    });

    showFeedback('info', 'Fresh hive ready — enjoy!');
  }, [persisted.endlessCurrent?.spec, persisted.endlessUsedSpecs, todayKey, updatePersisted, showFeedback]);

  const handleRequestNewEndless = useCallback(() => {
    const isCurrentDone =
      mode === 'endless' && foundWords.length >= activePuzzle.validWords.length;
    if (mode === 'endless' && foundWords.length > 0 && !isCurrentDone) {
      setConfirmNewEndless(true);
    } else {
      startFreshEndlessHive();
    }
  }, [mode, foundWords.length, activePuzzle.validWords.length, startFreshEndlessHive]);

  const handleSubmit = useCallback(() => {
    const guess = input.trim().toLowerCase();
    if (!guess) return;

    const result = validateGuess(guess, activePuzzle, foundWords);
    if (!result.ok) {
      triggerShake();
      showFeedback('error', result.message);
      setInput('');
      return;
    }

    const nextFoundWords = [...foundWords, guess];
    const nextScore = computeTotalScore(nextFoundWords, activePuzzle.pangramSet);
    const isPangram = Boolean(result.isPangram);
    const reachedQueenBee = nextFoundWords.length === activePuzzle.validWords.length;
    const shouldCelebrateQueenBee =
      reachedQueenBee && !activeProgress.celebratedQueenBee;
    const shouldCelebratePangram =
      !shouldCelebrateQueenBee &&
      isPangram &&
      !activeProgress.celebratedPangrams.includes(guess);

    setInput('');
    setLastFoundWord(guess);
    showFeedback(isPangram ? 'pangram' : 'success', result.message);

    // If all words are now found, tuck hints away cleanly
    if (reachedQueenBee) {
      setHintStage(0);
    }

    updatePersisted((prev) => {
      const nextStats = {
        ...prev.stats,
        totalWordsFound: prev.stats.totalWordsFound + 1,
        totalPangramsFound: prev.stats.totalPangramsFound + (isPangram ? 1 : 0),
        queenBeesEarned:
          prev.stats.queenBeesEarned + (shouldCelebrateQueenBee ? 1 : 0),
      };

      const nextCelebratedPangrams = isPangram
        ? Array.from(new Set([...activeProgress.celebratedPangrams, guess]))
        : activeProgress.celebratedPangrams;

      if (prev.activeMode === 'daily') {
        const current =
          prev.dailySessions[todayKey] ??
          createInitialDailyProgress(activePuzzle.spec);
        return {
          ...prev,
          dailySessions: {
            ...prev.dailySessions,
            [todayKey]: {
              ...current,
              foundWords: nextFoundWords,
              celebratedPangrams: nextCelebratedPangrams,
              celebratedQueenBee: current.celebratedQueenBee || reachedQueenBee,
              updatedAt: Date.now(),
            },
          },
          dailyStreak: updateStreakForToday(prev.dailyStreak, todayKey),
          stats: nextStats,
        };
      }

      if (!prev.endlessCurrent) return prev;
      return {
        ...prev,
        endlessCurrent: {
          ...prev.endlessCurrent,
          foundWords: nextFoundWords,
          celebratedPangrams: nextCelebratedPangrams,
          celebratedQueenBee:
            prev.endlessCurrent.celebratedQueenBee || reachedQueenBee,
          updatedAt: Date.now(),
        },
        stats: nextStats,
      };
    });

    if (shouldCelebrateQueenBee) {
      setCelebration({
        kind: 'queen-bee',
        word: isPangram ? guess : undefined,
        points: result.points,
        totalWords: activePuzzle.validWords.length,
        totalScore: nextScore,
        pangramCount: activePuzzle.pangrams.length,
        mode,
      });
    } else if (shouldCelebratePangram) {
      setCelebration({
        kind: 'pangram',
        word: guess,
        points: result.points,
        totalWords: activePuzzle.validWords.length,
        totalScore: nextScore,
        pangramCount: activePuzzle.pangrams.length,
        mode,
      });
    }
  }, [
    input,
    activePuzzle,
    foundWords,
    activeProgress.celebratedPangrams,
    activeProgress.celebratedQueenBee,
    mode,
    todayKey,
    triggerShake,
    showFeedback,
    updatePersisted,
  ]);

  const handleCycleHint = useCallback(() => {
    if (remainingWords.length === 0) {
      showFeedback('info', 'You already found every word in this hive!');
      return;
    }
    setHintStage((prev) => {
      if (prev === 0) return 1;
      if (prev === 1) return 2;
      if (prev === 2) return 3;
      return 1;
    });
  }, [remainingWords.length, showFeedback]);

  const handleNextHintWord = useCallback(() => {
    setHintCursor((c) => c + 1);
    setHintStage(2);
  }, []);

  // Physical keyboard support (Surface Type Cover / desktop keyboard)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (celebration) {
          setCelebration(null);
        } else if (confirmNewEndless) {
          setConfirmNewEndless(false);
        } else {
          setInput('');
        }
        return;
      }

      if (celebration) return;

      const target = e.target as HTMLElement | null;
      const isInteractiveTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;
      if (isInteractiveTarget) return;

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const lower = e.key.toLowerCase();
        if (activePuzzle.letters.includes(lower)) {
          flashLetter(lower);
        }
        handleAppendLetter(lower);
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
        return;
      }

      if (e.key === 'Enter') {
        if (target instanceof HTMLButtonElement) return;
        e.preventDefault();
        handleSubmit();
        return;
      }

      if (e.key === ' ') {
        if (target instanceof HTMLButtonElement) return;
        e.preventDefault();
        handleShuffle();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    celebration,
    confirmNewEndless,
    activePuzzle.letters,
    flashLetter,
    handleAppendLetter,
    handleDelete,
    handleSubmit,
    handleShuffle,
  ]);

  const allowedSet = useMemo(
    () => new Set(activePuzzle.letters),
    [activePuzzle.letters]
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      {/* Top Mode Bar + Streak */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {/* Daily / Endless Mode Switcher */}
        <div
          className="inline-flex rounded-2xl border border-oak bg-card p-1.5 shadow-2xs"
          role="tablist"
          aria-label="Word Hive mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'daily'}
            onClick={() => handleSwitchMode('daily')}
            className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'daily'
                ? 'bg-navy-deep text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Daily Puzzle</span>
            <span
              className={`hidden rounded-lg px-2 py-0.5 text-xs sm:inline ${
                mode === 'daily'
                  ? 'bg-white/15 text-white'
                  : 'bg-linen text-ink-soft'
              }`}
            >
              {formatReadableDate(todayKey)}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'endless'}
            onClick={() => handleSwitchMode('endless')}
            className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'endless'
                ? 'bg-navy-deep text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <InfinityIcon className="h-4 w-4" />
            <span>Endless Mode</span>
          </button>
        </div>

        {/* Right Side: Streak Pill or New Endless Hive Button */}
        <div className="flex items-center gap-2.5">
          {mode === 'daily' ? (
            <div
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-amber-honey/30 bg-amber-soft/75 px-4 py-2 text-sm font-bold text-ink"
              title="Consecutive local calendar days with at least one word found"
            >
              <Flame className="h-4 w-4 text-amber-honey" />
              <span>
                {activeStreak === 0
                  ? 'Start a daily streak'
                  : `${activeStreak}-day streak`}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleRequestNewEndless}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-teal-deep/30 bg-teal-soft px-4 py-2 text-sm font-bold text-teal-deep transition hover:bg-teal-deep hover:text-white active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>New Hive</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline confirmation if user asks for New Hive mid-endless puzzle */}
      {confirmNewEndless && (
        <div className="animate-fade-up mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-honey/40 bg-amber-soft/80 px-5 py-3.5 text-sm">
          <span className="font-medium text-ink">
            Start a brand-new Endless Hive? You’ve found{' '}
            <strong>{foundWords.length}</strong> of {activePuzzle.validWords.length}{' '}
            words in Hive #{persisted.endlessCurrent?.puzzleNumber}.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmNewEndless(false)}
              className="min-h-[44px] rounded-xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink hover:bg-card-warm"
            >
              Keep Current
            </button>
            <button
              type="button"
              onClick={startFreshEndlessHive}
              className="min-h-[44px] rounded-xl bg-teal-deep px-4 py-2 text-xs font-bold text-white hover:bg-teal-hover"
            >
              Generate Fresh Hive
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Tabletop Grid: Landscape (2 cols) & Portrait (1 col) */}
      <div className="grid flex-1 grid-cols-1 items-start gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
        {/* Left Column: Play Area */}
        <section className="flex flex-col gap-4">
          {/* Progress Ranks (visible at top in portrait, also mirrored cleanly in right column on desktop? Better: keep a single ProgressRanks at top on mobile/portrait and above right panel or spanning top so zero duplication!) */}
          <div className="lg:hidden">
            <ProgressRanks
              score={score}
              maxScore={activePuzzle.maxScore}
              ranks={activePuzzle.ranks}
            />
          </div>

          {/* Honeycomb Play Surface Card */}
          <div className="shelf-card flex flex-col items-center rounded-3xl px-4 pb-6 pt-5 sm:px-7 sm:pb-7 sm:pt-6">
            {/* Subtle puzzle label + feedback area (fixed height so honeycomb never jumps!) */}
            <div className="mb-2 flex min-h-[38px] w-full items-center justify-center">
              {feedback ? (
                <div
                  key={feedback.id}
                  role="status"
                  aria-live="polite"
                  className={`animate-gentle-pop inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold shadow-2xs ${
                    feedback.tone === 'pangram'
                      ? 'bg-amber-honey text-white'
                      : feedback.tone === 'success'
                        ? 'bg-teal-deep text-white'
                        : feedback.tone === 'error'
                          ? 'bg-rust-soft text-rust border border-rust/25'
                          : 'bg-navy-soft text-navy-deep'
                  }`}
                >
                  {feedback.text}
                </div>
              ) : (
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  {activePuzzle.label} · Tap hexes or type
                </p>
              )}
            </div>

            {/* Typed Word Display */}
            <div
              className={`mb-4 flex min-h-[60px] w-full items-center justify-center rounded-2xl border border-oak/80 bg-linen/70 px-4 py-2 ${
                shaking ? 'animate-gentle-shake border-rust/50 bg-rust-soft/40' : ''
              }`}
              aria-live="polite"
              aria-label={input ? `Current word ${input}` : 'Type or tap letters'}
            >
              {input.length === 0 ? (
                <span className="text-base font-medium text-ink-soft">
                  Tap letters or type a word…
                </span>
              ) : (
                <div className="flex flex-wrap items-center justify-center tracking-[0.14em]">
                  {input.split('').map((ch, idx) => {
                    const isCenter = ch === activePuzzle.center;
                    const isAllowed = allowedSet.has(ch);
                    return (
                      <span
                        key={`${idx}-${ch}`}
                        className={`font-serif text-3xl font-bold uppercase sm:text-4xl ${
                          isCenter
                            ? 'text-amber-honey'
                            : isAllowed
                              ? 'text-ink'
                              : 'text-rust/60'
                        }`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                  <span
                    className="ml-0.5 inline-block h-7 w-0.5 animate-pulse rounded-full bg-amber-honey"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>

            {/* 7-Hexagon Honeycomb */}
            <div className="my-1 w-full">
              <Honeycomb
                center={activePuzzle.center}
                outer={outerOrder}
                highlightedLetter={highlightedLetter}
                onLetterTap={handleAppendLetter}
              />
            </div>

            {/* Tactile Action Controls (all >= 52px tall for forgiving Surface touch!) */}
            <div className="mt-5 grid w-full max-w-md grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={handleDelete}
                disabled={input.length === 0}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-4 py-3 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97] disabled:opacity-45"
                aria-label="Delete last letter"
              >
                <Delete className="h-5 w-5 text-ink-muted" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-4 py-3 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97]"
                aria-label="Shuffle outer letters"
                title="Shuffle outer letters (Spacebar)"
              >
                <Shuffle className="h-5 w-5 text-navy-deep" />
                <span>Shuffle</span>
              </button>

              <button
                type="button"
                onClick={handleCycleHint}
                aria-expanded={hintStage > 0}
                className={`inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold shadow-2xs transition active:scale-[0.97] ${
                  hintStage > 0
                    ? 'border-amber-honey bg-amber-soft text-amber-honey'
                    : 'border-oak bg-card text-ink hover:border-amber-honey/45 hover:bg-amber-soft/50'
                }`}
              >
                <Lightbulb className="h-5 w-5 text-amber-honey" />
                <span>Gentle Hint</span>
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={input.length === 0}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-teal-deep px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-teal-hover active:scale-[0.97] disabled:opacity-45"
              >
                <Check className="h-5 w-5" />
                <span>Submit</span>
              </button>
            </div>
          </div>

          {/* Gentle Hint Card (appears smoothly underneath controls when active) */}
          <GentleHintPanel
            puzzle={activePuzzle}
            remainingWords={remainingWords}
            stage={hintStage}
            wordCursor={hintCursor}
            onAdvanceStage={handleCycleHint}
            onNextWord={handleNextHintWord}
            onClose={() => setHintStage(0)}
          />
        </section>

        {/* Right Column: Progress & Found Words Notebook */}
        <section className="flex flex-col gap-5">
          <div className="hidden lg:block">
            <ProgressRanks
              score={score}
              maxScore={activePuzzle.maxScore}
              ranks={activePuzzle.ranks}
            />
          </div>

          <FoundWordsPanel
            puzzle={activePuzzle}
            foundWords={foundWords}
            lastFoundWord={lastFoundWord}
          />
        </section>
      </div>

      {/* Low-key Celebration Modal (Pangram / Queen Bee) */}
      <CelebrationModal
        payload={celebration}
        onClose={() => setCelebration(null)}
        onStartNewEndless={startFreshEndlessHive}
      />
    </main>
  );
}
