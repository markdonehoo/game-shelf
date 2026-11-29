import type { GameDefinition } from '../../types/game';
import { ParlorSolitaireArtwork } from './artwork';
import { getSolitaireCardMeta } from './storage';
import { ParlorSolitaireGame } from './ParlorSolitaireGame';

export const parlorSolitaireGame: GameDefinition = {
  id: 'parlor-solitaire',
  title: 'Parlor Solitaire',
  subtitle: 'Klondike & Spider Card Table',
  description:
    'An ad-free, high-contrast parlor card table with Klondike (Draw 1 & 3) and Spider (1, 2 & 4-Suit), One-Tap Smart Move, 4-Color Deck, and winnable deals.',
  status: 'playable',
  accent: 'emerald',
  tags: ['Klondike & Spider', 'One-Tap Move', '4-Color Deck'],
  Artwork: ParlorSolitaireArtwork,
  Component: ParlorSolitaireGame,
  getCardMeta: getSolitaireCardMeta,
};
