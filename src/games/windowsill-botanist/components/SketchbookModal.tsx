import { Award, BookOpen, Lock, Sparkles, Star, X } from 'lucide-react';
import { ALL_SPECIES, getSpeciesById } from '../engine';
import {
  BACKDROP_META,
  MOISTURE_LABELS,
  type DiscoveredRecipe,
  type PlantSpeciesId,
  type PressedSpecimen,
} from '../types';
import { PlantSvg } from './PlantSvg';

interface SketchbookModalProps {
  sketchbook: PressedSpecimen[];
  discoveredRecipes: Partial<Record<PlantSpeciesId, DiscoveredRecipe>>;
  onClose: () => void;
}

export function SketchbookModal({
  sketchbook,
  discoveredRecipes,
  onClose,
}: SketchbookModalProps) {
  const uniqueSpecies = new Set(sketchbook.map((s) => s.speciesId));
  const rareCount = sketchbook.filter((s) => s.variant.isRare).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Botanical Sketchbook and Field Guide"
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
                Botanical Sketchbook &amp; Field Guide
              </h2>
              <p className="text-sm text-ink-muted">
                {uniqueSpecies.size}/{ALL_SPECIES.length} species pressed ·{' '}
                {rareCount} rare morphs · Discover ideal care recipes for Gold
                Seals!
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
          {/* Botanical Recipe Field Guide */}
          <section>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
              12 Species Field Guide &amp; Discovered Care Recipes
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_SPECIES.map((sp) => {
                const specimen = sketchbook.find((s) => s.speciesId === sp.id);
                const rec = discoveredRecipes[sp.id] ?? {};
                const goldSeal = Boolean(
                  rec.moisture && rec.backdrop && rec.care
                );

                return (
                  <div
                    key={sp.id}
                    className={`flex flex-col justify-between rounded-2xl border p-3 ${
                      goldSeal
                        ? 'border-amber-honey/55 bg-amber-soft/35'
                        : specimen
                          ? 'border-sage/35 bg-sage-soft/35'
                          : 'border-dashed border-oak-strong bg-linen/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {specimen ? (
                        <PlantSvg
                          speciesId={sp.id}
                          stage="bloom"
                          variant={specimen.variant}
                          showPot={false}
                          animated={false}
                          className="h-12 w-12 shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-card/70 text-ink-soft/50">
                          <Lock className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="truncate font-serif text-sm font-bold text-ink">
                            {sp.name}
                          </span>
                          {goldSeal && (
                            <Award
                              className="h-4 w-4 shrink-0 text-amber-honey"
                              aria-label="Gold Botanical Seal"
                            />
                          )}
                        </div>
                        <div className="text-[10px] italic text-ink-soft">
                          {sp.latinName}
                        </div>
                      </div>
                    </div>

                    {/* Discovered Recipe Clues */}
                    <div className="mt-2.5 flex flex-wrap gap-1 border-t border-oak/60 pt-2 text-[10px] font-bold">
                      <span className="rounded-full bg-card px-2 py-0.5 text-ink-muted">
                        {rec.moisture
                          ? MOISTURE_LABELS[sp.idealMoisture]
                          : 'Soil: ?'}
                      </span>
                      <span className="rounded-full bg-card px-2 py-0.5 text-ink-muted">
                        {rec.backdrop
                          ? BACKDROP_META[sp.idealBackdrops[0]].shortLabel
                          : 'Sky: ?'}
                      </span>
                      <span className="rounded-full bg-card px-2 py-0.5 text-ink-muted">
                        {rec.care
                          ? sp.lovesMist
                            ? 'Loves Mist'
                            : 'No Mist + Music'
                          : 'Care: ?'}
                      </span>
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
                  Match a plant&apos;s favorite soil, window sky, and misting
                  each Sun Cycle to earn 3-Star Prize Blooms, then press them
                  here!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {sketchbook.map((spec) => {
                  const sp = getSpeciesById(spec.speciesId);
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
                              Rare Morph
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-0.5">
                          {Array.from({ length: 3 }, (_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < spec.stars
                                  ? 'fill-amber-honey text-amber-honey'
                                  : 'text-oak-strong'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="mt-1 text-xs font-semibold text-sage">
                          {spec.variant.name}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          Grown in {spec.daysGrown}{' '}
                          {spec.daysGrown === 1 ? 'Sun Cycle' : 'Sun Cycles'}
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
