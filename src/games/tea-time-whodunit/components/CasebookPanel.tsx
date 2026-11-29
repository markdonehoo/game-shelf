import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Coffee,
  Sparkles,
} from 'lucide-react';
import {
  DIFFICULTY_TIERS,
  WHODUNIT_CASES,
  getCasesByDifficulty,
  getNextUnsolvedCase,
} from '../engine';
import type {
  SavedCaseProgress,
  WhodunitCase,
  WhodunitDifficulty,
} from '../types';

interface CasebookPanelProps {
  solvedCaseIds: string[];
  progressByCase: Record<string, SavedCaseProgress>;
  activeCaseId: string | null;
  onSelectCase: (mystery: WhodunitCase) => void;
}

export function CasebookPanel({
  solvedCaseIds,
  progressByCase,
  activeCaseId,
  onSelectCase,
}: CasebookPanelProps) {
  const [selectedTier, setSelectedTier] = useState<WhodunitDifficulty>('warm-tea');

  const solvedSet = new Set(solvedCaseIds);
  const tierCases = getCasesByDifficulty(selectedTier);
  const tierMeta =
    DIFFICULTY_TIERS.find((t) => t.id === selectedTier) ?? DIFFICULTY_TIERS[0];

  const resumeCase =
    activeCaseId && !solvedSet.has(activeCaseId)
      ? WHODUNIT_CASES.find((c) => c.id === activeCaseId) ?? null
      : null;

  const nextUnsolved =
    resumeCase ?? getNextUnsolvedCase(solvedCaseIds, selectedTier) ?? WHODUNIT_CASES[0];

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-5xl flex-col gap-6">
      {/* Warm Casebook Hero */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-plum-deep" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-plum-deep">
                Cozy Logic Grid Mysteries · Zero Gore, Pure Charm
              </p>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                The Tea-Time Casebook
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
                Stolen scones, missing heirlooms, switched teacups, and mischievous cats across
                country manors and vintage trains. Every single mystery is mathematically verified
                to be uniquely solvable purely from its clues.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-plum-deep/25 bg-plum-soft/75 px-4 py-2 text-sm font-bold text-plum-deep">
                <Award className="h-4 w-4" />
                <span>
                  {solvedCaseIds.length} / {WHODUNIT_CASES.length} Cases Solved
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectCase(nextUnsolved)}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-plum-deep px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-plum-hover active:scale-[0.98]"
              >
                <Coffee className="h-5 w-5" />
                <span>
                  {resumeCase
                    ? `Resume Case #${resumeCase.caseNumber}`
                    : `Open Case #${nextUnsolved.caseNumber}`}
                </span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Difficulty Tier Selector */}
      <section
        aria-label="Difficulty tiers"
        className="grid grid-cols-1 gap-3.5 md:grid-cols-3"
      >
        {DIFFICULTY_TIERS.map((tier) => {
          const isSelected = selectedTier === tier.id;
          const solvedInTier = getCasesByDifficulty(tier.id).filter((c) =>
            solvedSet.has(c.id)
          ).length;

          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTier(tier.id)}
              aria-pressed={isSelected}
              className={`flex flex-col justify-between rounded-3xl border-2 p-5 text-left transition active:scale-[0.99] ${
                isSelected
                  ? 'border-plum-deep bg-plum-soft/75 shadow-xs'
                  : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
              }`}
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                      isSelected
                        ? 'bg-plum-deep text-white'
                        : 'bg-linen-deep text-ink-muted'
                    }`}
                  >
                    {tier.gridLabel}
                  </span>
                  <span className="text-xs font-bold text-ink-muted">
                    {solvedInTier}/{tier.count} solved
                  </span>
                </div>

                <h3 className="font-serif text-xl font-bold text-ink">{tier.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {tier.description}
                </p>
              </div>

              {/* Subtle tier progress bar */}
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-linen-deep">
                <div
                  className="h-full rounded-full bg-teal-deep transition-all"
                  style={{ width: `${Math.round((solvedInTier / tier.count) * 100)}%` }}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Cases Grid for Selected Tier */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-plum-deep" />
            <h3 className="font-serif text-2xl font-bold text-ink">
              {tierMeta.label}{' '}
              <span className="font-sans text-sm font-semibold text-ink-muted">
                · {tierMeta.subtitle}
              </span>
            </h3>
          </div>
          <span className="text-xs font-semibold text-ink-soft">
            Tap any case to investigate
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tierCases.map((mystery) => {
            const isSolved = solvedSet.has(mystery.id);
            const saved = progressByCase[mystery.id];
            const hasMarks =
              !isSolved && saved && Object.keys(saved.marks ?? {}).length > 0;

            return (
              <button
                key={mystery.id}
                type="button"
                onClick={() => onSelectCase(mystery)}
                className={`shelf-card shelf-card-interactive flex flex-col justify-between rounded-3xl p-5 text-left ${
                  isSolved ? 'border-teal-deep/35' : ''
                }`}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-plum-deep">
                      Case #{mystery.caseNumber}
                    </span>

                    {isSolved ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-teal-deep/25 bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-teal-deep">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Solved
                      </span>
                    ) : hasMarks ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/30 bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-amber-honey">
                        <Clock className="h-3.5 w-3.5" />
                        In Progress
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-oak bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                        <Sparkles className="h-3 w-3 text-plum-deep" />
                        {mystery.clues.length} clues
                      </span>
                    )}
                  </div>

                  <h4 className="font-serif text-lg font-bold leading-snug text-ink">
                    {mystery.title}
                  </h4>

                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                    {mystery.settingBlurb}
                  </p>
                </div>

                {/* Suspect portrait preview strip */}
                <div className="mt-4 flex items-center justify-between border-t border-oak/75 pt-3">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {mystery.suspects.map((s) => (
                      <span
                        key={s.id}
                        title={s.name}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-oak bg-linen text-sm"
                      >
                        {s.icon}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-plum-deep">
                    <span>{isSolved ? 'Revisit' : hasMarks ? 'Continue' : 'Investigate'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
