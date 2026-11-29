import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Feather,
  Landmark,
  MapPin,
  RotateCcw,
  Sparkles,
  TrainFront,
  Trophy,
  Undo2,
  Users,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  advanceScenarioRun,
  ALL_SCENARIOS,
  createFreshScenarioRun,
  getScenarioById,
  getScenarioNode,
  stepBackScenarioRun,
} from './engine';
import { loadCrossroadsState, saveCrossroadsState } from './storage';
import type {
  CrossroadsStorageState,
  HistoryScenario,
  ScenarioRun,
} from './types';
import { RealHistoryNoteCard } from './components/RealHistoryNoteCard';
import { HistoricalJournalDrawer } from './components/HistoricalJournalDrawer';

function EraIcon({ emblem }: { emblem: HistoryScenario['emblem'] }) {
  if (emblem === 'quill') return <Feather className="h-6 w-6" />;
  if (emblem === 'train') return <TrainFront className="h-6 w-6" />;
  return <Compass className="h-6 w-6" />;
}

export function CrossroadsGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<CrossroadsStorageState>(() =>
    loadCrossroadsState()
  );
  const [showJournal, setShowJournal] = useState(false);

  const pageTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveCrossroadsState(store);
  }, [store]);

  const activeScenario: HistoryScenario | null = useMemo(
    () =>
      store.activeScenarioId
        ? getScenarioById(store.activeScenarioId) ?? null
        : null,
    [store.activeScenarioId]
  );

  const activeRun: ScenarioRun | null = useMemo(() => {
    if (!activeScenario) return null;
    const saved = store.runsByScenarioId[activeScenario.id];
    if (saved && activeScenario.nodes[saved.nodeId]) return saved;
    return createFreshScenarioRun(activeScenario);
  }, [activeScenario, store.runsByScenarioId]);

  const scrollToTop = useCallback(() => {
    pageTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenScenario = useCallback((scenario: HistoryScenario) => {
    setStore((prev) => {
      const existing = prev.runsByScenarioId[scenario.id];
      const nextRun =
        existing && scenario.nodes[existing.nodeId]
          ? existing
          : createFreshScenarioRun(scenario);
      return {
        ...prev,
        activeScenarioId: scenario.id,
        runsByScenarioId: {
          ...prev.runsByScenarioId,
          [scenario.id]: nextRun,
        },
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReturnToLibrary = useCallback(() => {
    setStore((prev) => ({ ...prev, activeScenarioId: null }));
    setShowJournal(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleChoose = useCallback(
    (nextNodeId: string) => {
      if (!activeScenario || !activeRun) return;
      setStore((prev) => {
        const current =
          prev.runsByScenarioId[activeScenario.id] ??
          createFreshScenarioRun(activeScenario);
        const { nextRun, unlockedEndingId } = advanceScenarioRun(
          activeScenario,
          current,
          nextNodeId
        );

        const prevEndings =
          prev.unlockedEndingsByScenario[activeScenario.id] ?? [];
        const nextEndings =
          unlockedEndingId && !prevEndings.includes(unlockedEndingId)
            ? [...prevEndings, unlockedEndingId]
            : prevEndings;

        return {
          ...prev,
          runsByScenarioId: {
            ...prev.runsByScenarioId,
            [activeScenario.id]: nextRun,
          },
          unlockedEndingsByScenario: {
            ...prev.unlockedEndingsByScenario,
            [activeScenario.id]: nextEndings,
          },
        };
      });
      scrollToTop();
    },
    [activeRun, activeScenario, scrollToTop]
  );

  const handleBackOneStep = useCallback(() => {
    if (!activeScenario || !activeRun || activeRun.history.length === 0) return;
    setStore((prev) => {
      const current = prev.runsByScenarioId[activeScenario.id];
      if (!current) return prev;
      return {
        ...prev,
        runsByScenarioId: {
          ...prev.runsByScenarioId,
          [activeScenario.id]: stepBackScenarioRun(current),
        },
      };
    });
    scrollToTop();
  }, [activeRun, activeScenario, scrollToTop]);

  const handleRestartScenario = useCallback(() => {
    if (!activeScenario) return;
    setStore((prev) => ({
      ...prev,
      runsByScenarioId: {
        ...prev.runsByScenarioId,
        [activeScenario.id]: createFreshScenarioRun(activeScenario),
      },
    }));
    scrollToTop();
  }, [activeScenario, scrollToTop]);

  // ---------- VIEW 1: 3-SCENARIO ARCHIVAL LIBRARY ----------
  if (!activeScenario || !activeRun) {
    const totalEndings = ALL_SCENARIOS.reduce(
      (sum, s) => sum + s.endings.length,
      0
    );
    const totalUnlocked = ALL_SCENARIOS.reduce(
      (sum, s) => sum + (store.unlockedEndingsByScenario[s.id]?.length ?? 0),
      0
    );

    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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
              <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                Crossroads of History
              </h2>
              <p className="text-sm text-ink-muted">
                Step inside three vivid moments in American history—zero sudden
                death, rich real-history notes.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-bronze/25 bg-bronze-soft px-4 py-2 text-xs font-bold text-bronze">
            <Trophy className="h-4 w-4" />
            <span>
              {totalUnlocked}/{totalEndings} Endings Discovered
            </span>
          </div>
        </div>

        {/* 3 Historical Scenarios */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {ALL_SCENARIOS.map((sc) => {
            const unlocked = store.unlockedEndingsByScenario[sc.id] ?? [];
            const savedRun = store.runsByScenarioId[sc.id];
            const savedNode = savedRun
              ? getScenarioNode(sc, savedRun.nodeId)
              : null;
            const inProgress = Boolean(
              savedRun &&
                savedNode &&
                !savedNode.endingId &&
                savedRun.stepCount > 1
            );
            const completed = unlocked.length > 0;

            return (
              <article
                key={sc.id}
                className="shelf-card shelf-card-interactive flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="h-2 w-full bg-bronze" />
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-bronze-soft text-bronze">
                      <EraIcon emblem={sc.emblem} />
                    </span>
                    <div className="text-right">
                      <span className="font-serif text-2xl font-extrabold text-bronze">
                        {sc.year}
                      </span>
                      {completed && (
                        <div className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-bold text-emerald">
                          <CheckCircle2 className="h-3 w-3" />
                          Completed
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                    {sc.eraLabel}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-ink">
                    {sc.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                    {sc.summary}
                  </p>

                  {/* Endings Progress Box */}
                  <div className="my-4 rounded-2xl border border-oak bg-linen/70 px-3.5 py-2.5 text-xs">
                    <div className="font-bold text-ink">
                      {unlocked.length} of {sc.endings.length} endings unlocked
                    </div>
                    {inProgress && savedNode ? (
                      <div className="mt-0.5 text-bronze font-semibold">
                        In progress · {savedNode.title}
                      </div>
                    ) : (
                      <div className="mt-0.5 text-ink-soft">
                        ~8–10 min · Includes Real History Notes
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenScenario(sc)}
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-bronze px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-bronze-hover active:scale-[0.98]"
                  >
                    <span>
                      {inProgress
                        ? 'Resume Journey'
                        : completed
                          ? 'Play Again'
                          : 'Begin Journey'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    );
  }

  // ---------- VIEW 2: ARCHIVAL STORY READER ----------
  const currentNode = getScenarioNode(activeScenario, activeRun.nodeId);
  const endingObj = currentNode.endingId
    ? activeScenario.endings.find((e) => e.id === currentNode.endingId) ?? null
    : null;
  const scenarioUnlocked =
    store.unlockedEndingsByScenario[activeScenario.id] ?? [];
  const canStepBack = activeRun.history.length > 0;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Top Bar */}
      <div
        ref={pageTopRef}
        className="mb-5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReturnToLibrary}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-4 py-2 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Eras</span>
          </button>

          <span className="rounded-full border border-bronze/30 bg-bronze-soft px-3 py-1 text-xs font-extrabold text-bronze">
            {activeScenario.year} · {activeScenario.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowJournal(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-bronze/25 bg-bronze-soft px-3.5 py-2 text-sm font-bold text-bronze transition hover:bg-bronze hover:text-white"
          >
            <BookOpen className="h-4 w-4" />
            <span>Journal ({activeRun.peopleMet.length + activeRun.placesVisited.length})</span>
          </button>

          <button
            type="button"
            onClick={handleRestartScenario}
            title="Start this scenario over"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3 py-2 text-sm font-semibold text-ink-muted transition hover:border-oak-strong hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* Warm Archival Parchment Story Card */}
      <article
        key={currentNode.id}
        className="animate-fade-up mx-auto w-full max-w-3xl rounded-3xl border border-oak-strong bg-card p-3 shadow-md sm:p-5"
      >
        <div className="rounded-2xl border border-bronze/25 bg-gradient-to-b from-[#FFFDF9] to-[#F7F0E2]/70 px-5 py-7 sm:px-9 sm:py-9">
          {/* Dateline & Scene Heading */}
          <header className="border-b border-oak/75 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-bronze">
              <span>{currentNode.dateline}</span>
              <span className="inline-flex items-center gap-1 font-semibold normal-case tracking-normal text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-bronze" />
                {currentNode.location}
              </span>
            </div>
            <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {currentNode.title}
            </h1>
          </header>

          {/* Story Prose */}
          <div className="mt-6 space-y-5 font-serif text-[1.08rem] leading-[1.85] text-ink sm:text-[1.15rem]">
            {currentNode.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {/* Expandable Real History Note (never interrupts flow!) */}
          {currentNode.historyNote && (
            <RealHistoryNoteCard note={currentNode.historyNote} />
          )}

          {/* Choices OR Chapter Summary at Ending */}
          {endingObj ? (
            <section className="animate-gentle-pop mt-7 rounded-3xl border border-bronze/30 bg-bronze-soft/60 p-6">
              <div className="text-center">
                <span className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-bronze text-white shadow-sm">
                  <Trophy className="h-6 w-6" />
                </span>
                <p className="text-xs font-extrabold uppercase tracking-widest text-bronze">
                  Chapter Summary · Ending {scenarioUnlocked.length} of{' '}
                  {activeScenario.endings.length}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
                  {endingObj.title}
                </h3>
                <p className="mt-0.5 font-serif text-sm italic text-ink-muted">
                  {endingObj.subtitle}
                </p>
              </div>

              {/* People & Places Recap */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-oak bg-card p-3.5">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-bronze">
                    <Users className="h-3.5 w-3.5" />
                    People Met
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {activeRun.peopleMet.length > 0
                      ? activeRun.peopleMet.join(' · ')
                      : 'Travelers along the route'}
                  </p>
                </div>
                <div className="rounded-2xl border border-oak bg-card p-3.5">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-bronze">
                    <MapPin className="h-3.5 w-3.5" />
                    Places Visited
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {activeRun.placesVisited.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Historical Facts Unlocked Along This Path */}
              {activeRun.unlockedNotes.length > 0 && (
                <div className="mt-4 rounded-2xl border border-bronze/25 bg-card p-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-bronze">
                    <Landmark className="h-4 w-4" />
                    Real History Facts Unlocked ({activeRun.unlockedNotes.length})
                  </div>
                  <ul className="space-y-2.5">
                    {activeRun.unlockedNotes.map((note) => (
                      <li key={note.title} className="text-xs leading-relaxed">
                        <strong className="font-bold text-ink">
                          {note.title}:
                        </strong>{' '}
                        <span className="text-ink-muted">{note.fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestartScenario}
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-bronze px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-bronze-hover active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Replay for Another Ending</span>
                </button>
                <button
                  type="button"
                  onClick={handleReturnToLibrary}
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border border-bronze/30 bg-card px-5 py-2.5 text-sm font-bold text-bronze transition hover:bg-bronze-soft"
                >
                  <span>Choose Another Era</span>
                </button>
              </div>
            </section>
          ) : (
            <div className="mt-7 flex flex-col gap-3">
              {currentNode.choices.map((choice, idx) => (
                <button
                  key={`${currentNode.id}-${idx}`}
                  type="button"
                  onClick={() => handleChoose(choice.nextId)}
                  className="group flex min-h-[58px] w-full items-center justify-between gap-4 rounded-2xl border border-oak-strong/80 bg-card px-5 py-3.5 text-left shadow-2xs transition hover:border-bronze/70 hover:bg-bronze-soft/45 active:scale-[0.99]"
                >
                  <span className="font-serif text-base font-bold leading-snug text-ink">
                    {choice.label}
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-bronze/70 transition-transform group-hover:translate-x-0.5 group-hover:text-bronze" />
                </button>
              ))}
            </div>
          )}

          {/* Folio Footer with "Back One Step" */}
          <footer className="mt-7 flex items-center justify-between border-t border-oak/70 pt-4 text-xs font-semibold text-ink-soft">
            <button
              type="button"
              disabled={!canStepBack}
              onClick={handleBackOneStep}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3.5 py-1.5 text-xs font-bold text-ink-muted transition hover:border-bronze/40 hover:text-bronze disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Back One Step</span>
            </button>

            <span className="font-serif italic">
              Entry {activeRun.stepCount}
            </span>

            <button
              type="button"
              onClick={() => setShowJournal(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-bronze hover:bg-bronze-soft/60"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Journal</span>
            </button>
          </footer>
        </div>
      </article>

      {showJournal && (
        <HistoricalJournalDrawer
          scenario={activeScenario}
          run={activeRun}
          onClose={() => setShowJournal(false)}
        />
      )}
    </main>
  );
}
