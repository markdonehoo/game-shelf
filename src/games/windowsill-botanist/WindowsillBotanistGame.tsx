import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CloudRain,
  Droplets,
  Flower2,
  Moon,
  Music,
  Plus,
  Sparkles,
  Sun,
  Sunrise,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  ALL_SPECIES,
  applyPlantCare,
  createPressedSpecimen,
  getSpeciesById,
  plantNewSeed,
} from './engine';
import { loadBotanistState, saveBotanistState } from './storage';
import {
  BACKDROP_META,
  BACKDROP_ORDER,
  CARE_META,
  STAGE_LABELS,
  type BotanistStorageState,
  type CareActionType,
  type PlantSpeciesId,
  type WindowBackdrop,
} from './types';
import { WindowsillScene } from './components/WindowsillScene';
import { SeedPickerModal } from './components/SeedPickerModal';
import { SketchbookModal } from './components/SketchbookModal';

function BackdropIcon({ kind }: { kind: WindowBackdrop }) {
  switch (kind) {
    case 'morning-sun':
      return <Sun className="h-3.5 w-3.5" />;
    case 'gentle-rain':
      return <CloudRain className="h-3.5 w-3.5" />;
    case 'golden-hour':
      return <Sunrise className="h-3.5 w-3.5" />;
    case 'starry-night':
      return <Moon className="h-3.5 w-3.5" />;
  }
}

