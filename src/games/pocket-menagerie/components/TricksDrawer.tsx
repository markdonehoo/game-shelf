import { useEffect, useState } from 'react';
import { Award, GraduationCap, Medal, Sparkles } from 'lucide-react';
import {
  RIBBON_META,
  TRICK_META,
  TRICK_ORDER,
  type TalentRibbonId,
  type TrickId,
} from '../types';

interface TricksDrawerProps {
  petName: string;
  learnedTricks: TrickId[];
  earnedRibbons: TalentRibbonId[];
  isAsleep: boolean;
  pawsLeft: number;
  disabled: boolean;
  onAnimateStep: (trick: TrickId) => void;
  onCompleteTrickAction: (
    learnedNewTrick?: TrickId,
    earnedRibbon?: TalentRibbonId
  ) => void;
}

const RIBBON_ORDER: TalentRibbonId[] = [
  'bronze-hopper',
  'silver-acrobat',
  'gold-champion',
];

export function TricksDrawer({
  petName,
  learnedTricks,
  earnedRibbons,
  isAsleep,
  pawsLeft,
  disabled,
  onAnimateStep,
  onCompleteTrickAction,
}: TricksDrawerProps) {
  const learnedSet = new Set(learnedTricks);
  const ribbonSet = new Set(earnedRibbons);

  // Active Simon-Says Rhythm Challenge state
  const [routine, setRoutine] = useState<{
    sequence: TrickId[];
    targetTrick?: TrickId;
    targetRibbon?: TalentRibbonId;
    phase: 'showing' | 'input';
    flashIndex: number | null;
    playerStep: number;
    feedback: string;
  } | null>(null);

  useEffect(() => {
    if (!routine || routine.phase !== 'showing') return;
    let idx = 0;
    const timer = window.setInterval(() => {
      if (idx < routine.sequence.length) {
        const t = routine.sequence[idx];
        setRoutine((prev) => (prev ? { ...prev, flashIndex: idx } : null));
        onAnimateStep(t);
        idx++;
      } else {
        window.clearInterval(timer);
        setRoutine((prev) =>
          prev
            ? {
                ...prev,
                phase: 'input',
                flashIndex: null,
                feedback: 'Your turn! Tap the moves back in order.',
              }
            : null
        );
      }
    }, 780);
    return () => window.clearInterval(timer);
  }, [onAnimateStep, routine?.phase, routine?.sequence]);

  const startRoutine = (
    beats: number,
    targetTrick?: TrickId,
    targetRibbon?: TalentRibbonId
  ) => {
    const pool: TrickId[] = targetTrick
      ? Array.from(new Set<TrickId>([...learnedTricks, targetTrick, 'hop', 'spin']))
      : TRICK_ORDER;
    const seq: TrickId[] = Array.from({ length: beats }, (_, i) =>
      targetTrick && i === beats - 1
        ? targetTrick
        : pool[Math.floor(Math.random() * pool.length)]
    );
    setRoutine({
      sequence: seq,
      targetTrick,
      targetRibbon,
      phase: 'showing',
      flashIndex: null,
      playerStep: 0,
      feedback: `Watch ${petName}’s rhythm cue...`,
    });
  };

  const handleRhythmTap = (trick: TrickId) => {
    if (!routine || routine.phase !== 'input') return;
    onAnimateStep(trick);
    const expected = routine.sequence[routine.playerStep];
    if (trick !== expected) {
      setRoutine({
        ...routine,
        phase: 'showing',
        playerStep: 0,
        feedback: 'Almost! Watch the sequence one more time...',
      });
      return;
    }

    const nextStep = routine.playerStep + 1;
    if (nextStep >= routine.sequence.length) {
      const wonTrick = routine.targetTrick;
      const wonRibbon = routine.targetRibbon;
      setRoutine(null);
      onCompleteTrickAction(wonTrick, wonRibbon);
    } else {
      setRoutine({
        ...routine,
        playerStep: nextStep,
        feedback: `Nice! (${nextStep}/${routine.sequence.length})`,
      });
    }
  };

  return (
    <div className="animate-fade-up space-y-4 rounded-3xl border border-oak bg-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-honey" />
          <span className="font-serif text-base font-bold text-ink">
            {petName}&apos;s Rhythm Tricks &amp; Talent Ribbons
          </span>
        </div>
        <span className="text-xs text-ink-muted">
          {pawsLeft <= 0
            ? 'Out of Action Paws today — learned tricks are still free to perform!'
            : 'Match the Simon-Says cue to master new tricks & earn Ribbons!'}
        </span>
      </div>

      {/* Active Simon-Says Mini-Game Box */}
      {routine ? (
        <div className="rounded-2xl border-2 border-amber-honey bg-amber-soft/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-extrabold text-ink">
              {routine.feedback}
            </span>
            <button
              type="button"
              onClick={() => setRoutine(null)}
              className="text-xs font-bold text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>

          {/* Progress Dots */}
          <div className="mb-3 flex items-center justify-center gap-2">
            {routine.sequence.map((stepTrick, i) => {
              const isFlashing = routine.flashIndex === i;
              const isDone =
                routine.phase === 'input' && i < routine.playerStep;
              return (
                <span
                  key={i}
                  className={`inline-flex h-8 min-w-[64px] items-center justify-center rounded-xl border px-2 text-xs font-extrabold transition ${
                    isFlashing
                      ? 'scale-110 border-amber-honey bg-amber-glow text-ink shadow-sm'
                      : isDone
                        ? 'border-emerald bg-emerald-soft text-emerald'
                        : 'border-oak bg-card text-ink-soft'
                  }`}
                >
                  {isFlashing || isDone ? TRICK_META[stepTrick].label : `Beat ${i + 1}`}
                </span>
              );
            })}
          </div>

          {/* 5 Tap Pads */}
          <div className="grid grid-cols-5 gap-2">
            {TRICK_ORDER.map((t) => (
              <button
                key={t}
                type="button"
                disabled={routine.phase !== 'input'}
                onClick={() => handleRhythmTap(t)}
                className="min-h-[52px] rounded-xl border border-oak-strong bg-card px-2 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-amber-honey hover:bg-card-warm active:scale-95 disabled:opacity-50"
              >
                {TRICK_META[t].label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* 5 Individual Tricks */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {TRICK_ORDER.map((trick) => {
              const isLearned = learnedSet.has(trick);
              const meta = TRICK_META[trick];

              return (
                <button
                  key={trick}
                  type="button"
                  disabled={
                    disabled || isAsleep || (!isLearned && pawsLeft <= 0)
                  }
                  onClick={() => {
                    if (isLearned) {
                      onAnimateStep(trick);
                      if (pawsLeft > 0) {
                        onCompleteTrickAction(undefined, undefined);
                      }
                    } else {
                      startRoutine(3, trick, undefined);
                    }
                  }}
                  className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-center transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 ${
                    isLearned
                      ? 'border border-amber-honey/45 bg-amber-soft/85 text-ink shadow-2xs hover:bg-amber-soft'
                      : 'border border-dashed border-oak-strong bg-linen/70 text-ink-muted hover:border-meadow hover:bg-meadow-soft/45 hover:text-ink'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 text-sm font-bold">
                    {isLearned ? (
                      <Sparkles className="h-3.5 w-3.5 text-amber-honey" />
                    ) : (
                      <GraduationCap className="h-3.5 w-3.5 text-meadow" />
                    )}
                    {meta.label}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                    {isLearned ? 'Perform!' : '3-Beat Learn'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Meadow Talent Ribbon Showcases */}
          <div className="border-t border-oak/70 pt-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              <Medal className="h-3.5 w-3.5 text-amber-honey" />
              <span>Meadow Talent Showcases</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {RIBBON_ORDER.map((rib) => {
                const won = ribbonSet.has(rib);
                const rMeta = RIBBON_META[rib];
                return (
                  <button
                    key={rib}
                    type="button"
                    disabled={disabled || isAsleep || (!won && pawsLeft <= 0)}
                    onClick={() => startRoutine(rMeta.beats, undefined, rib)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                      won
                        ? 'border-emerald/35 bg-emerald-soft/55 text-emerald'
                        : 'border-oak bg-linen/60 text-ink hover:border-amber-honey'
                    }`}
                  >
                    <span>
                      {rMeta.emoji} {rMeta.label}
                    </span>
                    <span className="text-[10px] opacity-80">
                      {won ? 'Won ✓' : `${rMeta.beats} Beats`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
