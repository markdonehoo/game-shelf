import type { GameDefinition } from '../../types/game';
import { WordHiveArtwork } from './artwork';
import { getWordHiveCardMeta } from './storage';
import { WordHiveGame } from './WordHiveGame';

export const wordHiveGame: GameDefinition = {
  id: 'word-hive',
  title: 'Word Hive',
  subtitle: '7-Letter Honeycomb Puzzle',
  description:
    'Weave common 4+ letter words around a required golden center letter. Includes a Daily Puzzle, unlimited Endless Mode, and Gentle Hints.',
  status: 'playable',
  accent: 'amber',
  tags: ['Daily & Endless', 'Touch & Keyboard', 'No Timer'],
  Artwork: WordHiveArtwork,
  Component: WordHiveGame,
  getCardMeta: getWordHiveCardMeta,
};
