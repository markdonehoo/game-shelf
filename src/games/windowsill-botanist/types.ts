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

export type CareActionType = 'water' | 'mist' | 'sunlight' | 'music';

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
  variants: PlantVariant[];
}

export interface PottedPlant {
  id: string;
  speciesId: PlantSpeciesId;
  variant: PlantVariant;
  growth: number; // 0..100
  stage: PlantStage;
  plantedAt: number;
  careActions: number;
}

export interface PressedSpecimen {
  id: string;
  speciesId: PlantSpeciesId;
  variant: PlantVariant;
  pressedAt: number;
  careActions: number;
}

export interface BotanistStorageState {
  pots: (PottedPlant | null)[]; // length 4
  selectedPotIndex: number;
  backdrop: WindowBackdrop;
  sketchbook: PressedSpecimen[];
}

export const STAGE_LABELS: Record<PlantStage, string> = {
  seedling: 'Seedling',
  sprout: 'Sprout',
  budding: 'Budding',
  bloom: 'Full Bloom',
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

export const CARE_META: Record<
  CareActionType,
  {
    label: string;
    boost: number;
    verb: string;
    emojis: string[];
  }
> = {
  water: {
    label: 'Water',
    boost: 18,
    verb: 'drank up the cool spring water happily!',
    emojis: ['💧', '💦', '✨'],
  },
  mist: {
    label: 'Mist Leaves',
    boost: 15,
    verb: 'glistens with a soft dewy mist!',
    emojis: ['🫧', '✨', '🌿'],
  },
  sunlight: {
    label: 'Turn Pot',
    boost: 16,
    verb: 'basked in a warm window sunbeam!',
    emojis: ['☀️', '✨', '💛'],
  },
  music: {
    label: 'Play Music',
    boost: 20,
    verb: 'swayed happily to your gentle melody!',
    emojis: ['🎵', '🎶', '✨'],
  },
};
