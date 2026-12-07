import {
  MAX_DAILY_PAWS,
  PATTERN_ORDER,
  SPECIES_ORDER,
  STAGE_THRESHOLDS,
  type AdultKeepsake,
  type ArchivedPet,
  type CareAffinity,
  type CoatPattern,
  type GrowthStage,
  type HybridSpecies,
  type MenageriePet,
  type PetCraving,
  type PetPalette,
} from './types';

export const COZY_PALETTES: readonly PetPalette[] = [
  {
    id: 'cream-cinnamon',
    name: 'Cream & Cinnamon',
    primary: '#F3DFC1',
    secondary: '#B87449',
    belly: '#FFF6E8',
    accent: '#E09A43',
  },
  {
    id: 'honey-cocoa',
    name: 'Honey Gold & Cocoa',
    primary: '#EAC06A',
    secondary: '#7C543A',
    belly: '#FBF1D6',
    accent: '#D98532',
  },
  {
    id: 'sage-cream',
    name: 'Meadow Sage & Cream',
    primary: '#97B79B',
    secondary: '#EFE3CA',
    belly: '#F7F3E6',
    accent: '#D89A58',
  },
  {
    id: 'sky-cloud',
    name: 'Sky Blue & Cloud',
    primary: '#94BDD6',
    secondary: '#EBF2F7',
    belly: '#F7FAFC',
    accent: '#E2A359',
  },
  {
    id: 'lilac-cream',
    name: 'Soft Lilac & Cream',
    primary: '#C2B0D6',
    secondary: '#F5EAD8',
    belly: '#FAF5FC',
    accent: '#E09A6A',
  },
  {
    id: 'berry-blush',
    name: 'Mulberry & Blush',
    primary: '#BA7889',
    secondary: '#F2DCE0',
    belly: '#FBF1F3',
    accent: '#D9944B',
  },
  {
    id: 'slate-silver',
    name: 'Cozy Slate & Mist',
    primary: '#7D8DA3',
    secondary: '#E2E7EE',
    belly: '#F4F6F9',
    accent: '#E09E56',
  },
  {
    id: 'apricot-cream',
    name: 'Warm Apricot & Vanilla',
    primary: '#E6A278',
    secondary: '#F8ECD7',
    belly: '#FFF6EB',
    accent: '#C47344',
  },
  {
    id: 'cinnamon-honey',
    name: 'Cinnamon & Honey',
    primary: '#C17E55',
    secondary: '#F2CF82',
    belly: '#FAEAD4',
    accent: '#E09D46',
  },
  {
    id: 'lilac-slate',
    name: 'Lavender & Slate',
    primary: '#B7A7CE',
    secondary: '#69788F',
    belly: '#F2EEF8',
    accent: '#E1A05F',
  },
  {
    id: 'sage-berry',
    name: 'Sage & Berry',
    primary: '#A3BE9F',
    secondary: '#B26E7D',
    belly: '#F4F5EC',
    accent: '#D9994D',
  },
  {
    id: 'sky-honey',
    name: 'Morning Sky & Honey',
    primary: '#8EB5CE',
    secondary: '#ECC97B',
    belly: '#F3F8FB',
    accent: '#D98F42',
  },
];

export const CUTE_NAMES: readonly string[] = [
  'Pippin',
  'Clover',
  'Biscuit',
  'Maple',
  'Mochi',
  'Bramble',
  'Waffle',
  'Juniper',
  'Pebble',
  'Clementine',
  'Barnaby',
  'Dumpling',
  'Nutmeg',
  'Willow',
  'Crumpet',
  'Acorn',
  'Buttercup',
  'Figgy',
  'Thistle',
  'Hazel',
  'Puddle',
  'Truffle',
  'Saffron',
  'Sprout',
  'Marigold',
  'Oatmeal',
  'Marmalade',
  'Puffin',
  'Turnip',
  'Chai',
];

function randomItem<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function pickRandomName(excludeNames: string[] = []): string {
  const lower = new Set(excludeNames.map((n) => n.toLowerCase()));
  const pool = CUTE_NAMES.filter((n) => !lower.has(n.toLowerCase()));
  return randomItem(pool.length > 0 ? pool : CUTE_NAMES);
}

