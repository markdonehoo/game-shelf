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

export type TreatId = 'banana' | 'berry' | 'clover' | 'acorn';

export type PetCraving = 'treat' | 'water' | 'play' | 'trick' | 'cuddle';

export type AdultKeepsake = 'kerchief' | 'satchel' | 'medallion' | 'flower-crown';

export type TalentRibbonId = 'bronze-hopper' | 'silver-acrobat' | 'gold-champion';

export interface PetPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  belly: string;
  accent: string;
}

export interface CareStates {
  fed: boolean;
  watered: boolean;
  played: boolean;
  asleep: boolean;
}

export interface CareAffinity {
  foodie: number;
  playful: number;
  acrobat: number;
  cuddler: number;
}

export interface MenageriePet {
  id: string;
  name: string;
  species: HybridSpecies;
  stage: GrowthStage;
  eggTaps: number;
  palette: PetPalette;
  pattern: CoatPattern;
  bond: number;
  pawsLeft: number; // 0..3 actions per Sanctuary Day
  craving: PetCraving;
  discoveredFavoriteTreat: boolean;
  affinity: CareAffinity;
  keepsake?: AdultKeepsake;
  ribbons: TalentRibbonId[];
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
  keepsake?: AdultKeepsake;
  ribbons: TalentRibbonId[];
  tricks: TrickId[];
  adoptedAt: number;
  releasedAt: number;
}

export type PantryStock = Record<TreatId, number>;

export interface MenagerieStorageState {
  sanctuaryDay: number;
  foragesLeftToday: number;
  pantry: PantryStock;
  activePets: MenageriePet[];
  selectedPetId: string | null;
  memoryBook: ArchivedPet[];
  totalEggsFound: number;
}

export const MAX_ACTIVE_PETS = 3;
export const MAX_DAILY_PAWS = 3;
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

export const TREAT_ORDER: TreatId[] = ['banana', 'berry', 'clover', 'acorn'];

export const TREAT_META: Record<
  TreatId,
  { name: string; emoji: string; note: string }
> = {
  banana: {
    name: 'Honey Banana Crisp',
    emoji: '🍌',
    note: 'Sweet golden slices dried in morning sun',
  },
  berry: {
    name: 'Brook Berry Tart',
    emoji: '🫐',
    note: 'Juicy wild berries gathered by the stream',
  },
  clover: {
    name: 'Clover Oat Biscuit',
    emoji: '🍪',
    note: 'Crunchy meadow oats baked with sweet clover',
  },
  acorn: {
    name: 'Roasted Cinnamon Acorn',
    emoji: '🌰',
    note: 'Toasty woodland crunch dusted with cinnamon',
  },
};

export const SPECIES_META: Record<
  HybridSpecies,
  {
    name: string;
    tagline: string;
    favoriteTreatId: TreatId;
    favoriteTreat: string;
    personality: string;
  }
> = {
  'monkey-duck': {
    name: 'Monkey-Duck',
    tagline: 'Curly tail, round ears & happy webbed feet',
    favoriteTreatId: 'banana',
    favoriteTreat: 'Honey Banana Crisp',
    personality: 'Cheeky splasher & hammock lover',
  },
  'kitty-saur': {
    name: 'Kitty-Saur',
    tagline: 'Soft whiskers, tiny dino plates & plump tail',
    favoriteTreatId: 'berry',
    favoriteTreat: 'Brook Berry Tart',
    personality: 'Purring sunbeam connoisseur',
  },
  'sheep-aroo': {
    name: 'Sheep-Aroo',
    tagline: 'Fluffy wool cloud with long bouncy ears',
    favoriteTreatId: 'clover',
    favoriteTreat: 'Clover Oat Biscuit',
    personality: 'Gentle hopper & daydreamer',
  },
  'pony-fox': {
    name: 'Pony-Fox',
    tagline: 'Neat little hooves & big plush bushy tail',
    favoriteTreatId: 'acorn',
    favoriteTreat: 'Roasted Cinnamon Acorn',
    personality: 'Swift meadow prancer',
  },
};

export const CRAVING_META: Record<
  PetCraving,
  { label: string; emoji: string; hint: string }
> = {
  treat: {
    label: 'Craving a Snack',
    emoji: '🍪',
    hint: 'Feed a tasty pantry treat for 3× Bond!',
  },
  water: {
    label: 'Thirsty for Spring Water',
    emoji: '💧',
    hint: 'Offer cool water for 3× Bond!',
  },
  play: {
    label: 'Itching to Play!',
    emoji: '🫧',
    hint: 'Play bubbles or ball toss for 3× Bond!',
  },
  trick: {
    label: 'Wants to Practice Tricks',
    emoji: '⭐',
    hint: 'Practice a Rhythm Trick for 3× Bond!',
  },
  cuddle: {
    label: 'Wants Gentle Pets',
    emoji: '💛',
    hint: 'Tap your pet directly for 3× Bond cuddles!',
  },
};

export const KEEPSAKE_META: Record<
  AdultKeepsake,
  { label: string; styleNote: string }
> = {
  kerchief: {
    label: 'Gourmet Kerchief',
    styleNote: 'Grown through cozy snacks & treats',
  },
  satchel: {
    label: 'Explorer Satchel',
    styleNote: 'Grown through lively meadow play',
  },
  medallion: {
    label: 'Starlight Medallion',
    styleNote: 'Grown through dazzling rhythm tricks',
  },
  'flower-crown': {
    label: 'Wildflower Crown',
    styleNote: 'Grown through gentle cuddles & care',
  },
};

export const RIBBON_META: Record<
  TalentRibbonId,
  { label: string; emoji: string; beats: number }
> = {
  'bronze-hopper': { label: 'Meadow Star Ribbon', emoji: '🥉', beats: 3 },
  'silver-acrobat': { label: 'Silver Acrobat Ribbon', emoji: '🥈', beats: 4 },
  'gold-champion': { label: 'Grand Meadow Champion', emoji: '🥇', beats: 5 },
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
