import type { GameDefinition } from '../../types/game';
import { CrossroadsArtwork } from './artwork';
import { getCrossroadsCardMeta } from './storage';
import { CrossroadsGame } from './CrossroadsGame';

export const crossroadsOfHistoryGame: GameDefinition = {
  id: 'crossroads-of-history',
  title: 'Crossroads of History',
  subtitle: 'US History Branching Adventures',
  description:
    'Journey through 1776 Philadelphia, the 1869 Transcontinental Express, and the 1893 Chicago World’s Fair—with expandable Real History Notes, a Historical Journal, and 12 endings.',
  status: 'playable',
  accent: 'bronze',
  tags: ['3 Historic Eras', '12 Endings', 'Real History Notes'],
  Artwork: CrossroadsArtwork,
  Component: CrossroadsGame,
  getCardMeta: getCrossroadsCardMeta,
};
