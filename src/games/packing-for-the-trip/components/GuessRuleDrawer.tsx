import { CheckCircle2, HelpCircle, Sparkles, X, XCircle } from 'lucide-react';
import { getRuleById } from '../engine';

interface GuessRuleDrawerProps {
  open: boolean;
  choiceRuleIds: readonly string[];
  eliminatedRuleIds: readonly string[];
  feedbackMessage: string | null;
  onClose: () => void;
  onSelectRule: (ruleId: string) => void;
}

export function GuessRuleDrawer({
  open,
  choiceRuleIds,
  eliminatedRuleIds,
  feedbackMessage,
  onClose,
  onSelectRule,
}: GuessRuleDrawerProps) {
  if (!open) return null;

  const eliminatedSet = new Set(eliminatedRuleIds);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-3 backdrop-blur-xs sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guess-rule-title"
      onClick={onClose}
    >
      <div
        className="animate-gentle-pop w-full max-w-xl rounded-3xl border-2 border-oak-strong bg-card p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-saddle">
              <Sparkles className="h-3.5 w-3.5" />
              Deduce the Packing Rule
            </div>
            <h3
              id="guess-rule-title"
              className="mt-0.5 font-serif text-2xl font-bold text-ink"
            >
              What&apos;s allowed on this trip?
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Choose the hidden rule that explains everything packed in your
              suitcase and everything left at home.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-oak bg-linen text-ink-muted transition hover:bg-linen-deep hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {feedbackMessage && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber-honey/60 bg-amber-soft/80 px-4 py-3 text-xs font-semibold leading-relaxed text-ink">
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-honey" />
            <span>{feedbackMessage}</span>
          </div>
        )}

        <div className="space-y-2.5">
          {choiceRuleIds.map((id, idx) => {
            const rule = getRuleById(id);
            const eliminated = eliminatedSet.has(id);
            const letter = String.fromCharCode(65 + idx);

            return (
              <button
                key={id}
                type="button"
                disabled={eliminated}
                onClick={() => onSelectRule(id)}
                className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  eliminated
                    ? 'cursor-not-allowed border-oak/60 bg-linen/50 text-ink-soft line-through opacity-65'
                    : 'border-oak-strong bg-card-warm/70 text-ink shadow-2xs hover:border-saddle hover:bg-saddle-soft/65 active:scale-[0.99]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      eliminated
                        ? 'bg-linen-deep text-ink-soft'
                        : 'bg-saddle-soft text-saddle'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm font-bold leading-snug">
                    {rule.ruleStatement}
                  </span>
                </div>

                {eliminated ? (
                  <XCircle className="h-4 w-4 shrink-0 text-crimson/70" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-saddle/40" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-oak bg-linen px-4 py-2 text-xs font-bold text-ink-muted transition hover:bg-linen-deep hover:text-ink"
          >
            Keep Testing Items First
          </button>
        </div>
      </div>
    </div>
  );
}
