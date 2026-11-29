import type { GameDefinition } from '../../types/game';
import { WindowsillBotanistArtwork } from './artwork';
import { getBotanistCardMeta } from './storage';
import { WindowsillBotanistGame } from './WindowsillBotanistGame';

export const windowsillBotanistGame: GameDefinition = {
  id: 'windowsill-botanist',
  title: 'Windowsill Botanist',
  subtitle: 'Zero-Guilt Sunny Plant Sanctuary',
  description:
    'Tend 4 terracotta pots across 12 botanical species—from English Lavender and Teacup Roses to rare variegated Monstera—under toggleable window skies, and press blooms into your Sketchbook.',
  status: 'playable',
  accent: 'sage',
  tags: ['12 Plant Species', 'Rare Color Morphs', 'Zero Wilting'],
  Artwork: WindowsillBotanistArtwork,
  Component: WindowsillBotanistGame,
  getCardMeta: getBotanistCardMeta,
};
