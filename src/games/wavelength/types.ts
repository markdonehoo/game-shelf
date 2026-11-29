export type WavelengthMode = 'coop' | 'freeplay';

export type ThemePackId =
  | 'all'
  | 'everyday-life'
  | 'food-drink'
  | 'movies-books'
  | 'history-eras';

export type SpecificPackId = Exclude<ThemePackId, 'all'>;

export interface SpectrumPrompt {
  id: string;
  pack: SpecificPackId;
  left: string;
  right: string;
}

export type GamePhase =
  | 'setup'
  | 'clue-giver'
  | 'privacy-curtain'
  | 'guesser'
  | 'reveal';

export type HitTier = 'bullseye' | 'close' | 'warm' | 'miss';

export interface RoundEvaluation {
  tier: HitTier;
  distance: number; // 0..100 absolute distance on spectrum scale
  keepsStreak: boolean;
  headline: string;
  freeplayHeadline: string;
  subline: string;
  freeplaySubline: string;
}

export interface RoundSummary {
  roundNumber: number;
  prompt: SpectrumPrompt;
  clue: string;
  target: number; // 0..100
  guess: number; // 0..100
  tier: HitTier;
}

export interface WavelengthCoopStats {
  currentStreak: number;
  bestStreak: number;
  totalRounds: number;
  totalHits: number;
  bullseyes: number;
}

export interface WavelengthPersistedState {
  mode: WavelengthMode;
  pack: ThemePackId;
  seenPromptIds: string[];
  stats: WavelengthCoopStats;
}
