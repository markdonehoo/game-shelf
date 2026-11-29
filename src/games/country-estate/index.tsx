import type { GameDefinition } from '../../types/game';
import { CountryEstateArtwork } from './artwork';
import { getCountryEstateCardMeta } from './storage';
import { CountryEstateGame } from './CountryEstateGame';

export const countryEstateGame: GameDefinition = {
  id: 'country-estate',
  title: 'The Country Estate',
  subtitle: 'Regency Choose-Your-Own-Adventure',
  description:
    'Spend a witty, Austen-inspired October weekend at Pemberton Hall across 48 branching scenes—befriend the Dowager, uncover a 1798 secret, and collect all 6 satisfying epilogues.',
  status: 'playable',
  accent: 'burgundy',
  tags: ['48 Scenes', '6 Endings', 'Weekend Journal'],
  Artwork: CountryEstateArtwork,
  Component: CountryEstateGame,
  getCardMeta: getCountryEstateCardMeta,
};
