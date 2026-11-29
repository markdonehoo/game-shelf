import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import { CRYPTOGRAM_QUOTES } from './engine';
import type { CryptogramPersistedState, QuotePackId } from './types';

const STORAGE_KEY = 'cryptogram-postcards-state';

const VALID_PACKS: readonly QuotePackId[] = [
  'all',
  'american-history',
  'classic-literature',
  'wit-wisdom',
];

export function loadCryptogramState(): CryptogramPersistedState {
  const raw = readStorage<Partial<CryptogramPersistedState>>(STORAGE_KEY, {});
  const selectedPack: QuotePackId =
    raw.selectedPack && VALID_PACKS.includes(raw.selectedPack)
      ? raw.selectedPack
      : 'all';

  return {
    selectedPack,
    activeQuoteId: typeof raw.activeQuoteId === 'string' ? raw.activeQuoteId : null,
    autoAdvance: raw.autoAdvance !== undefined ? Boolean(raw.autoAdvance) : true,
    showFrequencies: Boolean(raw.showFrequencies),
    unlockedPostcards:
      raw.unlockedPostcards && typeof raw.unlockedPostcards === 'object'
        ? raw.unlockedPostcards
        : {},
    progressByQuote:
      raw.progressByQuote && typeof raw.progressByQuote === 'object'
        ? raw.progressByQuote
        : {},
  };
}

export function saveCryptogramState(state: CryptogramPersistedState): void {
  writeStorage(STORAGE_KEY, state);
}

export function getCryptogramCardMeta(): GameCardMeta | null {
  const state = loadCryptogramState();
  const collected = Object.keys(state.unlockedPostcards).length;
  const total = CRYPTOGRAM_QUOTES.length;

  if (collected > 0) {
    return {
      primary: `${collected} of ${total} Postcards Collected`,
      secondary:
        collected === total
          ? 'Complete Vintage Album! Flip through anytime'
          : `${total - collected} encrypted postcards ready to unlock`,
    };
  }

  return {
    primary: `${total} Vintage Postcard Ciphers`,
    secondary: 'American History, Classic Literature & Wit',
  };
}
