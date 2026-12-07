import type { GameDefinition } from '../../types/game';
import { PackingForTheTripArtwork } from './artwork';
import { getPackingCardMeta } from './storage';
import { PackingForTheTripGame } from './PackingForTheTripGame';

export const packingForTheTripGame: GameDefinition = {
  id: 'packing-for-the-trip',
  title: 'Packing for the Trip',
  subtitle: 'Cozy Rule-Deduction & Wordplay',
  description:
    'Figure out the secret rule for what fits inside the steamer trunk—from classic Green Glass Door spelling twists to colors, pockets, and kitchen treasures across 1,000+ offline objects.',
  status: 'playable',
  accent: 'saddle',
  tags: ['27 Secret Rules', 'Spelling & Qualities', 'Green Glass Door'],
  Artwork: PackingForTheTripArtwork,
  Component: PackingForTheTripGame,
  getCardMeta: getPackingCardMeta,
};
