import type { ComponentType } from 'react';

export type GameStatus = 'playable' | 'coming-soon';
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
  Artwork: ComponentType<{ className?: string }>;
  Component?: ComponentType<GameViewProps>;
  getCardMeta?: () => GameCardMeta | null;
}
