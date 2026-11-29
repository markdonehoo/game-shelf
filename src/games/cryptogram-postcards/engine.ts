import rawQuotes from './data/quotes.json';
import type {
  CipherTile,
  CryptogramQuote,
  PreparedCryptogram,
  QuotePackId,
  SpecificQuotePackId,
  WordToken,
} from './types';

export const CRYPTOGRAM_QUOTES: readonly CryptogramQuote[] =
  rawQuotes as CryptogramQuote[];

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export interface QuotePackMeta {
  id: QuotePackId;
  label: string;
  shortLabel: string;
  description: string;
  count: number;
}

export const QUOTE_PACKS: readonly QuotePackMeta[] = [
  {
    id: 'all',
    label: 'All Packs',
    shortLabel: 'All Packs',
    description: 'Every postcard quote mixed together for endless variety',
    count: CRYPTOGRAM_QUOTES.length,
  },
  {
    id: 'american-history',
    label: 'American History',
    shortLabel: 'American History',
    description: 'Adams, Lincoln, Douglass, Roosevelt, Twain, and trailblazers',
    count: CRYPTOGRAM_QUOTES.filter((q) => q.pack === 'american-history').length,
  },
  {
    id: 'classic-literature',
    label: 'Classic Literature',
    shortLabel: 'Classic Lit',
    description: 'Austen, Alcott, Dickens, Dickinson, Montgomery, and more',
    count: CRYPTOGRAM_QUOTES.filter((q) => q.pack === 'classic-literature').length,
  },
  {
    id: 'wit-wisdom',
    label: 'Wit & Wisdom',
    shortLabel: 'Wit & Wisdom',
    description: 'Timeless proverbs, cozy observations, and everyday charm',
    count: CRYPTOGRAM_QUOTES.filter((q) => q.pack === 'wit-wisdom').length,
  },
];

export const PACK_LABEL_MAP: Record<SpecificQuotePackId, string> = {
  'american-history': 'American History',
  'classic-literature': 'Classic Literature',
  'wit-wisdom': 'Wit & Wisdom',
};

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically generates a valid substitution cipher derangement for a quote ID
 * using Sattolo's algorithm — mathematically guaranteed that NO letter maps to itself.
 */
export function generateDerangementCipher(quoteId: string): {
  encodeMap: Record<string, string>;
  decodeMap: Record<string, string>;
} {
  const rand = mulberry32(hashString(`cryptogram-postcards:v1:${quoteId}`));
  const shuffled = [...ALPHABET];

  // Sattolo's shuffle guarantees shuffled[i] !== ALPHABET[i] for every i in 0..25
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * i);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const encodeMap: Record<string, string> = {};
  const decodeMap: Record<string, string> = {};
  for (let i = 0; i < ALPHABET.length; i++) {
    const plain = ALPHABET[i];
    const cipher = shuffled[i];
    encodeMap[plain] = cipher;
    decodeMap[cipher] = plain;
  }

  return { encodeMap, decodeMap };
}

export function prepareCryptogram(entry: CryptogramQuote): PreparedCryptogram {
  const { encodeMap, decodeMap } = generateDerangementCipher(entry.id);
  const rawWords = entry.quote.split(' ');
  const words: WordToken[] = [];
  const alphaTiles: CipherTile[] = [];
  const cipherFrequencies: Record<string, number> = {};

  let alphaCounter = 0;

  rawWords.forEach((wordStr, wordIndex) => {
    const tiles: CipherTile[] = [];
    for (const ch of wordStr) {
      const upper = ch.toUpperCase();
      if (upper >= 'A' && upper <= 'Z') {
        const cipherChar = encodeMap[upper];
        const tile: CipherTile = {
          alphaIndex: alphaCounter,
          rawChar: ch,
          plainChar: upper,
          cipherChar,
        };
        tiles.push(tile);
        alphaTiles.push(tile);
        cipherFrequencies[cipherChar] = (cipherFrequencies[cipherChar] || 0) + 1;
        alphaCounter++;
      } else {
        tiles.push({
          alphaIndex: -1,
          rawChar: ch,
          plainChar: null,
          cipherChar: null,
        });
      }
    }
    words.push({ wordIndex, tiles });
  });

  return {
    entry,
    encodeMap,
    decodeMap,
    words,
    alphaTiles,
    cipherFrequencies,
    distinctCipherLetters: Object.keys(cipherFrequencies),
  };
}

