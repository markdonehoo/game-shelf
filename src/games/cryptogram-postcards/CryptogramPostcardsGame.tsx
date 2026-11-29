import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Eraser,
  FastForward,
  Lightbulb,
  MailOpen,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  CRYPTOGRAM_QUOTES,
  PACK_LABEL_MAP,
  QUOTE_PACKS,
  findIncorrectCiphers,
  findNextEmptyTileIndex,
  formatPostmarkDate,
  getNextUnsolvedQuote,
  getQuoteById,
  getQuotesForPack,
  isPuzzleSolved,
  pickRevealCipher,
  prepareCryptogram,
} from './engine';
import { loadCryptogramState, saveCryptogramState } from './storage';
import type {
  CryptogramPersistedState,
  CryptogramQuote,
  QuotePackId,
} from './types';
import { CipherKeyboard } from './components/CipherKeyboard';
import { VintagePostcard } from './components/VintagePostcard';
import { PostcardAlbum } from './components/PostcardAlbum';

function pickInitialQuote(state: CryptogramPersistedState): CryptogramQuote {
  if (state.activeQuoteId) {
    const found = getQuoteById(state.activeQuoteId);
    if (found) return found;
  }
  const unlockedSet = new Set(Object.keys(state.unlockedPostcards));
  return (
    getNextUnsolvedQuote(unlockedSet, state.selectedPack) ??
    getQuotesForPack(state.selectedPack)[0] ??
    CRYPTOGRAM_QUOTES[0]
  );
}

