import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import { HISTORY_EVENTS } from './engine';
import type {
  ChronoMode,
  ChronoPersistedState,
  HistoryEraId,
} from './types';

const STORAGE_KEY = 'chrono-line-state';

const VALID_ERAS: readonly HistoryEraId[] = [
  'all',
  'colonial-founding',
  'westward-industrial',
  'early-modern',
  'postwar-space',
  'modern-era',
];

const DEFAULT_STATE: ChronoPersistedState = {
  mode: 'relaxed',
  era: 'all',
  coopEnabled: false,
  players: ['Player 1', 'Player 2'],
  stats: {
    bestClassicTimeline: 0,
    bestClassicStreak: 0,
    bestRelaxedTimeline: 0,
    totalEventsPlaced: 0,
    totalCorrect: 0,
    runsCompleted: 0,
  },
};

export function loadChronoState(): ChronoPersistedState {
  const raw = readStorage<Partial<ChronoPersistedState>>(STORAGE_KEY, {});
  const mode: ChronoMode = raw.mode === 'classic' ? 'classic' : 'relaxed';
  const era: HistoryEraId =
    raw.era && VALID_ERAS.includes(raw.era) ? raw.era : 'all';

  const rawPlayers = Array.isArray(raw.players)
    ? raw.players.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
    : [];

  return {
    mode,
    era,
    coopEnabled: Boolean(raw.coopEnabled),
    players: rawPlayers.length >= 2 ? rawPlayers.slice(0, 6) : DEFAULT_STATE.players,
    stats: {
      ...DEFAULT_STATE.stats,
      ...(raw.stats ?? {}),
    },
  };
}

export function saveChronoState(state: ChronoPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getChronoLineCardMeta(): GameCardMeta | null {
  const state = loadChronoState();
  const { bestClassicTimeline, bestRelaxedTimeline, totalEventsPlaced, totalCorrect } =
    state.stats;

  const bestOverall = Math.max(bestClassicTimeline, bestRelaxedTimeline);

  if (bestOverall > 0) {
    const accuracy =
      totalEventsPlaced > 0
        ? Math.round((totalCorrect / totalEventsPlaced) * 100)
        : 0;
    return {
      primary:
        bestClassicTimeline > 0
          ? `Best Classic Timeline: ${bestClassicTimeline} cards`
          : `Longest Relaxed Timeline: ${bestRelaxedTimeline} cards`,
      secondary: `${totalEventsPlaced} events placed · ${accuracy}% spot-on`,
    };
  }

  return {
    primary: `${HISTORY_EVENTS.length} curated US History events (1600–Present)`,
    secondary: 'Relaxed Browse, Classic 3-Heart Streak & Co-Op Debate',
  };
}
