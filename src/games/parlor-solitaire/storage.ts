import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import type {
  SolitairePersistedState,
  SolitaireVariant,
  SolitaireWinsByVariant,
} from './types';

const STORAGE_KEY = 'parlor-solitaire-state';

const VALID_VARIANTS: readonly SolitaireVariant[] = [
  'klondike-1',
  'klondike-3',
  'spider-1',
  'spider-2',
  'spider-4',
];

const DEFAULT_WINS: SolitaireWinsByVariant = {
  'klondike-1': 0,
  'klondike-3': 0,
  'spider-1': 0,
  'spider-2': 0,
  'spider-4': 0,
};

const DEFAULT_COUNTERS: Record<SolitaireVariant, number> = {
  'klondike-1': 1,
  'klondike-3': 1,
  'spider-1': 1,
  'spider-2': 1,
  'spider-4': 1,
};

export function loadSolitaireState(): SolitairePersistedState {
  const raw = readStorage<Partial<SolitairePersistedState>>(STORAGE_KEY, {});
  const activeVariant: SolitaireVariant =
    raw.activeVariant && VALID_VARIANTS.includes(raw.activeVariant)
      ? raw.activeVariant
      : 'klondike-1';

  return {
    activeVariant,
    fourColorDeck: Boolean(raw.fourColorDeck),
    dealCounters: {
      ...DEFAULT_COUNTERS,
      ...(raw.dealCounters ?? {}),
    },
    wins: {
      ...DEFAULT_WINS,
      ...(raw.wins ?? {}),
    },
    activeGame: raw.activeGame ?? null,
  };
}

export function saveSolitaireState(state: SolitairePersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getSolitaireCardMeta(): GameCardMeta | null {
  const state = loadSolitaireState();
  const totalWins = Object.values(state.wins).reduce((sum, n) => sum + n, 0);

  if (totalWins > 0) {
    const klondikeWins = state.wins['klondike-1'] + state.wins['klondike-3'];
    const spiderWins =
      state.wins['spider-1'] + state.wins['spider-2'] + state.wins['spider-4'];
    return {
      primary: `${totalWins} Solitaire ${totalWins === 1 ? 'Hand' : 'Hands'} Won`,
      secondary: `Klondike: ${klondikeWins} · Spider: ${spiderWins} · Auto-saved`,
    };
  }

  if (state.activeGame && state.activeGame.moves > 0 && !state.activeGame.won) {
    return {
      primary: `Hand in progress (Deal #${state.activeGame.dealIndex})`,
      secondary: 'Klondike (Draw 1 & 3) + Spider (1, 2 & 4-Suit)',
    };
  }

  return {
    primary: 'Klondike (Draw 1 & 3) + Spider (1, 2 & 4-Suit)',
    secondary: 'One-Tap Smart Move · 4-Color Deck · Winnable Deals',
  };
}
