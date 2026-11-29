import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Feather,
  Hand,
  Lock,
  RefreshCw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  formatStoryDate,
  loadFoldingStoryState,
  saveFoldingStoryState,
} from './storage';
import type {
  ActiveStorySession,
  FoldingStoryPersistedState,
  SavedStory,
  StoryGenre,
  StoryPhase,
  TurnCountOption,
} from './types';
import { SetupPanel } from './components/SetupPanel';
import { StorybookPage } from './components/StorybookPage';
import { StorybookArchive } from './components/StorybookArchive';

export function FoldingStoryGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<FoldingStoryPersistedState>(() =>
    loadFoldingStoryState()
  );
  const [activeTab, setActiveTab] = useState<'write' | 'archive'>('write');
  const [phase, setPhase] = useState<StoryPhase>('setup');
  const [finishedSession, setFinishedSession] =
    useState<ActiveStorySession | null>(null);
  const [draftLine, setDraftLine] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const updatePersisted = useCallback(
    (
      updater: (
        prev: FoldingStoryPersistedState
      ) => FoldingStoryPersistedState
    ) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveFoldingStoryState(next);
        return next;
      });
    },
    []
  );

  const activeSession =
    phase === 'unfolding' ? finishedSession : persisted.inProgress;

  const cleanDefaultPlayers = useMemo(() => {
    const cleaned = persisted.defaultPlayers.map(
      (p, idx) => p.trim() || `Player ${idx + 1}`
    );
    return cleaned.length >= 2 ? cleaned : ['Player 1', 'Player 2'];
  }, [persisted.defaultPlayers]);

  const handleStartStory = (config: {
    title: string;
    openingLine: string;
    genre?: StoryGenre;
  }) => {
    const players = cleanDefaultPlayers;
    const newSession: ActiveStorySession = {
      id: `story-${Date.now()}`,
      title: config.title,
      genre: config.genre,
      totalTurns: persisted.defaultTurns,
      players,
      lines: [
        {
          id: `line-0-${Date.now()}`,
          text: config.openingLine,
          author: 'Opening Line',
          isOpening: true,
        },
      ],
      currentTurn: 1,
      savedStoryId: null,
      createdAt: Date.now(),
    };

    updatePersisted((prev) => ({
      ...prev,
      inProgress: newSession,
    }));
    setFinishedSession(null);
    setDraftLine('');
    setPhase('curtain');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeInProgress = () => {
    if (!persisted.inProgress) return;
    setDraftLine('');
    // Always resume on the Privacy Curtain so nobody accidentally glimpses earlier lines!
    setPhase('curtain');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDiscardInProgress = () => {
    updatePersisted((prev) => ({ ...prev, inProgress: null }));
    setPhase('setup');
  };

  const handleReadyToWrite = () => {
    setPhase('writing');
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleFoldAndPass = () => {
    const session = persisted.inProgress;
    const text = draftLine.trim();
    if (!session || text.length === 0) return;

    const currentWriter =
      session.players[(session.currentTurn - 1) % session.players.length] ??
      `Player ${session.currentTurn}`;

    const nextLines = [
      ...session.lines,
      {
        id: `line-${session.currentTurn}-${Date.now()}`,
        text,
        author: currentWriter,
      },
    ];

    const isFinalTurn = session.currentTurn >= session.totalTurns;

    if (isFinalTurn) {
      const completed: ActiveStorySession = {
        ...session,
        lines: nextLines,
        currentTurn: session.totalTurns + 1,
      };
      setFinishedSession(completed);
      updatePersisted((prev) => ({
        ...prev,
        inProgress: null,
      }));
      setDraftLine('');
      setPhase('unfolding');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const updated: ActiveStorySession = {
        ...session,
        lines: nextLines,
        currentTurn: session.currentTurn + 1,
      };
      updatePersisted((prev) => ({
        ...prev,
        inProgress: updated,
      }));
      setDraftLine('');
      setPhase('curtain');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChangeFinishedTitle = (nextTitle: string) => {
    if (!finishedSession) return;
    const updated = { ...finishedSession, title: nextTitle };
    setFinishedSession(updated);

    // If already saved to Storybook, keep the saved copy's title synced live
    if (updated.savedStoryId) {
      updatePersisted((prev) => ({
        ...prev,
        savedStories: prev.savedStories.map((s) =>
          s.id === updated.savedStoryId
            ? { ...s, title: nextTitle.trim() || 'Our Unfolded Story' }
            : s
        ),
      }));
    }
  };

  const handleSaveToStorybook = () => {
    if (!finishedSession || finishedSession.savedStoryId) return;

    const savedId = `saved-${Date.now()}`;
    const entry: SavedStory = {
      id: savedId,
      title: finishedSession.title.trim() || 'Our Unfolded Story',
      genre: finishedSession.genre,
      players: finishedSession.players,
      lines: finishedSession.lines,
      savedAt: Date.now(),
      dateLabel: formatStoryDate(new Date()),
    };

    setFinishedSession({ ...finishedSession, savedStoryId: savedId });
    updatePersisted((prev) => ({
      ...prev,
      savedStories: [entry, ...prev.savedStories],
    }));
  };

  const handleRenameArchivedStory = (storyId: string, newTitle: string) => {
    updatePersisted((prev) => ({
      ...prev,
      savedStories: prev.savedStories.map((s) =>
        s.id === storyId ? { ...s, title: newTitle } : s
      ),
    }));
  };

  const handleDeleteArchivedStory = (storyId: string) => {
    updatePersisted((prev) => ({
      ...prev,
      savedStories: prev.savedStories.filter((s) => s.id !== storyId),
    }));
  };

  const currentWriterName =
    activeSession && activeSession.currentTurn <= activeSession.totalTurns
      ? activeSession.players[
          (activeSession.currentTurn - 1) % activeSession.players.length
        ]
      : '';

  const previousLine =
    activeSession && activeSession.lines.length > 0
      ? activeSession.lines[activeSession.lines.length - 1]
      : null;

  const isFinalTurn = Boolean(
    activeSession && activeSession.currentTurn === activeSession.totalTurns
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {/* Top Tab Switcher: Write Story vs Saved Stories */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-oak bg-card p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              setActiveTab('write');
              if (persisted.inProgress && phase === 'writing') {
                setPhase('curtain');
              }
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'write'
                ? 'bg-sepia text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Feather className="h-4 w-4" />
            <span>Write Story</span>
          </button>

          <button
            type="button"
            onClick={() => {
              // Fold paper safely if leaving mid-turn
              if (phase === 'writing') setPhase('curtain');
              setActiveTab('archive');
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'archive'
                ? 'bg-sepia text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Saved Stories ({persisted.savedStories.length})</span>
          </button>
        </div>

        {activeTab === 'write' &&
          (phase === 'curtain' || phase === 'writing') &&
          activeSession && (
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[42px] rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink"
            >
              Pause &amp; Setup
            </button>
          )}
      </div>

      {/* SAVED STORIES ARCHIVE TAB */}
      {activeTab === 'archive' && (
        <StorybookArchive
          savedStories={persisted.savedStories}
          onRenameStory={handleRenameArchivedStory}
          onDeleteStory={handleDeleteArchivedStory}
          onStartNewStory={() => {
            setActiveTab('write');
            setPhase('setup');
          }}
        />
      )}

      {/* WRITE STORY TAB */}
      {activeTab === 'write' && (
        <>
          {/* PHASE 0: SETUP */}
          {phase === 'setup' && (
            <SetupPanel
              turns={persisted.defaultTurns}
              players={persisted.defaultPlayers}
              inProgress={persisted.inProgress}
              onChangeTurns={(defaultTurns: TurnCountOption) =>
                updatePersisted((prev) => ({ ...prev, defaultTurns }))
              }
              onChangePlayers={(defaultPlayers: string[]) =>
                updatePersisted((prev) => ({ ...prev, defaultPlayers }))
              }
              onResumeInProgress={handleResumeInProgress}
              onDiscardInProgress={handleDiscardInProgress}
              onStartStory={handleStartStory}
            />
          )}

          {/* PHASE 1: PRIVACY CURTAIN */}
          {phase === 'curtain' && activeSession && (
            <section className="animate-fade-up my-auto flex flex-1 flex-col items-center justify-center py-4">
              <div className="shelf-card w-full max-w-xl overflow-hidden rounded-3xl text-center">
                <div className="h-2.5 w-full bg-sepia" />
                <div className="flex flex-col items-center px-6 py-10 sm:px-10 sm:py-12">
                  {/* Folded-paper turn progress pill */}
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sepia/25 bg-sepia-soft px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-sepia">
                    <ScrollText className="h-3.5 w-3.5" />
                    <span>
                      Line {activeSession.currentTurn} of {activeSession.totalTurns}
                      {isFinalTurn ? ' · Grand Finale!' : ''}
                    </span>
                  </div>

                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-sepia/25 bg-sepia-soft text-sepia shadow-xs">
                    <Hand className="h-10 w-10" />
                  </div>

                  <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    Pass the Surface to {currentWriterName}
                  </h2>

                  <p className="mt-3 max-w-md text-base leading-relaxed text-ink-muted">
                    Earlier lines are safely folded out of sight. Hand the device over — tap
                    below when{' '}
                    <strong className="font-semibold text-ink">{currentWriterName}</strong> is
                    ready to peek at just the latest line!
                  </p>

                  {/* Visual folded-paper progress strip */}
                  <div
                    className="mt-6 flex items-center gap-1.5"
                    aria-label={`Progress: turn ${activeSession.currentTurn} of ${activeSession.totalTurns}`}
                  >
                    {Array.from({ length: activeSession.totalTurns }, (_, idx) => {
                      const turnNum = idx + 1;
                      const isDone = turnNum < activeSession.currentTurn;
                      const isNow = turnNum === activeSession.currentTurn;
                      return (
                        <span
                          key={turnNum}
                          className={`h-2.5 rounded-full transition-all ${
                            isNow
                              ? 'w-7 bg-sepia'
                              : isDone
                                ? 'w-3 bg-teal-deep/75'
                                : 'w-3 bg-oak'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleReadyToWrite}
                    className="mt-8 inline-flex min-h-[60px] w-full max-w-sm items-center justify-center gap-2.5 rounded-2xl bg-sepia px-8 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-sepia-hover active:scale-[0.98]"
                  >
                    <span>Tap When Ready</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* PHASE 2: WRITING SCREEN */}
          {phase === 'writing' && activeSession && previousLine && (
            <div className="animate-fade-up mx-auto flex w-full max-w-3xl flex-col gap-5">
              {/* Subtle Progress & Writer Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-sepia/25 bg-sepia-soft px-3.5 py-2 text-sm font-bold text-sepia">
                  <Feather className="h-4 w-4" />
                  <span>{currentWriterName}’s Turn</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                    Line {activeSession.currentTurn} of {activeSession.totalTurns}
                  </span>
                  <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
                    {Array.from({ length: activeSession.totalTurns }, (_, idx) => {
                      const turnNum = idx + 1;
                      const isDone = turnNum < activeSession.currentTurn;
                      const isNow = turnNum === activeSession.currentTurn;
                      return (
                        <span
                          key={turnNum}
                          className={`h-2 rounded-full ${
                            isNow
                              ? 'w-5 bg-sepia'
                              : isDone
                                ? 'w-2.5 bg-teal-deep'
                                : 'w-2.5 bg-oak'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Folded Paper Note Card showing ONLY the single most recent line */}
              <section className="shelf-card relative overflow-hidden rounded-3xl border-2 border-[#D8C5AE] bg-[#FFFDF7]">
                {/* Decorative folded-edge banner */}
                <div className="flex items-center justify-between border-b border-dashed border-[#D8C5AE] bg-linen/80 px-5 py-2.5 text-xs font-bold text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-sepia" />
                    {activeSession.currentTurn === 1
                      ? 'Opening Line'
                      : `${activeSession.currentTurn - 1} earlier ${
                          activeSession.currentTurn - 1 === 1 ? 'line' : 'lines'
                        } folded out of sight`}
                  </span>
                  <span className="text-sepia">Latest Line Visible</span>
                </div>

                <div className="p-6 sm:p-8">
                  <p className="font-serif text-xl italic leading-relaxed text-ink sm:text-2xl">
                    “{previousLine.text}”
                  </p>
                </div>
              </section>

              {/* Comfortable Writing Area */}
              <section className="shelf-card rounded-3xl p-5 sm:p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="folding-story-textarea"
                    className="font-serif text-lg font-bold text-ink"
                  >
                    {isFinalTurn
                      ? 'Write the Grand Finale!'
                      : 'Continue the story…'}
                  </label>

                  {isFinalTurn ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-3 py-1 text-xs font-bold text-amber-honey">
                      <Sparkles className="h-3.5 w-3.5" />
                      Final Turn — Wrap It Up!
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-ink-soft">
                      Nudge: 1–2 lively sentences
                    </span>
                  )}
                </div>

                <textarea
                  ref={textareaRef}
                  id="folding-story-textarea"
                  rows={4}
                  maxLength={320}
                  value={draftLine}
                  onChange={(e) => setDraftLine(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleFoldAndPass();
                    }
                  }}
                  placeholder={
                    isFinalTurn
                      ? 'Bring the story to a cozy, funny, or surprising ending in 1–2 sentences…'
                      : 'Write 1–2 sentences picking up right from the line above—leave a fun twist for the next writer!'
                  }
                  className="w-full resize-y rounded-2xl border-2 border-oak bg-linen/60 p-4 text-lg leading-relaxed text-ink placeholder:text-ink-soft focus:border-sepia focus:bg-card focus:outline-none"
                />

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs font-medium text-ink-muted">
                    {draftLine.trim().length === 0
                      ? 'Tap here to type with your Surface touch keyboard or physical keyboard.'
                      : draftLine.trim().length > 210
                        ? 'Great detail! Remember 1–2 snappy sentences keep the pace fun.'
                        : `${draftLine.trim().length} characters · Looking good!`}
                  </span>

                  <button
                    type="button"
                    disabled={draftLine.trim().length === 0}
                    onClick={handleFoldAndPass}
                    className={`inline-flex min-h-[58px] w-full shrink-0 items-center justify-center gap-2.5 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
                      draftLine.trim().length > 0
                        ? 'bg-sepia text-white shadow-sm hover:bg-sepia-hover'
                        : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
                    }`}
                  >
                    <ScrollText className="h-5 w-5" />
                    <span>
                      {isFinalTurn ? 'Fold & Unfold the Story!' : 'Fold & Pass'}
                    </span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* PHASE 3: GRAND UNFOLDING */}
          {phase === 'unfolding' && finishedSession && (
            <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-5">
              {/* Warm Celebration Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-honey/35 bg-amber-soft/75 px-5 py-3.5 text-sm font-bold text-ink">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 shrink-0 text-amber-honey" />
                  <span>
                    Grand Unfolding! Gather around and read your family masterpiece aloud.
                  </span>
                </div>
              </div>

              {/* Unfolding Storybook Page */}
              <StorybookPage
                title={finishedSession.title}
                genre={finishedSession.genre}
                dateLabel={formatStoryDate(new Date())}
                players={finishedSession.players}
                lines={finishedSession.lines}
                animateUnfold={true}
                onChangeTitle={handleChangeFinishedTitle}
              />

              {/* Save to Storybook & Next Story Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSaveToStorybook}
                  disabled={Boolean(finishedSession.savedStoryId)}
                  className={`inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:flex-initial ${
                    finishedSession.savedStoryId
                      ? 'border-2 border-teal-deep/40 bg-teal-soft text-teal-deep'
                      : 'bg-teal-deep text-white shadow-sm hover:bg-teal-hover'
                  }`}
                >
                  {finishedSession.savedStoryId ? (
                    <>
                      <BookmarkCheck className="h-5 w-5" />
                      <span>Saved to Storybook</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-5 w-5" />
                      <span>Save to Storybook</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFinishedSession(null);
                    setPhase('setup');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-sepia px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-sepia-hover active:scale-[0.98]"
                >
                  <RefreshCw className="h-5 w-5" />
                  <span>Start Another Story</span>
                </button>

                {persisted.savedStories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('archive')}
                    className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-3.5 text-sm font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm"
                  >
                    <BookOpen className="h-4 w-4 text-sepia" />
                    <span>Saved Stories ({persisted.savedStories.length})</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
