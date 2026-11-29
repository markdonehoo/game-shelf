import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookImage,
  BookmarkCheck,
  BookmarkPlus,
  Brush,
  Dices,
  Hand,
  MessageSquareQuote,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  MAX_SAVED_ALBUMS,
  addAlbumCapped,
  formatAlbumDate,
  loadSketchbookState,
  pickRandomPrompt,
  saveSketchbookState,
} from './storage';
import type {
  ChainRoundLength,
  ChainStep,
  ChainStepKind,
  SavedSketchbookAlbum,
  TelephoneSketchbookPersistedState,
} from './types';
import { SetupPanel } from './components/SetupPanel';
import {
  SketchCanvas,
  type SketchCanvasHandle,
} from './components/SketchCanvas';
import { ComicStripView } from './components/ComicStripView';
import { SketchbookArchive } from './components/SketchbookArchive';

type Phase = 'setup' | 'curtain' | 'turn' | 'reveal';

interface ActiveChain {
  players: string[];
  /** Total steps = 1 initial prompt + rounds (5 for 4-round chain, 7 for 6-round chain) */
  totalSteps: number;
  currentStepNumber: number; // 1..totalSteps
  steps: ChainStep[];
  albumTitle: string;
  savedAlbumId: string | null;
}

function getStepKind(stepNumber: number): ChainStepKind {
  if (stepNumber === 1) return 'prompt';
  return stepNumber % 2 === 0 ? 'drawing' : 'guess';
}

