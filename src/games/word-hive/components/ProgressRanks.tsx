import { useState } from 'react';
import { ChevronDown, ChevronUp, Crown } from 'lucide-react';
import { getCurrentRank, type RankDefinition } from '../engine';

interface ProgressRanksProps {
  score: number;
  maxScore: number;
  ranks: readonly RankDefinition[];
}

export function ProgressRanks({ score, maxScore, ranks }: ProgressRanksProps) {
  const [showLadder, setShowLadder] = useState(false);
  const { current, next, index } = getCurrentRank(score, ranks);
  const progressPct = maxScore > 0 ? Math.min(100, Math.round((score / maxScore) * 100)) : 0;
  const isQueenBee = current.id === 'queen-bee';

  return (
    <div className="shelf-card rounded-3xl p-4 sm:p-5">
      <button
        type="button"
        onClick={() => setShowLadder((v) => !v)}
        aria-expanded={showLadder}
        className="w-full text-left focus-visible:rounded-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-bold ${
                isQueenBee
                  ? 'bg-amber-honey text-white'
                  : 'bg-amber-soft text-amber-honey'
              }`}
            >
              {isQueenBee && <Crown className="h-4 w-4" />}
              {current.title}
            </span>
            <span className="text-sm font-semibold text-ink">
              {score}{' '}
              <span className="font-normal text-ink-muted">
                / {maxScore} pts
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
            {next ? (
              <span>
                {next.minPoints - score} pts to{' '}
                <strong className="text-ink">{next.title}</strong>
              </span>
            ) : (
              <span className="text-teal-deep">Top rank reached!</span>
            )}
            {showLadder ? (
              <ChevronUp className="h-4 w-4 text-ink-soft" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-soft" />
            )}
          </div>
        </div>

        {/* Cozy Milestone Progress Track */}
        <div className="relative mt-4 pb-1 pt-1">
          <div className="h-3 w-full overflow-hidden rounded-full bg-linen-deep">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-glow via-amber-honey to-teal-deep transition-all duration-500 ease-out"
              style={{ width: `${Math.max(progressPct, score > 0 ? 4 : 0)}%` }}
            />
          </div>

          {/* Rank milestone pips */}
          <div className="mt-2.5 flex items-center justify-between gap-1">
            {ranks.map((r, i) => {
              const reached = i <= index;
              const isCurrent = i === index;
              return (
                <div
                  key={r.id}
                  className="flex flex-col items-center text-center"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full border-2 transition ${
                      isCurrent
                        ? 'scale-125 border-amber-honey bg-amber-glow'
                        : reached
                          ? 'border-teal-deep bg-teal-deep'
                          : 'border-oak-strong bg-card'
                    }`}
                  />
                  <span
                    className={`mt-1 hidden text-[11px] font-semibold sm:block ${
                      isCurrent
                        ? 'text-ink'
                        : reached
                          ? 'text-teal-deep'
                          : 'text-ink-soft'
                    }`}
                  >
                    {r.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </button>

      {/* Expandable Rank Breakdown */}
      {showLadder && (
        <div className="animate-fade-up mt-4 border-t border-oak pt-3.5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-soft">
            Rank Milestones · 4-letter = 1 pt · 5+ = length · Pangram = +7 bonus
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ranks.map((r, i) => {
              const reached = i <= index;
              return (
                <div
                  key={r.id}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                    i === index
                      ? 'border-amber-honey/50 bg-amber-soft/75 font-bold text-ink'
                      : reached
                        ? 'border-teal-deep/20 bg-teal-soft/55 font-semibold text-teal-deep'
                        : 'border-oak bg-linen/70 text-ink-muted'
                  }`}
                >
                  <span>{r.title}</span>
                  <span>{r.minPoints} pts</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
