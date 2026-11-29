import rawPrompts from './data/prompts.json';
import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import type {
  FoldingStoryPersistedState,
  StoryPrompt,
  TurnCountOption,
} from './types';

export const STORY_PROMPTS: readonly StoryPrompt[] =
  rawPrompts as StoryPrompt[];

const STORAGE_KEY = 'folding-story-state';

export function loadFoldingStoryState(): FoldingStoryPersistedState {
  const raw = readStorage<Partial<FoldingStoryPersistedState>>(STORAGE_KEY, {});
  const defaultTurns: TurnCountOption =
    raw.defaultTurns === 6 || raw.defaultTurns === 8 || raw.defaultTurns === 10
      ? raw.defaultTurns
      : 8;

  const rawPlayers = Array.isArray(raw.defaultPlayers)
    ? raw.defaultPlayers.filter(
        (p): p is string => typeof p === 'string' && p.trim().length > 0
      )
    : [];

  return {
    defaultTurns,
    defaultPlayers:
      rawPlayers.length >= 2 ? rawPlayers.slice(0, 6) : ['Player 1', 'Player 2'],
    inProgress: raw.inProgress ?? null,
    savedStories: Array.isArray(raw.savedStories) ? raw.savedStories : [],
  };
}

export function saveFoldingStoryState(state: FoldingStoryPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function formatStoryDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getFoldingStoryCardMeta(): GameCardMeta | null {
  const state = loadFoldingStoryState();
  const savedCount = state.savedStories.length;

  if (state.inProgress && state.inProgress.currentTurn <= state.inProgress.totalTurns) {
    return {
      primary: `Story in progress: Line ${state.inProgress.currentTurn} of ${state.inProgress.totalTurns}`,
      secondary:
        savedCount > 0
          ? `${savedCount} saved ${savedCount === 1 ? 'story' : 'stories'} in your Storybook`
          : `“${state.inProgress.title}”`,
    };
  }

  if (savedCount > 0) {
    return {
      primary: `${savedCount} Family ${savedCount === 1 ? 'Story' : 'Stories'} Saved`,
      secondary: `${STORY_PROMPTS.length} cozy prompts · Zero-score Pass & Play`,
    };
  }

  return {
    primary: `${STORY_PROMPTS.length} Cozy Prompts + Custom Starters`,
    secondary: 'Folded-Paper Storytelling · Save to Storybook',
  };
}
