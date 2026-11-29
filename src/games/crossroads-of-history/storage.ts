import type { GameCardMeta } from '../../types/game';
import { ALL_SCENARIOS, getScenarioById } from './engine';
import type { CrossroadsStorageState } from './types';

const STORAGE_KEY = 'game-shelf:crossroads-of-history:v1';

function createDefaultState(): CrossroadsStorageState {
  return {
    activeScenarioId: null,
    runsByScenarioId: {},
    unlockedEndingsByScenario: {},
  };
}

export function loadCrossroadsState(): CrossroadsStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<CrossroadsStorageState>;

    const activeScenarioId =
      typeof parsed.activeScenarioId === 'string' &&
      getScenarioById(parsed.activeScenarioId)
        ? parsed.activeScenarioId
        : null;

    return {
      activeScenarioId,
      runsByScenarioId:
        parsed.runsByScenarioId && typeof parsed.runsByScenarioId === 'object'
          ? parsed.runsByScenarioId
          : {},
      unlockedEndingsByScenario:
        parsed.unlockedEndingsByScenario &&
        typeof parsed.unlockedEndingsByScenario === 'object'
          ? parsed.unlockedEndingsByScenario
          : {},
    };
  } catch {
    return createDefaultState();
  }
}

export function saveCrossroadsState(state: CrossroadsStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getCrossroadsCardMeta(): GameCardMeta | null {
  try {
    const state = loadCrossroadsState();
    const totalEndings = ALL_SCENARIOS.reduce(
      (sum, s) => sum + s.endings.length,
      0
    );
    const unlockedCount = ALL_SCENARIOS.reduce(
      (sum, s) => sum + (state.unlockedEndingsByScenario[s.id]?.length ?? 0),
      0
    );
    const completedScenarios = ALL_SCENARIOS.filter(
      (s) => (state.unlockedEndingsByScenario[s.id]?.length ?? 0) > 0
    ).length;

    if (unlockedCount === 0 && !state.activeScenarioId) return null;

    if (state.activeScenarioId) {
      const sc = getScenarioById(state.activeScenarioId);
      if (sc) {
        return {
          primary: `Reading · ${sc.year}: ${sc.title}`,
          secondary: `${unlockedCount}/${totalEndings} historical endings discovered`,
        };
      }
    }

    return {
      primary: `${completedScenarios} of ${ALL_SCENARIOS.length} eras completed`,
      secondary: `${unlockedCount}/${totalEndings} historical endings discovered`,
    };
  } catch {
    return null;
  }
}
