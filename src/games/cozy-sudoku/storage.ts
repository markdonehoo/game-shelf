import type { GameCardMeta } from '../../types/game';
import {
  DIFFICULTY_META,
  type SudokuDifficulty,
  type SudokuStorageState,
} from './types';

const STORAGE_KEY = 'game-shelf:cozy-sudoku:v1';
const MAX_STORED_UNDO = 150;

function createDefaultState(): SudokuStorageState {
  return {
    activeGame: null,
    completedIds: [],
    completedByDifficulty: {
      gentle: 0,
      classic: 0,
      tricky: 0,
      expert: 0,
    },
    nextSeedByDifficulty: {
      gentle: 17,
      classic: 17,
      tricky: 17,
      expert: 17,
    },
    preferences: {
      autoCleanNotes: true,
      highlightConflicts: true,
      lastDifficulty: 'gentle',
    },
  };
}

export function loadSudokuState(): SudokuStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<SudokuStorageState>;
    const defaults = createDefaultState();

    const activeGame =
      parsed.activeGame &&
      parsed.activeGame.puzzle &&
      Array.isArray(parsed.activeGame.values) &&
      parsed.activeGame.values.length === 81 &&
      Array.isArray(parsed.activeGame.notes) &&
      parsed.activeGame.notes.length === 81
        ? {
            ...parsed.activeGame,
            undoStack: Array.isArray(parsed.activeGame.undoStack)
              ? parsed.activeGame.undoStack
              : [],
            hintsUsed: Number(parsed.activeGame.hintsUsed) || 0,
            isCompleted: Boolean(parsed.activeGame.isCompleted),
          }
        : null;

    return {
      activeGame,
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds
        : [],
      completedByDifficulty: {
        ...defaults.completedByDifficulty,
        ...(parsed.completedByDifficulty ?? {}),
      },
      nextSeedByDifficulty: {
        ...defaults.nextSeedByDifficulty,
        ...(parsed.nextSeedByDifficulty ?? {}),
      },
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences ?? {}),
      },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveSudokuState(state: SudokuStorageState): void {
  try {
    const toSave: SudokuStorageState = {
      ...state,
      activeGame: state.activeGame
        ? {
            ...state.activeGame,
            undoStack: state.activeGame.undoStack.slice(-MAX_STORED_UNDO),
          }
        : null,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getTotalCompleted(
  counts: Record<SudokuDifficulty, number>
): number {
  return counts.gentle + counts.classic + counts.tricky + counts.expert;
}

export function getSudokuCardMeta(): GameCardMeta | null {
  try {
    const state = loadSudokuState();
    const total = getTotalCompleted(state.completedByDifficulty);

    if (state.activeGame && !state.activeGame.isCompleted) {
      const diffLabel = DIFFICULTY_META[state.activeGame.puzzle.difficulty].label;
      const filled = state.activeGame.values.filter((v) => v !== 0).length;
      const pct = Math.round((filled / 81) * 100);
      return {
        primary: `In progress · ${diffLabel} #${state.activeGame.puzzle.number} (${pct}%)`,
        secondary:
          total > 0
            ? `${total} ${total === 1 ? 'puzzle' : 'puzzles'} solved`
            : 'Pen & 3×3 pencil notes ready',
      };
    }

    if (total > 0) {
      return {
        primary: `${total} ${total === 1 ? 'Sudoku' : 'Sudokus'} solved`,
        secondary: `Gentle ${state.completedByDifficulty.gentle} · Classic ${state.completedByDifficulty.classic} · Tricky ${state.completedByDifficulty.tricky} · Expert ${state.completedByDifficulty.expert}`,
      };
    }

    return null;
  } catch {
    return null;
  }
}
