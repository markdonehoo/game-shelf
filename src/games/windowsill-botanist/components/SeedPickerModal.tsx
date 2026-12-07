import { CheckCircle2, Shuffle, Sparkles, X } from 'lucide-react';
import { ALL_SPECIES, getSpeciesById } from '../engine';
import type { PlantSpeciesId } from '../types';
import { PlantSvg } from './PlantSvg';

interface SeedPickerModalProps {
  potIndex: number;
  collectedSpeciesIds: PlantSpeciesId[];
  rareSeeds: PlantSpeciesId[];
  onPlant: (choice: PlantSpeciesId | 'mystery', useRareIndex?: number) => void;
  onClose: () => void;
}

export function SeedPickerModal({
  potIndex,
  collectedSpeciesIds,
  rareSeeds,
  onPlant,
  onClose,
}: SeedPickerModalProps) {
  const collectedSet = new Set(collectedSpeciesIds);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a seed packet"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-oak bg-sage-soft/70 px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              Seed Packet Tin · Pot {potIndex + 1}
            </h2>
            <p className="text-sm text-ink-muted">
              Pair compatible blooming neighbors on the sill to attract
              honeybees and breed Rare Morph Seeds!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close seed picker"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Honeybee Hybrid Rare Seed Pouch (if any unlocked!) */}
          {rareSeeds.length > 0 && (
            <section className="rounded-2xl border-2 border-amber-honey/65 bg-amber-soft/70 p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-honey">
                <Sparkles className="h-4 w-4" />
                <span>
                  Honeybee Hybrid Seeds ({rareSeeds.length}) · Guaranteed Rare
                  Morph!
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {rareSeeds.map((spId, rIdx) => {
                  const sp = getSpeciesById(spId);
                  const rareVar =
                    sp.variants.find((v) => v.isRare) ?? sp.variants[0];
                  return (
                    <button
                      key={`${spId}-${rIdx}`}
                      type="button"
                      onClick={() => onPlant(spId, rIdx)}
                      className="flex items-center gap-3 rounded-xl border border-amber-honey/50 bg-card p-2.5 text-left shadow-2xs transition hover:bg-card-warm active:scale-[0.98]"
                    >
                      <PlantSvg
                        speciesId={spId}
                        stage="bloom"
                        variant={rareVar}
                        animated={false}
                        className="h-14 w-14 shrink-0"
                      />
                      <div>
                        <div className="font-serif text-sm font-bold text-ink">
                          Rare {sp.name}
                        </div>
                        <div className="text-xs font-semibold text-amber-honey">
                          {rareVar.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Mystery Seed Packet Banner */}
          <button
            type="button"
            onClick={() => onPlant('mystery')}
            className="flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-sage/55 bg-sage-soft/55 px-5 py-3 text-left transition hover:bg-sage-soft active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage text-white shadow-xs">
                <Shuffle className="h-5 w-5" />
              </span>
              <div>
                <div className="font-serif text-lg font-bold text-ink">
                  Mystery Seed Packet
                </div>
                <div className="text-xs font-medium text-ink-muted">
                  Surprise species (favors plants not yet pressed in your Sketchbook!)
                </div>
              </div>
            </div>
            <Sparkles className="h-5 w-5 shrink-0 text-sage" />
          </button>

          {/* 12 Species Grid with Pollination Companion Clues */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ALL_SPECIES.map((sp) => {
              const collected = collectedSet.has(sp.id);
              const partner = getSpeciesById(sp.pollinatesWith);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onPlant(sp.id)}
                  className="flex flex-col items-center rounded-2xl border border-oak bg-card p-3 text-center transition hover:border-sage hover:bg-sage-soft/45 active:scale-[0.97]"
                >
                  <PlantSvg
                    speciesId={sp.id}
                    stage="bloom"
                    variant={sp.variants[0]}
                    animated={false}
                    className="h-20 w-20"
                  />
                  <div className="mt-1 flex items-center gap-1">
                    <span className="font-serif text-sm font-bold text-ink">
                      {sp.name}
                    </span>
                    {collected && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald" />
                    )}
                  </div>
                  <span className="mt-0.5 text-[10px] font-semibold text-ink-muted">
                    🐝 Bees pair w/ {partner.name.split(' ').slice(-1)[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
