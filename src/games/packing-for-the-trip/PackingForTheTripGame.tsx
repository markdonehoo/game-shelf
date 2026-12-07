import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  applyGentleHint,
  createNewTripRound,
  createRoundForSpecificRule,
  evaluatePlayerItem,
  explainWrongRuleGuess,
  getRuleById,
  PACKING_RULES,
} from './engine';
import { loadPackingState, savePackingState } from './storage';
import type {
  EvaluationOutcome,
  PackingStorageState,
  RuleCategoryFilter,
} from './types';
import { GuessRuleDrawer } from './components/GuessRuleDrawer';
import { RulebookModal } from './components/RulebookModal';

const FILTER_OPTIONS: Array<{
  id: RuleCategoryFilter;
  label: string;
}> = [
  { id: 'mix', label: 'Surprise Mix' },
  { id: 'spelling', label: 'Letter & Spelling' },
  { id: 'qualities', label: 'Colors & Qualities' },
];

const QUICK_SAMPLE_ITEMS = [
  'apple',
  'kettle',
  'scarf',
  'compass',
  'frog',
  'train',
  'marshmallow',
  'umbrella',
];

export function PackingForTheTripGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<PackingStorageState>(() =>
    loadPackingState()
  );
  const [inputValue, setInputValue] = useState('');
  const [lastOutcome, setLastOutcome] = useState<EvaluationOutcome | null>(
    null
  );
  const [guessOpen, setGuessOpen] = useState(false);
  const [guessFeedback, setGuessFeedback] = useState<string | null>(null);
  const [rulebookOpen, setRulebookOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    savePackingState(store);
  }, [store]);

  const round = store.activeRound;
  const activeRule = useMemo(() => getRuleById(round.ruleId), [round.ruleId]);

  const availableQuickSamples = useMemo(() => {
    const used = new Set([...round.allowedItems, ...round.rejectedItems]);
    return QUICK_SAMPLE_ITEMS.filter((w) => !used.has(w)).slice(0, 5);
  }, [round.allowedItems, round.rejectedItems]);

  const handleTestWord = useCallback(
    (rawWord: string) => {
      const trimmed = rawWord.trim();
      if (!trimmed) return;

      const outcome = evaluatePlayerItem(trimmed, store.activeRound);
      setLastOutcome(outcome);

      if (outcome.status === 'allowed') {
        setInputValue('');
        setStore((prev) => ({
          ...prev,
          activeRound: {
            ...prev.activeRound,
            allowedItems: [
              ...prev.activeRound.allowedItems,
              outcome.normalizedWord,
            ],
          },
        }));
      } else if (outcome.status === 'rejected') {
        setInputValue('');
        setStore((prev) => ({
          ...prev,
          activeRound: {
            ...prev.activeRound,
            rejectedItems: [
              ...prev.activeRound.rejectedItems,
              outcome.normalizedWord,
            ],
          },
        }));
      } else if (outcome.status === 'duplicate') {
        setInputValue('');
      }

      inputRef.current?.focus();
    },
    [store.activeRound]
  );

  const handleSubmitForm = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      handleTestWord(inputValue);
    },
    [handleTestWord, inputValue]
  );

  const handleSwitchFilter = useCallback((nextFilter: RuleCategoryFilter) => {
    setLastOutcome(null);
    setGuessFeedback(null);
    setInputValue('');
    setStore((prev) => {
      if (prev.filter === nextFilter) return prev;
      return {
        ...prev,
        filter: nextFilter,
        activeRound: createNewTripRound(
          nextFilter,
          prev.solvedRuleIds,
          prev.activeRound.ruleId
        ),
      };
    });
  }, []);

  const handleDealNextTrip = useCallback(() => {
    setLastOutcome(null);
    setGuessFeedback(null);
    setInputValue('');
    setStore((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      activeRound: createNewTripRound(
        prev.filter,
        prev.solvedRuleIds,
        prev.activeRound.ruleId
      ),
    }));
  }, []);

  const handleReplayRule = useCallback((ruleId: string) => {
    setRulebookOpen(false);
    setLastOutcome(null);
    setGuessFeedback(null);
    setInputValue('');
    setStore((prev) => ({
      ...prev,
      activeRound: createRoundForSpecificRule(ruleId, prev.filter),
    }));
  }, []);

  const handleGentleHint = useCallback(() => {
    const { nextRound, toastMessage } = applyGentleHint(store.activeRound);
    setStore((prev) => ({
      ...prev,
      activeRound: nextRound,
    }));
    setLastOutcome({
      status: 'unknown',
      normalizedWord: '',
      message: toastMessage,
    });
  }, [store.activeRound]);

  const handleSelectRuleGuess = useCallback(
    (guessedRuleId: string) => {
      if (guessedRuleId === round.ruleId) {
        setGuessOpen(false);
        setGuessFeedback(null);
        setLastOutcome(null);
        setStore((prev) => ({
          ...prev,
          roundsPlayed: prev.roundsPlayed + 1,
          solvedRuleIds: prev.solvedRuleIds.includes(round.ruleId)
            ? prev.solvedRuleIds
            : [...prev.solvedRuleIds, round.ruleId],
          activeRound: {
            ...prev.activeRound,
            solved: true,
          },
        }));
      } else {
        const explanation = explainWrongRuleGuess(guessedRuleId, round);
        setGuessFeedback(explanation);
        setStore((prev) => ({
          ...prev,
          activeRound: {
            ...prev.activeRound,
            eliminatedRuleIds: prev.activeRound.eliminatedRuleIds.includes(
              guessedRuleId
            )
              ? prev.activeRound.eliminatedRuleIds
              : [...prev.activeRound.eliminatedRuleIds, guessedRuleId],
          },
        }));
      }
    },
    [round]
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Top Navigation & Mode Bar */}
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
              Packing for the Trip
            </h2>
            <p className="text-xs text-ink-muted">
              Deduce the secret rule for what fits inside the steamer trunk
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRulebookOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-saddle/30 bg-saddle-soft px-4 py-2 text-xs font-extrabold text-saddle shadow-2xs transition hover:bg-saddle hover:text-white active:scale-[0.98] sm:text-sm"
        >
          <BookOpen className="h-4 w-4" />
          <span>
            Rulebook ({store.solvedRuleIds.length}/{PACKING_RULES.length})
          </span>
        </button>
      </div>

      {/* Category Filter Selector */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-oak bg-card px-3.5 py-2.5 shadow-2xs">
        <span className="text-xs font-bold text-ink-muted">
          Rule Category Filter:
        </span>
        <div
          role="tablist"
          aria-label="Rule category filter"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = store.filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchFilter(opt.id)}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-saddle text-white shadow-2xs'
                    : 'bg-linen text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Solved Victory Card (When Rule is Cracked!) */}
      {round.solved && (
        <section className="animate-gentle-pop mb-5 rounded-3xl border-2 border-emerald bg-emerald-soft/75 p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald">
                <CheckCircle2 className="h-4 w-4" />
                Secret Packing Rule Deduced!
              </div>
              <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
                {activeRule.title}
              </h3>
              <p className="mt-1 text-sm font-semibold text-ink">
                Rule: <strong>{activeRule.ruleStatement}</strong>
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                You can still test extra words below for fun, or start packing
                for your next mystery destination!
              </p>
            </div>

            <button
              type="button"
              onClick={handleDealNextTrip}
              className="inline-flex min-h-[50px] shrink-0 items-center gap-2 rounded-2xl bg-emerald px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-hover active:scale-[0.98]"
            >
              <span>Pack for Next Trip</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* Main Prompt & Item Input Card */}
      <section className="mb-5 rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
        <label
          htmlFor="packing-item-input"
          className="block font-serif text-lg font-bold text-ink sm:text-xl"
        >
          “I&apos;m going on a trip and I&apos;m bringing...”
        </label>
        <p className="mt-0.5 text-xs text-ink-muted">
          Type any everyday item to see if it&apos;s allowed in the suitcase,
          then compare the two lists below!
        </p>

        <form
          onSubmit={handleSubmitForm}
          className="mt-3.5 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            ref={inputRef}
            id="packing-item-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="e.g., coffee, lantern, frog, boots..."
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-[52px] flex-1 rounded-2xl border-2 border-oak-strong bg-card-warm/60 px-4 py-2.5 text-base font-semibold text-ink placeholder:text-ink-soft/75 focus:border-saddle focus:bg-card focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-saddle px-6 py-2.5 text-base font-bold text-white shadow-xs transition hover:bg-saddle-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Briefcase className="h-4 w-4" />
            <span>Test Item</span>
          </button>
        </form>

        {/* Quick One-Tap Sample Ideas for Effortless Touch Play */}
        {availableQuickSamples.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold text-ink-soft">
              Quick test:
            </span>
            {availableQuickSamples.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleTestWord(sample)}
                className="min-h-[30px] rounded-full border border-oak bg-linen px-3 py-1 text-xs font-semibold text-ink-muted transition hover:border-saddle/50 hover:bg-saddle-soft hover:text-ink active:scale-95"
              >
                {sample}
              </button>
            ))}
          </div>
        )}

        {/* Instant Warm Feedback Banner */}
        {lastOutcome && (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-bold animate-gentle-pop ${
              lastOutcome.status === 'allowed'
                ? 'border-emerald/45 bg-emerald-soft text-emerald'
                : lastOutcome.status === 'rejected'
                  ? 'border-crimson/35 bg-crimson-soft text-crimson'
                  : 'border-amber-honey/50 bg-amber-soft/80 text-ink'
            }`}
          >
            {lastOutcome.status === 'allowed' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald" />
            ) : lastOutcome.status === 'rejected' ? (
              <X className="h-5 w-5 shrink-0 text-crimson" />
            ) : (
              <HelpCircle className="h-5 w-5 shrink-0 text-amber-honey" />
            )}
            <span>{lastOutcome.message}</span>
          </div>
        )}

        {/* Revealed Gentle Hints */}
        {(round.categoryHintRevealed || round.extraHintRevealed) && (
          <div className="mt-4 space-y-1.5 rounded-2xl border border-amber-honey/45 bg-amber-soft/55 px-4 py-3 text-xs text-ink">
            {round.categoryHintRevealed && (
              <div className="flex items-start gap-2">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-honey" />
                <span>
                  <strong>Category Hint:</strong> {activeRule.categoryHint}
                </span>
              </div>
            )}
            {round.extraHintRevealed && (
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saddle" />
                <span>
                  <strong>Pattern Nudge:</strong> {activeRule.extraHint}
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Two Side-by-Side Scrollable Columns: In the Suitcase (✔) & Left at Home (✘) */}
      <section className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Column 1: In the Suitcase */}
        <div className="flex flex-col rounded-3xl border border-emerald/35 bg-card p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between border-b border-emerald/20 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-soft text-emerald">
                <Check className="h-4 w-4 stroke-[2.6]" />
              </span>
              <h3 className="font-serif text-lg font-bold text-ink">
                In the Suitcase
              </h3>
            </div>
            <span className="rounded-full bg-emerald-soft px-2.5 py-0.5 text-xs font-extrabold text-emerald">
              {round.allowedItems.length}
            </span>
          </div>

          <div className="cozy-scroll max-h-64 flex-1 overflow-y-auto pr-1">
            <div className="flex flex-wrap gap-2">
              {round.allowedItems.map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald/30 bg-emerald-soft/65 px-3 py-1.5 text-sm font-bold text-ink"
                >
                  <Check className="h-3.5 w-3.5 text-emerald" />
                  <span>{item}</span>
                  {idx < 2 && (
                    <span className="ml-0.5 rounded-md bg-card/85 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald">
                      clue
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: Left at Home */}
        <div className="flex flex-col rounded-3xl border border-crimson/25 bg-card p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between border-b border-crimson/15 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-crimson-soft text-crimson">
                <X className="h-4 w-4 stroke-[2.6]" />
              </span>
              <h3 className="font-serif text-lg font-bold text-ink">
                Left at Home
              </h3>
            </div>
            <span className="rounded-full bg-crimson-soft px-2.5 py-0.5 text-xs font-extrabold text-crimson">
              {round.rejectedItems.length}
            </span>
          </div>

          <div className="cozy-scroll max-h-64 flex-1 overflow-y-auto pr-1">
            {round.rejectedItems.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-soft">
                Items that break the hidden rule will appear here so you can
                spot the difference!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {round.rejectedItems.map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-crimson/25 bg-crimson-soft/55 px-3 py-1.5 text-sm font-bold text-ink"
                  >
                    <X className="h-3.5 w-3.5 text-crimson" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Action Controls */}
      {!round.solved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-oak bg-card p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleGentleHint}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-amber-honey/55 bg-amber-soft/75 px-4 py-2.5 text-xs font-extrabold text-ink transition hover:bg-amber-soft active:scale-[0.98] sm:text-sm"
            >
              <Lightbulb className="h-4 w-4 text-amber-honey" />
              <span>Gentle Hint</span>
            </button>

            <button
              type="button"
              onClick={handleDealNextTrip}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-oak bg-linen px-4 py-2.5 text-xs font-bold text-ink-muted transition hover:bg-linen-deep hover:text-ink active:scale-[0.98] sm:text-sm"
            >
              <Shuffle className="h-4 w-4" />
              <span>Skip to Another Rule</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setGuessFeedback(null);
              setGuessOpen(true);
            }}
            className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald px-6 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-emerald-hover active:scale-[0.98] sm:flex-initial"
          >
            <Sparkles className="h-4 w-4" />
            <span>I Know the Rule!</span>
          </button>
        </div>
      )}

      {/* Guess the Rule 5-Option Drawer */}
      <GuessRuleDrawer
        open={guessOpen}
        choiceRuleIds={round.choiceRuleIds}
        eliminatedRuleIds={round.eliminatedRuleIds}
        feedbackMessage={guessFeedback}
        onClose={() => setGuessOpen(false)}
        onSelectRule={handleSelectRuleGuess}
      />

      {/* Collectible Traveler's Rulebook Modal */}
      <RulebookModal
        open={rulebookOpen}
        solvedRuleIds={store.solvedRuleIds}
        onClose={() => setRulebookOpen(false)}
        onReplayRule={handleReplayRule}
      />
    </main>
  );
}
