import type { GameCardMeta } from '../../types/game';
import {
  getRouteById,
  getTotalSightingsCount,
  getTotalStopsCount,
} from './engine';
import type { ScenicExpressStorageState, ScenicRouteId } from './types';

const STORAGE_KEY = 'game-shelf:scenic-express:v1';

function createDefaultState(): ScenicExpressStorageState {
  return {
    activeRouteId: 'new-england',
    stopIndexByRoute: {
      'new-england': 0,
      'scottish-highlands': 0,
      'pacific-coast': 0,
    },
    stampedStopIds: [],
    spottedSightingIds: [],
    seenVignetteIds: [],
  };
}

export function loadScenicExpressState(): ScenicExpressStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<ScenicExpressStorageState>;
    const defaults = createDefaultState();

    const validRoutes: ScenicRouteId[] = [
      'new-england',
      'scottish-highlands',
      'pacific-coast',
    ];
    const activeRouteId =
      typeof parsed.activeRouteId === 'string' &&
      validRoutes.includes(parsed.activeRouteId as ScenicRouteId)
        ? (parsed.activeRouteId as ScenicRouteId)
        : defaults.activeRouteId;

    return {
      activeRouteId,
      stopIndexByRoute: {
        ...defaults.stopIndexByRoute,
        ...(parsed.stopIndexByRoute ?? {}),
      },
      stampedStopIds: Array.isArray(parsed.stampedStopIds)
        ? parsed.stampedStopIds
        : [],
      spottedSightingIds: Array.isArray(parsed.spottedSightingIds)
        ? parsed.spottedSightingIds
        : [],
      seenVignetteIds: Array.isArray(parsed.seenVignetteIds)
        ? parsed.seenVignetteIds
        : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveScenicExpressState(state: ScenicExpressStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getScenicExpressCardMeta(): GameCardMeta | null {
  try {
    const state = loadScenicExpressState();
    const tickets = state.stampedStopIds.length;
    const sightings = state.spottedSightingIds.length;

    if (tickets === 0 && sightings === 0 && state.seenVignetteIds.length === 0) {
      return null;
    }

    const route = getRouteById(state.activeRouteId);
    const stopIdx = state.stopIndexByRoute[route.id] ?? 0;
    const stop = route.stops[stopIdx] ?? route.stops[0];

    return {
      primary: `Aboard ${route.shortName} · ${stop.name}`,
      secondary: `${tickets}/${getTotalStopsCount()} tickets · ${sightings}/${getTotalSightingsCount()} sightings`,
    };
  } catch {
    return null;
  }
}
