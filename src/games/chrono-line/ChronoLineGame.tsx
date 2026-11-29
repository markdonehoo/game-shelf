import { useCallback, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  GripVertical,
  Heart,
  HelpCircle,
  RefreshCw,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  CLASSIC_MAX_HEARTS,
  ERA_LABEL_MAP,
  HISTORY_ERAS,
  createGameDeck,
  resolvePlacement,
} from './engine';
import { loadChronoState, saveChronoState } from './storage';
import type {
  ChronoMode,
  ChronoPersistedState,
  HistoryEraId,
  HistoryEvent,
  PlacedEvent,
  PlacementOutcome,
} from './types';
import { SetupPanel } from './components/SetupPanel';
import { TimelineBoard } from './components/TimelineBoard';

type ScreenState = 'setup' | 'playing';
type TurnState = 'placing' | 'revealed' | 'finished';

interface ActiveSession {
  mode: ChronoMode;
  era: HistoryEraId;
  timeline: PlacedEvent[];
  deck: HistoryEvent[];
  activeCard: HistoryEvent | null;
  hearts: number;
  streak: number;
  bestRunStreak: number;
  placedCount: number;
  correctCount: number;
  turnIndex: number;
  lastOutcome: PlacementOutcome | null;
  newlyPlacedId: string | null;
  turnState: TurnState;
  deckCompleted: boolean;
  wasNewRecord: boolean;
}

