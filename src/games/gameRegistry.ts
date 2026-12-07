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
import { cozySudokuGame } from './cozy-sudoku';
import { connectionsGame } from './connections';
import { pocketMenagerieGame } from './pocket-menagerie';
import { quiltGridGame } from './quilt-grid';
import { countryEstateGame } from './country-estate';
import { crossroadsOfHistoryGame } from './crossroads-of-history';
import { cornerBookshopGame } from './corner-bookshop';
import { windowsillBotanistGame } from './windowsill-botanist';
import { scenicExpressGame } from './scenic-express';
import { packingForTheTripGame } from './packing-for-the-trip';
import { seasonsGambitGame } from './seasons-gambit';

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
  cozySudokuGame,
  connectionsGame,
  pocketMenagerieGame,
  quiltGridGame,
  countryEstateGame,
  crossroadsOfHistoryGame,
  cornerBookshopGame,
  windowsillBotanistGame,
  scenicExpressGame,
  packingForTheTripGame,
  seasonsGambitGame,
];

export function getGameById(id: string): GameDefinition | undefined {
  return GAME_REGISTRY.find((game) => game.id === id);
}
