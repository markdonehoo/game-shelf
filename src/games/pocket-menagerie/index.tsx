import type { GameDefinition } from '../../types/game';
import { PocketMenagerieArtwork } from './artwork';
import { getMenagerieCardMeta } from './storage';
import { PocketMenagerieGame } from './PocketMenagerieGame';

export const pocketMenagerieGame: GameDefinition = {
  id: 'pocket-menagerie',
  title: 'Pocket Menagerie',
  subtitle: 'Zero-Guilt Virtual Pet Sanctuary',
  description:
    'Hatch and care for up to 3 adorable hybrid critters—Monkey-Ducks, Kitty-Saurs, Sheep-Aroos, and Pony-Foxes—with cozy coat patterns, playful mini-games, learnable tricks, and zero decay.',
  status: 'playable',
  accent: 'meadow',
  tags: ['4 Hybrids', '5 Patterns & Tricks', 'Zero Guilt'],
  Artwork: PocketMenagerieArtwork,
  Component: PocketMenagerieGame,
  getCardMeta: getMenagerieCardMeta,
};
