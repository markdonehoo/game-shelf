import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import { US_STATES } from './engine';
import type {
  PostmarkMode,
  PostmarkPersistedState,
  RoundPoolFilter,
} from './types';

const STORAGE_KEY = 'postmark-usa-state';

const VALID_FILTERS: readonly RoundPoolFilter[] = [
  'all',
  'states-only',
  'landmarks-only',
];

export function loadPostmarkState(): PostmarkPersistedState {
  const raw = readStorage<Partial<PostmarkPersistedState>>(STORAGE_KEY, {});
  const mode: PostmarkMode = raw.mode === 'classic' ? 'classic' : 'relaxed';
  const poolFilter: RoundPoolFilter =
    raw.poolFilter && VALID_FILTERS.includes(raw.poolFilter)
      ? raw.poolFilter
      : 'all';

  return {
    mode,
    poolFilter,
    passport:
      raw.passport && typeof raw.passport === 'object' ? raw.passport : {},
    completedEntryIds: Array.isArray(raw.completedEntryIds)
      ? raw.completedEntryIds
      : [],
    stats: {
      classicCurrentStreak: raw.stats?.classicCurrentStreak ?? 0,
      classicBestStreak: raw.stats?.classicBestStreak ?? 0,
      totalRoundsSolved: raw.stats?.totalRoundsSolved ?? 0,
      firstTrySolves: raw.stats?.firstTrySolves ?? 0,
    },
  };
}

export function savePostmarkState(state: PostmarkPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getPostmarkCardMeta(): GameCardMeta | null {
  const state = loadPostmarkState();
  const stampedCount = Object.keys(state.passport).length;
  const totalStates = US_STATES.length;

  if (stampedCount > 0) {
    return {
      primary: `Passport: ${stampedCount} of ${totalStates} States Stamped`,
      secondary:
        stampedCount === totalStates
          ? 'All 50 States Collected! Plus National Park bonus rounds'
          : state.stats.classicBestStreak > 0
            ? `Best Classic Streak: ${state.stats.classicBestStreak} · ${state.stats.totalRoundsSolved} solved`
            : `${state.stats.totalRoundsSolved} travel clues solved offline`,
    };
  }

  return {
    primary: 'All 50 States + 15 Park & Historic Rounds',
    secondary: 'Interactive Offline US Map & Travel Passport',
  };
}
