import type { GameDefinition } from '../types/game';
import { wordHiveGame } from './word-hive';
import { wavelengthGame } from './wavelength';
import { chronoLineGame } from './chrono-line';

/**
 * Central Game Registry for Game Shelf.
 * To add a new game to The Shelf, create a self-contained module under `/src/games/<game-id>/`
 * exporting a `GameDefinition` and add it to this array—it will automatically appear on the home screen.
 */
export const GAME_REGISTRY: readonly GameDefinition[] = [
  wordHiveGame,
  wavelengthGame,
  chronoLineGame,
];

export function getGameById(id: string): GameDefinition | undefined {
  return GAME_REGISTRY.find((game) => game.id === id);
}
