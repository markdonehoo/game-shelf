import rawPrompts from './data/prompts.json';
import type {
  RoundEvaluation,
  SpecificPackId,
  SpectrumPrompt,
  ThemePackId,
} from './types';

export const SPECTRUM_PROMPTS: readonly SpectrumPrompt[] =
  rawPrompts as SpectrumPrompt[];

export interface ThemePackMeta {
  id: ThemePackId;
  label: string;
  shortLabel: string;
  description: string;
  count: number;
}

export const THEME_PACKS: readonly ThemePackMeta[] = [
  {
    id: 'all',
    label: 'Mix All',
    shortLabel: 'Mix All',
    description: 'Every card shuffled together for maximum variety',
    count: SPECTRUM_PROMPTS.length,
  },
  {
    id: 'everyday-life',
    label: 'Everyday Life',
    shortLabel: 'Everyday Life',
    description: 'Daily habits, moods, vibes, and relatable debates',
    count: SPECTRUM_PROMPTS.filter((p) => p.pack === 'everyday-life').length,
  },
  {
    id: 'food-drink',
    label: 'Food & Drink',
    shortLabel: 'Food & Drink',
    description: 'Snacks, cravings, cozy kitchens, and dining out',
    count: SPECTRUM_PROMPTS.filter((p) => p.pack === 'food-drink').length,
  },
  {
    id: 'movies-books',
    label: 'Movies & Books',
    shortLabel: 'Movies & Books',
    description: 'Stories, characters, genres, and favorite scenes',
    count: SPECTRUM_PROMPTS.filter((p) => p.pack === 'movies-books').length,
  },
  {
    id: 'history-eras',
    label: 'History & Eras',
    shortLabel: 'History & Eras',
    description: 'Decades, inventions, legends, and changing times',
    count: SPECTRUM_PROMPTS.filter((p) => p.pack === 'history-eras').length,
  },
];

export const PACK_LABEL_MAP: Record<SpecificPackId, string> = {
  'everyday-life': 'Everyday Life',
  'food-drink': 'Food & Drink',
  'movies-books': 'Movies & Books',
  'history-eras': 'History & Eras',
};

/**
 * Target wedge tolerances on the 0..100 continuous dial scale (180 degrees total; 1 unit = 1.8°).
 * - Bullseye: ±3.8 units (±6.84°, ~13.7° wide)
 * - Close Hit: ±9.8 units (±17.64°, ~35.3° total inner span)
 * - Warm Hit: ±16.5 units (±29.7°, ~59.4° total colored wedge)
 */
export const WEDGE_RADII = {
  bullseye: 3.8,
  close: 9.8,
  warm: 16.5,
} as const;

export function getPromptsForPack(pack: ThemePackId): SpectrumPrompt[] {
  if (pack === 'all') return [...SPECTRUM_PROMPTS];
  return SPECTRUM_PROMPTS.filter((prompt) => prompt.pack === pack);
}

/**
 * Draws a fresh spectrum prompt from the selected pack, prioritizing unseen cards
 * and avoiding repeating the currently shown card when skipping.
 */
export function drawNextPrompt(
  pack: ThemePackId,
  seenPromptIds: string[],
  excludeId?: string
): { prompt: SpectrumPrompt; nextSeenIds: string[] } {
  const pool = getPromptsForPack(pack);
  const seenSet = new Set(seenPromptIds);

  let candidates = pool.filter((p) => !seenSet.has(p.id) && p.id !== excludeId);
  let nextSeenIds = [...seenPromptIds];

  // If every card in this pack has been played, refresh only this pack's seen history
  if (candidates.length === 0) {
    const packIds = new Set(pool.map((p) => p.id));
    nextSeenIds = seenPromptIds.filter((id) => !packIds.has(id));
    candidates = pool.filter((p) => p.id !== excludeId);
    if (candidates.length === 0) {
      candidates = pool;
    }
  }

  const index = Math.floor(Math.random() * candidates.length);
  const prompt = candidates[index];

  // Keep seen list deduplicated
  if (!nextSeenIds.includes(prompt.id)) {
    nextSeenIds.push(prompt.id);
  }

  return { prompt, nextSeenIds };
}

