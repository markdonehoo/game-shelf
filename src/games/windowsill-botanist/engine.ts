import speciesJson from './data/species.json';
import type {
  PlantSpecies,
  PlantSpeciesId,
  PlantStage,
  PlantVariant,
  PottedPlant,
  PressedSpecimen,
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

export function rollColorVariant(species: PlantSpecies): PlantVariant {
  const rares = species.variants.filter((v) => v.isRare);
  const classics = species.variants.filter((v) => !v.isRare);

  // ~26% chance to roll a rare pastel or variegated morph!
  if (rares.length > 0 && Math.random() < 0.26) {
    return rares[Math.floor(Math.random() * rares.length)];
  }
  const pool = classics.length > 0 ? classics : species.variants;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function plantNewSeed(
  choice: PlantSpeciesId | 'mystery',
  collectedSpeciesIds: readonly PlantSpeciesId[] = []
): PottedPlant {
  let species: PlantSpecies;
  if (choice === 'mystery') {
    const uncollected = ALL_SPECIES.filter(
      (s) => !collectedSpeciesIds.includes(s.id)
    );
    const pool = uncollected.length > 0 && Math.random() < 0.72 ? uncollected : ALL_SPECIES;
    species = pool[Math.floor(Math.random() * pool.length)];
  } else {
    species = getSpeciesById(choice);
  }

  return {
    id: `plant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    speciesId: species.id,
    variant: rollColorVariant(species),
    growth: 8,
    stage: 'seedling',
    plantedAt: Date.now(),
    careActions: 0,
  };
}

export function applyPlantCare(
  plant: PottedPlant,
  boost: number
): { nextPlant: PottedPlant; stageChanged: boolean } {
  const nextGrowth = Math.min(100, plant.growth + boost);
  const nextStage = computePlantStage(nextGrowth);
  return {
    nextPlant: {
      ...plant,
      growth: nextGrowth,
      stage: nextStage,
      careActions: plant.careActions + 1,
    },
    stageChanged: nextStage !== plant.stage,
  };
}

export function createPressedSpecimen(plant: PottedPlant): PressedSpecimen {
  return {
    id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    speciesId: plant.speciesId,
    variant: plant.variant,
    pressedAt: Date.now(),
    careActions: plant.careActions,
  };
}
