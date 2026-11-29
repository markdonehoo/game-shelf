import { Award, GraduationCap, Sparkles } from 'lucide-react';
import { TRICK_META, TRICK_ORDER, type TrickId } from '../types';

interface TricksDrawerProps {
  petName: string;
  learnedTricks: TrickId[];
  isAsleep: boolean;
  disabled: boolean;
  onPerformOrTeach: (trick: TrickId) => void;
}

export function TricksDrawer({
  petName,
  learnedTricks,
  isAsleep,
  disabled,
  onPerformOrTeach,
}: TricksDrawerProps) {
  const learnedSet = new Set(learnedTricks);

  return (
    <div className="animate-fade-up rounded-3xl border border-oak bg-card p-4 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-honey" />
          <span className="font-serif text-base font-bold text-ink">
            {petName}&apos;s Tricks ({learnedTricks.length}/{TRICK_ORDER.length})
          </span>
        </div>
        <span className="text-xs text-ink-muted">
          {isAsleep
            ? 'Wake them up to practice tricks!'
            : 'Tap any learned trick to see it live, or teach a new one.'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {TRICK_ORDER.map((trick) => {
          const isLearned = learnedSet.has(trick);
          const meta = TRICK_META[trick];

          return (
            <button
              key={trick}
              type="button"
              disabled={disabled || isAsleep}
              onClick={() => onPerformOrTeach(trick)}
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
                {isLearned ? 'Perform!' : 'Teach (+18)'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
