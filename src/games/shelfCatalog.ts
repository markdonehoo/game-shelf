import type {
  GameDefinition,
  ShelfCategoryId,
  ShelfFilterTagId,
} from '../types/game';

export interface ShelfCategoryDef {
  id: ShelfCategoryId;
  title: string;
  shortTitle: string;
  subtitle: string;
}

export interface ShelfFilterTagDef {
  id: ShelfFilterTagId;
  label: string;
}

export const SHELF_CATEGORIES: readonly ShelfCategoryDef[] = [
  {
    id: 'wordplay',
    title: 'Wordplay & Language',
    shortTitle: 'Wordplay',
    subtitle:
      'Honeycomb pangrams, themed crosswords, quote ciphers, and clever word deduction.',
  },
  {
    id: 'logic-cards',
    title: 'Logic, Mysteries & Cards',
    shortTitle: 'Logic & Cards',
    subtitle:
      'Calm number grids, stitched quilt nonograms, tea-time whodunits, and parlor solitaire.',
  },
  {
    id: 'stories-history',
    title: 'Stories, History & Places',
    shortTitle: 'Stories & History',
    subtitle:
      'Regency text adventures, branching historical dramas, timelines, and American map clues.',
  },
  {
    id: 'cozy-sims',
    title: 'Cozy Sims & Sanctuaries',
    shortTitle: 'Cozy Sims',
    subtitle:
      'Zero-guilt hybrid pets, sunny botanicals, a village bookshop, and scenic train journeys.',
  },
  {
    id: 'party',
    title: 'Party & Pass-the-Device',
    shortTitle: 'Party',
    subtitle:
      'Gather around the Surface for spectrum dials, folding stories, and draw-and-guess chains.',
  },
];

export const SHELF_FILTER_TAGS: readonly ShelfFilterTagDef[] = [
  { id: 'quick-5-min', label: 'Quick 5-Min' },
  { id: 'relaxing', label: 'Relaxing / Zero-Fail' },
  { id: 'regency-lit', label: 'Regency & Literature' },
  { id: 'us-history', label: 'US History & Travel' },
  { id: 'mystery-deduction', label: 'Mystery & Deduction' },
  { id: 'collectibles', label: 'Albums & Collectibles' },
  { id: 'pass-and-play', label: '2+ Players' },
];

export const FILTER_TAG_BY_ID: Record<ShelfFilterTagId, ShelfFilterTagDef> =
  Object.fromEntries(
    SHELF_FILTER_TAGS.map((t) => [t.id, t])
  ) as Record<ShelfFilterTagId, ShelfFilterTagDef>;

interface GameShelfPlacement {
  category: ShelfCategoryId;
  filterTags: ShelfFilterTagId[];
  /** Optional display order within its shelf so flagship & kindred boxes sit harmoniously */
  order: number;
}

const CATALOG_PLACEMENTS: Record<string, GameShelfPlacement> = {
  // === 1. WORDPLAY & LANGUAGE (5) ===
  'word-hive': {
    category: 'wordplay',
    filterTags: ['quick-5-min', 'relaxing'],
    order: 1,
  },
  connections: {
    category: 'wordplay',
    filterTags: ['quick-5-min', 'mystery-deduction'],
    order: 2,
  },
  'cozy-mini-crosswords': {
    category: 'wordplay',
    filterTags: ['quick-5-min', 'regency-lit', 'us-history'],
    order: 3,
  },
  'cryptogram-postcards': {
    category: 'wordplay',
    filterTags: ['quick-5-min', 'regency-lit', 'collectibles'],
    order: 4,
  },
  'packing-for-the-trip': {
    category: 'wordplay',
    filterTags: ['quick-5-min', 'mystery-deduction', 'pass-and-play'],
    order: 5,
  },

  // === 2. LOGIC, MYSTERIES & CARDS (4) ===
  'cozy-sudoku': {
    category: 'logic-cards',
    filterTags: ['mystery-deduction', 'relaxing'],
    order: 1,
  },
  'quilt-grid': {
    category: 'logic-cards',
    filterTags: ['relaxing', 'mystery-deduction', 'collectibles'],
    order: 2,
  },
  'tea-time-whodunit': {
    category: 'logic-cards',
    filterTags: ['mystery-deduction', 'regency-lit'],
    order: 3,
  },
  'parlor-solitaire': {
    category: 'logic-cards',
    filterTags: ['relaxing', 'quick-5-min'],
    order: 4,
  },

  // === 3. STORIES, HISTORY & PLACES (5) ===
  'seasons-gambit': {
    category: 'stories-history',
    filterTags: ['regency-lit', 'mystery-deduction', 'collectibles'],
    order: 1,
  },
  'country-estate': {
    category: 'stories-history',
    filterTags: ['regency-lit', 'relaxing', 'collectibles'],
    order: 2,
  },
  'crossroads-of-history': {
    category: 'stories-history',
    filterTags: ['us-history', 'relaxing', 'collectibles'],
    order: 3,
  },
  'chrono-line': {
    category: 'stories-history',
    filterTags: ['us-history', 'quick-5-min', 'pass-and-play'],
    order: 4,
  },
  'postmark-usa': {
    category: 'stories-history',
    filterTags: ['us-history', 'quick-5-min', 'collectibles'],
    order: 5,
  },

  // === 4. COZY SIMS & SANCTUARIES (4) ===
  'pocket-menagerie': {
    category: 'cozy-sims',
    filterTags: ['relaxing', 'collectibles'],
    order: 1,
  },
  'windowsill-botanist': {
    category: 'cozy-sims',
    filterTags: ['relaxing', 'collectibles'],
    order: 2,
  },
  'corner-bookshop': {
    category: 'cozy-sims',
    filterTags: ['relaxing', 'regency-lit', 'collectibles'],
    order: 3,
  },
  'scenic-express': {
    category: 'cozy-sims',
    filterTags: ['relaxing', 'us-history', 'collectibles'],
    order: 4,
  },

  // === 5. PARTY & PASS-THE-DEVICE (3) ===
  wavelength: {
    category: 'party',
    filterTags: ['pass-and-play', 'quick-5-min'],
    order: 1,
  },
  'folding-story': {
    category: 'party',
    filterTags: ['pass-and-play', 'relaxing', 'collectibles'],
    order: 2,
  },
  'telephone-sketchbook': {
    category: 'party',
    filterTags: ['pass-and-play', 'collectibles'],
    order: 3,
  },
};

export function getGameCategory(game: GameDefinition): ShelfCategoryId {
  return (
    game.category ??
    CATALOG_PLACEMENTS[game.id]?.category ??
    'wordplay'
  );
}

export function getGameFilterTags(game: GameDefinition): ShelfFilterTagId[] {
  return (
    game.filterTags ??
    CATALOG_PLACEMENTS[game.id]?.filterTags ??
    []
  );
}

export function getGameShelfOrder(game: GameDefinition): number {
  return CATALOG_PLACEMENTS[game.id]?.order ?? 99;
}
