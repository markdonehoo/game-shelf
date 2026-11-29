import { CheckCircle2, Shuffle, Sparkles, X } from 'lucide-react';
import { ALL_SPECIES } from '../engine';
import type { PlantSpeciesId } from '../types';
import { PlantSvg } from './PlantSvg';

interface SeedPickerModalProps {
  potIndex: number;
  collectedSpeciesIds: PlantSpeciesId[];
  onPlant: (choice: PlantSpeciesId | 'mystery') => void;
  onClose: () => void;
}

export function SeedPickerModal({
  potIndex,
  collectedSpeciesIds,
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
              Every seed rolls a harmonious color variation—including rare
              pastel and variegated morphs!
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

        <div className="cozy-scroll flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {/* Mystery Seed Packet Banner */}
          <button
            type="button"
            onClick={() => onPlant('mystery')}
            className="flex min-h-[72px] w-full items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-amber-honey/75 bg-amber-soft/80 px-5 py-3.5 text-left transition hover:bg-amber-soft active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-glow text-ink shadow-xs">
                <Shuffle className="h-6 w-6" />
              </span>
              <div>
                <div className="font-serif text-lg font-bold text-ink">
                  Mystery Seed Packet
                </div>
                <div className="text-xs font-medium text-ink-muted">
                  Plant a surprise botanical seed (favors species not yet in your Sketchbook!)
                </div>
              </div>
            </div>
            <Sparkles className="h-5 w-5 shrink-0 text-amber-honey" />
          </button>

          {/* 12 Species Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ALL_SPECIES.map((sp) => {
              const collected = collectedSet.has(sp.id);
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
                  <span className="text-[10px] italic text-ink-soft">
                    {sp.latinName}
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
