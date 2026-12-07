import type { GameCardMeta } from '../../types/game';
import {
  MAX_DAILY_PAWS,
  type MenageriePet,
  type MenagerieStorageState,
  type PantryStock,
} from './types';

const STORAGE_KEY = 'game-shelf:pocket-menagerie:v2';

function defaultPantry(): PantryStock {
  return {
    banana: 2,
    berry: 2,
    clover: 2,
    acorn: 2,
  };
}

function normalizePet(raw: Partial<MenageriePet>): MenageriePet {
  return {
    ...(raw as MenageriePet),
    pawsLeft:
      typeof raw.pawsLeft === 'number' ? raw.pawsLeft : MAX_DAILY_PAWS,
    craving: raw.craving ?? 'treat',
    discoveredFavoriteTreat: Boolean(raw.discoveredFavoriteTreat),
    affinity: raw.affinity ?? {
      foodie: 0,
      playful: 0,
      acrobat: 0,
      cuddler: 0,
    },
    ribbons: Array.isArray(raw.ribbons) ? raw.ribbons : [],
    tricks: Array.isArray(raw.tricks) ? raw.tricks : [],
  };
}

function createDefaultState(): MenagerieStorageState {
  return {
    sanctuaryDay: 1,
    foragesLeftToday: 1,
    pantry: defaultPantry(),
    activePets: [],
    selectedPetId: null,
    memoryBook: [],
    totalEggsFound: 0,
  };
}

export function loadMenagerieState(): MenagerieStorageState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem('game-shelf:pocket-menagerie:v1');
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<MenagerieStorageState>;
    const activePets = Array.isArray(parsed.activePets)
      ? parsed.activePets.slice(0, 3).map((p) => normalizePet(p))
      : [];
    const selectedPetId =
      typeof parsed.selectedPetId === 'string' &&
      activePets.some((p) => p.id === parsed.selectedPetId)
        ? parsed.selectedPetId
        : activePets[0]?.id ?? null;

    return {
      sanctuaryDay: Math.max(1, Number(parsed.sanctuaryDay) || 1),
      foragesLeftToday:
        typeof parsed.foragesLeftToday === 'number'
          ? parsed.foragesLeftToday
          : 1,
      pantry: {
        ...defaultPantry(),
        ...(parsed.pantry ?? {}),
      },
      activePets,
      selectedPetId,
      memoryBook: Array.isArray(parsed.memoryBook)
        ? parsed.memoryBook.map((m) => ({
            ...m,
            ribbons: Array.isArray(m.ribbons) ? m.ribbons : [],
          }))
        : [],
      totalEggsFound: Number(parsed.totalEggsFound) || activePets.length,
    };
  } catch {
    return createDefaultState();
  }
}

export function saveMenagerieState(state: MenagerieStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getMenagerieCardMeta(): GameCardMeta | null {
  try {
    const state = loadMenagerieState();
    const count = state.activePets.length;
    const memories = state.memoryBook.length;

    if (count === 0 && memories === 0) return null;

    if (count > 0) {
      const names = state.activePets.map((p) => p.name).join(', ');
      return {
        primary: `Day ${state.sanctuaryDay} · ${count} ${
          count === 1 ? 'pet' : 'pets'
        } in sanctuary`,
        secondary:
          memories > 0
            ? `${names} · ${memories} in Meadow Book`
            : `${names} — cravings & foraging ready`,
      };
    }

    return {
      primary: `${memories} ${
        memories === 1 ? 'friend' : 'friends'
      } in Meadow Book`,
      secondary: 'Tap to find a new egg',
    };
  } catch {
    return null;
  }
}