export function TelephoneSketchbookGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<TelephoneSketchbookPersistedState>(
    () => loadSketchbookState()
  );
  const [activeTab, setActiveTab] = useState<'play' | 'archive'>('play');
  const [phase, setPhase] = useState<Phase>('setup');
  const [chain, setChain] = useState<ActiveChain | null>(null);

  const [textDraft, setTextDraft] = useState('');
  const [strokeCount, setStrokeCount] = useState(0);

  const canvasRef = useRef<SketchCanvasHandle | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const updatePersisted = useCallback(
    (
      updater: (
        prev: TelephoneSketchbookPersistedState
      ) => TelephoneSketchbookPersistedState
    ) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveSketchbookState(next);
        return next;
      });
    },
    []
  );

  const cleanPlayers = useMemo(() => {
    const cleaned = persisted.defaultPlayers.map(
      (p, idx) => p.trim() || `Player ${idx + 1}`
    );
    return cleaned.length >= 2 ? cleaned : ['Player 1', 'Player 2'];
  }, [persisted.defaultPlayers]);

  const handleStartChain = () => {
    const totalSteps = persisted.defaultRounds + 1; // 5 (Write->Draw->Guess->Draw->Guess) or 7
    setChain({
      players: cleanPlayers,
      totalSteps,
      currentStepNumber: 1,
      steps: [],
      albumTitle: 'Our Sketchbook Chain',
      savedAlbumId: null,
    });
    setTextDraft('');
    setStrokeCount(0);
    setPhase('curtain');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReadyForTurn = () => {
    setPhase('turn');
    setStrokeCount(0);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleRollRandomPrompt = () => {
    setTextDraft((prev) => pickRandomPrompt(prev));
  };

  const handleCompleteTurn = () => {
    if (!chain) return;

    const stepNum = chain.currentStepNumber;
    const kind = getStepKind(stepNum);
    const author =
      chain.players[(stepNum - 1) % chain.players.length] ??
      `Player ${stepNum}`;

    let newStep: ChainStep;
    if (kind === 'drawing') {
      if (strokeCount === 0 || !canvasRef.current) return;
      const imageDataUrl = canvasRef.current.exportCompressedImage();
      newStep = {
        id: `step-${stepNum}-${Date.now()}`,
        stepNumber: stepNum,
        kind: 'drawing',
        author,
        imageDataUrl,
      };
    } else {
      const cleaned = textDraft.trim();
      if (!cleaned) return;
      newStep = {
        id: `step-${stepNum}-${Date.now()}`,
        stepNumber: stepNum,
        kind,
        author,
        text: cleaned,
      };
    }

    const nextSteps = [...chain.steps, newStep];
    const isFinal = stepNum >= chain.totalSteps;

    // Default album title from the opening prompt (can be renamed on Reveal!)
    const nextTitle =
      stepNum === 1 && newStep.text ? newStep.text : chain.albumTitle;

    setTextDraft('');
    setStrokeCount(0);

    if (isFinal) {
      setChain({
        ...chain,
        steps: nextSteps,
        albumTitle: nextTitle,
        currentStepNumber: chain.totalSteps + 1,
      });
      setPhase('reveal');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setChain({
        ...chain,
        steps: nextSteps,
        albumTitle: nextTitle,
        currentStepNumber: stepNum + 1,
      });
      setPhase('curtain');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRenameRevealAlbum = (nextTitle: string) => {
    if (!chain) return;
    setChain({ ...chain, albumTitle: nextTitle });
    if (chain.savedAlbumId) {
      updatePersisted((prev) => ({
        ...prev,
        savedAlbums: prev.savedAlbums.map((a) =>
          a.id === chain.savedAlbumId
            ? { ...a, title: nextTitle.trim() || 'Our Sketchbook Chain' }
            : a
        ),
      }));
    }
  };

  const handleSaveToSketchbook = () => {
    if (!chain || chain.savedAlbumId) return;

    const albumId = `album-${Date.now()}`;
    const newAlbum: SavedSketchbookAlbum = {
      id: albumId,
      title: chain.albumTitle.trim() || 'Our Sketchbook Chain',
      dateLabel: formatAlbumDate(new Date()),
      savedAt: Date.now(),
      players: chain.players,
      steps: chain.steps,
    };

    setChain({ ...chain, savedAlbumId: albumId });
    updatePersisted((prev) => ({
      ...prev,
      savedAlbums: addAlbumCapped(prev.savedAlbums, newAlbum),
    }));
  };

  const handleDeleteAlbum = (id: string) => {
    updatePersisted((prev) => ({
      ...prev,
      savedAlbums: prev.savedAlbums.filter((a) => a.id !== id),
    }));
  };

  const currentStepKind = chain ? getStepKind(chain.currentStepNumber) : 'prompt';
  const currentPlayerName = chain
    ? chain.players[(chain.currentStepNumber - 1) % chain.players.length]
    : '';
  const previousStep =
    chain && chain.steps.length > 0 ? chain.steps[chain.steps.length - 1] : null;
  const isFinalStep = Boolean(
    chain && chain.currentStepNumber === chain.totalSteps
  );

  const canSubmitTurn =
    currentStepKind === 'drawing'
      ? strokeCount > 0
      : textDraft.trim().length > 0;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {/* Top Tab Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-oak bg-card p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'play'
                ? 'bg-coral text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Brush className="h-4 w-4" />
            <span>Play Sketchbook</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (phase === 'turn') setPhase('curtain');
              setActiveTab('archive');
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'archive'
                ? 'bg-coral text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <BookImage className="h-4 w-4" />
            <span>
              Saved Sketchbooks ({persisted.savedAlbums.length}/{MAX_SAVED_ALBUMS})
            </span>
          </button>
        </div>

        {activeTab === 'play' && (phase === 'curtain' || phase === 'turn') && (
          <button
            type="button"
            onClick={() => {
              setChain(null);
              setPhase('setup');
            }}
            className="min-h-[42px] rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink"
          >
            Back to Setup
          </button>
        )}
      </div>

      {/* SAVED SKETCHBOOKS TAB */}
      {activeTab === 'archive' && (
        <SketchbookArchive
          albums={persisted.savedAlbums}
          onDeleteAlbum={handleDeleteAlbum}
          onStartNewGame={() => {
            setActiveTab('play');
            setPhase('setup');
          }}
        />
      )}

      {/* PLAY TAB */}
      {activeTab === 'play' && (
        <>
          {/* PHASE 0: SETUP */}
          {phase === 'setup' && (
            <SetupPanel
              players={persisted.defaultPlayers}
              rounds={persisted.defaultRounds}
              onChangePlayers={(defaultPlayers) =>
                updatePersisted((prev) => ({ ...prev, defaultPlayers }))
              }
              onChangeRounds={(defaultRounds: ChainRoundLength) =>
                updatePersisted((prev) => ({ ...prev, defaultRounds }))
              }
              onStartChain={handleStartChain}
            />
          )}

          {/* PHASE 1: PRIVACY CURTAIN */}
          {phase === 'curtain' && chain && (
            <section className="animate-fade-up my-auto flex flex-1 flex-col items-center justify-center py-4">
              <div className="shelf-card w-full max-w-xl overflow-hidden rounded-3xl text-center">
                <div className="h-2.5 w-full bg-coral" />
                <div className="flex flex-col items-center px-6 py-10 sm:px-10 sm:py-12">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-coral/25 bg-coral-soft px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-coral">
                    {currentStepKind === 'drawing' ? (
                      <Brush className="h-3.5 w-3.5" />
                    ) : (
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                    )}
                    <span>
                      Step {chain.currentStepNumber} of {chain.totalSteps} ·{' '}
                      {currentStepKind === 'prompt'
                        ? 'Secret Prompt'
                        : currentStepKind === 'drawing'
                          ? 'Drawing Turn'
                          : 'Guessing Turn'}
                    </span>
                  </div>

                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-coral/25 bg-coral-soft text-coral shadow-xs">
                    <Hand className="h-10 w-10" />
                  </div>

                  <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    Pass the Surface to {currentPlayerName}
                  </h2>

                  <p className="mt-3 max-w-md text-base leading-relaxed text-ink-muted">
                    Earlier turns are tucked safely away. Hand the Surface over — tap below when{' '}
                    <strong className="font-semibold text-ink">
                      {currentPlayerName}
                    </strong>{' '}
                    is ready!
                  </p>

                  {/* Chain step dots */}
                  <div className="mt-6 flex items-center gap-1.5" aria-hidden="true">
                    {Array.from({ length: chain.totalSteps }, (_, idx) => {
                      const sNum = idx + 1;
                      const done = sNum < chain.currentStepNumber;
                      const now = sNum === chain.currentStepNumber;
                      return (
                        <span
                          key={sNum}
                          className={`h-2.5 rounded-full transition-all ${
                            now
                              ? 'w-7 bg-coral'
                              : done
                                ? 'w-3 bg-teal-deep/75'
                                : 'w-3 bg-oak'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleReadyForTurn}
                    className="mt-8 inline-flex min-h-[60px] w-full max-w-sm items-center justify-center gap-2.5 rounded-2xl bg-coral px-8 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-coral-hover active:scale-[0.98]"
                  >
                    <span>Tap When Ready</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* PHASE 2: ACTIVE TURN SCREEN */}
          {phase === 'turn' && chain && (
            <div className="animate-fade-up mx-auto flex w-full max-w-3xl flex-col gap-5">
              {/* Turn Meta Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-coral/25 bg-coral-soft px-3.5 py-2 text-sm font-bold text-coral">
                  {currentStepKind === 'drawing' ? (
                    <Brush className="h-4 w-4" />
                  ) : (
                    <MessageSquareQuote className="h-4 w-4" />
                  )}
                  <span>
                    {currentPlayerName}’s Turn —{' '}
                    {currentStepKind === 'prompt'
                      ? 'Write a Secret Prompt'
                      : currentStepKind === 'drawing'
                        ? 'Sketch the Phrase!'
                        : 'Guess the Drawing!'}
                  </span>
                </div>

                <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                  Step {chain.currentStepNumber} of {chain.totalSteps}
                </span>
              </div>

              {/* SUB-MODE A: STEP 1 WRITE SECRET STARTING PROMPT */}
              {currentStepKind === 'prompt' && (
                <section className="shelf-card overflow-hidden rounded-3xl">
                  <div className="h-2 w-full bg-teal-deep" />
                  <div className="flex flex-col gap-5 p-5 sm:p-7">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-ink">
                        What Should the Next Player Draw?
                      </h3>
                      <p className="mt-1 text-sm text-ink-muted">
                        Type any funny, visual scene — or tap{' '}
                        <strong>Random Cozy Prompt</strong> for instant inspiration!
                      </p>
                    </div>

                    <div className="flex flex-col gap-3">
                      <input
                        ref={inputRef}
                        type="text"
                        maxLength={110}
                        value={textDraft}
                        onChange={(e) => setTextDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && textDraft.trim()) {
                            handleCompleteTurn();
                          }
                        }}
                        placeholder="e.g., A squirrel stealing a slice of pizza…"
                        className="min-h-[58px] w-full rounded-2xl border-2 border-oak bg-linen/70 px-4 text-lg font-semibold text-ink placeholder:text-ink-soft focus:border-coral focus:bg-card focus:outline-none"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={handleRollRandomPrompt}
                          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-amber-honey/40 bg-amber-soft px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-amber-glow/45 active:scale-95"
                        >
                          <Dices className="h-4 w-4 text-amber-honey" />
                          <span>Random Cozy Prompt</span>
                        </button>

                        <button
                          type="button"
                          disabled={!canSubmitTurn}
                          onClick={handleCompleteTurn}
                          className={`inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
                            canSubmitTurn
                              ? 'bg-coral text-white shadow-sm hover:bg-coral-hover'
                              : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
                          }`}
                        >
                          <span>Done &amp; Pass</span>
                          <ArrowRight className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* SUB-MODE B: DRAWING TURN */}
              {currentStepKind === 'drawing' && previousStep && (
                <section className="flex flex-col gap-4">
                  {/* Only the immediately preceding phrase is shown */}
                  <div className="shelf-card rounded-3xl border-2 border-teal-deep/30 bg-teal-soft/55 px-5 py-4 text-center sm:px-7">
                    <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-deep">
                      Draw This Scene
                    </div>
                    <p className="font-serif text-xl font-bold text-ink sm:text-2xl">
                      “{previousStep.text}”
                    </p>
                  </div>

                  {/* Surface-Friendly Canvas */}
                  <div className="shelf-card rounded-3xl p-3 sm:p-5">
                    <SketchCanvas
                      ref={canvasRef}
                      onStrokeCountChange={setStrokeCount}
                    />

                    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                      <span className="text-xs font-semibold text-ink-muted">
                        {strokeCount === 0
                          ? 'Sketch at least one stroke to continue — stick figures are warmly celebrated!'
                          : `${strokeCount} ${strokeCount === 1 ? 'stroke' : 'strokes'} drawn · Ready whenever you are!`}
                      </span>

                      <button
                        type="button"
                        disabled={!canSubmitTurn}
                        onClick={handleCompleteTurn}
                        className={`inline-flex min-h-[56px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
                          canSubmitTurn
                            ? 'bg-coral text-white shadow-sm hover:bg-coral-hover'
                            : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
                        }`}
                      >
                        <span>Done &amp; Pass</span>
                        <ArrowRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* SUB-MODE C: GUESSING TURN */}
              {currentStepKind === 'guess' && previousStep && (
                <section className="flex flex-col gap-4">
                  {/* Only the immediately preceding drawing is shown */}
                  <div className="shelf-card overflow-hidden rounded-3xl p-3 sm:p-5">
                    <div className="mb-2 text-center text-xs font-extrabold uppercase tracking-wider text-coral">
                      What Is Happening in This Sketch?
                    </div>
                    {previousStep.imageDataUrl && (
                      <img
                        src={previousStep.imageDataUrl}
                        alt="Previous player's sketch to guess"
                        className="mx-auto block w-full max-w-2xl rounded-2xl border-2 border-oak bg-[#FFFDF8]"
                      />
                    )}
                  </div>

                  <div className="shelf-card rounded-3xl p-5 sm:p-6">
                    <label
                      htmlFor="sketch-guess-input"
                      className="mb-2 block font-serif text-lg font-bold text-ink"
                    >
                      Describe what you see in 1 sentence:
                    </label>
                    <input
                      ref={inputRef}
                      id="sketch-guess-input"
                      type="text"
                      maxLength={120}
                      value={textDraft}
                      onChange={(e) => setTextDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && textDraft.trim()) {
                          handleCompleteTurn();
                        }
                      }}
                      placeholder="Take your best hilarious guess…"
                      className="min-h-[56px] w-full rounded-2xl border-2 border-oak bg-linen/70 px-4 text-lg font-semibold text-ink placeholder:text-ink-soft focus:border-coral focus:bg-card focus:outline-none"
                    />

                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        disabled={!canSubmitTurn}
                        onClick={handleCompleteTurn}
                        className={`inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
                          canSubmitTurn
                            ? 'bg-coral text-white shadow-sm hover:bg-coral-hover'
                            : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
                        }`}
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {isFinalStep
                            ? 'Done & Unveil Comic Strip!'
                            : 'Done & Pass'}
                        </span>
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* PHASE 3: GRAND REVEAL COMIC STRIP */}
          {phase === 'reveal' && chain && (
            <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-honey/35 bg-amber-soft/75 px-5 py-3.5 text-sm font-bold text-ink">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 shrink-0 text-amber-honey" />
                  <span>
                    Grand Reveal! Scroll down together to see how the chain evolved.
                  </span>
                </div>
              </div>

              <ComicStripView
                title={chain.albumTitle}
                dateLabel={formatAlbumDate(new Date())}
                players={chain.players}
                steps={chain.steps}
                onChangeTitle={handleRenameRevealAlbum}
              />

              {/* Save to Sketchbook & Play Again Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3 pb-4">
                <button
                  type="button"
                  onClick={handleSaveToSketchbook}
                  disabled={Boolean(chain.savedAlbumId)}
                  className={`inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:flex-initial ${
                    chain.savedAlbumId
                      ? 'border-2 border-teal-deep/40 bg-teal-soft text-teal-deep'
                      : 'bg-teal-deep text-white shadow-sm hover:bg-teal-hover'
                  }`}
                >
                  {chain.savedAlbumId ? (
                    <>
                      <BookmarkCheck className="h-5 w-5" />
                      <span>Saved to Sketchbook</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-5 w-5" />
                      <span>Save to Sketchbook</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChain(null);
                    setPhase('setup');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-coral px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-coral-hover active:scale-[0.98]"
                >
                  <RefreshCw className="h-5 w-5" />
                  <span>Play Another Chain</span>
                </button>

                {persisted.savedAlbums.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('archive')}
                    className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-3.5 text-sm font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm"
                  >
                    <BookImage className="h-4 w-4 text-coral" />
                    <span>Saved Sketchbooks ({persisted.savedAlbums.length})</span>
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
