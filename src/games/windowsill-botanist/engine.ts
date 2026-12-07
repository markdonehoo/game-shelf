import speciesJson from './data/species.json';
import {
  BACKDROP_META,
  MOISTURE_LABELS,
  type DiscoveredRecipe,
  type PlantSpecies,
  type PlantSpeciesId,
  type PlantStage,
  type PlantVariant,
  type PottedPlant,
  type PressedSpecimen,
  type SoilMoisture,
  type WindowBackdrop,
} from './types';

export const ALL_SPECIES: readonly PlantSpecies[] =
  speciesJson as unknown as PlantSpecies[];

export function getSpeciesById(id: PlantSpeciesId): PlantSpecies {
  return ALL_SPECIES.find((s) => s.id === id) ?? ALL_SPECIES[0];
}

export function computePlantStage(growth: number): PlantStage {
  if (growth >= 100) return 'bloom';
  if (growth >= 65) return 'budding';
  if (growth >= 30) return 'sprout';
  return 'seedling';
}

export function computeBloomStars(harmonyPoints: number): 1 | 2 | 3 {
  if (harmonyPoints >= 8) return 3;
  if (harmonyPoints >= 4) return 2;
  return 1;
}

export function rollColorVariant(
  species: PlantSpecies,
  guaranteedRare = false
): PlantVariant {
  const rares = species.variants.filter((v) => v.isRare);
  const classics = species.variants.filter((v) => !v.isRare);

  if (guaranteedRare && rares.length > 0) {
    return rares[Math.floor(Math.random() * rares.length)];
  }
  // Standard seed tin rolls classic variants (rare 8% lucky sprout, or 100% via Honeybee Hybrid Seeds!)
  if (rares.length > 0 && Math.random() < 0.08) {
    return rares[0];
  }
  const pool = classics.length > 0 ? classics : species.variants;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function plantNewSeed(
  choice: PlantSpeciesId | 'mystery',
  collectedSpeciesIds: readonly PlantSpeciesId[] = [],
  guaranteedRare = false
): PottedPlant {
  let species: PlantSpecies;
  if (choice === 'mystery') {
    const uncollected = ALL_SPECIES.filter(
      (s) => !collectedSpeciesIds.includes(s.id)
    );
    const pool =
      uncollected.length > 0 && Math.random() < 0.75 ? uncollected : ALL_SPECIES;
    species = pool[Math.floor(Math.random() * pool.length)];
  } else {
    species = getSpeciesById(choice);
  }

  return {
    id: `plant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    speciesId: species.id,
    variant: rollColorVariant(species, guaranteedRare),
    growth: 8,
    stage: 'seedling',
    moisture: 'dry',
    mistedToday: false,
    turnedToday: false,
    musicToday: false,
    leafTask: null,
    harmonyPoints: 0,
    daysGrown: 0,
    hybridSeedHarvested: false,
    plantedAt: Date.now(),
    careActions: 0,
  };
}

export function stepUpMoisture(current: SoilMoisture): SoilMoisture | null {
  if (current === 'dry') return 'damp';
  if (current === 'damp') return 'dewy';
  return null; // already dewy!
}

function stepDownMorningMoisture(current: SoilMoisture): SoilMoisture {
  if (current === 'dewy') return 'damp';
  return 'dry';
}

export interface SunCycleReport {
  nextPots: (PottedPlant | null)[];
  nextRecipes: Partial<Record<PlantSpeciesId, DiscoveredRecipe>>;
  notes: string[];
}

/**
 * Evaluates a full Sun Cycle across all 4 pots against each species' botanical recipe!
 * Never punishes or wilts plants — rewards matching conditions with faster growth,
 * discovered Field Guide seals, and 3-Star Prize Blooms.
 */
export function advanceSunCycle(
  pots: readonly (PottedPlant | null)[],
  backdrop: WindowBackdrop,
  discovered: Partial<Record<PlantSpeciesId, DiscoveredRecipe>>
): SunCycleReport {
  const nextRecipes: Partial<Record<PlantSpeciesId, DiscoveredRecipe>> = {
    ...discovered,
  };
  const notes: string[] = [];

  const nextPots = pots.map((plant, idx) => {
    if (!plant) return null;
    const sp = getSpeciesById(plant.speciesId);
    const rec: DiscoveredRecipe = { ...(nextRecipes[sp.id] ?? {}) };

    const moistureMatch = plant.moisture === sp.idealMoisture;
    const skyMatch = sp.idealBackdrops.includes(backdrop);
    const mistOk = sp.lovesMist ? plant.mistedToday : !plant.mistedToday;
    const musicOk = !sp.lovesMusic || plant.musicToday;
    const careMatch = mistOk && musicOk;

    if (moistureMatch) rec.moisture = true;
    if (skyMatch) rec.backdrop = true;
    if (careMatch && (plant.mistedToday || plant.musicToday)) rec.care = true;
    nextRecipes[sp.id] = rec;

    const matchedCount =
      (moistureMatch ? 1 : 0) + (skyMatch ? 1 : 0) + (careMatch ? 1 : 0);
    const turnBonus = plant.turnedToday ? 5 : 0;

    if (plant.stage === 'bloom') {
      // Already blooming: gentle upkeep & refresh
      return {
        ...plant,
        moisture: stepDownMorningMoisture(plant.moisture),
        mistedToday: false,
        turnedToday: false,
        musicToday: false,
        daysGrown: plant.daysGrown + 1,
      };
    }

    const growthDelta =
      (matchedCount === 3 ? 36 : matchedCount === 2 ? 25 : 15) + turnBonus;
    const harmonyGain = matchedCount === 3 ? 3 : matchedCount === 2 ? 2 : 1;

    const nextGrowth = Math.min(100, plant.growth + growthDelta);
    const nextStage = computePlantStage(nextGrowth);

    // Friendly botanical guidance note
    if (nextStage === 'bloom') {
      notes.push(
        `🌸 Pot ${idx + 1}: ${sp.name} burst into Full Bloom (${computeBloomStars(
          plant.harmonyPoints + harmonyGain
        )}★)!`
      );
    } else if (matchedCount === 3) {
      notes.push(`✨ Pot ${idx + 1}: ${sp.name} is thriving in ideal conditions!`);
    } else if (!moistureMatch) {
      notes.push(
        `🌿 Pot ${idx + 1}: ${sp.name} prefers ${MOISTURE_LABELS[
          sp.idealMoisture
        ].toLowerCase()} before basking.`
      );
    } else if (!skyMatch) {
      notes.push(
        `☀️ Pot ${idx + 1}: ${sp.name} loves ${
          BACKDROP_META[sp.idealBackdrops[0]].label
        }.`
      );
    } else {
      notes.push(
        `🎶 Pot ${idx + 1}: ${sp.name} ${
          sp.lovesMist
            ? 'wishes for a gentle leaf misting'
            : 'enjoys a quiet melody without leaf mist'
        }.`
      );
    }

    // Occasional hands-on tactile leaf care prompt on Sprout/Budding plants
    const nextLeafTask: PottedPlant['leafTask'] =
      nextStage !== 'bloom' && Math.random() < 0.45
        ? sp.lovesMist
          ? 'dusty'
          : 'prune'
        : null;

    return {
      ...plant,
      growth: nextGrowth,
      stage: nextStage,
      moisture: stepDownMorningMoisture(plant.moisture),
      mistedToday: false,
      turnedToday: false,
      musicToday: false,
      leafTask: nextLeafTask,
      harmonyPoints: plant.harmonyPoints + harmonyGain,
      daysGrown: plant.daysGrown + 1,
    };
  });

  return { nextPots, nextRecipes, notes };
}

export interface PollinatedPair {
  leftIndex: number;
  rightIndex: number;
  yieldSpeciesId: PlantSpeciesId;
}

/**
 * Checks adjacent pots (0-1, 1-2, 2-3) for two Full-Bloom plants that are
 * botanical pollination partners and haven't yielded a hybrid seed yet!
 */
export function findHoneybeePairs(
  pots: readonly (PottedPlant | null)[]
): PollinatedPair[] {
  const pairs: PollinatedPair[] = [];
  for (let i = 0; i < 3; i++) {
    const a = pots[i];
    const b = pots[i + 1];
    if (!a || !b) continue;
    if (a.stage !== 'bloom' || b.stage !== 'bloom') continue;
    if (a.hybridSeedHarvested && b.hybridSeedHarvested) continue;

    const spA = getSpeciesById(a.speciesId);
    if (spA.pollinatesWith === b.speciesId) {
      pairs.push({
        leftIndex: i,
        rightIndex: i + 1,
        yieldSpeciesId: spA.hybridYield,
      });
    }
  }
  return pairs;
}

export function createPressedSpecimen(plant: PottedPlant): PressedSpecimen {
  return {
    id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    speciesId: plant.speciesId,
    variant: plant.variant,
    stars: computeBloomStars(plant.harmonyPoints),
    pressedAt: Date.now(),
    daysGrown: Math.max(1, plant.daysGrown),
  };
}
