export type HybridSpecies =
  | 'monkey-duck'
  | 'kitty-saur'
  | 'sheep-aroo'
  | 'pony-fox';

export type GrowthStage = 'egg' | 'baby' | 'child' | 'adult';

export type CoatPattern =
  | 'solid'
  | 'stripes'
  | 'splotches'
  | 'mittens'
  | 'giraffe';

export type TrickId = 'hop' | 'spin' | 'wave' | 'roll-over' | 'bow';

export interface PetPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  belly: string;
  accent: string; // bill/hooves/nose/inner-ear warm contrast
}

export interface CareStates {
  fed: boolean; // false = Hungry, true = Full
  watered: boolean; // false = Thirsty, true = Refreshed
  played: boolean; // false = Playful, true = Content
  asleep: boolean; // false = Awake, true = Cozy Nap
}

export interface MenageriePet {
  id: string;
  name: string;
  species: HybridSpecies;
  stage: GrowthStage;
  eggTaps: number; // 0..3 to hatch
  palette: PetPalette;
  pattern: CoatPattern;
  bond: number; // purely positive, never decays
  tricks: TrickId[];
  care: CareStates;
  adoptedAt: number;
  interactionsCount: number;
}

export interface ArchivedPet {
  id: string;
  name: string;
  species: HybridSpecies;
  stage: GrowthStage;
  palette: PetPalette;
  pattern: CoatPattern;
  bond: number;
  tricks: TrickId[];
  adoptedAt: number;
  releasedAt: number;
}

export interface MenagerieStorageState {
  activePets: MenageriePet[];
  selectedPetId: string | null;
  memoryBook: ArchivedPet[];
  totalEggsFound: number;
}

export const MAX_ACTIVE_PETS = 3;
export const EGG_HATCH_TAPS = 3;

export const STAGE_THRESHOLDS = {
  baby: 0,
  child: 100,
  adult: 240,
} as const;

export const SPECIES_ORDER: HybridSpecies[] = [
  'monkey-duck',
  'kitty-saur',
  'sheep-aroo',
  'pony-fox',
];

export const SPECIES_META: Record<
  HybridSpecies,
  {
    name: string;
    tagline: string;
    favoriteTreat: string;
    personality: string;
  }
> = {
  'monkey-duck': {
    name: 'Monkey-Duck',
    tagline: 'Curly tail, round ears & happy webbed feet',
    favoriteTreat: 'Honey Banana Cracker',
    personality: 'Cheeky splasher & hammock lover',
  },
  'kitty-saur': {
    name: 'Kitty-Saur',
    tagline: 'Soft whiskers, tiny dino plates & plump tail',
    favoriteTreat: 'Warm Berry Biscuit',
    personality: 'Purring sunbeam connoisseur',
  },
  'sheep-aroo': {
    name: 'Sheep-Aroo',
    tagline: 'Fluffy wool cloud with long bouncy ears',
    favoriteTreat: 'Clover Oat Cookie',
    personality: 'Gentle hopper & daydreamer',
  },
  'pony-fox': {
    name: 'Pony-Fox',
    tagline: 'Neat little hooves & big plush bushy tail',
    favoriteTreat: 'Cinnamon Apple Tart',
    personality: 'Swift meadow prancer',
  },
};

export const PATTERN_META: Record<
  CoatPattern,
  { label: string; description: string }
> = {
  solid: { label: 'Solid', description: 'Warm primary coat with soft belly' },
  stripes: { label: 'Stripes', description: 'Cozy tabby stripes' },
  splotches: { label: 'Cow Splotches', description: 'Organic rounded patches' },
  mittens: { label: 'Mittens', description: 'Dipped paws, ear tips & tail tip' },
  giraffe: { label: 'Giraffe', description: 'Warm geometric spots' },
};

export const PATTERN_ORDER: CoatPattern[] = [
  'solid',
  'stripes',
  'splotches',
  'mittens',
  'giraffe',
];

export const TRICK_ORDER: TrickId[] = [
  'hop',
  'spin',
  'wave',
  'roll-over',
  'bow',
];

export const TRICK_META: Record<
  TrickId,
  {
    label: string;
    verb: string;
    cssClass: string;
    sparkle: string;
  }
> = {
  hop: {
    label: 'Hop',
    verb: 'did a joyful double hop!',
    cssClass: 'pm-trick-hop',
    sparkle: '✨',
  },
  spin: {
    label: 'Spin',
    verb: 'twirled in a happy circle!',
    cssClass: 'pm-trick-spin',
    sparkle: '💫',
  },
  wave: {
    label: 'Wave',
    verb: 'gave a friendly wiggle-wave!',
    cssClass: 'pm-trick-wave',
    sparkle: '💛',
  },
  'roll-over': {
    label: 'Roll Over',
    verb: 'tumbled into a cozy barrel roll!',
    cssClass: 'pm-trick-roll',
    sparkle: '🌿',
  },
  bow: {
    label: 'Take a Bow',
    verb: 'took a charming storybook bow!',
    cssClass: 'pm-trick-bow',
    sparkle: '⭐',
  },
};

export const STAGE_LABEL: Record<GrowthStage, string> = {
  egg: 'Egg',
  baby: 'Baby',
  child: 'Child',
  adult: 'Adult',
};
