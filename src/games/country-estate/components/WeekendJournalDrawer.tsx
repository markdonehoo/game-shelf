import { BookOpen, Feather, Sparkles, X } from 'lucide-react';
import { ESTATE_STORY } from '../engine';
import {
  ACT_LABELS,
  TRAIT_META,
  type ActiveEstateRun,
  type EstateFlagKey,
  type EstateTraitKey,
} from '../types';

interface WeekendJournalDrawerProps {
  run: ActiveEstateRun;
  currentAct: 1 | 2 | 3 | 4;
  onClose: () => void;
}

const TRAIT_ORDER: EstateTraitKey[] = ['wit', 'charm', 'curiosity'];

export function WeekendJournalDrawer({
  run,
  currentAct,
  onClose,
}: WeekendJournalDrawerProps) {
  const activeFlags = (Object.keys(run.flags) as EstateFlagKey[]).filter(
    (k) => run.flags[k]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-ink/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Weekend Journal"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex h-full w-full max-w-md flex-col border-l border-oak bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-oak bg-burgundy-soft/65 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Feather className="h-5 w-5 text-burgundy" />
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Weekend Journal
              </h2>
              <p className="text-xs text-ink-muted">
                Impressions &amp; memories from Pemberton Hall
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-oak bg-card text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Weekend Itinerary Progress */}
          <section>
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              Weekend Progress
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2, 3, 4] as const).map((act) => {
                const isDone = act < currentAct;
                const isNow = act === currentAct;
                return (
                  <div
                    key={act}
                    className={`rounded-2xl border px-3 py-2 text-xs font-bold ${
                      isNow
                        ? 'border-burgundy bg-burgundy-soft text-burgundy'
                        : isDone
                          ? 'border-emerald/30 bg-emerald-soft/55 text-emerald'
                          : 'border-oak bg-linen/50 text-ink-soft'
                    }`}
                  >
                    <div className="text-[10px] uppercase opacity-75">
                      Act {act}
                    </div>
                    <div>{ACT_LABELS[act]}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Soft Cozy Traits */}
          <section>
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              Personal Impressions
            </h3>
            <div className="space-y-3 rounded-2xl border border-oak bg-card-warm/70 p-4">
              {TRAIT_ORDER.map((trait) => {
                const value = run.traits[trait];
                const pct = Math.min(100, Math.round((value / 8) * 100));
                return (
                  <div key={trait}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-serif font-bold text-ink">
                        {TRAIT_META[trait].label}
                      </span>
                      <span className="text-xs font-bold text-burgundy">
                        {value === 0
                          ? 'Quietly budding'
                          : value <= 2
                            ? 'Noticed'
                            : value <= 4
                              ? 'Admired'
                              : 'Renowned'}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-linen-deep">
                      <div
                        className="h-full rounded-full bg-burgundy transition-all duration-300"
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink-soft">
                      {TRAIT_META[trait].desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Key Story Milestones */}
          <section>
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              Key Weekend Milestones
            </h3>
            {activeFlags.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-oak-strong bg-linen/45 px-4 py-3 text-xs italic text-ink-muted">
                Your weekend has just begun—new friendships and discoveries will
                be pressed into these pages as you explore Pemberton Hall.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {activeFlags.map((flagKey) => (
                  <span
                    key={flagKey}
                    className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/25 bg-burgundy-soft px-3 py-1 text-xs font-bold text-burgundy"
                  >
                    <Sparkles className="h-3 w-3" />
                    {ESTATE_STORY.flagsMeta[flagKey].label}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Chronological Journal Entries */}
          <section>
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              Noted in Ink
            </h3>
            {run.journalNotes.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-ink-soft">
                <BookOpen className="h-4 w-4" />
                <span>No entries penned yet.</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {run.journalNotes.map((entry, idx) => (
                  <li
                    key={idx}
                    className="rounded-2xl border border-oak/80 bg-linen/50 px-3.5 py-2.5 font-serif text-sm leading-relaxed text-ink"
                  >
                    “{entry}”
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
