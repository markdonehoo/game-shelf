import type { GameCardMeta } from '../../types/game';
import { ESTATE_ROOMS } from './data/world';
import { STORYLINES } from './data/storylines';
import type {
  ActiveGameSession,
  EndingUnlock,
  ManualSaveSlot,
  SeasonsGambitStorageState,
} from './types';

const STORAGE_KEY = 'game-shelf:seasons-gambit:v1';

function createDefaultState(): SeasonsGambitStorageState {
  return {
    activeSession: null,
    saveSlots: [null, null, null],
    unlockedEndings: [],
  };
}

export function loadSeasonsGambitState(): SeasonsGambitStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<SeasonsGambitStorageState>;

    const slots = Array.isArray(parsed.saveSlots)
      ? ([
          parsed.saveSlots[0] ?? null,
          parsed.saveSlots[1] ?? null,
          parsed.saveSlots[2] ?? null,
        ] as [ManualSaveSlot | null, ManualSaveSlot | null, ManualSaveSlot | null])
      : ([null, null, null] as [
          ManualSaveSlot | null,
          ManualSaveSlot | null,
          ManualSaveSlot | null,
        ]);

    return {
      activeSession: parsed.activeSession ?? null,
      saveSlots: slots,
      unlockedEndings: Array.isArray(parsed.unlockedEndings)
        ? parsed.unlockedEndings
        : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveSeasonsGambitState(
  state: SeasonsGambitStorageState
): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordEndingIfNew(
  existing: readonly EndingUnlock[],
  ending: EndingUnlock | null
): EndingUnlock[] {
  if (!ending) return [...existing];
  if (existing.some((e) => e.endingId === ending.endingId)) {
    return [...existing];
  }
  return [ending, ...existing];
}

export function buildSaveSlotLabel(session: ActiveGameSession): string {
  const story = STORYLINES[session.storylineId]?.meta.title ?? 'Storyline';
  const room = ESTATE_ROOMS[session.currentRoom]?.name ?? 'Ashbourne Hall';
  return `${session.character.name} · ${story} (${room})`;
}

export function getSeasonsGambitCardMeta(): GameCardMeta | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const state = loadSeasonsGambitState();
    const endingsCount = state.unlockedEndings.length;
    const active = state.activeSession;

    if (!active && endingsCount === 0) return null;

    if (active && !active.completedEnding) {
      const storyTitle =
        STORYLINES[active.storylineId]?.meta.title.replace(/^[IVX]+\.\s+/, '') ??
        'Active Chapter';
      const roomName =
        ESTATE_ROOMS[active.currentRoom]?.name.replace(/^The\s+/, '') ??
        'Ashbourne Hall';
      return {
        primary: `${active.character.name} · ${storyTitle}`,
        secondary: `In ${roomName} · Rep ${active.reputation}/10${
          endingsCount > 0 ? ` · ${endingsCount}/9 endings` : ''
        }`,
      };
    }

    return {
      primary: `${endingsCount} of 9 Regency endings unlocked`,
      secondary: 'Ready for your next country-house intrigue',
    };
  } catch {
    return null;
  }
}
