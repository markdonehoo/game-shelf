export type QuotePackId =
  | 'all'
  | 'american-history'
  | 'classic-literature'
  | 'wit-wisdom';

export type SpecificQuotePackId = Exclude<QuotePackId, 'all'>;

export type PostcardTheme = 'airmail' | 'botanical' | 'maritime' | 'autumn';

export interface CryptogramQuote {
  id: string;
  pack: SpecificQuotePackId;
  quote: string;
  author: string;
  yearOrSource: string;
  postcardTheme: PostcardTheme;
}

export interface CipherTile {
  /** Linear index among alphabetic tiles (0..totalAlpha-1), or -1 for punctuation/spaces */
  alphaIndex: number;
  /** Original character (for punctuation/spaces) */
  rawChar: string;
  /** True plaintext uppercase letter (A-Z) if alphabetic */
  plainChar: string | null;
  /** Encrypted uppercase cipher letter (A-Z) if alphabetic */
  cipherChar: string | null;
}

export interface WordToken {
  wordIndex: number;
  tiles: CipherTile[];
}

export interface PreparedCryptogram {
  entry: CryptogramQuote;
  /** Maps uppercase plaintext letter -> uppercase cipher letter */
  encodeMap: Record<string, string>;
  /** Maps uppercase cipher letter -> uppercase plaintext letter */
  decodeMap: Record<string, string>;
  /** Word-grouped tokens preserving exact spacing & punctuation */
  words: WordToken[];
  /** Flat list of alphabetic tiles in reading order */
  alphaTiles: CipherTile[];
  /** Frequency of each cipher letter in this quote */
  cipherFrequencies: Record<string, number>;
  /** Distinct cipher letters appearing in this quote */
  distinctCipherLetters: string[];
}

export interface UnlockedPostcard {
  quoteId: string;
  solvedDateLabel: string; // e.g. "NOV 29, 2026"
  solvedAt: number;
  hintsUsed: number;
}

export interface SavedCryptogramProgress {
  /** Maps uppercase cipher letter -> player's guessed uppercase plaintext letter */
  guesses: Record<string, string>;
  /** Cipher letters revealed via Gentle Hint (locked & verified) */
  revealedCiphers: string[];
  hintsUsed: number;
  updatedAt: number;
}

export interface CryptogramPersistedState {
  selectedPack: QuotePackId;
  activeQuoteId: string | null;
  autoAdvance: boolean;
  showFrequencies: boolean;
  unlockedPostcards: Record<string, UnlockedPostcard>;
  progressByQuote: Record<string, SavedCryptogramProgress>;
}
