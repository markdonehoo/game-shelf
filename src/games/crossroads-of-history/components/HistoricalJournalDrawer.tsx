import { BookOpen, Landmark, MapPin, Users, X } from 'lucide-react';
import type { HistoryScenario, ScenarioRun } from '../types';

interface HistoricalJournalDrawerProps {
  scenario: HistoryScenario;
  run: ScenarioRun;
  onClose: () => void;
}

export function HistoricalJournalDrawer({
  scenario,
  run,
  onClose,
}: HistoricalJournalDrawerProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-ink/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Historical Journal"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex h-full w-full max-w-md flex-col border-l border-oak bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-oak bg-bronze-soft/75 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-bronze" />
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Historical Journal
              </h2>
              <p className="text-xs text-ink-muted">
                {scenario.year} · {scenario.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close historical journal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-oak bg-card text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* People Met */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              <Users className="h-3.5 w-3.5 text-bronze" />
              People Met ({run.peopleMet.length})
            </h3>
            {run.peopleMet.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-oak-strong bg-linen/50 px-4 py-3 text-xs italic text-ink-muted">
                Continue your journey to meet historical figures and memorable
                companions along the way.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {run.peopleMet.map((person) => (
                  <span
                    key={person}
                    className="rounded-full border border-bronze/25 bg-bronze-soft px-3 py-1 text-xs font-bold text-bronze"
                  >
                    {person}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Places Visited */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              <MapPin className="h-3.5 w-3.5 text-bronze" />
              Places Visited ({run.placesVisited.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {run.placesVisited.map((place) => (
                <span
                  key={place}
                  className="rounded-full border border-oak bg-linen px-3 py-1 text-xs font-semibold text-ink"
                >
                  {place}
                </span>
              ))}
            </div>
          </section>

          {/* Real History Notes Unlocked */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              <Landmark className="h-3.5 w-3.5 text-bronze" />
              Real History Facts Unlocked ({run.unlockedNotes.length})
            </h3>
            {run.unlockedNotes.length === 0 ? (
              <p className="text-xs italic text-ink-soft">
                No historical notes logged yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {run.unlockedNotes.map((note) => (
                  <div
                    key={note.title}
                    className="rounded-2xl border border-bronze/20 bg-card-warm/80 p-3.5"
                  >
                    <div className="font-serif text-sm font-bold text-ink">
                      {note.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {note.fact}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
