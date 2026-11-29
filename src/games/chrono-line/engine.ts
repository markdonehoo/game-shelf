import rawEvents from './data/events.json';
import type {
  HistoryEraId,
  HistoryEvent,
  PlacedEvent,
  PlacementOutcome,
  SpecificEraId,
} from './types';

export const HISTORY_EVENTS: readonly HistoryEvent[] =
  rawEvents as HistoryEvent[];

export const CLASSIC_MAX_HEARTS = 3;

export interface EraMeta {
  id: HistoryEraId;
  label: string;
  shortLabel: string;
  span: string;
  description: string;
  count: number;
}

export const HISTORY_ERAS: readonly EraMeta[] = [
  {
    id: 'all',
    label: 'All US History',
    shortLabel: 'All Eras',
    span: '1600–Present',
    description: 'The full sweep of American history shuffled together',
    count: HISTORY_EVENTS.length,
  },
  {
    id: 'colonial-founding',
    label: 'Colonial & Founding',
    shortLabel: 'Colonial & Founding',
    span: '1600–1799',
    description: 'Early settlements, independence, and the young republic',
    count: HISTORY_EVENTS.filter((e) => e.era === 'colonial-founding').length,
  },
  {
    id: 'westward-industrial',
    label: 'Expansion & Industry',
    shortLabel: 'Expansion & Industry',
    span: '1800–1899',
    description: 'Railroads, national parks, literature, and bold inventions',
    count: HISTORY_EVENTS.filter((e) => e.era === 'westward-industrial').length,
  },
  {
    id: 'early-modern',
    label: 'Early 20th Century',
    shortLabel: 'Early 1900s',
    span: '1900–1945',
    description: 'Flight, radio, landmarks, suffrage, and resilience',
    count: HISTORY_EVENTS.filter((e) => e.era === 'early-modern').length,
  },
  {
    id: 'postwar-space',
    label: 'Postwar & Space Age',
    shortLabel: 'Postwar & Space',
    span: '1946–1989',
    description: 'Civil rights, moonshots, TV classics, and everyday firsts',
    count: HISTORY_EVENTS.filter((e) => e.era === 'postwar-space').length,
  },
  {
    id: 'modern-era',
    label: 'Modern America',
    shortLabel: 'Modern Era',
    span: '1990–Present',
    description: 'Deep space telescopes, digital life, and recent milestones',
    count: HISTORY_EVENTS.filter((e) => e.era === 'modern-era').length,
  },
];

export const ERA_LABEL_MAP: Record<SpecificEraId, { label: string; span: string }> = {
  'colonial-founding': { label: 'Colonial & Founding', span: '1600–1799' },
  'westward-industrial': { label: 'Expansion & Industry', span: '1800–1899' },
  'early-modern': { label: 'Early 20th Century', span: '1900–1945' },
  'postwar-space': { label: 'Postwar & Space Age', span: '1946–1989' },
  'modern-era': { label: 'Modern America', span: '1990–Present' },
};

export function getEventsForEra(era: HistoryEraId): HistoryEvent[] {
  if (era === 'all') return [...HISTORY_EVENTS];
  return HISTORY_EVENTS.filter((event) => event.era === era);
}

