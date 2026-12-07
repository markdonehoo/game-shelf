import type { GameDefinition } from '../../types/game';
import { CornerBookshopArtwork } from './artwork';
import { getBookshopCardMeta } from './storage';
import { CornerBookshopGame } from './CornerBookshopGame';

export const cornerBookshopGame: GameDefinition = {
  id: 'corner-bookshop',
  title: 'The Corner Bookshop',
  subtitle: 'Zero-Stress Shopkeeper RPG',
  description:
    'Curate your morning book display and freshly brewed teas from the village forecast, pair reads for 16 regulars, and unlock cozy shop upgrades with real counter perks.',
  status: 'playable',
  accent: 'walnut',
  tags: ['Morning Curation', 'Shop Upgrade Perks', '16 Regulars'],
  Artwork: CornerBookshopArtwork,
  Component: CornerBookshopGame,
  getCardMeta: getBookshopCardMeta,
};
