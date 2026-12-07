import type { GameDefinition } from '../../types/game';
import { WindowsillBotanistArtwork } from './artwork';
import { getBotanistCardMeta } from './storage';
import { WindowsillBotanistGame } from './WindowsillBotanistGame';

export const windowsillBotanistGame: GameDefinition = {
  id: 'windowsill-botanist',
  title: 'Windowsill Botanist',
  subtitle: 'Zero-Guilt Sunny Plant Sanctuary',
  description:
    'Discover ideal soil, mist, and sky recipes across 12 botanical species, arrange adjacent blooms for honeybee hybrid seeds, and press 3-star specimens into your Field Guide.',
  status: 'playable',
  accent: 'sage',
  tags: ['Botanical Recipes', 'Honeybee Hybrids', 'Zero Wilting'],
  Artwork: WindowsillBotanistArtwork,
  Component: WindowsillBotanistGame,
  getCardMeta: getBotanistCardMeta,
};
