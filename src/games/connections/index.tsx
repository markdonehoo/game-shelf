import type { GameDefinition } from '../../types/game';
import { ConnectionsArtwork } from './artwork';
import { getConnectionsCardMeta } from './storage';
import { ConnectionsGame } from './ConnectionsGame';

export const connectionsGame: GameDefinition = {
  id: 'connections',
  title: 'Connections',
  subtitle: 'Offline 4×4 Word Grouping',
  description:
    'Sort 16 words into 4 clever categories across 44 curated boards in US History, Classic Literature & British Culture, Everyday Wordplay, and Mixed Grab Bag.',
  status: 'playable',
  accent: 'orchid',
  tags: ['44 Boards', '4 Themed Packs', 'Relaxed & Classic'],
  Artwork: ConnectionsArtwork,
  Component: ConnectionsGame,
  getCardMeta: getConnectionsCardMeta,
};
