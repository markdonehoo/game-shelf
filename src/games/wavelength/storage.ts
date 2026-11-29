import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import { SPECTRUM_PROMPTS } from './engine';
import type {
  ThemePackId,
  WavelengthMode,
  WavelengthPersistedState,
} from './types';

const STORAGE_KEY = 'wavelength-state';

const VALID_PACKS: readonly ThemePackId[] = [
  'all',
  'everyday-life',
  'food-drink',
  'movies-books',
  'history-eras',
];

const DEFAULT_STATE: WavelengthPersistedState = {
  mode: 'coop',
  pack: 'all',
  seenPromptIds: [],
  stats: {
    currentStreak: 0,
    bestStreak: 0,
    totalRounds: 0,
    totalHits: 0,
    bullseyes: 0,
  },
};

export function loadWavelengthState(): WavelengthPersistedState {
  const raw = readStorage<Partial<WavelengthPersistedState>>(STORAGE_KEY, {});
  const mode: WavelengthMode = raw.mode === 'freeplay' ? 'freeplay' : 'coop';
  const pack: ThemePackId =
    raw.pack && VALID_PACKS.includes(raw.pack) ? raw.pack : 'all';

  return {
    mode,
    pack,
    seenPromptIds: Array.isArray(raw.seenPromptIds) ? raw.seenPromptIds : [],
    stats: {
      ...DEFAULT_STATE.stats,
      ...(raw.stats ?? {}),
    },
  };
}

export function saveWavelengthState(state: WavelengthPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getWavelengthCardMeta(): GameCardMeta | null {
  const state = loadWavelengthState();
  const { currentStreak, bestStreak, totalRounds, bullseyes } = state.stats;

  if (currentStreak > 0) {
    return {
      primary: `Co-Op Team Streak: ${currentStreak} in a row`,
      secondary:
        bestStreak > currentStreak
          ? `Best streak: ${bestStreak} · ${bullseyes} bullseye${bullseyes === 1 ? '' : 's'}`
          : `${totalRounds} round${totalRounds === 1 ? '' : 's'} played · ${bullseyes} bullseye${bullseyes === 1 ? '' : 's'}`,
    };
  }

  if (totalRounds > 0) {
    return {
      primary: `Best Team Streak: ${bestStreak} · ${bullseyes} bullseye${bullseyes === 1 ? '' : 's'}`,
      secondary: `${SPECTRUM_PROMPTS.length} spectrum cards ready offline`,
    };
  }

  return {
    primary: `${SPECTRUM_PROMPTS.length} family-friendly spectrum cards`,
    secondary: 'Co-Op Streak & Casual Freeplay · Pass & Play',
  };
}
