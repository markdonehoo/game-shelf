import type { GameDefinition } from '../../types/game';
import { ScenicExpressArtwork } from './artwork';
import { getScenicExpressCardMeta } from './storage';
import { ScenicExpressGame } from './ScenicExpressGame';

export const scenicExpressGame: GameDefinition = {
  id: 'scenic-express',
  title: 'The Scenic Express',
  subtitle: 'Cozy Train Travelogue & Album',
  description:
    'Ride 3 scenic lines, tap passing wildlife directly inside the moving Pullman window, fulfill cross-station Dining Car passenger favors, and collect Golden Pullman Seals.',
  status: 'playable',
  accent: 'cobalt',
  tags: ['Live Window Spotting', 'Passenger Favors', '3 Scenic Routes'],
  Artwork: ScenicExpressArtwork,
  Component: ScenicExpressGame,
  getCardMeta: getScenicExpressCardMeta,
};