export function CryptogramPostcardsGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<CryptogramPersistedState>(() =>
    loadCryptogramState()
  );
  const [activeTab, setActiveTab] = useState<'play' | 'album'>('play');
  const [activeQuoteId, setActiveQuoteId] = useState<string>(
    () => pickInitialQuote(loadCryptogramState()).id
  );

  const [selectedTileIdx, setSelectedTileIdx] = useState<number>(0);
  const [wrongCiphers, setWrongCiphers] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    tone: 'info' | 'good' | 'warn';
    text: string;
  } | null>(null);

  const updatePersisted = useCallback(
    (updater: (prev: CryptogramPersistedState) => CryptogramPersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveCryptogramState(next);
        return next;
      });
    },
    []
  );

  const currentEntry: CryptogramQuote = useMemo(
    () => getQuoteById(activeQuoteId) ?? CRYPTOGRAM_QUOTES[0],
    [activeQuoteId]
  );

  const puzzle = useMemo(() => prepareCryptogram(currentEntry), [currentEntry]);

  const savedProgress = persisted.progressByQuote[currentEntry.id];
  const guesses = savedProgress?.guesses ?? {};
  const revealedCiphers = savedProgress?.revealedCiphers ?? [];
  const revealedSet = useMemo(() => new Set(revealedCiphers), [revealedCiphers]);
  const unlockedRecord = persisted.unlockedPostcards[currentEntry.id] ?? null;

  const isSolved = Boolean(unlockedRecord) || isPuzzleSolved(puzzle, guesses);

  const safeTileIdx =
    puzzle.alphaTiles.length > 0
      ? Math.max(0, Math.min(selectedTileIdx, puzzle.alphaTiles.length - 1))
      : 0;

  const selectedTile = puzzle.alphaTiles[safeTileIdx] ?? null;
  const selectedCipher = selectedTile?.cipherChar ?? null;
  const selectedIsLocked = Boolean(
    selectedCipher && revealedSet.has(selectedCipher)
  );

  // Inverse map: plaintext letter -> currently assigned cipher letter
  const usedPlainToCipher = useMemo(() => {
    const map: Record<string, string> = {};
    for (const [cipher, plain] of Object.entries(guesses)) {
      if (plain) map[plain] = cipher;
    }
    return map;
  }, [guesses]);

  const wrongSet = useMemo(() => new Set(wrongCiphers), [wrongCiphers]);

  const openQuote = useCallback(
    (entry: CryptogramQuote) => {
      setActiveQuoteId(entry.id);
      setActiveTab('play');
      setSelectedTileIdx(0);
      setWrongCiphers([]);
      setConfirmClear(false);
      setStatusBanner(null);
      updatePersisted((prev) => ({
        ...prev,
        activeQuoteId: entry.id,
      }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updatePersisted]
  );

  const commitProgress = useCallback(
    (
      nextGuesses: Record<string, string>,
      nextRevealed?: string[],
      incHints = 0
    ) => {
      const solvedNow = isPuzzleSolved(puzzle, nextGuesses);

      updatePersisted((prev) => {
        const existing = prev.progressByQuote[currentEntry.id] ?? {
          guesses: {},
          revealedCiphers: [],
          hintsUsed: 0,
          updatedAt: Date.now(),
        };
        const updatedHints = existing.hintsUsed + incHints;
        const nextUnlocked = { ...prev.unlockedPostcards };

        if (solvedNow && !nextUnlocked[currentEntry.id]) {
          nextUnlocked[currentEntry.id] = {
            quoteId: currentEntry.id,
            solvedDateLabel: formatPostmarkDate(new Date()),
            solvedAt: Date.now(),
            hintsUsed: updatedHints,
          };
        }

        return {
          ...prev,
          activeQuoteId: currentEntry.id,
          unlockedPostcards: nextUnlocked,
          progressByQuote: {
            ...prev.progressByQuote,
            [currentEntry.id]: {
              guesses: nextGuesses,
              revealedCiphers: nextRevealed ?? existing.revealedCiphers,
              hintsUsed: updatedHints,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [puzzle, currentEntry.id, updatePersisted]
  );

  const handleAssignLetter = useCallback(
    (plainLetter: string) => {
      if (isSolved || !selectedCipher) return;
      const upper = plainLetter.toUpperCase();
      if (upper < 'A' || upper > 'Z') return;

      if (revealedSet.has(selectedCipher)) {
        setStatusBanner({
          tone: 'info',
          text: `That letter is already confirmed as ${guesses[selectedCipher]}. Tap another square!`,
        });
        return;
      }

      // Prevent stealing a letter that was already confirmed via Gentle Hint
      const existingOwner = usedPlainToCipher[upper];
      if (existingOwner && existingOwner !== selectedCipher && revealedSet.has(existingOwner)) {
        setStatusBanner({
          tone: 'warn',
          text: `${upper} is already locked in as a confirmed hint elsewhere!`,
        });
        return;
      }

      const nextGuesses: Record<string, string> = { ...guesses };
      let movedNotice: string | null = null;

      if (existingOwner && existingOwner !== selectedCipher) {
        delete nextGuesses[existingOwner];
        movedNotice = `Moved ${upper} from cipher ${existingOwner} to ${selectedCipher}.`;
      }

      nextGuesses[selectedCipher] = upper;
      setWrongCiphers((prev) =>
        prev.filter((c) => c !== selectedCipher && c !== existingOwner)
      );
      setStatusBanner(movedNotice ? { tone: 'info', text: movedNotice } : null);
      commitProgress(nextGuesses);

      // Auto-advance to next empty tile if enabled and not yet solved
      if (persisted.autoAdvance && !isPuzzleSolved(puzzle, nextGuesses)) {
        const nextIdx = findNextEmptyTileIndex(puzzle, nextGuesses, safeTileIdx);
        if (nextIdx !== null) {
          setSelectedTileIdx(nextIdx);
        }
      }
    },
    [
      isSolved,
      selectedCipher,
      revealedSet,
      guesses,
      usedPlainToCipher,
      commitProgress,
      persisted.autoAdvance,
      puzzle,
      safeTileIdx,
    ]
  );

  const handleBackspace = useCallback(() => {
    if (isSolved || !selectedCipher) return;

    if (revealedSet.has(selectedCipher)) {
      if (safeTileIdx > 0) setSelectedTileIdx(safeTileIdx - 1);
      return;
    }

    if (guesses[selectedCipher]) {
      const nextGuesses = { ...guesses };
      delete nextGuesses[selectedCipher];
      setWrongCiphers((prev) => prev.filter((c) => c !== selectedCipher));
      commitProgress(nextGuesses);
    } else if (safeTileIdx > 0) {
      setSelectedTileIdx(safeTileIdx - 1);
    }
  }, [isSolved, selectedCipher, revealedSet, guesses, safeTileIdx, commitProgress]);

  const handleJumpNextEmpty = useCallback(() => {
    const nextIdx = findNextEmptyTileIndex(puzzle, guesses, safeTileIdx);
    if (nextIdx !== null) {
      setSelectedTileIdx(nextIdx);
    }
  }, [puzzle, guesses, safeTileIdx]);

  // Physical keyboard support (dual input alongside touch keyboard)
  useEffect(() => {
    if (activeTab !== 'play' || isSolved) return;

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
        handleAssignLetter(e.key.toUpperCase());
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedTileIdx((prev) =>
          Math.min(puzzle.alphaTiles.length - 1, prev + 1)
        );
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedTileIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Tab') {
        e.preventDefault();
        handleJumpNextEmpty();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    isSolved,
    handleAssignLetter,
    handleBackspace,
    handleJumpNextEmpty,
    puzzle.alphaTiles.length,
  ]);

  const handleCheckMyWork = () => {
    const guessedCount = puzzle.distinctCipherLetters.filter((c) =>
      Boolean(guesses[c])
    ).length;

    if (guessedCount === 0) {
      setStatusBanner({
        tone: 'info',
        text: 'Try filling in a few letters first, then tap Check My Work anytime!',
      });
      return;
    }

    const wrong = findIncorrectCiphers(puzzle, guesses);
    setWrongCiphers(wrong);

    if (wrong.length === 0) {
      setStatusBanner({
        tone: 'good',
        text: `Wonderful! All ${guessedCount} letters you’ve assigned so far are spot-on.`,
      });
    } else {
      setStatusBanner({
        tone: 'warn',
        text: `Gentle check: ${wrong.length} ${
          wrong.length === 1 ? 'letter doesn’t' : 'letters don’t'
        } quite fit yet — highlighted in soft coral for another try.`,
      });
    }
  };

  const handleRevealLetter = () => {
    const targetCipher = pickRevealCipher(puzzle, guesses, selectedCipher);
    if (!targetCipher) return;

    const truePlain = puzzle.decodeMap[targetCipher];
    const nextGuesses: Record<string, string> = { ...guesses };

    // If the true plaintext letter was mistakenly placed on another cipher, clear that old one
    for (const [c, p] of Object.entries(nextGuesses)) {
      if (p === truePlain && c !== targetCipher) {
        delete nextGuesses[c];
      }
    }
    nextGuesses[targetCipher] = truePlain;

    const nextRevealed = revealedSet.has(targetCipher)
      ? revealedCiphers
      : [...revealedCiphers, targetCipher];

    setWrongCiphers((prev) => prev.filter((c) => c !== targetCipher));
    setStatusBanner({
      tone: 'good',
      text: `Gentle Hint: Cipher ${targetCipher} is the letter ${truePlain}!`,
    });
    commitProgress(nextGuesses, nextRevealed, 1);

    // Move cursor to next empty tile
    if (!isPuzzleSolved(puzzle, nextGuesses)) {
      const nextIdx = findNextEmptyTileIndex(puzzle, nextGuesses, safeTileIdx);
      if (nextIdx !== null) setSelectedTileIdx(nextIdx);
    }
  };

  const handleClearPuzzle = () => {
    // Keep only confirmed hint letters? Cleanest: clear all unrevealed guesses!
    const kept: Record<string, string> = {};
    for (const c of revealedCiphers) {
      if (guesses[c]) kept[c] = guesses[c];
    }
    setWrongCiphers([]);
    setStatusBanner(null);
    setConfirmClear(false);
    commitProgress(kept);
    setSelectedTileIdx(0);
  };

  const handleReplaySolvedQuote = () => {
    setWrongCiphers([]);
    setStatusBanner(null);
    setSelectedTileIdx(0);
    updatePersisted((prev) => {
      const nextProgress = { ...prev.progressByQuote };
      delete nextProgress[currentEntry.id];
      const nextUnlocked = { ...prev.unlockedPostcards };
      delete nextUnlocked[currentEntry.id];
      return {
        ...prev,
        unlockedPostcards: nextUnlocked,
        progressByQuote: nextProgress,
      };
    });
  };

  const handleSelectPack = (pack: QuotePackId) => {
    updatePersisted((prev) => ({ ...prev, selectedPack: pack }));
    // If current quote isn't in the newly picked pack, open an unsolved quote from that pack
    if (pack !== 'all' && currentEntry.pack !== pack) {
      const unlockedSet = new Set(Object.keys(persisted.unlockedPostcards));
      const nextInPack =
        getNextUnsolvedQuote(unlockedSet, pack) ?? getQuotesForPack(pack)[0];
      if (nextInPack) openQuote(nextInPack);
    }
  };

  const handleNextPostcard = () => {
    const unlockedSet = new Set(Object.keys(persisted.unlockedPostcards));
    const next = getNextUnsolvedQuote(
      unlockedSet,
      persisted.selectedPack,
      currentEntry.id
    );
    if (next) {
      openQuote(next);
      return;
    }
    // If all are solved, cycle to next quote in the selected pack
    const pool = getQuotesForPack(persisted.selectedPack);
    const idx = pool.findIndex((q) => q.id === currentEntry.id);
    const wrapped = pool[(idx + 1) % pool.length];
    if (wrapped) openQuote(wrapped);
  };

  const collectedCount = Object.keys(persisted.unlockedPostcards).length;
  const distinctFilled = puzzle.distinctCipherLetters.filter((c) =>
    Boolean(guesses[c])
  ).length;
  const distinctTotal = puzzle.distinctCipherLetters.length;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {/* Top Navigation: Play Puzzle vs Postcard Album */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-oak bg-card p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'play'
                ? 'bg-terracotta text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Stamp className="h-4 w-4" />
            <span>Decode Cipher</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('album')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'album'
                ? 'bg-terracotta text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <MailOpen className="h-4 w-4" />
            <span>
              Postcard Album ({collectedCount}/{CRYPTOGRAM_QUOTES.length})
            </span>
          </button>
        </div>

        {/* Pack Selector Pills when playing */}
        {activeTab === 'play' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {QUOTE_PACKS.map((pack) => {
              const selected = persisted.selectedPack === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => handleSelectPack(pack.id)}
                  aria-pressed={selected}
                  className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                    selected
                      ? 'border-navy-deep bg-navy-deep text-white'
                      : 'border-oak bg-card text-ink-muted hover:border-oak-strong hover:text-ink'
                  }`}
                >
                  {pack.shortLabel}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ALBUM TAB */}
      {activeTab === 'album' && (
        <PostcardAlbum
          unlockedPostcards={persisted.unlockedPostcards}
          onSelectQuoteToPlay={openQuote}
        />
      )}

      {/* PLAY TAB */}
      {activeTab === 'play' && (
        <div className="animate-fade-up flex flex-col gap-5">
          {isSolved ? (
            /* VINTAGE POSTCARD REVEAL STATE */
            <div className="animate-gentle-pop flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-deep/30 bg-teal-soft/80 px-4 py-3 text-sm font-bold text-teal-deep">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 shrink-0" />
                  <span>
                    Postcard Decoded &amp; Added to Your Album! ({collectedCount} of{' '}
                    {CRYPTOGRAM_QUOTES.length} collected)
                  </span>
                </div>
              </div>

              <VintagePostcard
                entry={currentEntry}
                solvedDateLabel={
                  unlockedRecord?.solvedDateLabel ?? formatPostmarkDate(new Date())
                }
              />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleNextPostcard}
                  className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-terracotta px-7 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-terracotta-hover active:scale-[0.98] sm:flex-initial"
                >
                  <span>Next Postcard Cipher</span>
                  <ArrowRight className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('album')}
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-3 text-sm font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
                >
                  <BookOpen className="h-4 w-4 text-terracotta" />
                  <span>Flip Through Album</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplaySolvedQuote}
                  className="inline-flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border border-oak bg-linen px-4 py-3 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink"
                >
                  <span>Reset Puzzle</span>
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE CIPHER PUZZLE WORKSPACE */
            <>
              {/* Puzzle Card Header & Helpful Tools Bar */}
              <section className="shelf-card overflow-hidden rounded-3xl">
                <div className="h-2 w-full bg-terracotta" />
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-oak bg-card-warm/75 px-4 py-3 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-terracotta/25 bg-terracotta-soft px-3 py-1 text-xs font-extrabold text-terracotta">
                      {PACK_LABEL_MAP[currentEntry.pack]}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">
                      {distinctFilled}/{distinctTotal} letters mapped
                    </span>
                  </div>

                  {/* Stress-free helper toolbar */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updatePersisted((prev) => ({
                          ...prev,
                          autoAdvance: !prev.autoAdvance,
                        }))
                      }
                      aria-pressed={persisted.autoAdvance}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                        persisted.autoAdvance
                          ? 'border-teal-deep/30 bg-teal-soft text-teal-deep'
                          : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
                      }`}
                      title="Automatically advance cursor to the next empty tile after typing"
                    >
                      <FastForward className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">
                        Auto-Advance: {persisted.autoAdvance ? 'On' : 'Off'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updatePersisted((prev) => ({
                          ...prev,
                          showFrequencies: !prev.showFrequencies,
                        }))
                      }
                      aria-pressed={persisted.showFrequencies}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                        persisted.showFrequencies
                          ? 'border-navy-deep bg-navy-deep text-white'
                          : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
                      }`}
                      title="Show how many times each cipher letter appears"
                    >
                      <BarChart2 className="h-3.5 w-3.5" />
                      <span>Freq</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCheckMyWork}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-navy-deep transition hover:border-oak-strong hover:bg-navy-soft/50 active:scale-95"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Check</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRevealLetter}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-honey/35 bg-amber-soft/80 px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-amber-soft active:scale-95"
                      title="Reveal all instances of one unguessed letter"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-amber-honey" />
                      <span>Reveal Letter</span>
                    </button>

                    {confirmClear ? (
                      <div className="inline-flex items-center gap-1 rounded-xl border border-rust/30 bg-rust-soft px-2 py-1">
                        <button
                          type="button"
                          onClick={handleClearPuzzle}
                          className="min-h-[32px] rounded-lg bg-rust px-2.5 py-1 text-xs font-bold text-white"
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="min-h-[32px] rounded-lg px-2 py-1 text-xs font-bold text-ink-muted"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        disabled={distinctFilled === 0}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-oak bg-card px-2.5 py-1.5 text-ink-muted transition hover:border-oak-strong hover:text-ink disabled:opacity-40"
                        title="Clear your letter guesses"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleNextPostcard}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink active:scale-95"
                      title="Switch to another postcard cipher"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">Switch</span>
                    </button>
                  </div>
                </div>

                {/* Gentle Status Banner (Check / Hint / Reassigned) */}
                {statusBanner && (
                  <div
                    role="status"
                    className={`animate-fade-up flex items-center justify-between gap-3 border-b border-oak px-4 py-2.5 text-xs font-bold sm:px-6 sm:text-sm ${
                      statusBanner.tone === 'good'
                        ? 'bg-teal-soft/75 text-teal-deep'
                        : statusBanner.tone === 'warn'
                          ? 'bg-rust-soft/85 text-rust'
                          : 'bg-amber-soft/65 text-ink'
                    }`}
                  >
                    <span>{statusBanner.text}</span>
                    <button
                      type="button"
                      onClick={() => setStatusBanner(null)}
                      aria-label="Dismiss message"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* Encrypted Quote Letter Tiles */}
                <div className="px-4 py-6 sm:px-8 sm:py-8">
                  <div
                    className="flex flex-wrap items-start justify-start gap-x-5 gap-y-5 sm:gap-x-6 sm:gap-y-6"
                    aria-label="Encrypted quote"
                  >
                    {puzzle.words.map((word) => (
                      <div
                        key={word.wordIndex}
                        className="inline-flex flex-nowrap items-start gap-1 sm:gap-1.5"
                      >
                        {word.tiles.map((tile, tIdx) => {
                          if (!tile.cipherChar) {
                            return (
                              <span
                                key={`p-${word.wordIndex}-${tIdx}`}
                                className="flex h-[44px] items-center px-0.5 font-serif text-2xl font-bold text-ink-muted sm:h-[48px]"
                                aria-hidden="true"
                              >
                                {tile.rawChar}
                              </span>
                            );
                          }

                          const cipher = tile.cipherChar;
                          const guess = guesses[cipher] ?? '';
                          const isSameCipher = selectedCipher === cipher;
                          const isExactCursor = tile.alphaIndex === safeTileIdx;
                          const isWrong = wrongSet.has(cipher);
                          const isRevealed = revealedSet.has(cipher);
                          const freq = puzzle.cipherFrequencies[cipher] ?? 1;

                          return (
                            <button
                              key={`t-${tile.alphaIndex}`}
                              type="button"
                              onClick={() => setSelectedTileIdx(tile.alphaIndex)}
                              aria-label={`Cipher ${cipher}${
                                guess ? `, guessed ${guess}` : ', blank'
                              }${persisted.showFrequencies ? `, appears ${freq} times` : ''}`}
                              className="group flex flex-col items-center focus:outline-none"
                            >
                              {/* Guess Tile Box */}
                              <span
                                className={`relative flex h-[44px] w-[34px] items-center justify-center rounded-xl border-2 font-serif text-xl font-bold transition active:scale-95 sm:h-[48px] sm:w-[40px] sm:text-2xl ${
                                  isWrong
                                    ? 'border-rust bg-rust-soft text-rust'
                                    : isExactCursor
                                      ? 'border-terracotta bg-terracotta-soft text-ink ring-3 ring-terracotta/30'
                                      : isSameCipher
                                        ? 'border-teal-deep bg-teal-soft text-teal-deep'
                                        : isRevealed
                                          ? 'border-amber-honey/55 bg-amber-soft/70 text-ink'
                                          : guess
                                            ? 'border-oak-strong bg-card text-ink'
                                            : 'border-oak bg-linen/70 text-ink-soft hover:border-oak-strong hover:bg-card'
                                }`}
                              >
                                {guess || (
                                  <span className="h-0.5 w-3.5 rounded-full bg-oak-strong/70" />
                                )}
                                {isRevealed && (
                                  <span
                                    className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-honey text-[8px] text-white"
                                    aria-hidden="true"
                                  >
                                    ★
                                  </span>
                                )}
                              </span>

                              {/* Cipher Letter Underneath */}
                              <span
                                className={`mt-1 text-xs font-extrabold tracking-wider ${
                                  isSameCipher
                                    ? 'text-terracotta'
                                    : 'text-ink-muted'
                                }`}
                              >
                                {cipher}
                              </span>

                              {/* Optional Frequency Badge */}
                              {persisted.showFrequencies && (
                                <span className="mt-0.5 rounded-full bg-linen-deep px-1.5 py-0.2 text-[10px] font-bold text-ink-soft">
                                  ×{freq}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Subtle Author Mystery Footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-oak/75 pt-4 text-xs font-semibold text-ink-soft">
                    <span>
                      — Author &amp; Vintage Stamp revealed once decoded
                    </span>
                    <span className="capitalize">
                      Postcard Motif: {currentEntry.postcardTheme}
                    </span>
                  </div>
                </div>
              </section>

              {/* On-Screen Touch Keyboard */}
              <CipherKeyboard
                usedPlainToCipher={usedPlainToCipher}
                selectedCipher={selectedCipher}
                selectedIsLocked={selectedIsLocked}
                selectedGuess={selectedCipher ? guesses[selectedCipher] : undefined}
                onPressLetter={handleAssignLetter}
                onBackspace={handleBackspace}
                onJumpNextEmpty={handleJumpNextEmpty}
              />
            </>
          )}
        </div>
      )}
    </main>
  );
}
