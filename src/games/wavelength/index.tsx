import type { GameDefinition } from '../../types/game';
import { WavelengthArtwork } from './artwork';
import { getWavelengthCardMeta } from './storage';
import { WavelengthGame } from './WavelengthGame';

export const wavelengthGame: GameDefinition = {
  id: 'wavelength',
  title: 'Wavelength',
  subtitle: 'Co-Op Pass-the-Device Spectrum',
  description:
    'Read between the lines on a cozy wooden dial. Peek at the hidden wedge, give a clue, pass the Surface behind a privacy curtain, and tune in together.',
  status: 'playable',
  accent: 'teal',
  tags: ['Co-Op & Freeplay', 'Pass & Play', '140 Cards'],
  Artwork: WavelengthArtwork,
  Component: WavelengthGame,
  getCardMeta: getWavelengthCardMeta,
};
