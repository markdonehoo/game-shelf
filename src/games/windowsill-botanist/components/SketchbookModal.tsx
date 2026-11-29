import { BookOpen, Lock, Sparkles, X } from 'lucide-react';
import { ALL_SPECIES, getSpeciesById } from '../engine';
import type { PressedSpecimen } from '../types';
import { PlantSvg } from './PlantSvg';

interface SketchbookModalProps {
  sketchbook: PressedSpecimen[];
  onClose: () => void;
}

export function SketchbookModal({ sketchbook, onClose }: SketchbookModalProps) {
  const uniqueSpecies = new Set(sketchbook.map((s) => s.speciesId));
  const rareCount = sketchbook.filter((s) => s.variant.isRare).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Botanical Sketchbook"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-oak bg-sage-soft/65 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sage text-white shadow-xs">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                Botanical Sketchbook
              </h2>
              <p className="text-sm text-ink-muted">
                {uniqueSpecies.size}/{ALL_SPECIES.length} species discovered ·{' '}
                {sketchbook.length} pressed{' '}
                {sketchbook.length === 1 ? 'specimen' : 'specimens'}
                {rareCount > 0 ? ` · ${rareCount} rare morphs` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sketchbook"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Species Checklist */}
          <section>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              12 Botanical Species Checklist
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {ALL_SPECIES.map((sp) => {
                const specimen = sketchbook.find((s) => s.speciesId === sp.id);
                return (
                  <div
                    key={sp.id}
                    className={`flex flex-col items-center rounded-2xl border p-2.5 text-center ${
                      specimen
                        ? 'border-sage/35 bg-sage-soft/45'
                        : 'border-dashed border-oak-strong bg-linen/50'
                    }`}
                  >
                    {specimen ? (
                      <PlantSvg
                        speciesId={sp.id}
                        stage="bloom"
                        variant={specimen.variant}
                        showPot={false}
                        animated={false}
                        className="h-14 w-14"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center text-ink-soft/50">
                        <Lock className="h-4 w-4" />
                      </div>
                    )}
                    <div className="mt-1 text-xs font-bold text-ink">
                      {sp.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Pressed Herbarium Pages */}
          <section>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              Pressed Herbarium Specimens ({sketchbook.length})
            </h3>
            {sketchbook.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-oak-strong bg-linen/50 px-6 py-8 text-center">
                <p className="font-serif text-lg font-bold text-ink">
                  Your Herbarium Pages Are Ready
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs text-ink-muted">
                  Grow any plant on your sunny sill to Full Bloom, then tap
                  “Press &amp; Save to Sketchbook” to archive its color variant
                  and botanical notes here forever.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {sketchbook.map((spec) => {
                  const sp = getSpeciesById(spec.speciesId);
                  const dateLabel = new Date(spec.pressedAt).toLocaleDateString(
                    undefined,
                    { month: 'short', day: 'numeric', year: 'numeric' }
                  );

                  return (
                    <article
                      key={spec.id}
                      className="flex items-center gap-3.5 rounded-2xl border border-oak bg-card-warm/80 p-3.5 shadow-2xs"
                    >
                      <div className="rounded-xl border border-oak/70 bg-card p-1">
                        <PlantSvg
                          speciesId={spec.speciesId}
                          stage="bloom"
                          variant={spec.variant}
                          showPot={false}
                          animated={false}
                          className="h-20 w-20 shrink-0"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="font-serif text-base font-bold text-ink">
                            {sp.name}
                          </h4>
                          {spec.variant.isRare && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-extrabold text-amber-honey">
                              <Sparkles className="h-2.5 w-2.5" />
                              Rare
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] italic text-ink-soft">
                          {sp.latinName}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-sage">
                          {spec.variant.name}
                        </p>
                        <p className="mt-1 text-[11px] text-ink-muted">
                          Pressed {dateLabel}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
