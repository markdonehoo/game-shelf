import type { GameDefinition } from '../../types/game';
import { CozySudokuArtwork } from './artwork';
import { getSudokuCardMeta } from './storage';
import { CozySudokuGame } from './CozySudokuGame';

export const cozySudokuGame: GameDefinition = {
  id: 'cozy-sudoku',
  title: 'Cozy Sudoku',
  subtitle: 'Calm 9×9 Logic & Pencil Notes',
  description:
    'Unwind with verified Gentle-to-Expert Sudokus featuring a best-in-class 3×3 pencil-notes grid, unmistakable Pen & Pencil modes, smart digit highlighting, and gentle logical hints.',
  status: 'playable',
  accent: 'indigo',
  tags: ['4 Difficulties', '3×3 Notes', 'Gentle Hints'],
  Artwork: CozySudokuArtwork,
  Component: CozySudokuGame,
  getCardMeta: getSudokuCardMeta,
};
