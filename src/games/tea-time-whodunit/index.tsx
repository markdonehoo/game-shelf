import type { GameDefinition } from '../../types/game';
import { TeaTimeWhodunitArtwork } from './artwork';
import { getWhodunitCardMeta } from './storage';
import { TeaTimeWhodunitGame } from './TeaTimeWhodunitGame';

export const teaTimeWhodunitGame: GameDefinition = {
  id: 'tea-time-whodunit',
  title: 'Tea-Time Whodunit',
  subtitle: 'Cozy Logic Grid Mysteries',
  description:
    'Solve 36 charming British manor, garden tea, and vintage train mysteries using a touch-friendly deduction grid. Zero gore—just stolen scones and clever clues.',
  status: 'playable',
  accent: 'plum',
  tags: ['36 Cases', '3×3 to 4×4+', 'Gentle Hints'],
  Artwork: TeaTimeWhodunitArtwork,
  Component: TeaTimeWhodunitGame,
  getCardMeta: getWhodunitCardMeta,
};
