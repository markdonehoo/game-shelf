import type { GameCardMeta } from '../../types/game';
import { ALL_QUILT_PUZZLES, getQuiltPuzzleById } from './engine';
import { SIZE_META, type QuiltStorageState } from './types';

const STORAGE_KEY = 'game-shelf:quilt-grid:v1';

function createDefaultState(): QuiltStorageState {
  return {
    activePuzzleId: ALL_QUILT_PUZZLES[0]?.id ?? 'garden-01',
    completedIds: [],
    inProgressById: {},
    autoCrossLines: true,
  };
}

export function loadQuiltState(): QuiltStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<QuiltStorageState>;
    const defaults = createDefaultState();

    const activePuzzleId =
      typeof parsed.activePuzzleId === 'string' &&
      getQuiltPuzzleById(parsed.activePuzzleId)
        ? parsed.activePuzzleId
        : defaults.activePuzzleId;

    return {
      activePuzzleId,
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds
        : [],
      inProgressById:
        parsed.inProgressById && typeof parsed.inProgressById === 'object'
          ? parsed.inProgressById
          : {},
      autoCrossLines:
        typeof parsed.autoCrossLines === 'boolean'
          ? parsed.autoCrossLines
          : true,
    };
  } catch {
    return createDefaultState();
  }
}

export function saveQuiltState(state: QuiltStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getQuiltCardMeta(): GameCardMeta | null {
  try {
    const state = loadQuiltState();
    const total = ALL_QUILT_PUZZLES.length;
    const solved = state.completedIds.length;
    const active = getQuiltPuzzleById(state.activePuzzleId);
    const activeProg = state.inProgressById[state.activePuzzleId];

    if (
      active &&
      activeProg &&
      !activeProg.isCompleted &&
      activeProg.cells.some((c) => c !== 0)
    ) {
      return {
        primary: `Stitching · ${active.title} (${SIZE_META[active.size].badge})`,
        secondary: `${solved} of ${total} quilt squares unlocked`,
      };
    }

    if (solved > 0) {
      return {
        primary: `${solved} of ${total} quilt squares unlocked`,
        secondary: 'Open Quilt Gallery to admire your stitches',
      };
    }

    return null;
  } catch {
    return null;
  }
}
