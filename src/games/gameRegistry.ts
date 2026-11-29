import type { GameDefinition } from '../types/game';
import { wordHiveGame } from './word-hive';
import { wavelengthGame } from './wavelength';
import { chronoLineGame } from './chrono-line';
import { teaTimeWhodunitGame } from './tea-time-whodunit';
import { cryptogramPostcardsGame } from './cryptogram-postcards';
import { postmarkUsaGame } from './postmark-usa';
import { foldingStoryGame } from './folding-story';
import { cozyMiniCrosswordsGame } from './cozy-mini-crosswords';
import { telephoneSketchbookGame } from './telephone-sketchbook';
import { parlorSolitaireGame } from './parlor-solitaire';

/**
 * Central Game Registry for Game Shelf.
 * To add a new game to The Shelf, create a self-contained module under `/src/games/<game-id>/`
 * exporting a `GameDefinition` and add it to this array—it will automatically appear on the home screen.
 */
export const GAME_REGISTRY: readonly GameDefinition[] = [
  wordHiveGame,
  wavelengthGame,
  chronoLineGame,
  teaTimeWhodunitGame,
  cryptogramPostcardsGame,
  postmarkUsaGame,
  foldingStoryGame,
  cozyMiniCrosswordsGame,
  telephoneSketchbookGame,
  parlorSolitaireGame,
];

export function getGameById(id: string): GameDefinition | undefined {
  return GAME_REGISTRY.find((game) => game.id === id);
}
