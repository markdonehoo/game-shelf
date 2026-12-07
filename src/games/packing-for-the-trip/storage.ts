import type { GameCardMeta } from '../../types/game';
import {
  createNewTripRound,
  getRuleById,
  PACKING_RULES,
} from './engine';
import type {
  PackingStorageState,
  RuleCategoryFilter,
} from './types';

const STORAGE_KEY = 'game-shelf:packing-for-the-trip:v1';

function createDefaultState(): PackingStorageState {
  const filter: RuleCategoryFilter = 'mix';
  return {
    filter,
    solvedRuleIds: [],
    roundsPlayed: 0,
    activeRound: createNewTripRound(filter, []),
  };
}

export function loadPackingState(): PackingStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PackingStorageState>;

    const validFilters: RuleCategoryFilter[] = ['mix', 'spelling', 'qualities'];
    const filter: RuleCategoryFilter =
      typeof parsed.filter === 'string' &&
      validFilters.includes(parsed.filter as RuleCategoryFilter)
        ? (parsed.filter as RuleCategoryFilter)
        : 'mix';

    const validRuleIds = new Set(PACKING_RULES.map((r) => r.id));
    const solvedRuleIds = Array.isArray(parsed.solvedRuleIds)
      ? parsed.solvedRuleIds.filter((id) => validRuleIds.has(id))
      : [];

    const roundsPlayed =
      typeof parsed.roundsPlayed === 'number' && parsed.roundsPlayed >= 0
        ? parsed.roundsPlayed
        : 0;

    const round = parsed.activeRound;
    if (
      round &&
      typeof round.ruleId === 'string' &&
      validRuleIds.has(round.ruleId) &&
      Array.isArray(round.allowedItems) &&
      round.allowedItems.length > 0 &&
      Array.isArray(round.choiceRuleIds) &&
      round.choiceRuleIds.length >= 2
    ) {
      return {
        filter,
        solvedRuleIds,
        roundsPlayed,
        activeRound: {
          ruleId: getRuleById(round.ruleId).id,
          choiceRuleIds: round.choiceRuleIds,
          eliminatedRuleIds: Array.isArray(round.eliminatedRuleIds)
            ? round.eliminatedRuleIds
            : [],
          allowedItems: round.allowedItems,
          rejectedItems: Array.isArray(round.rejectedItems)
            ? round.rejectedItems
            : [],
          hintsUsed: typeof round.hintsUsed === 'number' ? round.hintsUsed : 0,
          categoryHintRevealed: Boolean(round.categoryHintRevealed),
          extraHintRevealed: Boolean(round.extraHintRevealed),
          solved: Boolean(round.solved),
        },
      };
    }

    return {
      filter,
      solvedRuleIds,
      roundsPlayed,
      activeRound: createNewTripRound(filter, solvedRuleIds),
    };
  } catch {
    return createDefaultState();
  }
}

export function savePackingState(state: PackingStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getPackingCardMeta(): GameCardMeta | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const state = loadPackingState();

    const solvedCount = state.solvedRuleIds.length;
    const totalCount = PACKING_RULES.length;
    const testedInActive =
      state.activeRound.allowedItems.length +
      state.activeRound.rejectedItems.length;

    if (solvedCount === 0 && testedInActive <= 2 && state.roundsPlayed === 0) {
      return null;
    }

    return {
      primary: `${solvedCount} of ${totalCount} travel rules deduced`,
      secondary: state.activeRound.solved
        ? 'Suitcase packed! Ready for next trip'
        : `Trip in progress · ${state.activeRound.allowedItems.length} packed`,
    };
  } catch {
    return null;
  }
}
