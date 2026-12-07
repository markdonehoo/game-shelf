export type PlantSpeciesId =
  | 'lavender'
  | 'sunflower'
  | 'ivy'
  | 'rose'
  | 'orchid'
  | 'strawberry'
  | 'bluebell'
  | 'fern'
  | 'camellia'
  | 'sweet-pea'
  | 'foxglove'
  | 'monstera';

export type PlantStage = 'seedling' | 'sprout' | 'budding' | 'bloom';

export type WindowBackdrop =
  | 'morning-sun'
  | 'gentle-rain'
  | 'golden-hour'
  | 'starry-night';

export type SoilMoisture = 'dry' | 'damp' | 'dewy';

export type LeafCareTask = 'dusty' | 'prune' | null;

export type CareActionType = 'water' | 'mist' | 'sunlight' | 'music' | 'leaf';

export interface PlantVariant {
  id: string;
  name: string;
  petal: string;
  petalAccent: string;
  leaf: string;
  isRare: boolean;
  variegated?: boolean;
}

export interface PlantSpecies {
  id: PlantSpeciesId;
  name: string;
  latinName: string;
  funFact: string;
  idealMoisture: SoilMoisture;
  idealBackdrops: WindowBackdrop[];
  lovesMist: boolean;
  lovesMusic: boolean;
  pollinatesWith: PlantSpeciesId;
  hybridYield: PlantSpeciesId;
  variants: PlantVariant[];
}

export interface PottedPlant {
  id: string;
  speciesId: PlantSpeciesId;
  variant: PlantVariant;
  growth: number; // 0..100
  stage: PlantStage;
  moisture: SoilMoisture;
  mistedToday: boolean;
  turnedToday: boolean;
  musicToday: boolean;
  leafTask: LeafCareTask;
  harmonyPoints: number; // earns 1..3 Bloom Stars!
  daysGrown: number;
  hybridSeedHarvested?: boolean;
  plantedAt: number;
  careActions: number;
}

export interface PressedSpecimen {
  id: string;
  speciesId: PlantSpeciesId;
  variant: PlantVariant;
  stars: 1 | 2 | 3;
  pressedAt: number;
  daysGrown: number;
}

export interface DiscoveredRecipe {
  moisture?: boolean;
  backdrop?: boolean;
  care?: boolean;
}

export interface BotanistStorageState {
  sunDay: number;
  pots: (PottedPlant | null)[]; // length 4
  selectedPotIndex: number;
  backdrop: WindowBackdrop;
  rareSeeds: PlantSpeciesId[]; // earned via Honeybee Cross-Pollination!
  discoveredRecipes: Partial<Record<PlantSpeciesId, DiscoveredRecipe>>;
  sketchbook: PressedSpecimen[];
}

export const STAGE_LABELS: Record<PlantStage, string> = {
  seedling: 'Seedling',
  sprout: 'Sprout',
  budding: 'Budding',
  bloom: 'Full Bloom',
};

export const MOISTURE_LABELS: Record<SoilMoisture, string> = {
  dry: 'Dry Soil',
  damp: 'Damp Soil',
  dewy: 'Dewy Soil',
};

export const BACKDROP_ORDER: WindowBackdrop[] = [
  'morning-sun',
  'gentle-rain',
  'golden-hour',
  'starry-night',
];

export const BACKDROP_META: Record<
  WindowBackdrop,
  { label: string; shortLabel: string }
> = {
  'morning-sun': { label: 'Morning Sun', shortLabel: 'Morning' },
  'gentle-rain': { label: 'Gentle Rain', shortLabel: 'Rain' },
  'golden-hour': { label: 'Golden Hour', shortLabel: 'Golden' },
  'starry-night': { label: 'Starry Night', shortLabel: 'Starry' },
};
