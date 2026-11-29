import type { GameDefinition } from '../../types/game';
import { FoldingStoryArtwork } from './artwork';
import { getFoldingStoryCardMeta } from './storage';
import { FoldingStoryGame } from './FoldingStoryGame';

export const foldingStoryGame: GameDefinition = {
  id: 'folding-story',
  title: 'Folding Story',
  subtitle: 'Pass-the-Surface Storytelling',
  description:
    'Inspired by classic folded-paper stories: see only the latest line, add a twist, fold it away, and unfold your hilarious family tale onto a storybook page.',
  status: 'playable',
  accent: 'sepia',
  tags: ['Pass & Play', '48 Prompts', 'Storybook Archive'],
  Artwork: FoldingStoryArtwork,
  Component: FoldingStoryGame,
  getCardMeta: getFoldingStoryCardMeta,
};
