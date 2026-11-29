import type { GameCardMeta } from '../../types/game';
import { ALL_SPECIES, plantNewSeed } from './engine';
import type { BotanistStorageState } from './types';

const STORAGE_KEY = 'game-shelf:windowsill-botanist:v1';

function createDefaultState(): BotanistStorageState {
  // Start with a welcoming starter English Lavender seedling in Pot 1 and 3 open pots
  return {
    pots: [plantNewSeed('lavender'), null, null, null],
    selectedPotIndex: 0,
    backdrop: 'morning-sun',
    sketchbook: [],
  };
}

export function loadBotanistState(): BotanistStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<BotanistStorageState>;

    const pots =
      Array.isArray(parsed.pots) && parsed.pots.length === 4
        ? parsed.pots
        : createDefaultState().pots;

    const validBackdrops = [
      'morning-sun',
      'gentle-rain',
      'golden-hour',
      'starry-night',
    ];
    const backdrop =
      typeof parsed.backdrop === 'string' &&
      validBackdrops.includes(parsed.backdrop)
        ? (parsed.backdrop as BotanistStorageState['backdrop'])
        : 'morning-sun';

    return {
      pots,
      selectedPotIndex:
        typeof parsed.selectedPotIndex === 'number'
          ? Math.max(0, Math.min(3, parsed.selectedPotIndex))
          : 0,
      backdrop,
      sketchbook: Array.isArray(parsed.sketchbook) ? parsed.sketchbook : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveBotanistState(state: BotanistStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getBotanistCardMeta(): GameCardMeta | null {
  try {
    const state = loadBotanistState();
    const activeCount = state.pots.filter(Boolean).length;
    const bloomingCount = state.pots.filter((p) => p?.stage === 'bloom').length;
    const uniqueSpecies = new Set(state.sketchbook.map((s) => s.speciesId)).size;

    if (state.sketchbook.length === 0 && bloomingCount === 0 && activeCount <= 1) {
      const first = state.pots[0];
      if (!first || first.careActions === 0) return null;
    }

    return {
      primary:
        bloomingCount > 0
          ? `${bloomingCount} ${bloomingCount === 1 ? 'pot' : 'pots'} in Full Bloom`
          : `${activeCount} of 4 pots growing on the sill`,
      secondary: `${uniqueSpecies}/${ALL_SPECIES.length} species pressed in Sketchbook`,
    };
  } catch {
    return null;
  }
}
