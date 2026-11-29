import type { GameDefinition } from '../../types/game';
import { CornerBookshopArtwork } from './artwork';
import { getBookshopCardMeta } from './storage';
import { CornerBookshopGame } from './CornerBookshopGame';

export const cornerBookshopGame: GameDefinition = {
  id: 'corner-bookshop',
  title: 'The Corner Bookshop',
  subtitle: 'Zero-Stress Shopkeeper RPG',
  description:
    'Run a cozy village bookshop and tea nook—pair books and warm tea for 16 quirky regulars across multi-visit storylines and watch your illustrated shop come alive with upgrades.',
  status: 'playable',
  accent: 'walnut',
  tags: ['16 Regulars', 'Live Shop Upgrades', 'Zero Stress'],
  Artwork: CornerBookshopArtwork,
  Component: CornerBookshopGame,
  getCardMeta: getBookshopCardMeta,
};
