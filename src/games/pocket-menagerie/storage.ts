import type { GameCardMeta } from '../../types/game';
import type { MenagerieStorageState } from './types';

const STORAGE_KEY = 'game-shelf:pocket-menagerie:v1';

function createDefaultState(): MenagerieStorageState {
  return {
    activePets: [],
    selectedPetId: null,
    memoryBook: [],
    totalEggsFound: 0,
  };
}

export function loadMenagerieState(): MenagerieStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<MenagerieStorageState>;
    const activePets = Array.isArray(parsed.activePets)
      ? parsed.activePets.slice(0, 3)
      : [];
    const selectedPetId =
      typeof parsed.selectedPetId === 'string' &&
      activePets.some((p) => p.id === parsed.selectedPetId)
        ? parsed.selectedPetId
        : activePets[0]?.id ?? null;

    return {
      activePets,
      selectedPetId,
      memoryBook: Array.isArray(parsed.memoryBook) ? parsed.memoryBook : [],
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
        primary: `${count} ${count === 1 ? 'pet' : 'pets'} in sanctuary`,
        secondary:
          memories > 0
            ? `${names} · ${memories} in Meadow Book`
            : `${names} — happy & cozy`,
      };
    }

    return {
      primary: `${memories} ${memories === 1 ? 'friend' : 'friends'} in Meadow Book`,
      secondary: 'Tap to find a new egg',
    };
  } catch {
    return null;
  }
}
