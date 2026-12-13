import type { ComponentType } from 'react';

export type GameStatus = 'playable' | 'coming-soon';

export type ShelfCategoryId =
  | 'wordplay'
  | 'logic-cards'
  | 'stories-history'
  | 'cozy-sims'
  | 'party';

export type ShelfFilterTagId =
  | 'quick-5-min'
  | 'relaxing'
  | 'regency-lit'
  | 'us-history'
  | 'mystery-deduction'
  | 'collectibles'
  | 'pass-and-play';
export type GameAccent =
  | 'amber'
  | 'teal'
  | 'navy'
  | 'plum'
  | 'terracotta'
  | 'pine'
  | 'sepia'
  | 'slate'
  | 'coral'
  | 'emerald'
  | 'indigo'
  | 'orchid'
  | 'meadow'
  | 'crimson'
  | 'burgundy'
  | 'bronze'
  | 'walnut'
  | 'sage'
  | 'cobalt'
  | 'saddle'
  | 'wedgwood';

export interface GameViewProps {
  onBackToShelf: () => void;
}

export interface GameCardMeta {
  primary: string;
  secondary?: string;
}

export interface GameDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  status: GameStatus;
  accent: GameAccent;
  tags: string[];
  category?: ShelfCategoryId;
  filterTags?: ShelfFilterTagId[];
  Artwork: ComponentType<{ className?: string }>;
  Component?: ComponentType<GameViewProps>;
  getCardMeta?: () => GameCardMeta | null;
}
