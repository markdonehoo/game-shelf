import { useState } from 'react';
import { Heart, Shuffle, Sparkles, Wind, X } from 'lucide-react';
import { COZY_PALETTES } from '../engine';
import {
  MAX_ACTIVE_PETS,
  PATTERN_META,
  SPECIES_META,
  SPECIES_ORDER,
  STAGE_LABEL,
  type HybridSpecies,
  type MenageriePet,
} from '../types';
import { PetIllustration } from './PetIllustration';

interface FindEggModalProps {
  activePets: MenageriePet[];
  onAdoptEgg: (
    choice: HybridSpecies | 'surprise',
    releasePetId?: string
  ) => void;
  onClose: () => void;
}

const PREVIEW_PALETTE_INDEX: Record<HybridSpecies, number> = {
  'monkey-duck': 1,
  'kitty-saur': 2,
  'sheep-aroo': 0,
  'pony-fox': 4,
};

export function FindEggModal({
  activePets,
  onAdoptEgg,
  onClose,
}: FindEggModalProps) {
  const isFull = activePets.length >= MAX_ACTIVE_PETS;
  const [selectedReleaseId, setSelectedReleaseId] = useState<string | null>(
    null
  );
  const [step, setStep] = useState<'release' | 'choose'>(
    isFull ? 'release' : 'choose'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Find a Meadow Egg"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-oak bg-meadow-soft/60 px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              {step === 'release'
                ? 'Set a Friend Free to the Meadow'
                : 'Find an Egg in the Meadow'}
            </h2>
            <p className="text-sm text-ink-muted">
              {step === 'release'
                ? 'Your sanctuary holds 3 pets at a time. Send one beloved friend to roam the sunny meadow—they stay forever in your Meadow Memory Book!'
                : 'Pick which hybrid egg you spotted in the clover, or let the meadow surprise you.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted transition hover:bg-linen hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 overflow-y-auto px-6 py-5">
          {step === 'release' ? (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {activePets.map((pet) => {
                  const chosen = selectedReleaseId === pet.id;
                  return (
                    <button
                      key={pet.id}
                      type="button"
                      onClick={() => setSelectedReleaseId(pet.id)}
                      className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
                        chosen
                          ? 'border-meadow bg-meadow-soft ring-2 ring-meadow/30'
                          : 'border-oak bg-card hover:border-meadow/50 hover:bg-card-warm'
                      }`}
                    >
                      <PetIllustration
                        species={pet.species}
                        stage={pet.stage}
                        palette={pet.palette}
                        pattern={pet.pattern}
                        eggTaps={pet.eggTaps}
                        mood="happy"
                        animated={false}
                        className="h-24 w-24"
                      />
                      <div className="mt-1 font-serif text-lg font-bold text-ink">
                        {pet.name}
                      </div>
                      <div className="text-xs font-semibold text-ink-muted">
                        {SPECIES_META[pet.species].name} · {STAGE_LABEL[pet.stage]}
                      </div>
                      <div className="mt-1 text-[11px] text-ink-soft">
                        {pet.tricks.length} tricks · {PATTERN_META[pet.pattern].label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-meadow/25 bg-meadow-soft/50 px-4 py-3 text-sm text-ink-muted">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 shrink-0 text-meadow" />
                  <span>
                    Their portrait, colors, and learned tricks will be lovingly
                    preserved in your Meadow Memory Book.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!selectedReleaseId}
                  onClick={() => setStep('choose')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-meadow px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-meadow-hover disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Wind className="h-4 w-4" />
                  <span>Send Off &amp; Pick New Egg</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Surprise Me Big Banner Button */}
              <button
                type="button"
                onClick={() =>
                  onAdoptEgg('surprise', selectedReleaseId ?? undefined)
                }
                className="flex min-h-[72px] w-full items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-amber-honey/75 bg-amber-soft/75 px-5 py-3.5 text-left transition hover:bg-amber-soft active:scale-[0.99]"
              >
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-glow text-ink shadow-xs">
                    <Shuffle className="h-6 w-6" />
                  </span>
                  <div>
                    <div className="font-serif text-lg font-bold text-ink">
                      Surprise Me!
                    </div>
                    <div className="text-xs font-medium text-ink-muted">
                      Discover a random hybrid species with a surprise 2-color coat &amp; pattern
                    </div>
                  </div>
                </div>
                <Sparkles className="h-5 w-5 shrink-0 text-amber-honey" />
              </button>

              {/* 4 Species Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SPECIES_ORDER.map((species) => {
                  const meta = SPECIES_META[species];
                  const previewPalette =
                    COZY_PALETTES[PREVIEW_PALETTE_INDEX[species]];
                  return (
                    <button
                      key={species}
                      type="button"
                      onClick={() =>
                        onAdoptEgg(species, selectedReleaseId ?? undefined)
                      }
                      className="flex items-center gap-3 rounded-2xl border border-oak bg-card p-3.5 text-left transition hover:border-meadow hover:bg-meadow-soft/40 active:scale-[0.98]"
                    >
                      <PetIllustration
                        species={species}
                        stage="child"
                        palette={previewPalette}
                        pattern="solid"
                        mood="happy"
                        animated={false}
                        className="h-20 w-20 shrink-0"
                      />
                      <div>
                        <div className="font-serif text-lg font-bold text-ink">
                          {meta.name}
                        </div>
                        <div className="mt-0.5 text-xs leading-snug text-ink-muted">
                          {meta.tagline}
                        </div>
                        <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-meadow-soft px-2.5 py-0.5 text-[11px] font-bold text-meadow">
                          Find this egg
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
