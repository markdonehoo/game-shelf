import rawPrompts from './data/prompts.json';
import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import type {
  ChainRoundLength,
  SavedSketchbookAlbum,
  TelephoneSketchbookPersistedState,
} from './types';

export const DRAWABLE_PROMPTS: readonly string[] = rawPrompts as string[];

export const MAX_SAVED_ALBUMS = 10;

const STORAGE_KEY = 'telephone-sketchbook-state';

export function loadSketchbookState(): TelephoneSketchbookPersistedState {
  const raw = readStorage<Partial<TelephoneSketchbookPersistedState>>(
    STORAGE_KEY,
    {}
  );

  const defaultRounds: ChainRoundLength = raw.defaultRounds === 6 ? 6 : 4;
  const rawPlayers = Array.isArray(raw.defaultPlayers)
    ? raw.defaultPlayers.filter(
        (p): p is string => typeof p === 'string' && p.trim().length > 0
      )
    : [];

  const savedAlbums = Array.isArray(raw.savedAlbums)
    ? raw.savedAlbums.slice(0, MAX_SAVED_ALBUMS)
    : [];

  return {
    defaultPlayers:
      rawPlayers.length >= 2 ? rawPlayers.slice(0, 6) : ['Player 1', 'Player 2'],
    defaultRounds,
    savedAlbums,
  };
}

export function saveSketchbookState(
  state: TelephoneSketchbookPersistedState
): void {
  const capped: TelephoneSketchbookPersistedState = {
    ...state,
    savedAlbums: state.savedAlbums.slice(0, MAX_SAVED_ALBUMS),
  };
  writeStorage(STORAGE_KEY, capped);
}

export function pickRandomPrompt(exclude?: string): string {
  const candidates = exclude
    ? DRAWABLE_PROMPTS.filter((p) => p !== exclude)
    : DRAWABLE_PROMPTS;
  const pool = candidates.length > 0 ? candidates : DRAWABLE_PROMPTS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function formatAlbumDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function addAlbumCapped(
  existing: readonly SavedSketchbookAlbum[],
  album: SavedSketchbookAlbum
): SavedSketchbookAlbum[] {
  return [album, ...existing].slice(0, MAX_SAVED_ALBUMS);
}

export function getSketchbookCardMeta(): GameCardMeta | null {
  const state = loadSketchbookState();
  const count = state.savedAlbums.length;

  if (count > 0) {
    return {
      primary: `${count} Saved Sketchbook ${count === 1 ? 'Album' : 'Albums'}`,
      secondary: `${DRAWABLE_PROMPTS.length} cozy prompts · Touch, Pen & Mouse`,
    };
  }

  return {
    primary: `${DRAWABLE_PROMPTS.length} Drawable Prompts · 2–6 Players`,
    secondary: 'Pass-the-Surface Drawing & Guessing Chain',
  };
}
