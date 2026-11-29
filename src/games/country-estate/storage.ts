import type { GameCardMeta } from '../../types/game';
import { createFreshRun, ESTATE_STORY, getStoryNode } from './engine';
import { ACT_LABELS, type CountryEstateStorageState } from './types';

const STORAGE_KEY = 'game-shelf:country-estate:v1';

function createDefaultState(): CountryEstateStorageState {
  return {
    currentRun: createFreshRun(),
    unlockedEndings: [],
    runsCompleted: 0,
  };
}

export function loadCountryEstateState(): CountryEstateStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<CountryEstateStorageState>;

    const run =
      parsed.currentRun &&
      typeof parsed.currentRun.nodeId === 'string' &&
      ESTATE_STORY.nodes[parsed.currentRun.nodeId]
        ? {
            nodeId: parsed.currentRun.nodeId,
            traits: {
              wit: Number(parsed.currentRun.traits?.wit) || 0,
              charm: Number(parsed.currentRun.traits?.charm) || 0,
              curiosity: Number(parsed.currentRun.traits?.curiosity) || 0,
            },
            flags: parsed.currentRun.flags ?? {},
            journalNotes: Array.isArray(parsed.currentRun.journalNotes)
              ? parsed.currentRun.journalNotes
              : [],
            scenesRead: Number(parsed.currentRun.scenesRead) || 1,
            history: Array.isArray(parsed.currentRun.history)
              ? parsed.currentRun.history
              : [],
          }
        : createFreshRun();

    return {
      currentRun: run,
      unlockedEndings: Array.isArray(parsed.unlockedEndings)
        ? parsed.unlockedEndings
        : [],
      runsCompleted: Number(parsed.runsCompleted) || 0,
    };
  } catch {
    return createDefaultState();
  }
}

export function saveCountryEstateState(state: CountryEstateStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getCountryEstateCardMeta(): GameCardMeta | null {
  try {
    const state = loadCountryEstateState();
    const collected = state.unlockedEndings.length;
    const total = ESTATE_STORY.endings.length;
    const node = getStoryNode(state.currentRun.nodeId);

    if (collected === 0 && state.currentRun.scenesRead <= 1) {
      return null;
    }

    if (!node.endingId && state.currentRun.scenesRead > 1) {
      return {
        primary: `Reading · ${ACT_LABELS[node.act]}`,
        secondary: `${collected}/${total} endings collected`,
      };
    }

    return {
      primary: `${collected} of ${total} endings collected`,
      secondary:
        collected === total
          ? 'Every Pemberton Hall epilogue discovered!'
          : 'Tap to begin another Derbyshire weekend',
    };
  } catch {
    return null;
  }
}
