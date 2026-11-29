import { useCallback, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Landmark,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  Navigation,
  SkipForward,
  Sparkles,
  Stamp,
  Tag,
  Trees,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  CLASSIC_MAX_GUESSES,
  POSTMARK_CLUES,
  STATE_BY_CODE,
  computeCompassHint,
  formatPassportDate,
  pickNextEntry,
} from './engine';
import { loadPostmarkState, savePostmarkState } from './storage';
import type {
  CompassHint,
  PostmarkClueEntry,
  PostmarkMode,
  PostmarkPersistedState,
  RoundPoolFilter,
} from './types';
import { UsMapSvg } from './components/UsMapSvg';
import { TravelPassport } from './components/TravelPassport';

interface ActiveRoundState {
  entry: PostmarkClueEntry;
  revealedClueCount: 1 | 2 | 3;
  selectedCode: string | null;
  wrongCodes: string[];
  lastCompassHint: CompassHint | null;
  status: 'playing' | 'won' | 'revealed-miss';
  earnedNewStamp: boolean;
}

function createRound(entry: PostmarkClueEntry): ActiveRoundState {
  return {
    entry,
    revealedClueCount: 1,
    selectedCode: null,
    wrongCodes: [],
    lastCompassHint: null,
    status: 'playing',
    earnedNewStamp: false,
  };
}

