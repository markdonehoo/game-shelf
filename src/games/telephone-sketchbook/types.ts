export type ChainRoundLength = 4 | 6;

export type ChainStepKind = 'prompt' | 'drawing' | 'guess';

export interface ChainStep {
  id: string;
  stepNumber: number; // 1..totalSteps
  kind: ChainStepKind;
  author: string;
  /** Phrase for 'prompt' or 'guess' steps */
  text?: string;
  /** Compressed JPEG data URL for 'drawing' steps */
  imageDataUrl?: string;
}

export interface SavedSketchbookAlbum {
  id: string;
  title: string;
  dateLabel: string;
  savedAt: number;
  players: string[];
  steps: ChainStep[];
}

export interface TelephoneSketchbookPersistedState {
  defaultPlayers: string[];
  defaultRounds: ChainRoundLength;
  savedAlbums: SavedSketchbookAlbum[];
}