export function getQuotesForPack(pack: QuotePackId): CryptogramQuote[] {
  if (pack === 'all') return [...CRYPTOGRAM_QUOTES];
  return CRYPTOGRAM_QUOTES.filter((q) => q.pack === pack);
}

export function getQuoteById(id: string): CryptogramQuote | undefined {
  return CRYPTOGRAM_QUOTES.find((q) => q.id === id);
}

export function isPuzzleSolved(
  puzzle: PreparedCryptogram,
  guesses: Record<string, string>
): boolean {
  return puzzle.distinctCipherLetters.every(
    (cipher) => guesses[cipher] === puzzle.decodeMap[cipher]
  );
}

/**
 * Returns cipher letters that currently have an incorrect guess assigned.
 */
export function findIncorrectCiphers(
  puzzle: PreparedCryptogram,
  guesses: Record<string, string>
): string[] {
  const wrong: string[] = [];
  for (const cipher of puzzle.distinctCipherLetters) {
    const guessed = guesses[cipher];
    if (guessed && guessed !== puzzle.decodeMap[cipher]) {
      wrong.push(cipher);
    }
  }
  return wrong;
}

/**
 * Finds the next empty alphabetic tile index after `fromAlphaIndex`, wrapping around.
 */
export function findNextEmptyTileIndex(
  puzzle: PreparedCryptogram,
  guesses: Record<string, string>,
  fromAlphaIndex: number
): number | null {
  const total = puzzle.alphaTiles.length;
  if (total === 0) return null;

  for (let offset = 1; offset <= total; offset++) {
    const idx = (fromAlphaIndex + offset) % total;
    const cipher = puzzle.alphaTiles[idx]?.cipherChar;
    if (cipher && !guesses[cipher]) {
      return idx;
    }
  }

  return null;
}

/**
 * Picks a helpful cipher letter to reveal for the Gentle Hint tool.
 * Prefers the currently selected cipher if unguessed/wrong, otherwise highest-frequency unguessed letter.
 */
export function pickRevealCipher(
  puzzle: PreparedCryptogram,
  guesses: Record<string, string>,
  selectedCipher: string | null
): string | null {
  if (
    selectedCipher &&
    puzzle.decodeMap[selectedCipher] &&
    guesses[selectedCipher] !== puzzle.decodeMap[selectedCipher]
  ) {
    return selectedCipher;
  }

  const remaining = puzzle.distinctCipherLetters.filter(
    (cipher) => guesses[cipher] !== puzzle.decodeMap[cipher]
  );
  if (remaining.length === 0) return null;

  remaining.sort(
    (a, b) => (puzzle.cipherFrequencies[b] || 0) - (puzzle.cipherFrequencies[a] || 0)
  );
  return remaining[0];
}

export function formatPostmarkDate(date = new Date()): string {
  return date
    .toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    .toUpperCase();
}

export function getNextUnsolvedQuote(
  unlockedIds: ReadonlySet<string>,
  pack: QuotePackId,
  excludeId?: string
): CryptogramQuote | null {
  const packPool = getQuotesForPack(pack);
  const inPack = packPool.find(
    (q) => !unlockedIds.has(q.id) && q.id !== excludeId
  );
  if (inPack) return inPack;

  const anyPool = CRYPTOGRAM_QUOTES.find(
    (q) => !unlockedIds.has(q.id) && q.id !== excludeId
  );
  return anyPool ?? null;
}
