import type { GameCardMeta } from '../../types/game';
import { ALL_BOARDS, getBoardById } from './engine';
import {
  PACK_META,
  type ConnectionsStorageState,
} from './types';

const STORAGE_KEY = 'game-shelf:connections:v1';

function createDefaultState(): ConnectionsStorageState {
  return {
    activeBoardId: ALL_BOARDS[0]?.id ?? 'us-history-01',
    mode: 'relaxed',
    completedIds: [],
    inProgressByBoardId: {},
  };
}

export function loadConnectionsState(): ConnectionsStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<ConnectionsStorageState>;
    const defaults = createDefaultState();

    const activeBoardId =
      typeof parsed.activeBoardId === 'string' &&
      getBoardById(parsed.activeBoardId)
        ? parsed.activeBoardId
        : defaults.activeBoardId;

    return {
      activeBoardId,
      mode: parsed.mode === 'classic' ? 'classic' : 'relaxed',
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds
        : [],
      inProgressByBoardId:
        parsed.inProgressByBoardId &&
        typeof parsed.inProgressByBoardId === 'object'
          ? parsed.inProgressByBoardId
          : {},
    };
  } catch {
    return createDefaultState();
  }
}

export function saveConnectionsState(state: ConnectionsStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getConnectionsCardMeta(): GameCardMeta | null {
  try {
    const state = loadConnectionsState();
    const total = ALL_BOARDS.length;
    const solved = state.completedIds.length;
    const active = state.inProgressByBoardId[state.activeBoardId];
    const board = getBoardById(state.activeBoardId);

    if (
      active &&
      board &&
      active.status === 'playing' &&
      active.solvedDifficulties.length > 0
    ) {
      return {
        primary: `In progress · ${PACK_META[board.pack].shortLabel} #${board.number}`,
        secondary: `${active.solvedDifficulties.length}/4 groups found · ${solved}/${total} boards solved`,
      };
    }

    if (solved > 0) {
      return {
        primary: `${solved} of ${total} boards solved`,
        secondary:
          state.mode === 'relaxed'
            ? 'Relaxed Mode · 4 themed packs'
            : 'Classic Mode · 4 themed packs',
      };
    }

    return null;
  } catch {
    return null;
  }
}