/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffleEvents(events: readonly HistoryEvent[]): HistoryEvent[] {
  const copy = [...events];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a fresh shuffled deck and pops a friendly starter anchor card
 * (preferring a middle-third card from the chosen era so players have room on both sides).
 */
export function createGameDeck(era: HistoryEraId): {
  starter: PlacedEvent;
  deck: HistoryEvent[];
} {
  const pool = getEventsForEra(era);
  const sortedByYear = [...pool].sort((a, b) => a.year - b.year);
  const startSlice = Math.floor(sortedByYear.length * 0.28);
  const endSlice = Math.max(startSlice + 1, Math.floor(sortedByYear.length * 0.72));
  const middleCandidates = sortedByYear.slice(startSlice, endSlice);
  const anchor =
    middleCandidates[Math.floor(Math.random() * middleCandidates.length)] ??
    sortedByYear[0];

  const remaining = shuffleEvents(pool.filter((e) => e.id !== anchor.id));

  return {
    starter: {
      ...anchor,
      placedStatus: 'starter',
    },
    deck: remaining,
  };
}

/**
 * Checks whether placing `event` at `slotIndex` in `timeline` preserves chronological order.
 * Uses inclusive bounds (`<=`) so two events from the same year can sit in either order fairly.
 */
export function isPlacementValid(
  timeline: readonly PlacedEvent[],
  slotIndex: number,
  event: HistoryEvent
): boolean {
  const prev = slotIndex > 0 ? timeline[slotIndex - 1] : null;
  const next = slotIndex < timeline.length ? timeline[slotIndex] : null;

  const afterPrev = !prev || prev.year <= event.year;
  const beforeNext = !next || event.year <= next.year;
  return afterPrev && beforeNext;
}

/**
 * Finds the exact chronological insertion index for `event` inside `timeline`.
 */
export function findTrueChronologicalIndex(
  timeline: readonly PlacedEvent[],
  event: HistoryEvent
): number {
  for (let i = 0; i < timeline.length; i++) {
    if (event.year < timeline[i].year) {
      return i;
    }
  }
  return timeline.length;
}

/**
 * Evaluates a placement and returns the updated sorted timeline plus a friendly explanation.
 */
export function resolvePlacement(
  timeline: readonly PlacedEvent[],
  slotIndex: number,
  event: HistoryEvent,
  placedBy?: string
): { nextTimeline: PlacedEvent[]; outcome: PlacementOutcome } {
  const isCorrect = isPlacementValid(timeline, slotIndex, event);
  const targetIndex = isCorrect
    ? slotIndex
    : findTrueChronologicalIndex(timeline, event);

  const inserted: PlacedEvent = {
    ...event,
    placedStatus: isCorrect ? 'correct' : 'snapped',
    placedBy,
  };

  const nextTimeline = [...timeline];
  nextTimeline.splice(targetIndex, 0, inserted);

  const leftNeighbor = targetIndex > 0 ? nextTimeline[targetIndex - 1] : null;
  const rightNeighbor =
    targetIndex < nextTimeline.length - 1 ? nextTimeline[targetIndex + 1] : null;

  let positionPhrase = '';
  if (!leftNeighbor && rightNeighbor) {
    positionPhrase = `earlier than ${rightNeighbor.year} (${rightNeighbor.title})`;
  } else if (leftNeighbor && !rightNeighbor) {
    positionPhrase = `later than ${leftNeighbor.year} (${leftNeighbor.title})`;
  } else if (leftNeighbor && rightNeighbor) {
    if (leftNeighbor.year === rightNeighbor.year) {
      positionPhrase = `right alongside ${leftNeighbor.year}`;
    } else {
      positionPhrase = `between ${leftNeighbor.year} and ${rightNeighbor.year}`;
    }
  }

  const explanation = isCorrect
    ? positionPhrase
      ? `Spot on! ${event.year} fits right ${positionPhrase}.`
      : `Spot on! Placed cleanly at ${event.year}.`
    : positionPhrase
      ? `Close try — this happened in ${event.year}, so it snapped ${positionPhrase}.`
      : `Close try — this happened in ${event.year} and snapped into place.`;

  return {
    nextTimeline,
    outcome: {
      event,
      chosenIndex: slotIndex,
      correctIndex: targetIndex,
      isCorrect,
      placedBy,
      explanation,
    },
  };
}

/**
 * Generates a concise year-range hint for a `+ Place Here` slot on the timeline.
 */
export function getSlotRangeLabel(
  timeline: readonly PlacedEvent[],
  slotIndex: number
): string {
  const prev = slotIndex > 0 ? timeline[slotIndex - 1] : null;
  const next = slotIndex < timeline.length ? timeline[slotIndex] : null;

  if (!prev && next) return `Before ${next.year}`;
  if (prev && !next) return `After ${prev.year}`;
  if (prev && next) {
    if (prev.year === next.year) return `${prev.year}`;
    return `${prev.year}–${next.year}`;
  }
  return 'Place Here';
}
