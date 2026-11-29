import type { GameDefinition } from '../../types/game';
import { CozyMiniCrosswordsArtwork } from './artwork';
import { getCrosswordCardMeta } from './storage';
import { CozyMiniCrosswordsGame } from './CozyMiniCrosswordsGame';

export const cozyMiniCrosswordsGame: GameDefinition = {
  id: 'cozy-mini-crosswords',
  title: 'Cozy Mini Crosswords',
  subtitle: 'Offline 5×5 & 7×7 Grids',
  description:
    'Relax with 36 bite-sized, hand-clued 5×5 and 7×7 crosswords across US History, Classic Literature, and Everyday Wordplay—zero timers, zero crosswordese.',
  status: 'playable',
  accent: 'slate',
  tags: ['36 Minis', '5×5 & 7×7', 'Touch & Keyboard'],
  Artwork: CozyMiniCrosswordsArtwork,
  Component: CozyMiniCrosswordsGame,
  getCardMeta: getCrosswordCardMeta,
};
