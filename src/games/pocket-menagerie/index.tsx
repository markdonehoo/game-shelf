import type { GameDefinition } from '../../types/game';
import { PocketMenagerieArtwork } from './artwork';
import { getMenagerieCardMeta } from './storage';
import { PocketMenagerieGame } from './PocketMenagerieGame';

export const pocketMenagerieGame: GameDefinition = {
  id: 'pocket-menagerie',
  title: 'Pocket Menagerie',
  subtitle: 'Zero-Guilt Virtual Pet Sanctuary',
  description:
    'Hatch and raise adorable hybrid critters—forage clover treats, match daily mood cravings, master rhythm trick showcases for ribbons, and shape adult keepsake accessories with zero decay.',
  status: 'playable',
  accent: 'meadow',
  tags: ['Cravings & Foraging', 'Rhythm Tricks', 'Zero Guilt'],
  Artwork: PocketMenagerieArtwork,
  Component: PocketMenagerieGame,
  getCardMeta: getMenagerieCardMeta,
};
