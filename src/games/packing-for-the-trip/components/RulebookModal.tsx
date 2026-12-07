import { BookOpen, CheckCircle2, Lock, RotateCcw, X } from 'lucide-react';
import { PACKING_RULES } from '../engine';
import type { PackingRule } from '../types';

interface RulebookModalProps {
  open: boolean;
  solvedRuleIds: readonly string[];
  onClose: () => void;
  onReplayRule: (ruleId: string) => void;
}

export function RulebookModal({
  open,
  solvedRuleIds,
  onClose,
  onReplayRule,
}: RulebookModalProps) {
  if (!open) return null;

  const solvedSet = new Set(solvedRuleIds);
  const spellingRules = PACKING_RULES.filter((r) => r.kind === 'spelling');
  const qualityRules = PACKING_RULES.filter((r) => r.kind === 'qualities');

  const renderSection = (title: string, subtitle: string, list: PackingRule[]) => {
    const solvedInGroup = list.filter((r) => solvedSet.has(r.id)).length;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-oak pb-2">
          <div>
            <h4 className="font-serif text-lg font-bold text-ink">{title}</h4>
            <p className="text-xs text-ink-muted">{subtitle}</p>
          </div>
          <span className="text-xs font-extrabold text-saddle">
            {solvedInGroup}/{list.length} Deduced
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {list.map((rule) => {
            const unlocked = solvedSet.has(rule.id);
            return unlocked ? (
              <div
                key={rule.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald/35 bg-emerald-soft/45 p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {rule.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold leading-snug text-ink">
                    {rule.ruleStatement}
                  </p>
                  <p className="mt-1.5 text-[11px] text-ink-muted">
                    Examples: {rule.examples.slice(0, 4).join(', ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onReplayRule(rule.id)}
                  className="mt-3 inline-flex min-h-[34px] items-center justify-center gap-1.5 self-start rounded-xl border border-oak-strong bg-card px-3 py-1 text-[11px] font-bold text-ink transition hover:border-saddle hover:bg-saddle-soft"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Pack With This Rule</span>
                </button>
              </div>
            ) : (
              <div
                key={rule.id}
                className="flex min-h-[88px] items-center gap-3 rounded-2xl border border-dashed border-oak-strong bg-linen/50 p-3.5"
              >
                <Lock className="h-4 w-4 shrink-0 text-ink-soft/65" />
                <div>
                  <div className="font-serif text-sm font-bold text-ink-muted">
                    Undiscovered Travel Rule
                  </div>
                  <div className="text-[11px] text-ink-soft">
                    Deduce during {rule.kind === 'spelling' ? 'Letter & Spelling' : 'Colors & Qualities'} or Surprise Mix
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rulebook-modal-title"
      onClick={onClose}
    >
      <div
        className="cozy-scroll animate-gentle-pop max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-oak-strong bg-card p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-saddle">
              <BookOpen className="h-3.5 w-3.5" />
              Collectible Deduction Ledger
            </div>
            <h3
              id="rulebook-modal-title"
              className="mt-0.5 font-serif text-2xl font-bold text-ink"
            >
              Traveler&apos;s Rulebook ({solvedRuleIds.length}/
              {PACKING_RULES.length})
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Every secret packing rule you crack is recorded here. Replay any
              unlocked rule anytime—great for quizzing family around the table!
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close rulebook"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-oak bg-linen text-ink-muted transition hover:bg-linen-deep hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6">
          {renderSection(
            'Letter & Spelling Rules',
            'Classic Green Glass Door wordplay—works on any English word you type',
            spellingRules
          )}
          {renderSection(
            'Colors & Qualities Rules',
            'Real-world colors, materials, sizes, and everyday habitats',
            qualityRules
          )}
        </div>
      </div>
    </div>
  );
}
