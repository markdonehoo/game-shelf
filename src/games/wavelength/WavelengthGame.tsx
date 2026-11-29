import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Eye,
  EyeOff,
  Flame,
  Hand,
  Lock,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  THEME_PACKS,
  clampSpectrumValue,
  describeDialPosition,
  drawNextPrompt,
  evaluateGuess,
  generateTargetValue,
} from './engine';
import { loadWavelengthState, saveWavelengthState } from './storage';
import type {
  GamePhase,
  HitTier,
  RoundEvaluation,
  SpectrumPrompt,
  ThemePackId,
  WavelengthMode,
  WavelengthPersistedState,
} from './types';
import { WavelengthDial } from './components/WavelengthDial';
import { SpectrumCard } from './components/SpectrumCard';
import { SetupPanel } from './components/SetupPanel';

interface ActiveRound {
  roundNumber: number;
  prompt: SpectrumPrompt;
  target: number;
  clue: string;
  guess: number;
  evaluation: RoundEvaluation | null;
  wasNewBestStreak: boolean;
  previousStreakBeforeMiss: number;
}

const TIER_STYLES: Record<
  HitTier,
  {
    card: string;
    badge: string;
    badgeLabel: string;
    freeplayBadgeLabel: string;
  }
> = {
  bullseye: {
    card: 'border-amber-honey/55 bg-amber-soft/75',
    badge: 'bg-amber-honey text-white',
    badgeLabel: 'Bullseye',
    freeplayBadgeLabel: 'Dead Center',
  },
  close: {
    card: 'border-teal-deep/45 bg-teal-soft/80',
    badge: 'bg-teal-deep text-white',
    badgeLabel: 'Close Hit',
    freeplayBadgeLabel: 'Super Close',
  },
  warm: {
    card: 'border-teal-deep/30 bg-teal-soft/45',
    badge: 'bg-teal-deep/85 text-white',
    badgeLabel: 'In the Zone',
    freeplayBadgeLabel: 'Warm Match',
  },
  miss: {
    card: 'border-oak-strong bg-card-warm',
    badge: 'bg-navy-deep text-white',
    badgeLabel: 'Off the Dial',
    freeplayBadgeLabel: 'Plot Twist',
  },
};