export function pickRandomSpecies(): HybridSpecies {
  return randomItem(SPECIES_ORDER);
}

export function rollNextCraving(
  care: MenageriePet['care'],
  exclude?: PetCraving
): PetCraving {
  const candidates: PetCraving[] = ['cuddle', 'trick'];
  if (!care.fed) candidates.push('treat');
  if (!care.watered) candidates.push('water');
  if (!care.played) candidates.push('play');

  const filtered = exclude
    ? candidates.filter((c) => c !== exclude)
    : candidates;
  return randomItem(filtered.length > 0 ? filtered : candidates);
}

export function resolveAdultKeepsake(affinity: CareAffinity): AdultKeepsake {
  const entries: [AdultKeepsake, number][] = [
    ['kerchief', affinity.foodie],
    ['satchel', affinity.playful],
    ['medallion', affinity.acrobat],
    ['flower-crown', affinity.cuddler],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

export function createFoundEgg(
  speciesChoice: HybridSpecies | 'surprise',
  existingPalettes: string[] = []
): MenageriePet {
  const species =
    speciesChoice === 'surprise' ? pickRandomSpecies() : speciesChoice;

  const freshPalettes = COZY_PALETTES.filter(
    (p) => !existingPalettes.includes(p.id)
  );
  const palette = randomItem(
    freshPalettes.length > 0 ? freshPalettes : COZY_PALETTES
  );
  const pattern: CoatPattern = randomItem(PATTERN_ORDER);

  return {
    id: `pet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: 'Mystery Egg',
    species,
    stage: 'egg',
    eggTaps: 0,
    palette,
    pattern,
    bond: 0,
    pawsLeft: MAX_DAILY_PAWS,
    craving: 'treat',
    discoveredFavoriteTreat: false,
    affinity: { foodie: 0, playful: 0, acrobat: 0, cuddler: 0 },
    ribbons: [],
    tricks: [],
    care: {
      fed: false,
      watered: false,
      played: false,
      asleep: false,
    },
    adoptedAt: Date.now(),
    interactionsCount: 0,
  };
}

export function computeGrowthStage(
  currentStage: GrowthStage,
  bond: number
): GrowthStage {
  if (currentStage === 'egg') return 'egg';
  if (bond >= STAGE_THRESHOLDS.adult) return 'adult';
  if (bond >= STAGE_THRESHOLDS.child) return 'child';
  return 'baby';
}

export function getGrowthProgress(pet: MenageriePet): {
  percent: number;
  label: string;
  nextStageLabel: string | null;
} {
  if (pet.stage === 'egg') {
    const pct = Math.min(100, Math.round((pet.eggTaps / 3) * 100));
    return {
      percent: pct,
      label: `${pet.eggTaps} / 3 gentle taps`,
      nextStageLabel: 'Hatch into Baby',
    };
  }
  if (pet.stage === 'baby') {
    const pct = Math.min(
      100,
      Math.round((pet.bond / STAGE_THRESHOLDS.child) * 100)
    );
    return {
      percent: pct,
      label: `Bond ${pet.bond} / ${STAGE_THRESHOLDS.child}`,
      nextStageLabel: 'Grows to Child',
    };
  }
  if (pet.stage === 'child') {
    const span = STAGE_THRESHOLDS.adult - STAGE_THRESHOLDS.child;
    const pct = Math.min(
      100,
      Math.round(((pet.bond - STAGE_THRESHOLDS.child) / span) * 100)
    );
    return {
      percent: pct,
      label: `Bond ${pet.bond} / ${STAGE_THRESHOLDS.adult}`,
      nextStageLabel: 'Grows to Adult + Keepsake',
    };
  }
  return {
    percent: 100,
    label: `Full-Grown · Bond ${pet.bond}`,
    nextStageLabel: null,
  };
}

export function archivePetToMemoryBook(pet: MenageriePet): ArchivedPet {
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    stage: pet.stage,
    palette: pet.palette,
    pattern: pet.pattern,
    bond: pet.bond,
    keepsake: pet.keepsake,
    ribbons: [...pet.ribbons],
    tricks: [...pet.tricks],
    adoptedAt: pet.adoptedAt,
    releasedAt: Date.now(),
  };
}
