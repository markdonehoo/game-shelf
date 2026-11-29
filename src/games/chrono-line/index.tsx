import type { GameDefinition } from '../../types/game';
import { ChronoLineArtwork } from './artwork';
import { getChronoLineCardMeta } from './storage';
import { ChronoLineGame } from './ChronoLineGame';

export const chronoLineGame: GameDefinition = {
  id: 'chrono-line-us-history',
  title: 'Chrono-Line: US History',
  subtitle: 'Historical Card Sorting',
  description:
    'Place 160 American milestones—from National Parks and classic novels to moonshots—into their true chronological order, solo or debating together.',
  status: 'playable',
  accent: 'navy',
  tags: ['160 Events', 'Solo & Co-Op', 'Tap or Drag'],
  Artwork: ChronoLineArtwork,
  Component: ChronoLineGame,
  getCardMeta: getChronoLineCardMeta,
};
