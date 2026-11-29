import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import { WHODUNIT_CASES } from './engine';
import type { WhodunitPersistedState } from './types';

const STORAGE_KEY = 'tea-time-whodunit-state';

export function loadWhodunitState(): WhodunitPersistedState {
  const raw = readStorage<Partial<WhodunitPersistedState>>(STORAGE_KEY, {});
  return {
    solvedCaseIds: Array.isArray(raw.solvedCaseIds) ? raw.solvedCaseIds : [],
    activeCaseId: typeof raw.activeCaseId === 'string' ? raw.activeCaseId : null,
    autoCross: raw.autoCross !== undefined ? Boolean(raw.autoCross) : true,
    progressByCase:
      raw.progressByCase && typeof raw.progressByCase === 'object'
        ? raw.progressByCase
        : {},
  };
}

export function saveWhodunitState(state: WhodunitPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getWhodunitCardMeta(): GameCardMeta | null {
  const state = loadWhodunitState();
  const solved = state.solvedCaseIds.length;
  const total = WHODUNIT_CASES.length;

  if (solved > 0) {
    return {
      primary: `${solved} of ${total} Cozy Cases Solved`,
      secondary:
        solved === total
          ? 'Master Tea-Time Sleuth! Replay any case anytime'
          : `${total - solved} mysteries waiting in the Casebook`,
    };
  }

  return {
    primary: `${total} Verified Cozy Logic Mysteries`,
    secondary: 'Warm Tea (3×3), Afternoon (4×4) & Grand Manor',
  };
}
