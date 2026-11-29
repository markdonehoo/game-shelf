import type { GameDefinition } from '../../types/game';
import { CryptogramPostcardsArtwork } from './artwork';
import { getCryptogramCardMeta } from './storage';
import { CryptogramPostcardsGame } from './CryptogramPostcardsGame';

export const cryptogramPostcardsGame: GameDefinition = {
  id: 'cryptogram-postcards',
  title: 'Cryptogram Postcards',
  subtitle: 'Cipher Puzzles & Vintage Album',
  description:
    'Decode 66 timeless quotes from American History, Classic Literature, and Wit & Wisdom to unlock stamped vintage postcards for your personal album.',
  status: 'playable',
  accent: 'terracotta',
  tags: ['66 Postcards', 'Touch & Keyboard', 'Collectible Album'],
  Artwork: CryptogramPostcardsArtwork,
  Component: CryptogramPostcardsGame,
  getCardMeta: getCryptogramCardMeta,
};
