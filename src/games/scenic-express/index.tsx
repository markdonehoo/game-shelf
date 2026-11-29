import type { GameDefinition } from '../../types/game';
import { ScenicExpressArtwork } from './artwork';
import { getScenicExpressCardMeta } from './storage';
import { ScenicExpressGame } from './ScenicExpressGame';

export const scenicExpressGame: GameDefinition = {
  id: 'scenic-express',
  title: 'The Scenic Express',
  subtitle: 'Cozy Train Travelogue & Album',
  description:
    'Glide along the New England Autumn Line, Scottish Highlands Express, and Pacific Coast Starlight—spot passing wildlife, chat in the Dining Car, and stamp 27 vintage tickets.',
  status: 'playable',
  accent: 'cobalt',
  tags: ['3 Scenic Routes', '27 Vintage Tickets', 'Dining Car Chats'],
  Artwork: ScenicExpressArtwork,
  Component: ScenicExpressGame,
  getCardMeta: getScenicExpressCardMeta,
};
