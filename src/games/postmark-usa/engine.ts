import rawStates from './data/usMapPaths.json';
import rawClues from './data/clues.json';
import type {
  CompassHint,
  PostmarkClueEntry,
  RoundPoolFilter,
  UsStateGeometry,
} from './types';

export const US_STATES: readonly UsStateGeometry[] =
  rawStates as UsStateGeometry[];

export const POSTMARK_CLUES: readonly PostmarkClueEntry[] =
  rawClues as PostmarkClueEntry[];

export const CLASSIC_MAX_GUESSES = 3;

export const STATE_BY_CODE: Record<string, UsStateGeometry> = Object.fromEntries(
  US_STATES.map((s) => [s.code, s])
);

/**
 * Smaller Northeast states that get clean, tappable side callout pills
 * linked via leader lines for effortless Surface touchscreen play.
 */
export const NORTHEAST_CALLOUTS: ReadonlyArray<{
  code: string;
  y: number;
}> = [
  { code: 'VT', y: 86 },
  { code: 'NH', y: 130 },
  { code: 'MA', y: 174 },
  { code: 'RI', y: 218 },
  { code: 'CT', y: 262 },
  { code: 'NJ', y: 306 },
  { code: 'DE', y: 350 },
  { code: 'MD', y: 394 },
];

export const CALLOUT_CODE_SET = new Set(NORTHEAST_CALLOUTS.map((c) => c.code));

export function getFilteredEntries(
  filter: RoundPoolFilter
): PostmarkClueEntry[] {
  if (filter === 'states-only') {
    return POSTMARK_CLUES.filter((e) => e.kind === 'state');
  }
  if (filter === 'landmarks-only') {
    return POSTMARK_CLUES.filter((e) => e.kind !== 'state');
  }
  return [...POSTMARK_CLUES];
}

/**
 * Picks the next round, prioritizing entries whose state isn't yet stamped in the Passport,
 * then unseen entries, and avoiding repeating the immediately previous entry.
 */
export function pickNextEntry(
  filter: RoundPoolFilter,
  passportCodes: ReadonlySet<string>,
  completedIds: ReadonlySet<string>,
  excludeId?: string
): PostmarkClueEntry {
  const pool = getFilteredEntries(filter);

  // Priority 1: Unstamped states in this pool
  let candidates = pool.filter(
    (e) => !passportCodes.has(e.stateCode) && e.id !== excludeId
  );

  // Priority 2: Any uncompleted entry in this pool
  if (candidates.length === 0) {
    candidates = pool.filter(
      (e) => !completedIds.has(e.id) && e.id !== excludeId
    );
  }

  // Priority 3: Any entry in this pool other than current
  if (candidates.length === 0) {
    candidates = pool.filter((e) => e.id !== excludeId);
  }

  if (candidates.length === 0) {
    candidates = pool;
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

const COMPASS_SECTORS: readonly CompassHint['direction'][] = [
  'North',
  'Northeast',
  'East',
  'Southeast',
  'South',
  'Southwest',
  'West',
  'Northwest',
];

/**
 * Computes a warm, accurate geographic compass direction hint from a guessed state to the target state.
 */
export function computeCompassHint(
  guessedCode: string,
  targetCode: string
): CompassHint {
  const guessed = STATE_BY_CODE[guessedCode];
  const target = STATE_BY_CODE[targetCode];

  if (!guessed || !target) {
    return {
      guessedCode,
      guessedName: guessed?.name ?? guessedCode,
      direction: 'East',
      bearingDeg: 90,
      message: 'Keep exploring the map!',
    };
  }

  const avgLatRad = (((guessed.lat + target.lat) / 2) * Math.PI) / 180;
  const dLat = target.lat - guessed.lat;
  const dLon = (target.lon - guessed.lon) * Math.cos(avgLatRad);

  const rawDeg = (Math.atan2(dLon, dLat) * 180) / Math.PI;
  const bearingDeg = (rawDeg + 360) % 360;
  const sectorIdx = Math.round(bearingDeg / 45) % 8;
  const direction = COMPASS_SECTORS[sectorIdx];

  let message = `Not ${guessed.name} — head further ${direction}!`;
  if (target.code === 'AK') {
    message = `Not ${guessed.name} — head far ${direction} (check the inset map in the bottom-left)!`;
  } else if (target.code === 'HI') {
    message = `Not ${guessed.name} — head far ${direction} into the Pacific (check the bottom-left inset)!`;
  } else if (guessed.code === 'AK' || guessed.code === 'HI') {
    message = `Not ${guessed.name} — head ${direction} toward the mainland!`;
  }

  return {
    guessedCode: guessed.code,
    guessedName: guessed.name,
    direction,
    bearingDeg,
    message,
  };
}

export function formatPassportDate(date = new Date()): string {
  return date
    .toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    .toUpperCase();
}