export function PostmarkUsaGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<PostmarkPersistedState>(() =>
    loadPostmarkState()
  );
  const [activeTab, setActiveTab] = useState<'map' | 'passport'>('map');
  const [showLabels, setShowLabels] = useState(false);

  const [round, setRound] = useState<ActiveRoundState>(() => {
    const initial = loadPostmarkState();
    const first = pickNextEntry(
      initial.poolFilter,
      new Set(Object.keys(initial.passport)),
      new Set(initial.completedEntryIds)
    );
    return createRound(first);
  });

  const updatePersisted = useCallback(
    (updater: (prev: PostmarkPersistedState) => PostmarkPersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        savePostmarkState(next);
        return next;
      });
    },
    []
  );

  const stampedCodes = useMemo(
    () => new Set(Object.keys(persisted.passport)),
    [persisted.passport]
  );

  const dealNextRound = useCallback(
    (filterOverride?: RoundPoolFilter, excludeId?: string) => {
      const targetFilter = filterOverride ?? persisted.poolFilter;
      const nextEntry = pickNextEntry(
        targetFilter,
        new Set(Object.keys(persisted.passport)),
        new Set(persisted.completedEntryIds),
        excludeId ?? round.entry.id
      );
      setRound(createRound(nextEntry));
      setActiveTab('map');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [persisted.poolFilter, persisted.passport, persisted.completedEntryIds, round.entry.id]
  );

  const handlePlaySpecificState = (stateCode: string) => {
    const stateEntry = POSTMARK_CLUES.find(
      (c) => c.kind === 'state' && c.stateCode === stateCode
    );
    if (stateEntry) {
      setRound(createRound(stateEntry));
      setActiveTab('map');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectMode = (mode: PostmarkMode) => {
    if (mode === persisted.mode) return;
    updatePersisted((prev) => ({ ...prev, mode }));
    if (mode === 'classic') {
      setShowLabels(false);
    }
    // Start a fresh round cleanly when switching between Relaxed and Classic
    dealNextRound(persisted.poolFilter, round.entry.id);
  };

  const handleSelectPoolFilter = (poolFilter: RoundPoolFilter) => {
    updatePersisted((prev) => ({ ...prev, poolFilter }));
    dealNextRound(poolFilter, round.entry.id);
  };

  const handleSelectState = (code: string) => {
    if (round.status !== 'playing') return;
    if (round.wrongCodes.includes(code)) return;
    setRound((prev) => ({
      ...prev,
      selectedCode: prev.selectedCode === code ? null : code,
    }));
  };

  const handleRevealNextClue = () => {
    setRound((prev) => ({
      ...prev,
      revealedClueCount: Math.min(3, prev.revealedClueCount + 1) as 1 | 2 | 3,
    }));
  };

  const handleConfirmGuess = () => {
    if (round.status !== 'playing' || !round.selectedCode) return;

    const guessedCode = round.selectedCode;
    const isCorrect = guessedCode === round.entry.stateCode;

    if (isCorrect) {
      const wasFirstTry = round.wrongCodes.length === 0;
      const isNewStamp = !persisted.passport[round.entry.stateCode];

      updatePersisted((prev) => {
        const existingStamp = prev.passport[round.entry.stateCode];
        const nextPassport = {
          ...prev.passport,
          [round.entry.stateCode]: existingStamp
            ? { ...existingStamp, timesSolved: existingStamp.timesSolved + 1 }
            : {
                stateCode: round.entry.stateCode,
                stateName: round.entry.stateName,
                stampedDate: formatPassportDate(new Date()),
                stampedAt: Date.now(),
                timesSolved: 1,
              },
        };

        const nextClassicStreak =
          prev.mode === 'classic'
            ? prev.stats.classicCurrentStreak + 1
            : prev.stats.classicCurrentStreak;

        const nextCompleted = prev.completedEntryIds.includes(round.entry.id)
          ? prev.completedEntryIds
          : [...prev.completedEntryIds, round.entry.id];

        return {
          ...prev,
          passport: nextPassport,
          completedEntryIds: nextCompleted,
          stats: {
            classicCurrentStreak: nextClassicStreak,
            classicBestStreak: Math.max(
              prev.stats.classicBestStreak,
              nextClassicStreak
            ),
            totalRoundsSolved: prev.stats.totalRoundsSolved + 1,
            firstTrySolves: prev.stats.firstTrySolves + (wasFirstTry ? 1 : 0),
          },
        };
      });

      setRound((prev) => ({
        ...prev,
        status: 'won',
        earnedNewStamp: isNewStamp,
        lastCompassHint: null,
      }));
      return;
    }

    // Wrong guess: grey out state & give compass direction hint
    const nextWrongCodes = [...round.wrongCodes, guessedCode];
    const hint: CompassHint = computeCompassHint(
      guessedCode,
      round.entry.stateCode
    );
    const outOfGuesses =
      persisted.mode === 'classic' &&
      nextWrongCodes.length >= CLASSIC_MAX_GUESSES;

    if (outOfGuesses) {
      updatePersisted((prev) => ({
        ...prev,
        stats: {
          ...prev.stats,
          classicCurrentStreak: 0,
        },
      }));
    }

    setRound((prev) => ({
      ...prev,
      selectedCode: null,
      wrongCodes: nextWrongCodes,
      lastCompassHint: hint,
      status: outOfGuesses ? 'revealed-miss' : 'playing',
    }));
  };

  const selectedState = round.selectedCode
    ? STATE_BY_CODE[round.selectedCode]
    : null;
  const isClassic = persisted.mode === 'classic';
  const guessesLeft = Math.max(
    0,
    CLASSIC_MAX_GUESSES - round.wrongCodes.length
  );
  const stampedCount = stampedCodes.size;

  const kindBadge =
    round.entry.kind === 'park'
      ? {
          icon: <Trees className="h-3.5 w-3.5" />,
          label: 'National Park Bonus',
          cls: 'border-pine/25 bg-pine-soft text-pine',
        }
      : round.entry.kind === 'historic'
        ? {
            icon: <Landmark className="h-3.5 w-3.5" />,
            label: 'Historic Site Bonus',
            cls: 'border-navy-deep/25 bg-navy-soft text-navy-deep',
          }
        : {
            icon: <MapPin className="h-3.5 w-3.5" />,
            label: '50-State Postmark',
            cls: 'border-amber-honey/30 bg-amber-soft text-amber-honey',
          };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {/* Top Navigation & Mode Ribbon */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-oak bg-card p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'map'
                ? 'bg-pine text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <MapIcon className="h-4 w-4" />
            <span>Explore Map</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('passport')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'passport'
                ? 'bg-pine text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Stamp className="h-4 w-4" />
            <span>Passport ({stampedCount}/50)</span>
          </button>
        </div>

        {activeTab === 'map' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher */}
            <div className="inline-flex rounded-2xl border border-oak bg-card p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => handleSelectMode('relaxed')}
                aria-pressed={persisted.mode === 'relaxed'}
                className={`min-h-[38px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                  persisted.mode === 'relaxed'
                    ? 'bg-teal-deep text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Relaxed
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode('classic')}
                aria-pressed={persisted.mode === 'classic'}
                className={`min-h-[38px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                  persisted.mode === 'classic'
                    ? 'bg-navy-deep text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Classic (3 Tries)
              </button>
            </div>

            {/* Round Pool Filter */}
            <div className="hidden items-center gap-1 rounded-2xl border border-oak bg-card p-1 shadow-2xs md:inline-flex">
              {(
                [
                  { id: 'all', label: 'All (65)' },
                  { id: 'states-only', label: '50 States' },
                  { id: 'landmarks-only', label: 'Parks & Sites' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectPoolFilter(opt.id)}
                  aria-pressed={persisted.poolFilter === opt.id}
                  className={`min-h-[38px] rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                    persisted.poolFilter === opt.id
                      ? 'bg-pine-soft text-pine'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* PASSPORT TAB */}
      {activeTab === 'passport' && (
        <TravelPassport
          passport={persisted.passport}
          onPlaySpecificState={handlePlaySpecificState}
        />
      )}

      {/* MAP PLAY TAB */}
      {activeTab === 'map' && (
        <div className="animate-fade-up flex flex-col gap-5">
          {/* Clue & Outcome Card */}
          <section className="shelf-card overflow-hidden rounded-3xl">
            <div
              className={`h-2 w-full ${
                round.status === 'won'
                  ? 'bg-pine'
                  : round.status === 'revealed-miss'
                    ? 'bg-amber-honey'
                    : 'bg-pine'
              }`}
            />

            <div className="p-5 sm:p-6">
              {/* Top Meta Row */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${kindBadge.cls}`}
                  >
                    {kindBadge.icon}
                    {kindBadge.label}
                  </span>

                  {isClassic && (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-deep/20 bg-navy-soft px-3 py-1 text-xs font-bold text-navy-deep">
                        <Compass className="h-3.5 w-3.5" />
                        {guessesLeft} {guessesLeft === 1 ? 'guess' : 'guesses'} left
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/30 bg-amber-soft px-3 py-1 text-xs font-bold text-ink">
                        <Flame className="h-3.5 w-3.5 text-amber-honey" />
                        Streak: {persisted.stats.classicCurrentStreak}
                        {persisted.stats.classicBestStreak > 0 && (
                          <span className="text-ink-muted">
                            (Best {persisted.stats.classicBestStreak})
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </div>

                {round.status === 'playing' && (
                  <div className="flex items-center gap-2">
                    {!isClassic && (
                      <button
                        type="button"
                        onClick={() => setShowLabels((prev) => !prev)}
                        aria-pressed={showLabels}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          showLabels
                            ? 'border-pine bg-pine-soft text-pine'
                            : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
                        }`}
                        title="Toggle 2-letter state labels on the map"
                      >
                        <Tag className="h-3.5 w-3.5" />
                        <span>Labels: {showLabels ? 'On' : 'Off'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => dealNextRound()}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink active:scale-95"
                      title="Skip to another destination"
                    >
                      <SkipForward className="h-3.5 w-3.5 text-pine" />
                      <span>Skip</span>
                    </button>
                  </div>
                )}
              </div>

              {round.status === 'playing' ? (
                /* ACTIVE PROGRESSIVE CLUES */
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    {round.entry.clues
                      .slice(0, round.revealedClueCount)
                      .map((clueText, idx) => (
                        <div
                          key={idx}
                          className="animate-fade-up flex items-start gap-3 rounded-2xl border border-oak bg-linen/65 px-4 py-3"
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pine text-xs font-extrabold text-white">
                            {idx + 1}
                          </span>
                          <p className="text-sm font-medium leading-relaxed text-ink sm:text-base">
                            {clueText}
                          </p>
                        </div>
                      ))}
                  </div>

                  {/* Compass Direction Hint (if player missed a state) */}
                  {round.lastCompassHint && (
                    <div
                      role="status"
                      className="animate-fade-up flex flex-wrap items-center gap-3 rounded-2xl border border-amber-honey/40 bg-amber-soft/75 px-4 py-3 text-sm font-bold text-ink"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-honey text-white shadow-2xs"
                        aria-hidden="true"
                      >
                        <Navigation
                          className="h-5 w-5"
                          style={{
                            transform: `rotate(${round.lastCompassHint.bearingDeg}deg)`,
                          }}
                        />
                      </span>
                      <span>{round.lastCompassHint.message}</span>
                    </div>
                  )}

                  {/* Next Clue Control */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-semibold text-ink-soft">
                      {round.entry.kind === 'state'
                        ? 'Find this state on the map below (or tap a Northeast pill on the right).'
                        : 'Find the state home to this landmark on the map below.'}
                    </span>

                    {round.revealedClueCount < 3 ? (
                      <button
                        type="button"
                        onClick={handleRevealNextClue}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-honey/40 bg-amber-soft px-4 py-2 text-xs font-bold text-ink transition hover:bg-amber-glow/40 active:scale-95"
                      >
                        <Lightbulb className="h-4 w-4 text-amber-honey" />
                        <span>
                          Next Clue ({round.revealedClueCount}/3 shown)
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-pine">
                        All 3 clues revealed
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                /* SOLVED OR REVEALED POSTMARK CELEBRATION */
                <div
                  role="status"
                  className={`animate-gentle-pop rounded-2xl border-2 p-5 ${
                    round.status === 'won'
                      ? 'border-pine/40 bg-pine-soft/65'
                      : 'border-amber-honey/40 bg-amber-soft/65'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white ${
                            round.status === 'won' ? 'bg-pine' : 'bg-amber-honey'
                          }`}
                        >
                          {round.status === 'won' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Compass className="h-3.5 w-3.5" />
                          )}
                          {round.status === 'won'
                            ? 'Postmark Stamped!'
                            : 'Destination Revealed'}
                        </span>

                        {round.earnedNewStamp && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/40 bg-card px-3 py-1 text-xs font-bold text-amber-honey">
                            <Sparkles className="h-3.5 w-3.5" />
                            New Passport Stamp!
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                        {round.entry.kind === 'state'
                          ? round.entry.stateName
                          : `${round.entry.subject} — ${round.entry.stateName}`}
                      </h2>

                      <p className="mt-2 rounded-2xl border border-oak bg-card/92 px-4 py-3 text-sm leading-relaxed text-ink sm:text-base">
                        <span className="mr-1.5 font-bold text-pine">
                          Travel Note:
                        </span>
                        {round.entry.funFact}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2 sm:self-center">
                      <button
                        type="button"
                        onClick={() => dealNextRound()}
                        className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-pine px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-pine-hover active:scale-[0.98] sm:w-auto"
                      >
                        <span>Next Destination</span>
                        <ArrowRight className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('passport')}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm sm:w-auto"
                      >
                        <Award className="h-4 w-4 text-pine" />
                        <span>View Passport ({stampedCount}/50)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Interactive 50-State SVG Map + Confirm Action Bar */}
          <section className="shelf-card overflow-hidden rounded-3xl p-3 sm:p-5">
            <UsMapSvg
              mode="play"
              selectedCode={round.selectedCode}
              wrongCodes={round.wrongCodes}
              solvedCode={
                round.status !== 'playing' ? round.entry.stateCode : null
              }
              showAllLabels={showLabels}
              disabled={round.status !== 'playing'}
              onSelectState={handleSelectState}
            />

            {/* Anti-Mis-Tap Confirmation Bar */}
            {round.status === 'playing' && (
              <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-oak bg-linen/75 px-4 py-3.5 sm:flex-row sm:px-5">
                <div className="flex items-center gap-2.5 text-sm">
                  <MapPin
                    className={`h-5 w-5 shrink-0 ${
                      selectedState ? 'text-terracotta' : 'text-ink-soft'
                    }`}
                  />
                  {selectedState ? (
                    <span className="font-semibold text-ink">
                      Selected:{' '}
                      <strong className="font-serif text-base font-bold text-ink">
                        {selectedState.name}
                      </strong>{' '}
                      <span className="text-ink-muted">({selectedState.code})</span>
                    </span>
                  ) : (
                    <span className="font-medium text-ink-muted">
                      Tap any state on the map — or a Northeast callout pill on the right — then
                      confirm your guess.
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!selectedState}
                  onClick={handleConfirmGuess}
                  className={`inline-flex min-h-[54px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl px-7 py-3 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
                    selectedState
                      ? 'bg-pine text-white shadow-sm hover:bg-pine-hover'
                      : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>
                    {selectedState
                      ? `Confirm ${selectedState.name}`
                      : 'Select a State'}
                  </span>
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