export function ChronoLineGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<ChronoPersistedState>(() =>
    loadChronoState()
  );
  const [screen, setScreen] = useState<ScreenState>('setup');
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [inspectedEvent, setInspectedEvent] = useState<PlacedEvent | null>(null);
  const [isDraggingActive, setIsDraggingActive] = useState(false);

  const updatePersisted = useCallback(
    (updater: (prev: ChronoPersistedState) => ChronoPersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveChronoState(next);
        return next;
      });
    },
    []
  );

  const cleanPlayers = useMemo(() => {
    const cleaned = persisted.players.map((p, idx) => p.trim() || `Player ${idx + 1}`);
    return cleaned.length >= 2 ? cleaned : ['Player 1', 'Player 2'];
  }, [persisted.players]);

  const activeEraMeta = useMemo(
    () =>
      HISTORY_ERAS.find((e) => e.id === (session?.era ?? persisted.era)) ??
      HISTORY_ERAS[0],
    [session?.era, persisted.era]
  );

  const startNewRun = useCallback(
    (modeOverride?: ChronoMode, eraOverride?: HistoryEraId) => {
      const targetMode = modeOverride ?? persisted.mode;
      const targetEra = eraOverride ?? persisted.era;
      const { starter, deck } = createGameDeck(targetEra);
      const [firstCard, ...restDeck] = deck;

      setSession({
        mode: targetMode,
        era: targetEra,
        timeline: [starter],
        deck: restDeck,
        activeCard: firstCard ?? null,
        hearts: CLASSIC_MAX_HEARTS,
        streak: 0,
        bestRunStreak: 0,
        placedCount: 0,
        correctCount: 0,
        turnIndex: 0,
        lastOutcome: null,
        newlyPlacedId: starter.id,
        turnState: firstCard ? 'placing' : 'finished',
        deckCompleted: !firstCard,
        wasNewRecord: false,
      });
      setInspectedEvent(null);
      setIsDraggingActive(false);
      setScreen('playing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [persisted.mode, persisted.era]
  );

  const handleSelectMode = (mode: ChronoMode) => {
    updatePersisted((prev) => ({ ...prev, mode }));
  };

  const handleSelectEra = (era: HistoryEraId) => {
    updatePersisted((prev) => ({ ...prev, era }));
  };

  const handleToggleCoop = (coopEnabled: boolean) => {
    updatePersisted((prev) => ({ ...prev, coopEnabled }));
  };

  const handleUpdatePlayers = (players: string[]) => {
    updatePersisted((prev) => ({ ...prev, players }));
  };

  const handlePlaceAtSlot = useCallback(
    (slotIndex: number) => {
      if (!session || session.turnState !== 'placing' || !session.activeCard) return;

      const currentPlayer = persisted.coopEnabled
        ? cleanPlayers[session.turnIndex % cleanPlayers.length]
        : undefined;

      const { nextTimeline, outcome } = resolvePlacement(
        session.timeline,
        slotIndex,
        session.activeCard,
        currentPlayer
      );

      const nextHearts =
        session.mode === 'classic' && !outcome.isCorrect
          ? Math.max(0, session.hearts - 1)
          : session.hearts;
      const nextStreak = outcome.isCorrect ? session.streak + 1 : 0;
      const nextBestRunStreak = Math.max(session.bestRunStreak, nextStreak);
      const nextPlacedCount = session.placedCount + 1;
      const nextCorrectCount = session.correctCount + (outcome.isCorrect ? 1 : 0);

      const isOutOfHearts = session.mode === 'classic' && nextHearts === 0;
      const isDeckEmpty = session.deck.length === 0;

      // Update lifetime stats immediately so returning to The Shelf reflects live records
      const prevRecord =
        session.mode === 'classic'
          ? persisted.stats.bestClassicTimeline
          : persisted.stats.bestRelaxedTimeline;
      const wasNewRecord =
        nextTimeline.length > prevRecord && nextTimeline.length >= 3;

      updatePersisted((prev) => ({
        ...prev,
        stats: {
          bestClassicTimeline:
            session.mode === 'classic'
              ? Math.max(prev.stats.bestClassicTimeline, nextTimeline.length)
              : prev.stats.bestClassicTimeline,
          bestClassicStreak:
            session.mode === 'classic'
              ? Math.max(prev.stats.bestClassicStreak, nextBestRunStreak)
              : prev.stats.bestClassicStreak,
          bestRelaxedTimeline:
            session.mode === 'relaxed'
              ? Math.max(prev.stats.bestRelaxedTimeline, nextTimeline.length)
              : prev.stats.bestRelaxedTimeline,
          totalEventsPlaced: prev.stats.totalEventsPlaced + 1,
          totalCorrect: prev.stats.totalCorrect + (outcome.isCorrect ? 1 : 0),
          runsCompleted:
            prev.stats.runsCompleted + (isOutOfHearts || isDeckEmpty ? 1 : 0),
        },
      }));

      setIsDraggingActive(false);
      setInspectedEvent(null);
      setSession({
        ...session,
        timeline: nextTimeline,
        hearts: nextHearts,
        streak: nextStreak,
        bestRunStreak: nextBestRunStreak,
        placedCount: nextPlacedCount,
        correctCount: nextCorrectCount,
        lastOutcome: outcome,
        newlyPlacedId: outcome.event.id,
        turnState: 'revealed',
        deckCompleted: isDeckEmpty && !isOutOfHearts,
        wasNewRecord: session.wasNewRecord || wasNewRecord,
      });
    },
    [session, persisted.coopEnabled, persisted.stats, cleanPlayers, updatePersisted]
  );

  const handleAdvanceAfterReveal = () => {
    if (!session) return;

    const isOutOfHearts = session.mode === 'classic' && session.hearts === 0;
    if (isOutOfHearts || session.deck.length === 0) {
      setSession({
        ...session,
        activeCard: null,
        turnState: 'finished',
      });
      return;
    }

    const [nextCard, ...restDeck] = session.deck;
    setSession({
      ...session,
      deck: restDeck,
      activeCard: nextCard ?? null,
      turnIndex: persisted.coopEnabled
        ? (session.turnIndex + 1) % cleanPlayers.length
        : session.turnIndex,
      lastOutcome: null,
      newlyPlacedId: null,
      turnState: nextCard ? 'placing' : 'finished',
    });
  };

  const handleSkipRelaxedCard = () => {
    if (!session || session.mode !== 'relaxed' || session.turnState !== 'placing') return;
    if (session.deck.length === 0 || !session.activeCard) return;

    // Move skipped card to the back of the deck and draw the next card
    const [nextCard, ...restDeck] = session.deck;
    setSession({
      ...session,
      activeCard: nextCard,
      deck: [...restDeck, session.activeCard],
    });
  };

  const handleRotateCoopTurn = () => {
    if (!session || !persisted.coopEnabled) return;
    setSession({
      ...session,
      turnIndex: (session.turnIndex + 1) % cleanPlayers.length,
    });
  };

  const currentPlayerName =
    persisted.coopEnabled && session
      ? cleanPlayers[session.turnIndex % cleanPlayers.length]
      : null;

  const nextPlayerName =
    persisted.coopEnabled && session
      ? cleanPlayers[(session.turnIndex + 1) % cleanPlayers.length]
      : null;

  const isClassic = session?.mode === 'classic';
  const willEndAfterReveal =
    session !== null &&
    ((session.mode === 'classic' && session.hearts === 0) || session.deck.length === 0);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {screen === 'setup' && (
        <SetupPanel
          mode={persisted.mode}
          era={persisted.era}
          coopEnabled={persisted.coopEnabled}
          players={persisted.players}
          stats={persisted.stats}
          hasActiveGame={session !== null}
          onSelectMode={handleSelectMode}
          onSelectEra={handleSelectEra}
          onToggleCoop={handleToggleCoop}
          onUpdatePlayers={handleUpdatePlayers}
          onStartGame={() => startNewRun(persisted.mode, persisted.era)}
          onResumeGame={session ? () => setScreen('playing') : undefined}
        />
      )}

      {screen === 'playing' && session && (
        <div className="flex flex-col gap-5">
          {/* Top Session HUD */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {isClassic ? (
                <>
                  {/* 3 Hearts Indicator */}
                  <div
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-navy-deep/20 bg-card px-3.5 py-2 shadow-2xs"
                    aria-label={`${session.hearts} of ${CLASSIC_MAX_HEARTS} hearts remaining`}
                  >
                    {Array.from({ length: CLASSIC_MAX_HEARTS }, (_, idx) => {
                      const filled = idx < session.hearts;
                      return (
                        <Heart
                          key={idx}
                          className={`h-5 w-5 transition ${
                            filled
                              ? 'fill-rust text-rust'
                              : 'fill-transparent text-oak-strong'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Current Streak */}
                  <div className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-honey/30 bg-amber-soft/75 px-3.5 py-2 text-sm font-bold text-ink shadow-2xs">
                    <Flame className="h-4 w-4 text-amber-honey" />
                    <span>Streak: {session.streak}</span>
                  </div>
                </>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-teal-deep/25 bg-teal-soft/75 px-3.5 py-2 text-sm font-bold text-teal-deep shadow-2xs">
                  <BookOpen className="h-4 w-4" />
                  <span>Relaxed Mode</span>
                  {session.placedCount > 0 && (
                    <span className="border-l border-teal-deep/25 pl-2 text-xs font-semibold text-ink-muted">
                      {session.correctCount}/{session.placedCount} spot-on
                    </span>
                  )}
                </div>
              )}

              <span className="hidden items-center rounded-2xl border border-oak bg-card px-3 py-2 text-xs font-semibold text-ink-muted sm:inline-flex">
                Era: <strong className="ml-1 text-ink">{activeEraMeta.shortLabel}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startNewRun(session.mode, session.era)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs font-bold text-ink-muted shadow-2xs transition hover:border-oak-strong hover:bg-card-warm hover:text-ink active:scale-[0.98]"
                title="Deal a fresh timeline"
              >
                <RefreshCw className="h-4 w-4 text-navy-deep" />
                <span className="hidden sm:inline">New Run</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('setup')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
              >
                <SlidersHorizontal className="h-4 w-4 text-navy-deep" />
                <span>Mode &amp; Era</span>
              </button>
            </div>
          </div>

          {/* Optional Pass & Debate Co-Op Turn Banner */}
          {persisted.coopEnabled &&
            currentPlayerName &&
            session.turnState !== 'finished' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-honey/35 bg-amber-soft/75 px-4 py-2.5 text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-honey text-white shadow-2xs">
                    <Users className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="font-bold text-ink">
                      {currentPlayerName}’s Turn
                    </span>
                    <span className="ml-1.5 text-ink-muted">
                      — Debate together, then pick a slot on the timeline!
                    </span>
                  </div>
                </div>

                {session.turnState === 'placing' && (
                  <button
                    type="button"
                    onClick={handleRotateCoopTurn}
                    className="min-h-[38px] rounded-xl border border-amber-honey/30 bg-card/90 px-3 py-1 text-xs font-bold text-ink transition hover:bg-card"
                  >
                    Pass Turn
                  </button>
                )}
              </div>
            )}

          {/* TOP STAGE A: ACTIVE CARD TO PLACE */}
          {session.turnState === 'placing' && session.activeCard && (
            <section className="animate-fade-up flex flex-col items-center">
              <div
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', session.activeCard?.id ?? '');
                  e.dataTransfer.effectAllowed = 'move';
                  setIsDraggingActive(true);
                }}
                onDragEnd={() => setIsDraggingActive(false)}
                className={`shelf-card relative w-full max-w-2xl cursor-grab overflow-hidden rounded-3xl border-2 transition active:cursor-grabbing ${
                  isDraggingActive
                    ? 'scale-[0.98] border-amber-honey opacity-85 shadow-lg'
                    : 'border-navy-deep/30'
                }`}
              >
                <div className="h-2 w-full bg-navy-deep" />
                <div className="p-5 sm:p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-deep/20 bg-navy-soft px-3 py-1 text-xs font-bold text-navy-deep">
                        <HelpCircle className="h-3.5 w-3.5" />
                        Active Card · Year Hidden
                      </span>
                      <span className="rounded-full border border-oak bg-linen px-3 py-1 text-xs font-semibold text-ink-muted">
                        {session.activeCard.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {session.mode === 'relaxed' && session.deck.length > 0 && (
                        <button
                          type="button"
                          onClick={handleSkipRelaxedCard}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:bg-card-warm hover:text-ink"
                          title="Set this card aside for later and draw another"
                        >
                          <SkipForward className="h-3.5 w-3.5 text-teal-deep" />
                          Skip
                        </button>
                      )}
                      <span
                        className="hidden items-center gap-1 rounded-xl bg-linen px-2.5 py-1 text-xs font-semibold text-ink-soft sm:inline-flex"
                        title="You can drag this card or simply tap any + Place Here slot below"
                      >
                        <GripVertical className="h-3.5 w-3.5" />
                        Drag or Tap Slot
                      </span>
                    </div>
                  </div>

                  {/* Mysterious Year Seal + Title */}
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div
                      className="flex h-16 w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-navy-deep/35 bg-navy-soft/60 font-serif text-2xl font-bold tracking-widest text-navy-deep"
                      aria-label="Year hidden"
                    >
                      ????
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="font-serif text-2xl font-bold leading-snug text-ink sm:text-3xl">
                        {session.activeCard.title}
                      </h2>
                      <p className="mt-1.5 text-sm font-medium text-ink-muted">
                        Where does this milestone belong? Tap any{' '}
                        <strong className="font-bold text-navy-deep">+ Place Here</strong> slot on
                        the timeline below.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* TOP STAGE B: REVEAL & FUN FACT CARD */}
          {session.turnState === 'revealed' && session.lastOutcome && (
            <section className="animate-gentle-pop flex flex-col items-center">
              <div
                role="status"
                className={`shelf-card w-full max-w-3xl overflow-hidden rounded-3xl border-2 ${
                  session.lastOutcome.isCorrect
                    ? 'border-teal-deep/50 bg-teal-soft/55'
                    : 'border-amber-honey/55 bg-amber-soft/65'
                }`}
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white ${
                            session.lastOutcome.isCorrect
                              ? 'bg-teal-deep'
                              : 'bg-amber-honey'
                          }`}
                        >
                          {session.lastOutcome.isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Compass className="h-3.5 w-3.5" />
                          )}
                          {session.lastOutcome.isCorrect
                            ? 'Spot On!'
                            : 'Snapped to True Year'}
                        </span>

                        <span className="rounded-full border border-oak bg-card px-3 py-1 font-serif text-sm font-bold text-ink">
                          {session.lastOutcome.event.year}
                        </span>

                        <span className="rounded-full border border-oak bg-card/85 px-2.5 py-1 text-xs font-semibold text-ink-muted">
                          {ERA_LABEL_MAP[session.lastOutcome.event.era].label}
                        </span>

                        {isClassic && !session.lastOutcome.isCorrect && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rust/30 bg-rust-soft px-2.5 py-1 text-xs font-bold text-rust">
                            <Heart className="h-3 w-3" />
                            {session.hearts === 0
                              ? 'Last heart used'
                              : `${session.hearts} ${session.hearts === 1 ? 'heart' : 'hearts'} left`}
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                        {session.lastOutcome.event.title}
                      </h2>

                      <p className="mt-1 text-sm font-semibold text-ink-muted">
                        {session.lastOutcome.explanation}
                      </p>

                      {/* Warm Historical Fun Fact */}
                      <div className="mt-3.5 rounded-2xl border border-oak bg-card/92 px-4 py-3 text-sm leading-relaxed text-ink">
                        <span className="mr-1.5 font-bold text-navy-deep">History Note:</span>
                        {session.lastOutcome.event.funFact}
                      </div>
                    </div>

                    {/* Next Card CTA */}
                    <div className="flex shrink-0 flex-col justify-end sm:self-center">
                      <button
                        type="button"
                        onClick={handleAdvanceAfterReveal}
                        className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-navy-deep px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-navy-deep/90 active:scale-[0.98] sm:w-auto"
                      >
                        <span>
                          {willEndAfterReveal
                            ? 'View Summary'
                            : nextPlayerName
                              ? `Next: ${nextPlayerName}`
                              : 'Next Card'}
                        </span>
                        <ArrowRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* TOP STAGE C: END OF RUN SUMMARY */}
          {session.turnState === 'finished' && (
            <section className="animate-gentle-pop flex flex-col items-center">
              <div className="shelf-card w-full max-w-3xl overflow-hidden rounded-3xl border-2 border-navy-deep/35">
                <div className="h-2.5 w-full bg-navy-deep" />
                <div className="p-6 text-center sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-deep px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                      <Trophy className="h-3.5 w-3.5" />
                      {session.deckCompleted ? 'Era Mastered!' : 'Timeline Complete'}
                    </span>
                    {session.wasNewRecord && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/40 bg-amber-soft px-3 py-1 text-xs font-bold text-amber-honey">
                        <Sparkles className="h-3.5 w-3.5" />
                        New Personal Best!
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-3xl font-bold text-ink">
                    You Built a {session.timeline.length}-Card Timeline!
                  </h2>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
                    {session.deckCompleted
                      ? `Incredible work — you placed every single milestone in ${activeEraMeta.label}!`
                      : `Spanning ${session.timeline[0]?.year} to ${session.timeline[session.timeline.length - 1]?.year}. Browse any card below to revisit its story, or start a fresh run!`}
                  </p>

                  {/* Run Stats Pills */}
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-oak bg-linen/80 p-3">
                      <div className="font-serif text-2xl font-bold text-ink">
                        {session.timeline.length}
                      </div>
                      <div className="text-xs font-semibold text-ink-muted">
                        Cards on Line
                      </div>
                    </div>
                    <div className="rounded-2xl border border-oak bg-linen/80 p-3">
                      <div className="font-serif text-2xl font-bold text-teal-deep">
                        {session.placedCount > 0
                          ? `${Math.round((session.correctCount / session.placedCount) * 100)}%`
                          : '—'}
                      </div>
                      <div className="text-xs font-semibold text-ink-muted">
                        Spot-On ({session.correctCount}/{session.placedCount})
                      </div>
                    </div>
                    <div className="rounded-2xl border border-oak bg-linen/80 p-3">
                      <div className="font-serif text-2xl font-bold text-amber-honey">
                        {session.bestRunStreak}
                      </div>
                      <div className="text-xs font-semibold text-ink-muted">
                        Best Streak
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => startNewRun(session.mode, session.era)}
                      className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-navy-deep px-7 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-navy-deep/90 active:scale-[0.98]"
                    >
                      <RefreshCw className="h-5 w-5" />
                      <span>Play Again</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setScreen('setup')}
                      className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-6 py-3.5 text-sm font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
                    >
                      <SlidersHorizontal className="h-4 w-4 text-navy-deep" />
                      <span>Change Mode or Era</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* HORIZONTAL SCROLLABLE TIMELINE BOARD */}
          <TimelineBoard
            timeline={session.timeline}
            canPlace={session.turnState === 'placing' && session.activeCard !== null}
            newlyPlacedId={session.newlyPlacedId}
            inspectedId={inspectedEvent?.id ?? null}
            isDraggingActiveCard={isDraggingActive}
            onPlaceAtSlot={handlePlaceAtSlot}
            onInspectEvent={(event) =>
              setInspectedEvent((prev) => (prev?.id === event.id ? null : event))
            }
          />

          {/* TAP-TO-INSPECT STORY DRAWER FOR ANY PLACED CARD */}
          {inspectedEvent && (
            <section
              aria-label="Inspected historical event details"
              className="animate-fade-up shelf-card rounded-3xl border-2 border-navy-deep/30 bg-card p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-xl bg-navy-deep px-2.5 py-0.5 font-serif text-base font-bold text-white">
                      {inspectedEvent.year}
                    </span>
                    <span className="rounded-full border border-oak bg-linen px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                      {ERA_LABEL_MAP[inspectedEvent.era].label}
                    </span>
                    <span className="rounded-full border border-oak bg-linen px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                      {inspectedEvent.category}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ink">
                    {inspectedEvent.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                    {inspectedEvent.funFact}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedEvent(null)}
                  aria-label="Close event story"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-oak bg-linen text-ink-muted transition hover:border-oak-strong hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
