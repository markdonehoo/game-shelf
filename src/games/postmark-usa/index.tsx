import type { GameDefinition } from '../../types/game';
import { PostmarkUsaArtwork } from './artwork';
import { getPostmarkCardMeta } from './storage';
import { PostmarkUsaGame } from './PostmarkUsaGame';

export const postmarkUsaGame: GameDefinition = {
  id: 'postmark-usa',
  title: 'Postmark USA',
  subtitle: 'Offline US Map & Landmarks',
  description:
    'Identify all 50 states—plus iconic National Parks and historic sites—from progressive clues on an interactive offline US map to stamp your Travel Passport.',
  status: 'playable',
  accent: 'pine',
  tags: ['50 States + Parks', 'Compass Hints', 'Travel Passport'],
  Artwork: PostmarkUsaArtwork,
  Component: PostmarkUsaGame,
  getCardMeta: getPostmarkCardMeta,
};
