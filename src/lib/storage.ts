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
