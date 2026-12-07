import type { GameDefinition } from '../../types/game';
import { SeasonsGambitArtwork } from './artwork';
import { getSeasonsGambitCardMeta } from './storage';
import { SeasonsGambitGame } from './SeasonsGambitGame';

export const seasonsGambitGame: GameDefinition = {
  id: 'seasons-gambit',
  title: "The Season's Gambit",
  subtitle: 'Illustrated Regency Text Adventure',
  description:
    'Navigate three country-house mysteries through wit, letters, eavesdropping, and 2d6 society dice—featuring illustrated rooms and a live syntax-highlighted parser.',
  status: 'playable',
  accent: 'wedgwood',
  tags: ['Live Text Parser', '2d6 Society Dice', '3 Storylines'],
  Artwork: SeasonsGambitArtwork,
  Component: SeasonsGambitGame,
  getCardMeta: getSeasonsGambitCardMeta,
};