export function WavelengthGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<WavelengthPersistedState>(() =>
    loadWavelengthState()
  );
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [returnPhaseFromSetup, setReturnPhaseFromSetup] = useState<GamePhase | null>(
    null
  );

  const [round, setRound] = useState<ActiveRound | null>(null);
  const [targetRevealed, setTargetRevealed] = useState(false);
  const [hasPeekedTarget, setHasPeekedTarget] = useState(false);
  const [revealCurtainOpen, setRevealCurtainOpen] = useState(false);
  const [revealSettled, setRevealSettled] = useState(false);

  const revealTimersRef = useRef<number[]>([]);

  const clearRevealTimers = useCallback(() => {
    for (const id of revealTimersRef.current) {
      window.clearTimeout(id);
    }
    revealTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearRevealTimers();
  }, [clearRevealTimers]);

  const updatePersisted = useCallback(
    (updater: (prev: WavelengthPersistedState) => WavelengthPersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveWavelengthState(next);
        return next;
      });
    },
    []
  );

  const activePackMeta = useMemo(
    () => THEME_PACKS.find((p) => p.id === persisted.pack) ?? THEME_PACKS[0],
    [persisted.pack]
  );

  const dealNewRound = useCallback(
    (nextRoundNumber: number, packOverride?: ThemePackId, excludePromptId?: string) => {
      clearRevealTimers();
      const targetPack = packOverride ?? persisted.pack;
      const { prompt, nextSeenIds } = drawNextPrompt(
        targetPack,
        persisted.seenPromptIds,
        excludePromptId
      );

      updatePersisted((prev) => ({
        ...prev,
        pack: targetPack,
        seenPromptIds: nextSeenIds,
      }));

      setRound({
        roundNumber: nextRoundNumber,
        prompt,
        target: generateTargetValue(),
        clue: '',
        guess: 50,
        evaluation: null,
        wasNewBestStreak: false,
        previousStreakBeforeMiss: 0,
      });
      setTargetRevealed(false);
      setHasPeekedTarget(false);
      setRevealCurtainOpen(false);
      setRevealSettled(false);
      setReturnPhaseFromSetup(null);
      setPhase('clue-giver');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [clearRevealTimers, persisted.pack, persisted.seenPromptIds, updatePersisted]
  );

  const handleSelectMode = (mode: WavelengthMode) => {
    updatePersisted((prev) => ({ ...prev, mode }));
  };

  const handleSelectPack = (pack: ThemePackId) => {
    updatePersisted((prev) => ({ ...prev, pack }));
  };

  const handleStartFromSetup = () => {
    const nextNum = round ? round.roundNumber + 1 : 1;
    dealNewRound(nextNum, persisted.pack, round?.prompt.id);
  };

  const handleOpenSetup = () => {
    setReturnPhaseFromSetup(phase === 'setup' ? null : phase);
    setPhase('setup');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeFromSetup = () => {
    if (round && returnPhaseFromSetup) {
      setPhase(returnPhaseFromSetup);
      setReturnPhaseFromSetup(null);
    }
  };

  const handleSkipCard = () => {
    if (!round) return;
    const { prompt, nextSeenIds } = drawNextPrompt(
      persisted.pack,
      persisted.seenPromptIds,
      round.prompt.id
    );

    updatePersisted((prev) => ({
      ...prev,
      seenPromptIds: nextSeenIds,
    }));

    setRound({
      ...round,
      prompt,
      target: generateTargetValue(),
      clue: '',
      guess: 50,
      evaluation: null,
    });
    setTargetRevealed(false);
    setHasPeekedTarget(false);
  };

  const handleToggleRevealTarget = () => {
    setTargetRevealed((prev) => {
      const next = !prev;
      if (next) {
        setHasPeekedTarget(true);
      }
      return next;
    });
  };

  const handlePassToGuesser = () => {
    if (!round || !hasPeekedTarget) return;
    setTargetRevealed(false);
    setPhase('privacy-curtain');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToClueGiver = () => {
    if (!round) return;
    setTargetRevealed(false);
    setPhase('clue-giver');
  };

  const handleGuesserReady = () => {
    if (!round) return;
    setPhase('guesser');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeNeedle = useCallback((value: number) => {
    setRound((prev) => (prev ? { ...prev, guess: clampSpectrumValue(value) } : prev));
  }, []);

  const handleNudgeNeedle = (delta: number) => {
    setRound((prev) =>
      prev ? { ...prev, guess: clampSpectrumValue(prev.guess + delta) } : prev
    );
  };

  const handleLockInGuess = () => {
    if (!round) return;
    clearRevealTimers();

    const evaluation = evaluateGuess(round.target, round.guess);
    let wasNewBestStreak = false;
    let previousStreakBeforeMiss = 0;

    if (persisted.mode === 'coop') {
      const prevStreak = persisted.stats.currentStreak;
      const prevBest = persisted.stats.bestStreak;
      const nextStreak = evaluation.keepsStreak ? prevStreak + 1 : 0;
      const nextBest = Math.max(prevBest, nextStreak);
      wasNewBestStreak = evaluation.keepsStreak && nextStreak > prevBest && nextStreak >= 2;
      previousStreakBeforeMiss = !evaluation.keepsStreak ? prevStreak : 0;

      updatePersisted((prev) => ({
        ...prev,
        stats: {
          currentStreak: nextStreak,
          bestStreak: nextBest,
          totalRounds: prev.stats.totalRounds + 1,
          totalHits: prev.stats.totalHits + (evaluation.keepsStreak ? 1 : 0),
          bullseyes: prev.stats.bullseyes + (evaluation.tier === 'bullseye' ? 1 : 0),
        },
      }));
    }

    setRound({
      ...round,
      evaluation,
      wasNewBestStreak,
      previousStreakBeforeMiss,
    });
    setRevealCurtainOpen(false);
    setRevealSettled(false);
    setPhase('reveal');

    // Choreograph the smooth curtain opening so players feel the tabletop suspense
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRevealCurtainOpen(true);
      setRevealSettled(true);
    } else {
      const openTimer = window.setTimeout(() => {
        setRevealCurtainOpen(true);
      }, 140);
      const settleTimer = window.setTimeout(() => {
        setRevealSettled(true);
      }, 760);
      revealTimersRef.current = [openTimer, settleTimer];
    }
  };

  const handleNextRound = () => {
    const nextNum = (round?.roundNumber ?? 0) + 1;
    dealNewRound(nextNum, persisted.pack, round?.prompt.id);
  };

  const isCoop = persisted.mode === 'coop';

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {/* Compact Session Bar (shown in all active gameplay phases) */}
      {phase !== 'setup' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {isCoop ? (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-honey/30 bg-amber-soft/80 px-3.5 py-2 text-sm font-bold text-ink shadow-2xs">
                <Flame className="h-4 w-4 text-amber-honey" />
                <span>Team Streak: {persisted.stats.currentStreak}</span>
                {persisted.stats.bestStreak > 0 && (
                  <span className="border-l border-amber-honey/30 pl-2 text-xs font-semibold text-ink-muted">
                    Best {persisted.stats.bestStreak}
                  </span>
                )}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-semibold text-ink-muted shadow-2xs">
                <Coffee className="h-4 w-4 text-amber-honey" />
                <span>Casual Freeplay · No Score</span>
              </div>
            )}

            <span className="hidden items-center rounded-2xl border border-oak bg-card px-3 py-2 text-xs font-semibold text-ink-muted sm:inline-flex">
              Pack: <strong className="ml-1 text-ink">{activePackMeta.shortLabel}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenSetup}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
          >
            <SlidersHorizontal className="h-4 w-4 text-teal-deep" />
            <span>Mode &amp; Packs</span>
          </button>
        </div>
      )}

      {/* PHASE 0: SETUP */}
      {phase === 'setup' && (
        <SetupPanel
          mode={persisted.mode}
          pack={persisted.pack}
          stats={persisted.stats}
          hasActiveRound={round !== null && returnPhaseFromSetup !== null}
          onSelectMode={handleSelectMode}
          onSelectPack={handleSelectPack}
          onStartGame={handleStartFromSetup}
          onResumeRound={
            round && returnPhaseFromSetup ? handleResumeFromSetup : undefined
          }
        />
      )}

      {/* PHASE 1: CLUE-GIVER SCREEN */}
      {phase === 'clue-giver' && round && (
        <div className="animate-fade-up flex flex-col gap-5">
          {/* Role Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-deep/25 bg-teal-soft/75 px-4 py-3 text-sm text-teal-deep">
            <div className="flex items-center gap-2.5">
              <Eye className="h-5 w-5 shrink-0" />
              <span className="font-bold">
                Clue-Giver’s Screen{' '}
                <span className="font-medium text-ink-muted">
                  — Keep the Surface tilted toward you so guessers can’t peek.
                </span>
              </span>
            </div>
            {round.roundNumber > 1 && (
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold text-teal-deep">
                Roles Swapped
              </span>
            )}
          </div>

          {/* Spectrum Pair Card with Skip Card */}
          <SpectrumCard
            prompt={round.prompt}
            roundNumber={round.roundNumber}
            onSkipCard={handleSkipCard}
          />

          {/* Semicircular Dial with Reveal Target toggle */}
          <section className="shelf-card flex flex-col items-center rounded-3xl px-4 pb-6 pt-5 sm:px-7 sm:pt-6">
            <WavelengthDial
              target={round.target}
              needleValue={50}
              curtainOpen={targetRevealed}
              showNeedle={false}
              interactive={false}
              leftLabel={round.prompt.left}
              rightLabel={round.prompt.right}
              closedCaption="Tap Reveal Target"
            />

            {/* Reveal / Hide Target Control */}
            <div className="mt-4 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleToggleRevealTarget}
                className={`inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl border-2 px-6 py-3 text-base font-bold transition active:scale-[0.98] ${
                  targetRevealed
                    ? 'border-oak bg-card text-ink hover:border-oak-strong hover:bg-card-warm'
                    : 'border-teal-deep bg-teal-deep text-white shadow-sm hover:bg-teal-hover'
                }`}
              >
                {targetRevealed ? (
                  <>
                    <EyeOff className="h-5 w-5 text-teal-deep" />
                    <span>Hide Target</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-5 w-5" />
                    <span>Reveal Target</span>
                  </>
                )}
              </button>

              {/* Subtle target color legend once revealed */}
              {targetRevealed ? (
                <div className="animate-fade-up flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-amber-honey" />
                    Golden Star = Bullseye
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-teal-deep" />
                    Deep Teal = Close
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-[#90C7C4]" />
                    Soft Teal = In the Zone
                  </span>
                </div>
              ) : (
                <p className="text-center text-xs font-medium text-ink-soft">
                  Make sure guessers aren’t looking, then tap to peek at the hidden wedge.
                </p>
              )}
            </div>
          </section>

          {/* Optional Clue Input + Hide & Pass CTA */}
          <section className="shelf-card rounded-3xl p-5 sm:p-6">
            <label
              htmlFor="wavelength-clue-input"
              className="mb-2 block text-sm font-bold text-ink"
            >
              Your Clue{' '}
              <span className="font-normal text-ink-muted">
                (optional — type it for the screen, or simply say it aloud)
              </span>
            </label>

            <div className="relative">
              <input
                id="wavelength-clue-input"
                type="text"
                maxLength={85}
                value={round.clue}
                onChange={(e) =>
                  setRound((prev) => (prev ? { ...prev, clue: e.target.value } : prev))
                }
                placeholder="Type a short word or phrase, or leave blank to speak aloud…"
                className="min-h-[54px] w-full rounded-2xl border-2 border-oak bg-linen/70 px-4 pr-11 text-base font-medium text-ink placeholder:text-ink-soft focus:border-teal-deep focus:bg-card focus:outline-none"
              />
              {round.clue.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setRound((prev) => (prev ? { ...prev, clue: '' } : prev))
                  }
                  aria-label="Clear clue"
                  className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-ink-soft transition hover:bg-linen-deep hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-medium text-ink-muted">
                {hasPeekedTarget
                  ? 'Ready? Hide the target before handing the Surface over.'
                  : 'Tap “Reveal Target” above first so you know where to aim your clue.'}
              </p>

              <button
                type="button"
                onClick={handlePassToGuesser}
                disabled={!hasPeekedTarget}
                className={`inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-base font-bold transition active:scale-[0.98] ${
                  hasPeekedTarget
                    ? 'bg-navy-deep text-white shadow-sm hover:bg-navy-deep/90'
                    : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
                <span>Hide Target &amp; Pass Surface</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* PHASE 2: PRIVACY CURTAIN */}
      {phase === 'privacy-curtain' && round && (
        <section className="animate-fade-up my-auto flex flex-1 flex-col items-center justify-center py-4">
          <div className="shelf-card w-full max-w-xl overflow-hidden rounded-3xl text-center">
            <div className="h-2.5 w-full bg-teal-deep" />
            <div className="flex flex-col items-center px-6 py-10 sm:px-10 sm:py-12">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-teal-deep/25 bg-teal-soft text-teal-deep shadow-xs">
                <Hand className="h-10 w-10" />
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-deep">
                Privacy Curtain Active
              </p>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Pass the Surface to the Guesser(s)
              </h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ink-muted">
                The hidden target is safely tucked behind the shutter. Hand the device over —
                tap below when everyone is ready to dial in their guess.
              </p>

              {/* Sealed clue note */}
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-oak bg-linen px-4 py-2 text-xs font-semibold text-ink-muted">
                <Lock className="h-3.5 w-3.5 text-teal-deep" />
                {round.clue.trim() ? (
                  <span>Clue is sealed and will appear on the next screen</span>
                ) : (
                  <span>Spoken clue — share your clue aloud whenever ready</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleGuesserReady}
                className="mt-8 inline-flex min-h-[60px] w-full max-w-sm items-center justify-center gap-2.5 rounded-2xl bg-teal-deep px-8 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-teal-hover active:scale-[0.98]"
              >
                <span>Tap When Ready</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleBackToClueGiver}
                className="mt-4 min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-linen hover:text-ink"
              >
                Wait — back to Clue-Giver screen
              </button>
            </div>
          </div>
        </section>
      )}

      {/* PHASE 3: GUESSER SCREEN */}
      {phase === 'guesser' && round && (
        <div className="animate-fade-up flex flex-col gap-5">
          {/* Spectrum Pair Card (highlights pole as needle moves) */}
          <SpectrumCard
            prompt={round.prompt}
            activeValue={round.guess}
            roundNumber={round.roundNumber}
          />

          {/* Clue Display Card */}
          <div className="shelf-card rounded-3xl px-5 py-4 text-center sm:px-6">
            {round.clue.trim() ? (
              <div className="flex flex-col items-center gap-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-honey">
                  <MessageSquareQuote className="h-4 w-4" />
                  Clue-Giver’s Clue
                </span>
                <p className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                  “{round.clue.trim()}”
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-ink-muted">
                <MessageSquareQuote className="h-4 w-4 text-teal-deep" />
                <span>
                  Spoken Clue — Listen to the Clue-Giver, discuss together, and drag the needle!
                </span>
              </div>
            )}
          </div>

          {/* Big Touch-Draggable Semicircular Dial */}
          <section className="shelf-card flex flex-col items-center rounded-3xl px-4 pb-6 pt-5 sm:px-7 sm:pt-6">
            <WavelengthDial
              target={round.target}
              needleValue={round.guess}
              curtainOpen={false}
              showNeedle={true}
              interactive={true}
              onChangeNeedle={handleChangeNeedle}
              leftLabel={round.prompt.left}
              rightLabel={round.prompt.right}
              closedCaption="Drag the Needle"
            />

            {/* Gentle Live Leaning Readout + Fine Nudge Controls */}
            <div className="mt-4 flex w-full max-w-lg items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleNudgeNeedle(-2)}
                aria-label="Nudge needle slightly left"
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-oak bg-linen text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="flex-1 text-center">
                <p className="text-sm font-bold text-ink sm:text-base">
                  {describeDialPosition(round.guess, round.prompt.left, round.prompt.right)}
                </p>
                <p className="mt-0.5 text-xs font-medium text-ink-soft">
                  Drag smoothly with a finger or tap anywhere on the dial
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleNudgeNeedle(2)}
                aria-label="Nudge needle slightly right"
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-oak bg-linen text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Lock In Guess CTA */}
            <button
              type="button"
              onClick={handleLockInGuess}
              className="mt-6 inline-flex min-h-[58px] w-full max-w-sm items-center justify-center gap-2.5 rounded-2xl bg-teal-deep px-8 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-teal-hover active:scale-[0.98]"
            >
              <Target className="h-5 w-5" />
              <span>Lock In Guess</span>
            </button>
          </section>
        </div>
      )}

      {/* PHASE 4: REVEAL SCREEN */}
      {phase === 'reveal' && round && round.evaluation && (
        <div className="animate-fade-up flex flex-col gap-5">
          {/* Spectrum Pair Card */}
          <SpectrumCard
            prompt={round.prompt}
            activeValue={round.guess}
            roundNumber={round.roundNumber}
          />

          {/* Dial with Curtain Smoothly Animating Open */}
          <section className="shelf-card flex flex-col items-center rounded-3xl px-4 pb-6 pt-5 sm:px-7 sm:pt-6">
            {round.clue.trim() && (
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-oak bg-linen px-4 py-1.5 text-sm font-semibold text-ink">
                <MessageSquareQuote className="h-4 w-4 text-amber-honey" />
                <span>Clue: “{round.clue.trim()}”</span>
              </div>
            )}

            <WavelengthDial
              target={round.target}
              needleValue={round.guess}
              curtainOpen={revealCurtainOpen}
              showNeedle={true}
              interactive={false}
              revealedTier={revealSettled ? round.evaluation.tier : null}
              leftLabel={round.prompt.left}
              rightLabel={round.prompt.right}
              closedCaption="Opening Curtain…"
            />

            {/* Outcome & Celebration Panel */}
            <div className="mt-5 w-full max-w-xl">
              {revealSettled ? (
                <div
                  role="status"
                  className={`animate-gentle-pop rounded-3xl border-2 p-5 text-center sm:p-6 ${
                    TIER_STYLES[round.evaluation.tier].card
                  }`}
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                        TIER_STYLES[round.evaluation.tier].badge
                      }`}
                    >
                      {round.evaluation.tier === 'bullseye' ? (
                        <Star className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {isCoop
                        ? TIER_STYLES[round.evaluation.tier].badgeLabel
                        : TIER_STYLES[round.evaluation.tier].freeplayBadgeLabel}
                    </span>

                    {isCoop && round.wasNewBestStreak && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/40 bg-card px-3 py-1 text-xs font-bold text-amber-honey">
                        <Flame className="h-3.5 w-3.5" />
                        New Best Streak!
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                    {isCoop
                      ? round.evaluation.headline
                      : round.evaluation.freeplayHeadline}
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
                    {isCoop
                      ? round.evaluation.subline
                      : round.evaluation.freeplaySubline}
                  </p>

                  {/* Co-Op Streak Update Banner (completely omitted in Casual Freeplay) */}
                  {isCoop && (
                    <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-oak bg-card/90 px-4 py-2.5 text-sm shadow-2xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                        <Flame className="h-4 w-4 text-amber-honey" />
                        Team Streak: {persisted.stats.currentStreak}
                      </span>
                      <span className="text-oak-strong" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-ink-muted">
                        Best: {persisted.stats.bestStreak}
                      </span>
                      {persisted.stats.bullseyes > 0 && (
                        <>
                          <span className="text-oak-strong" aria-hidden="true">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-ink-muted">
                            <Star className="h-3.5 w-3.5 fill-amber-honey text-amber-honey" />
                            {persisted.stats.bullseyes} bullseye
                            {persisted.stats.bullseyes === 1 ? '' : 's'}
                          </span>
                        </>
                      )}
                      {round.previousStreakBeforeMiss >= 2 && (
                        <span className="w-full text-xs font-medium text-ink-soft">
                          Great run of {round.previousStreakBeforeMiss} in a row — ready to start a
                          fresh one!
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-[140px] items-center justify-center rounded-3xl border border-oak bg-linen/70 p-6 text-center">
                  <p className="font-serif text-xl font-bold text-ink-muted">
                    Opening the curtain…
                  </p>
                </div>
              )}
            </div>

            {/* Next Round / Swap Roles Controls */}
            <div className="mt-6 flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex min-h-[58px] flex-1 items-center justify-center gap-2.5 rounded-2xl bg-teal-deep px-7 py-4 text-base font-bold text-white shadow-sm transition hover:bg-teal-hover active:scale-[0.98]"
              >
                <RefreshCw className="h-5 w-5" />
                <span>Next Round (Swap Roles)</span>
              </button>

              <button
                type="button"
                onClick={handleOpenSetup}
                className="inline-flex min-h-[58px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-4 text-sm font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
              >
                <SlidersHorizontal className="h-4 w-4 text-teal-deep" />
                <span>Change Pack</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