/**
 * Generates a balanced hidden target between 10 and 90 so the center bullseye
 * and flanking rings always sit comfortably inside the semicircular dial.
 */
export function generateTargetValue(): number {
  const min = 10;
  const max = 90;
  const raw = min + Math.random() * (max - min);
  return Math.round(raw * 2) / 2; // crisp 0.5-unit steps
}

export function clampSpectrumValue(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/**
 * Maps spectrum value [0..100] to SVG angle in degrees where:
 * 0   -> 180° (far left on semicircle)
 * 50  -> 90°  (straight up / center)
 * 100 -> 0°   (far right on semicircle)
 */
export function valueToSemicircleDeg(value: number): number {
  const clamped = clampSpectrumValue(value);
  return 180 - clamped * 1.8;
}

/**
 * Maps spectrum value [0..100] to CSS rotation angle relative to straight up (12 o'clock):
 * 0   -> -90° (far left)
 * 50  -> 0°   (straight up)
 * 100 -> +90° (far right)
 */
export function valueToNeedleRotation(value: number): number {
  const clamped = clampSpectrumValue(value);
  return (clamped - 50) * 1.8;
}

/**
 * Evaluates how closely the guesser's needle landed to the hidden target.
 */
export function evaluateGuess(target: number, guess: number): RoundEvaluation {
  const distance = Math.abs(target - guess);

  if (distance <= WEDGE_RADII.bullseye) {
    return {
      tier: 'bullseye',
      distance,
      keepsStreak: true,
      headline: 'Bullseye! Pure Telepathy',
      freeplayHeadline: 'Dead Center! Pure Telepathy',
      subline: 'You landed right in the golden heart of the target. Team streak glows brighter!',
      freeplaySubline: 'Couldn’t have dialed it in any closer — you’re completely in sync!',
    };
  }

  if (distance <= WEDGE_RADII.close) {
    return {
      tier: 'close',
      distance,
      keepsStreak: true,
      headline: 'Right on the Same Wavelength!',
      freeplayHeadline: 'Super Close! Great Tuning',
      subline: 'A strong, intuitive read that keeps your cozy team streak rolling.',
      freeplaySubline: 'You read right between the lines — spot-on intuition!',
    };
  }

  if (distance <= WEDGE_RADII.warm) {
    return {
      tier: 'warm',
      distance,
      keepsStreak: true,
      headline: 'In the Zone! Warm Catch',
      freeplayHeadline: 'Pretty Warm! Right in the Zone',
      subline: 'Caught the edge of the target wedge — your shared streak lives on!',
      freeplaySubline: 'Right on the warm side of the dial — nice teamwork!',
    };
  }

  return {
    tier: 'miss',
    distance,
    keepsStreak: false,
    headline: 'Fun Plot Twist!',
    freeplayHeadline: 'Delightful Curveball!',
    subline: 'Just outside the target this time — talk it out, laugh, and start a fresh streak!',
    freeplaySubline: 'Unexpected interpretations are half the fun — hear the clue-giver’s logic!',
  };
}

/**
 * Returns a gentle human-readable leaning descriptor as players drag the dial.
 */
export function describeDialPosition(
  value: number,
  leftLabel: string,
  rightLabel: string
): string {
  if (value <= 16) return `All the way toward “${leftLabel}”`;
  if (value <= 36) return `Leaning toward “${leftLabel}”`;
  if (value < 46) return `Slightly toward “${leftLabel}”`;
  if (value <= 54) return 'Right in the middle';
  if (value < 64) return `Slightly toward “${rightLabel}”`;
  if (value < 84) return `Leaning toward “${rightLabel}”`;
  return `All the way toward “${rightLabel}”`;
}
