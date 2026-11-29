export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type SolitaireVariant =
  | 'klondike-1'
  | 'klondike-3'
  | 'spider-1'
  | 'spider-2'
  | 'spider-4';

export interface PlayingCard {
  id: string;
  suit: Suit;
  rank: number; // 1 (Ace) .. 13 (King)
  faceUp: boolean;
}

export interface SolitaireGameState {
  variant: SolitaireVariant;
  dealIndex: number; // 1-based deal number (deterministic for Replay Current Deal)
  seed: number;
  stock: PlayingCard[];
  waste: PlayingCard[];
  /** Klondike: 4 piles [0..3]; Spider: completed K->A runs (up to 8) */
  foundations: PlayingCard[][];
  /** Klondike: 7 columns; Spider: 10 columns */
  tableau: PlayingCard[][];
  moves: number;
  won: boolean;
}

export interface MoveSource {
  pile: 'waste' | 'tableau';
  colIndex?: number;
  cardIndex?: number;
}

export interface MoveDestination {
  pile: 'foundation' | 'tableau';
  index: number;
}

export interface SolitaireHint {
  source: MoveSource | { pile: 'stock' };
  destination?: MoveDestination;
  message: string;
}

export type SolitaireWinsByVariant = Record<SolitaireVariant, number>;

export interface SolitairePersistedState {
  activeVariant: SolitaireVariant;
  fourColorDeck: boolean;
  dealCounters: Record<SolitaireVariant, number>;
  wins: SolitaireWinsByVariant;
  activeGame: SolitaireGameState | null;
}
