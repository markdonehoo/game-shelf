import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  CloudRain,
  Droplets,
  Flower2,
  Moon,
  Music,
  Plus,
  Scissors,
  Sparkles,
  Star,
  Sun,
  Sunrise,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  advanceSunCycle,
  ALL_SPECIES,
  computeBloomStars,
  createPressedSpecimen,
  findHoneybeePairs,
  getSpeciesById,
  plantNewSeed,
  stepUpMoisture,
  type PollinatedPair,
} from './engine';
import { loadBotanistState, saveBotanistState } from './storage';
import {
  BACKDROP_META,
  BACKDROP_ORDER,
  MOISTURE_LABELS,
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
  const [statusNotes, setStatusNotes] = useState<string[]>([
    'Set each pot’s moisture, misting, and today’s Window Light—then tap “Bask Through the Day” to grow!',
  ]);

  const fxTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveBotanistState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
    };
  }, []);

  const triggerFx = useCallback((potIndex: number, type: CareActionType) => {
    if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
    setActiveCareEffect({ potIndex, type });
    fxTimerRef.current = window.setTimeout(() => {
      setActiveCareEffect(null);
    }, 950);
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

  const honeybeePairs = useMemo(
    () => findHoneybeePairs(store.pots),
    [store.pots]
  );

  const handlePlantSeed = useCallback(
    (choice: PlantSpeciesId | 'mystery', useRareIndex?: number) => {
      if (plantingPotIndex === null) return;
      const isRareSeed = typeof useRareIndex === 'number';
      const newPlant = plantNewSeed(choice, collectedSpeciesIds, isRareSeed);
      const sp = getSpeciesById(newPlant.speciesId);

      setStore((prev) => {
        const nextPots = [...prev.pots];
        nextPots[plantingPotIndex] = newPlant;
        const nextRareSeeds =
          typeof useRareIndex === 'number'
            ? prev.rareSeeds.filter((_, i) => i !== useRareIndex)
            : prev.rareSeeds;
        return {
          ...prev,
          pots: nextPots,
          rareSeeds: nextRareSeeds,
          selectedPotIndex: plantingPotIndex,
        };
      });

      setPlantingPotIndex(null);
      setStatusNotes([
        newPlant.variant.isRare
          ? `✨ Planted a Rare Hybrid ${sp.name} (${newPlant.variant.name}) in Pot ${plantingPotIndex + 1}!`
          : `Planted ${sp.name} (${newPlant.variant.name}) in Pot ${plantingPotIndex + 1}. Check its botanical preferences and bask!`,
      ]);
    },
    [collectedSpeciesIds, plantingPotIndex]
  );

  const handleWater = useCallback(() => {
    if (!selectedPlant || !selectedSpecies) return;
    const nextMoisture = stepUpMoisture(selectedPlant.moisture);
    if (!nextMoisture) {
      setStatusNotes([
        `${selectedSpecies.name}’s soil is already nice and dewy—ready to bask through the day!`,
      ]);
      return;
    }
    const idx = store.selectedPotIndex;
    triggerFx(idx, 'water');
    setStore((prev) => {
      const nextPots = [...prev.pots];
      const cur = nextPots[idx];
      if (cur) nextPots[idx] = { ...cur, moisture: nextMoisture };
      return { ...prev, pots: nextPots };
    });
    setStatusNotes([
      `Watered ${selectedSpecies.name} → ${MOISTURE_LABELS[nextMoisture]}.`,
    ]);
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex, triggerFx]);

  const handleToggleMist = useCallback(() => {
    if (!selectedPlant || !selectedSpecies) return;
    const idx = store.selectedPotIndex;
    const nextMisted = !selectedPlant.mistedToday;
    if (nextMisted) triggerFx(idx, 'mist');
    setStore((prev) => {
      const nextPots = [...prev.pots];
      const cur = nextPots[idx];
      if (cur) nextPots[idx] = { ...cur, mistedToday: nextMisted };
      return { ...prev, pots: nextPots };
    });
    setStatusNotes([
      nextMisted
        ? `Misted ${selectedSpecies.name}’s leaves with a fine dewy spray.`
        : `Gently wiped mist off ${selectedSpecies.name}’s leaves.`,
    ]);
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex, triggerFx]);

  const handleTurnPot = useCallback(() => {
    if (!selectedPlant || !selectedSpecies) return;
    if (selectedPlant.turnedToday) {
      setStatusNotes([
        `${selectedSpecies.name} has already been rotated evenly toward the glass today.`,
      ]);
      return;
    }
    const idx = store.selectedPotIndex;
    triggerFx(idx, 'sunlight');
    setStore((prev) => {
      const nextPots = [...prev.pots];
      const cur = nextPots[idx];
      if (cur) nextPots[idx] = { ...cur, turnedToday: true };
      return { ...prev, pots: nextPots };
    });
    setStatusNotes([
      `Rotated ${selectedSpecies.name}’s pot for balanced window light (+5% bonus on bask!).`,
    ]);
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex, triggerFx]);

  const handlePlayMusic = useCallback(() => {
    if (!selectedPlant || !selectedSpecies) return;
    if (selectedPlant.musicToday) {
      setStatusNotes([
        `${selectedSpecies.name} is already humming along to today’s parlor melody!`,
      ]);
      return;
    }
    const idx = store.selectedPotIndex;
    triggerFx(idx, 'music');
    setStore((prev) => {
      const nextPots = [...prev.pots];
      const cur = nextPots[idx];
      if (cur) nextPots[idx] = { ...cur, musicToday: true };
      return { ...prev, pots: nextPots };
    });
    setStatusNotes([`Played a gentle melody for ${selectedSpecies.name}.`]);
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex, triggerFx]);

  const handleLeafTask = useCallback(() => {
    if (!selectedPlant || !selectedPlant.leafTask || !selectedSpecies) return;
    const idx = store.selectedPotIndex;
    const wasDusty = selectedPlant.leafTask === 'dusty';
    triggerFx(idx, 'leaf');
    setStore((prev) => {
      const nextPots = [...prev.pots];
      const cur = nextPots[idx];
      if (cur) {
        nextPots[idx] = {
          ...cur,
          leafTask: null,
          harmonyPoints: cur.harmonyPoints + 2,
        };
      }
      return { ...prev, pots: nextPots };
    });
    setStatusNotes([
      wasDusty
        ? `✨ Polished ${selectedSpecies.name}’s broad leaves to a glossy shine (+2 Bloom Harmony)!`
        : `✂️ Snipped a spent side bud on ${selectedSpecies.name} so new blooms flourish (+2 Bloom Harmony)!`,
    ]);
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex, triggerFx]);

  const handleSwapNeighbor = useCallback(
    (dir: -1 | 1) => {
      const idx = store.selectedPotIndex;
      const target = idx + dir;
      if (target < 0 || target > 3) return;
      setStore((prev) => {
        const nextPots = [...prev.pots];
        [nextPots[idx], nextPots[target]] = [nextPots[target], nextPots[idx]];
        return {
          ...prev,
          pots: nextPots,
          selectedPotIndex: target,
        };
      });
      setStatusNotes([
        `Swapped Pot ${idx + 1} and Pot ${target + 1} along the windowsill.`,
      ]);
    },
    [store.selectedPotIndex]
  );

  const handleBaskDay = useCallback(() => {
    if (store.pots.every((p) => p === null)) {
      setStatusNotes(['Plant at least one seed on the sill before basking!']);
      return;
    }
    setStore((prev) => {
      const report = advanceSunCycle(
        prev.pots,
        prev.backdrop,
        prev.discoveredRecipes
      );
      setStatusNotes(
        report.notes.length > 0
          ? report.notes
          : ['A peaceful Sun Cycle passed across your blooming windowsill.']
      );
      return {
        ...prev,
        sunDay: prev.sunDay + 1,
        pots: report.nextPots,
        discoveredRecipes: report.nextRecipes,
      };
    });
  }, [store.pots]);

  const handleHarvestHybrid = useCallback((pair: PollinatedPair) => {
    const yieldSp = getSpeciesById(pair.yieldSpeciesId);
    setStore((prev) => {
      const nextPots = [...prev.pots];
      const a = nextPots[pair.leftIndex];
      const b = nextPots[pair.rightIndex];
      if (a) nextPots[pair.leftIndex] = { ...a, hybridSeedHarvested: true };
      if (b) nextPots[pair.rightIndex] = { ...b, hybridSeedHarvested: true };
      return {
        ...prev,
        pots: nextPots,
        rareSeeds: [...prev.rareSeeds, pair.yieldSpeciesId],
      };
    });
    setStatusNotes([
      `🐝 Cross-Pollination! Harvested a Rare Hybrid ${yieldSp.name} Seed into your Seed Tin!`,
    ]);
  }, []);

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

    setStatusNotes([
      `Pressed ${pressed.stars}★ "${selectedSpecies.name} · ${selectedPlant.variant.name}" into your Sketchbook!`,
    ]);
  }, [selectedPlant, selectedSpecies, store.selectedPotIndex]);

  const selectedRec = selectedSpecies
    ? store.discoveredRecipes[selectedSpecies.id] ?? {}
    : {};
  const partnerSp = selectedSpecies
    ? getSpeciesById(selectedSpecies.pollinatesWith)
    : null;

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
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                Windowsill Botanist
              </h2>
              <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-extrabold text-sage">
                Sun Day {store.sunDay}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Match each species&apos; soil &amp; sky recipe · Pair neighbors
              for Rare Bee Hybrids
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSketchbook(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-sage/30 bg-sage-soft px-4 py-2 text-sm font-bold text-sage transition hover:bg-sage hover:text-white active:scale-[0.98]"
          >
            <BookOpen className="h-4 w-4" />
            <span>
              Field Guide ({collectedSpeciesIds.length}/{ALL_SPECIES.length})
            </span>
          </button>

          <button
            type="button"
            onClick={handleBaskDay}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-amber-honey px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:opacity-95 active:scale-[0.98]"
          >
            <Sun className="h-4 w-4" />
            <span>Bask Through the Day</span>
          </button>
        </div>
      </div>

      {/* Window Light Switcher (Affects Today's Sun Cycle!) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-oak bg-card/90 px-3.5 py-2 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Today&apos;s Window Sky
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
                onClick={() => setStore((prev) => ({ ...prev, backdrop: bg }))}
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

      {/* Sunlit Inline SVG Windowsill */}
      <WindowsillScene
        pots={store.pots}
        selectedPotIndex={store.selectedPotIndex}
        backdrop={store.backdrop}
        honeybeePairs={honeybeePairs}
        activeCareEffect={activeCareEffect}
        onSelectPot={(idx) =>
          setStore((prev) => ({ ...prev, selectedPotIndex: idx }))
        }
        onPlantInEmptyPot={(idx) => setPlantingPotIndex(idx)}
        onHarvestHybrid={handleHarvestHybrid}
      />

      {/* Botanical Feedback Log */}
      <div
        role="status"
        className="mt-3 space-y-1 rounded-2xl border border-oak bg-card/90 px-4 py-2.5 text-xs font-semibold text-ink shadow-2xs sm:text-sm"
      >
        {statusNotes.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>

      {/* Focused Pot Inspector & Strategic Turn Controls */}
      <section className="mt-4 rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
        {!selectedPlant || !selectedSpecies ? (
          <div className="flex flex-col items-center py-3 text-center">
            <Flower2 className="mb-2 h-8 w-8 text-sage" />
            <h3 className="font-serif text-xl font-bold text-ink">
              Pot {store.selectedPotIndex + 1} Is Ready for Fresh Soil
            </h3>
            <p className="mt-1 max-w-md text-sm text-ink-muted">
              {store.rareSeeds.length > 0
                ? `You have ${store.rareSeeds.length} Rare Honeybee Hybrid Seed waiting in your Seed Tin!`
                : 'Pick a botanical seed and pair compatible neighbors to breed Rare Morphs!'}
            </p>
            <button
              type="button"
              onClick={() => setPlantingPotIndex(store.selectedPotIndex)}
              className="mt-4 inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-sage px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sage-hover active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Open Seed Tin for Pot {store.selectedPotIndex + 1}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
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
                  <span className="inline-flex items-center gap-0.5">
                    {Array.from({ length: 3 }, (_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < computeBloomStars(selectedPlant.harmonyPoints)
                            ? 'fill-amber-honey text-amber-honey'
                            : 'text-oak-strong'
                        }`}
                      />
                    ))}
                  </span>
                </div>

                <p className="mt-0.5 text-xs text-ink-muted">
                  Colorway: <strong>{selectedPlant.variant.name}</strong> · 🐝
                  Pollinates beside <strong>{partnerSp?.name}</strong>
                </p>

                {/* Discovered Ideal Recipe Pills */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  <span className="rounded-full border border-oak bg-linen px-2.5 py-0.5 text-ink-muted">
                    Ideal Soil:{' '}
                    <strong className="text-ink">
                      {selectedRec.moisture
                        ? MOISTURE_LABELS[selectedSpecies.idealMoisture]
                        : '?'}
                    </strong>
                  </span>
                  <span className="rounded-full border border-oak bg-linen px-2.5 py-0.5 text-ink-muted">
                    Ideal Sky:{' '}
                    <strong className="text-ink">
                      {selectedRec.backdrop
                        ? BACKDROP_META[selectedSpecies.idealBackdrops[0]].label
                        : '?'}
                    </strong>
                  </span>
                  <span className="rounded-full border border-oak bg-linen px-2.5 py-0.5 text-ink-muted">
                    Care:{' '}
                    <strong className="text-ink">
                      {selectedRec.care
                        ? selectedSpecies.lovesMist
                          ? 'Mist Leaves'
                          : 'Dry Leaves + Music'
                        : '?'}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Slide Pot Left/Right + Press Button or Growth Bar */}
              <div className="flex flex-wrap items-center gap-2">
                {store.selectedPotIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => handleSwapNeighbor(-1)}
                    title="Swap with left pot"
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted hover:text-ink"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Move Left</span>
                  </button>
                )}
                {store.selectedPotIndex < 3 && (
                  <button
                    type="button"
                    onClick={() => handleSwapNeighbor(1)}
                    title="Swap with right pot"
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted hover:text-ink"
                  >
                    <span>Move Right</span>
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {selectedPlant.stage === 'bloom' && (
                  <button
                    type="button"
                    onClick={handlePressToSketchbook}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-sage px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-sage-hover"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Press to Sketchbook</span>
                  </button>
                )}
              </div>
            </div>

            {/* Hands-On Tactile Leaf Care Prompt (when active!) */}
            {selectedPlant.leafTask && (
              <button
                type="button"
                onClick={handleLeafTask}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-honey bg-amber-soft/85 px-4 py-2.5 text-xs font-extrabold text-ink transition hover:bg-amber-soft active:scale-[0.99] sm:text-sm"
              >
                {selectedPlant.leafTask === 'dusty' ? (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-honey" />
                    <span>
                      Leaves look dusty! Tap to Gently Wipe &amp; Polish (+2
                      Harmony)
                    </span>
                  </>
                ) : (
                  <>
                    <Scissors className="h-4 w-4 text-amber-honey" />
                    <span>
                      A spent side bud appeared! Tap to Snip &amp; Prune (+2
                      Harmony)
                    </span>
                  </>
                )}
              </button>
            )}

            {/* 4 Turn-Condition Prep Buttons + Bask Reminder */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                disabled={selectedPlant.moisture === 'dewy'}
                onClick={handleWater}
                className="flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl border border-oak bg-card-warm/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-teal-deep hover:bg-teal-soft/65 active:scale-[0.97] disabled:opacity-50"
              >
                <Droplets className="h-4 w-4 text-teal-deep" />
                <span>Water Soil</span>
                <span className="text-[10px] font-semibold text-ink-muted">
                  Now: {MOISTURE_LABELS[selectedPlant.moisture]}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleMist}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
                  selectedPlant.mistedToday
                    ? 'border-sage bg-sage-soft text-sage'
                    : 'border-oak bg-card-warm/70 text-ink hover:border-sage'
                }`}
              >
                <Sparkles className="h-4 w-4 text-sage" />
                <span>Mist Leaves</span>
                <span className="text-[10px] font-semibold">
                  {selectedPlant.mistedToday ? 'Misted Today ✓' : 'Dry Foliage'}
                </span>
              </button>

              <button
                type="button"
                disabled={selectedPlant.turnedToday}
                onClick={handleTurnPot}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
                  selectedPlant.turnedToday
                    ? 'border-amber-honey/50 bg-amber-soft text-ink'
                    : 'border-oak bg-card-warm/70 text-ink hover:border-amber-honey'
                }`}
              >
                <Sun className="h-4 w-4 text-amber-honey" />
                <span>Rotate Pot</span>
                <span className="text-[10px] font-semibold text-ink-muted">
                  {selectedPlant.turnedToday ? 'Rotated ✓' : '+5% Even Growth'}
                </span>
              </button>

              <button
                type="button"
                disabled={selectedPlant.musicToday}
                onClick={handlePlayMusic}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
                  selectedPlant.musicToday
                    ? 'border-orchid/50 bg-orchid-soft text-orchid'
                    : 'border-oak bg-card-warm/70 text-ink hover:border-orchid'
                }`}
              >
                <Music className="h-4 w-4 text-orchid" />
                <span>Play Music</span>
                <span className="text-[10px] font-semibold text-ink-muted">
                  {selectedPlant.musicToday ? 'Serenaded ✓' : 'Gentle Melody'}
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {plantingPotIndex !== null && (
        <SeedPickerModal
          potIndex={plantingPotIndex}
          collectedSpeciesIds={collectedSpeciesIds}
          rareSeeds={store.rareSeeds}
          onPlant={handlePlantSeed}
          onClose={() => setPlantingPotIndex(null)}
        />
      )}

      {showSketchbook && (
        <SketchbookModal
          sketchbook={store.sketchbook}
          discoveredRecipes={store.discoveredRecipes}
          onClose={() => setShowSketchbook(false)}
        />
      )}
    </main>
  );
}
