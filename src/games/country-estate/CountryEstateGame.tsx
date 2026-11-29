import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  ChevronRight,
  Feather,
  RotateCcw,
  Sparkles,
  Trophy,
  Undo2,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  applyStoryChoice,
  createFreshRun,
  ESTATE_STORY,
  getAvailableChoices,
  getEndingById,
  getStoryNode,
  stepBackRun,
} from './engine';
import {
  loadCountryEstateState,
  saveCountryEstateState,
} from './storage';
import {
  ACT_LABELS,
  TRAIT_META,
  type CountryEstateStorageState,
  type EstateTraitKey,
  type StoryChoice,
} from './types';
import { DecorativeDivider } from './components/DecorativeDivider';
import { WeekendJournalDrawer } from './components/WeekendJournalDrawer';
import { EndingsModal } from './components/EndingsModal';

export function CountryEstateGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<CountryEstateStorageState>(() =>
    loadCountryEstateState()
  );
  const [showJournal, setShowJournal] = useState(false);
  const [showEndings, setShowEndings] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  const pageTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveCountryEstateState(store);
  }, [store]);

  const currentNode = useMemo(
    () => getStoryNode(store.currentRun.nodeId),
    [store.currentRun.nodeId]
  );

  const availableChoices = useMemo(
    () => getAvailableChoices(currentNode, store.currentRun.flags),
    [currentNode, store.currentRun.flags]
  );

  const endingDef = useMemo(
    () =>
      currentNode.endingId ? getEndingById(currentNode.endingId) ?? null : null,
    [currentNode.endingId]
  );

  const scrollToBookTop = useCallback(() => {
    pageTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleChoose = useCallback(
    (choice: StoryChoice) => {
      setStore((prev) => {
        const { nextRun, unlockedEndingId } = applyStoryChoice(
          prev.currentRun,
          choice
        );
        let unlockedEndings = prev.unlockedEndings;
        let runsCompleted = prev.runsCompleted;

        if (unlockedEndingId) {
          runsCompleted += 1;
          if (!unlockedEndings.includes(unlockedEndingId)) {
            unlockedEndings = [...unlockedEndings, unlockedEndingId];
          }
        }

        return {
          ...prev,
          currentRun: nextRun,
          unlockedEndings,
          runsCompleted,
        };
      });
      setConfirmRestart(false);
      scrollToBookTop();
    },
    [scrollToBookTop]
  );

  const handleStepBack = useCallback(() => {
    if (store.currentRun.history.length === 0) return;
    setStore((prev) => ({
      ...prev,
      currentRun: stepBackRun(prev.currentRun),
    }));
    scrollToBookTop();
  }, [scrollToBookTop, store.currentRun.history.length]);

  const handleNewWeekend = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      currentRun: createFreshRun(),
    }));
    setConfirmRestart(false);
    scrollToBookTop();
  }, [scrollToBookTop]);

  const totalEndings = ESTATE_STORY.endings.length;
  const collectedCount = store.unlockedEndings.length;
  const canStepBack = store.currentRun.history.length > 0;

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
            <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
              The Country Estate
            </h2>
            <p className="text-xs text-ink-muted">
              Pemberton Hall · Derbyshire, October
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEndings(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-burgundy/25 bg-burgundy-soft px-3.5 py-2 text-sm font-bold text-burgundy transition hover:bg-burgundy hover:text-white active:scale-[0.98]"
          >
            <BookMarked className="h-4 w-4" />
            <span>
              Endings ({collectedCount}/{totalEndings})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowJournal(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-bold text-ink transition hover:border-burgundy/40 hover:bg-card-warm active:scale-[0.98]"
          >
            <Feather className="h-4 w-4 text-burgundy" />
            <span>Weekend Journal</span>
          </button>

          {confirmRestart ? (
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-burgundy/35 bg-burgundy-soft px-3 py-1.5">
              <span className="text-xs font-bold text-burgundy">
                Start fresh?
              </span>
              <button
                type="button"
                onClick={handleNewWeekend}
                className="min-h-[34px] rounded-xl bg-burgundy px-2.5 py-1 text-xs font-bold text-white"
              >
                Begin Again
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="min-h-[34px] rounded-xl px-2 py-1 text-xs font-bold text-ink-muted"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestart(true)}
              title="Begin a new weekend visit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3 py-2 text-sm font-semibold text-ink-muted transition hover:border-oak-strong hover:text-ink"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Restart</span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle 4-Act Weekend Ribbon */}
      <div
        ref={pageTopRef}
        className="mb-5 grid grid-cols-4 gap-1.5 rounded-2xl border border-oak bg-card/85 p-1.5 shadow-2xs"
      >
        {([1, 2, 3, 4] as const).map((act) => {
          const isCurrent = currentNode.act === act;
          const isPast = act < currentNode.act;
          return (
            <div
              key={act}
              className={`rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition sm:text-xs ${
                isCurrent
                  ? 'bg-burgundy text-white shadow-2xs'
                  : isPast
                    ? 'bg-burgundy-soft/60 text-burgundy'
                    : 'text-ink-soft'
              }`}
            >
              <span className="hidden sm:inline">{ACT_LABELS[act]}</span>
              <span className="sm:hidden">Act {act}</span>
            </div>
          );
        })}
      </div>

      {/* Warm Book-Page Reading Card */}
      <article
        key={currentNode.id}
        className="animate-fade-up mx-auto w-full max-w-3xl rounded-3xl border border-oak-strong/80 bg-card p-3 shadow-md sm:p-5"
      >
        {/* Inner Regency Double-Rule Book Frame */}
        <div className="rounded-2xl border border-burgundy/20 bg-gradient-to-b from-[#FFFDF9] to-[#FAF5EA]/65 px-5 py-7 sm:px-10 sm:py-9">
          {/* Chapter Eyebrow & Heading */}
          <header className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-burgundy">
              {currentNode.actTitle}
            </p>
            <h1 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {currentNode.chapter}
            </h1>
            <p className="mt-1 font-serif text-sm italic text-ink-muted">
              {currentNode.location}
            </p>
            <DecorativeDivider className="mt-4" />
          </header>

          {/* Story Prose with Generous Book-Page Readability */}
          <div className="mt-6 space-y-5 font-serif text-[1.08rem] leading-[1.85] text-ink sm:text-[1.16rem]">
            {currentNode.paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.82] first-letter:text-burgundy'
                    : ''
                }
              >
                {para}
              </p>
            ))}
          </div>

          <DecorativeDivider className="my-7" />

          {/* Tactile Choice Buttons OR Epilogue Celebration */}
          {endingDef ? (
            <section className="animate-gentle-pop rounded-3xl border border-burgundy/25 bg-burgundy-soft/55 p-6 text-center">
              <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy text-white shadow-sm">
                <Trophy className="h-6 w-6" />
              </div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-burgundy">
                Finis · Ending Unlocked ({collectedCount}/{totalEndings})
              </p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
                {endingDef.title}
              </h3>
              <p className="mt-0.5 font-serif text-sm italic text-ink-muted">
                {endingDef.subtitle}
              </p>

              {/* Soft Trait Summary for This Run */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {(['wit', 'charm', 'curiosity'] as EstateTraitKey[]).map(
                  (t) => (
                    <span
                      key={t}
                      className="rounded-full border border-burgundy/20 bg-card px-3 py-1 text-xs font-bold text-ink"
                    >
                      {TRAIT_META[t].label}: {store.currentRun.traits[t]}
                    </span>
                  )
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleNewWeekend}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-burgundy px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-burgundy-hover active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Begin Another Weekend</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEndings(true)}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-burgundy/30 bg-card px-5 py-2.5 text-sm font-bold text-burgundy transition hover:bg-burgundy-soft"
                >
                  <BookMarked className="h-4 w-4" />
                  <span>View Endings ({collectedCount}/{totalEndings})</span>
                </button>
              </div>
            </section>
          ) : (
            <div className="flex flex-col gap-3">
              {availableChoices.map((choice, idx) => (
                <button
                  key={`${currentNode.id}-${idx}`}
                  type="button"
                  onClick={() => handleChoose(choice)}
                  className={`group flex min-h-[60px] w-full items-center justify-between gap-4 rounded-2xl border px-5 py-3.5 text-left transition active:scale-[0.99] ${
                    choice.requiresFlag
                      ? 'border-amber-honey/55 bg-amber-soft/75 text-ink shadow-xs hover:bg-amber-soft'
                      : 'border-oak-strong/80 bg-card text-ink shadow-2xs hover:border-burgundy/60 hover:bg-burgundy-soft/35'
                  }`}
                >
                  <div>
                    {choice.requiresFlag && (
                      <div className="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-glow/65 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink">
                        <Sparkles className="h-2.5 w-2.5" />
                        Special Discovery ·{' '}
                        {ESTATE_STORY.flagsMeta[choice.requiresFlag].label}
                      </div>
                    )}
                    <div className="font-serif text-base font-bold leading-snug text-ink sm:text-[1.04rem]">
                      {choice.label}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-burgundy/70 transition-transform group-hover:translate-x-0.5 group-hover:text-burgundy" />
                </button>
              ))}
            </div>
          )}

          {/* Book Folio Footer: Page Number & Step Back (Undo) */}
          <footer className="mt-7 flex items-center justify-between border-t border-oak/70 pt-4 text-xs font-semibold text-ink-soft">
            <button
              type="button"
              disabled={!canStepBack}
              onClick={handleStepBack}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3.5 py-1.5 text-xs font-bold text-ink-muted transition hover:border-burgundy/40 hover:text-burgundy disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Step Back</span>
            </button>

            <span className="font-serif italic">
              Page {store.currentRun.scenesRead}
            </span>

            <button
              type="button"
              onClick={() => setShowJournal(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-burgundy hover:bg-burgundy-soft/60"
            >
              <Feather className="h-3.5 w-3.5" />
              <span>Journal</span>
            </button>
          </footer>
        </div>
      </article>

      {/* Modals / Drawers */}
      {showJournal && (
        <WeekendJournalDrawer
          run={store.currentRun}
          currentAct={currentNode.act}
          onClose={() => setShowJournal(false)}
        />
      )}

      {showEndings && (
        <EndingsModal
          unlockedEndings={store.unlockedEndings}
          onClose={() => setShowEndings(false)}
        />
      )}
    </main>
  );
}
