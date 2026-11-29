import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import { MINI_CROSSWORDS } from './engine';
import type { CrosswordPersistedState, CrosswordThemeId } from './types';

const STORAGE_KEY = 'cozy-mini-crosswords-state';

const VALID_THEMES: readonly CrosswordThemeId[] = [
  'all',
  'us-history',
  'classic-lit',
  'everyday',
];

export function loadCrosswordState(): CrosswordPersistedState {
  const raw = readStorage<Partial<CrosswordPersistedState>>(STORAGE_KEY, {});
  const selectedTheme: CrosswordThemeId =
    raw.selectedTheme && VALID_THEMES.includes(raw.selectedTheme)
      ? raw.selectedTheme
      : 'all';

  return {
    selectedTheme,
    activePuzzleId:
      typeof raw.activePuzzleId === 'string' ? raw.activePuzzleId : null,
    autoSkipFilled:
      raw.autoSkipFilled !== undefined ? Boolean(raw.autoSkipFilled) : true,
    progressByPuzzle:
      raw.progressByPuzzle && typeof raw.progressByPuzzle === 'object'
        ? raw.progressByPuzzle
        : {},
  };
}

export function saveCrosswordState(state: CrosswordPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getCrosswordCardMeta(): GameCardMeta | null {
  const state = loadCrosswordState();
  const completedCount = Object.values(state.progressByPuzzle).filter(
    (p) => p.completed
  ).length;
  const total = MINI_CROSSWORDS.length;

  if (completedCount > 0) {
    return {
      primary: `${completedCount} of ${total} Cozy Minis Solved`,
      secondary:
        completedCount === total
          ? 'All 36 Minis Completed! Replay any grid anytime'
          : `${total - completedCount} bite-sized 5×5 & 7×7 puzzles waiting`,
    };
  }

  return {
    primary: `${total} Hand-Clued 5×5 & 7×7 Minis`,
    secondary: 'US History, Classic Lit & Everyday Wordplay',
  };
}