export function WindowsillBotanistGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<BotanistStorageState>(() =>
    loadBotanistState()
  );
  const [plantingPotIndex, setPlantingPotIndex] = useState<number | null>(null);
  const [showSketchbook, setShowSketchbook] = useState(false);
  const [activeCareEffect, setActiveCareEffect] = useState<{
    potIndex: number;
    type: CareActionType;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Tap any terracotta pot on the sill to care for it or plant a fresh seed.'
  );

  const fxTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveBotanistState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
    };
  }, []);

  const selectedPlant = store.pots[store.selectedPotIndex] ?? null;
  const selectedSpecies = useMemo(
    () => (selectedPlant ? getSpeciesById(selectedPlant.speciesId) : null),
    [selectedPlant]
  );

  const collectedSpeciesIds = useMemo(
    () =>
      Array.from(
        new Set(store.sketchbook.map((spec) => spec.speciesId))
      ) as PlantSpeciesId[],
    [store.sketchbook]
  );

  const handleSelectPot = useCallback((index: number) => {
    setStore((prev) => ({ ...prev, selectedPotIndex: index }));
  }, []);

  const handleSetBackdrop = useCallback((backdrop: WindowBackdrop) => {
    setStore((prev) => ({ ...prev, backdrop }));
  }, []);

  const handlePlantSeed = useCallback(
    (choice: PlantSpeciesId | 'mystery') => {
      if (plantingPotIndex === null) return;
      const newPlant = plantNewSeed(choice, collectedSpeciesIds);
      const sp = getSpeciesById(newPlant.speciesId);

      setStore((prev) => {
        const nextPots = [...prev.pots];
        nextPots[plantingPotIndex] = newPlant;
        return {
          ...prev,
          pots: nextPots,
          selectedPotIndex: plantingPotIndex,
        };
      });

      setPlantingPotIndex(null);
      setStatusMessage(
        newPlant.variant.isRare
          ? `✨ Planted a ${sp.name} seedling—and it looks like a rare "${newPlant.variant.name}" morph!`
          : `Planted a fresh ${sp.name} (${newPlant.variant.name}) seedling in Pot ${plantingPotIndex + 1}!`
      );
    },
    [collectedSpeciesIds, plantingPotIndex]
  );

  const handleCareAction = useCallback(
    (action: CareActionType) => {
      if (!selectedPlant || !selectedSpecies) return;
      const potIdx = store.selectedPotIndex;
      const meta = CARE_META[action];

      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
      setActiveCareEffect({ potIndex: potIdx, type: action });
      fxTimerRef.current = window.setTimeout(() => {
        setActiveCareEffect(null);
      }, 1050);

      const { nextPlant, stageChanged } = applyPlantCare(
        selectedPlant,
        meta.boost
      );

      setStore((prev) => {
        const nextPots = [...prev.pots];
        nextPots[potIdx] = nextPlant;
        return { ...prev, pots: nextPots };
      });

      if (stageChanged && nextPlant.stage === 'bloom') {
        setStatusMessage(
          `🌸 Full Bloom! Your ${selectedSpecies.name} (${nextPlant.variant.name}) opened in radiant color!`
        );
      } else if (stageChanged) {
        setStatusMessage(
          `🌿 Wonderful! Your ${selectedSpecies.name} grew into the ${STAGE_LABELS[nextPlant.stage]} stage!`
        );
      } else if (selectedPlant.stage === 'bloom') {
        setStatusMessage(
          `Your blooming ${selectedSpecies.name} ${meta.verb}`
        );
      } else {
        setStatusMessage(
          `Your ${selectedSpecies.name} ${meta.verb} (${nextPlant.growth}%)`
        );
      }
    },
    [selectedPlant, selectedSpecies, store.selectedPotIndex]
  );

  const handlePressToSketchbook = useCallback(() => {
    if (!selectedPlant || selectedPlant.stage !== 'bloom' || !selectedSpecies) {
      return;
    }
    const potIdx = store.selectedPotIndex;
    const pressed = createPressedSpecimen(selectedPlant);

    setStore((prev) => {
      const nextPots = [...prev.pots];
      nextPots[potIdx] = null;
      return {
        ...prev,
        pots: nextPots,
        sketchbook: [pressed, ...prev.sketchbook],
      };
    });

    setStatusMessage(
      `Pressed and archived "${selectedSpecies.name} · ${selectedPlant.variant.name}" in your Botanical Sketchbook! Pot ${potIdx + 1} is ready for a new seed.`
    );
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex]);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Top Bar */}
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
              Windowsill Botanist
            </h2>
            <p className="text-xs text-ink-muted">
              Plants never wilt or dry out · Grow at your own unhurried pace
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSketchbook(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-sage px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-sage-hover active:scale-[0.98]"
        >
          <BookOpen className="h-4 w-4" />
          <span>
            Sketchbook ({collectedSpeciesIds.length}/{ALL_SPECIES.length})
          </span>
        </button>
      </div>

      {/* Window Backdrop Switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-oak bg-card/90 px-3.5 py-2 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Window Light
        </span>
        <div
          role="radiogroup"
          aria-label="Window backdrop"
          className="flex flex-wrap items-center gap-1.5"
        >
          {BACKDROP_ORDER.map((bg) => {
            const active = store.backdrop === bg;
            return (
              <button
                key={bg}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSetBackdrop(bg)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-sage text-white shadow-2xs'
                    : 'bg-linen/80 text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                <BackdropIcon kind={bg} />
                <span>{BACKDROP_META[bg].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sunlit Inline SVG Windowsill with 4 Interactive Terracotta Pots */}
      <WindowsillScene
        pots={store.pots}
        selectedPotIndex={store.selectedPotIndex}
        backdrop={store.backdrop}
        activeCareEffect={activeCareEffect}
        onSelectPot={handleSelectPot}
        onPlantInEmptyPot={(idx) => setPlantingPotIndex(idx)}
      />

      {/* Status Caption */}
      <div
        role="status"
        className="mt-3 rounded-2xl border border-oak bg-card/90 px-4 py-2.5 text-center text-sm font-semibold text-ink shadow-2xs"
      >
        {statusMessage}
      </div>

      {/* Focused Pot Inspector & Tactile Care Controls */}
      <section className="mt-4 rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
        {!selectedPlant || !selectedSpecies ? (
          <div className="flex flex-col items-center py-4 text-center">
            <Flower2 className="mb-2 h-8 w-8 text-sage" />
            <h3 className="font-serif text-xl font-bold text-ink">
              Pot {store.selectedPotIndex + 1} Is Ready for Fresh Soil
            </h3>
            <p className="mt-1 max-w-md text-sm text-ink-muted">
              Choose a botanical seed from your seed tin or open a Mystery Seed
              Packet to see what color variation sprouts!
            </p>
            <button
              type="button"
              onClick={() => setPlantingPotIndex(store.selectedPotIndex)}
              className="mt-4 inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-sage px-6 py-2.5 text-base font-bold text-white shadow-xs transition hover:bg-sage-hover active:scale-[0.98]"
            >
              <Plus className="h-5 w-5" />
              <span>Plant a Seed in Pot {store.selectedPotIndex + 1}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Plant Details & Growth Meter */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-sage">
                    Pot {store.selectedPotIndex + 1}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-ink">
                    {selectedSpecies.name}
                  </h3>
                  <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-bold text-sage">
                    {STAGE_LABELS[selectedPlant.stage]}
                  </span>
                  {selectedPlant.variant.isRare && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-0.5 text-xs font-extrabold text-amber-honey">
                      <Sparkles className="h-3 w-3" />
                      Rare Morph
                    </span>
                  )}
                </div>

                <p className="mt-0.5 text-xs italic text-ink-soft">
                  {selectedSpecies.latinName} · Colorway:{' '}
                  <strong className="not-italic text-ink-muted">
                    {selectedPlant.variant.name}
                  </strong>
                </p>

                <p className="mt-2 max-w-xl text-xs leading-relaxed text-ink-muted">
                  {selectedSpecies.funFact}
                </p>
              </div>

              {/* Growth Bar OR Press & Save to Sketchbook Button */}
              {selectedPlant.stage === 'bloom' ? (
                <button
                  type="button"
                  onClick={handlePressToSketchbook}
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-amber-honey px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:opacity-95 active:scale-[0.98]"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Press &amp; Save to Sketchbook</span>
                </button>
              ) : (
                <div className="min-w-[190px]">
                  <div className="mb-1 flex items-center justify-between text-xs font-bold text-ink">
                    <span>Bloom Progress</span>
                    <span>{selectedPlant.growth}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-linen-deep">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sage to-amber-glow transition-all duration-500"
                      style={{ width: `${selectedPlant.growth}%` }}
                    />
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-ink-soft">
                    Seedling → Sprout → Budding → Full Bloom
                  </div>
                </div>
              )}
            </div>

            {/* 4 Tactile Relaxing Care Buttons */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleCareAction('water')}
                className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card-warm/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-teal-deep hover:bg-teal-soft/65 active:scale-[0.97] sm:text-sm"
              >
                <Droplets className="h-5 w-5 text-teal-deep" />
                <span>Water</span>
              </button>

              <button
                type="button"
                onClick={() => handleCareAction('mist')}
                className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card-warm/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-sage hover:bg-sage-soft/65 active:scale-[0.97] sm:text-sm"
              >
                <Sparkles className="h-5 w-5 text-sage" />
                <span>Mist Leaves</span>
              </button>

              <button
                type="button"
                onClick={() => handleCareAction('sunlight')}
                className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card-warm/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-amber-honey hover:bg-amber-soft/65 active:scale-[0.97] sm:text-sm"
              >
                <Sun className="h-5 w-5 text-amber-honey" />
                <span>Sunlight / Turn</span>
              </button>

              <button
                type="button"
                onClick={() => handleCareAction('music')}
                className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card-warm/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-orchid hover:bg-orchid-soft/65 active:scale-[0.97] sm:text-sm"
              >
                <Music className="h-5 w-5 text-orchid" />
                <span>Play Music</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Modals */}
      {plantingPotIndex !== null && (
        <SeedPickerModal
          potIndex={plantingPotIndex}
          collectedSpeciesIds={collectedSpeciesIds}
          onPlant={handlePlantSeed}
          onClose={() => setPlantingPotIndex(null)}
        />
      )}

      {showSketchbook && (
        <SketchbookModal
          sketchbook={store.sketchbook}
          onClose={() => setShowSketchbook(false)}
        />
      )}
    </main>
  );
}
