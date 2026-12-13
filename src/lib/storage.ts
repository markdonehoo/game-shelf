const STORAGE_PREFIX = 'gameshelf:v1:';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export interface AppSettings {
  largeText: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  largeText: false,
};

export function loadAppSettings(): AppSettings {
  const stored = readStorage<Partial<AppSettings>>('settings', {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
  };
}

export function saveAppSettings(settings: AppSettings): void {
  writeStorage('settings', settings);
}

export interface ShelfPreferences {
  favoriteGameIds: string[];
  recentGameIds: string[];
  quickShelfCollapsed: boolean;
}

const DEFAULT_SHELF_PREFS: ShelfPreferences = {
  favoriteGameIds: [],
  recentGameIds: [],
  quickShelfCollapsed: false,
};

export function loadShelfPreferences(): ShelfPreferences {
  const stored = readStorage<Partial<ShelfPreferences>>('shelf-prefs', {});
  return {
    favoriteGameIds: Array.isArray(stored.favoriteGameIds)
      ? stored.favoriteGameIds
      : DEFAULT_SHELF_PREFS.favoriteGameIds,
    recentGameIds: Array.isArray(stored.recentGameIds)
      ? stored.recentGameIds
      : DEFAULT_SHELF_PREFS.recentGameIds,
    quickShelfCollapsed: Boolean(stored.quickShelfCollapsed),
  };
}

export function saveShelfPreferences(prefs: ShelfPreferences): void {
  writeStorage('shelf-prefs', prefs);
}

export function recordRecentlyPlayedGame(
  prefs: ShelfPreferences,
  gameId: string
): ShelfPreferences {
  const deduped = [
    gameId,
    ...prefs.recentGameIds.filter((id) => id !== gameId),
  ].slice(0, 8);
  const next: ShelfPreferences = {
    ...prefs,
    recentGameIds: deduped,
  };
  saveShelfPreferences(next);
  return next;
}
