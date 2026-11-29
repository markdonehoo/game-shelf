export type SudokuDifficulty = 'gentle' | 'classic' | 'tricky' | 'expert';

export type InputMode = 'pen' | 'pencil';

export interface SudokuPuzzle {
  id: string;
  difficulty: SudokuDifficulty;
  number: number;
  clues: number;
  givens: string; // 81 chars ('0'-'9')
  solution: string; // 81 chars ('1'-'9')
  generated?: boolean;
}

export interface BoardSnapshot {
  values: number[]; // length 81, 0 = empty, 1..9 = placed
  notes: number[]; // length 81, 9-bit bitmask (bit d-1 => digit d)
}

export interface SudokuHint {
  cellIndex: number;
  digit: number;
  kind: 'mistake' | 'naked-single' | 'hidden-single-box' | 'hidden-single-row' | 'hidden-single-col' | 'deduction';
  title: string;
  explanation: string;
  highlightCells: number[]; // unit cells (row/col/box) to gently spotlight
  isFix?: boolean; // true when pointing out a wrong entry to clear/fix
}

export interface ActiveSudokuGame {
  puzzle: SudokuPuzzle;
  values: number[]; // 81 numbers
  notes: number[]; // 81 bitmasks (0..511)
  undoStack: BoardSnapshot[];
  isCompleted: boolean;
  hintsUsed: number;
  startedAt: number;
}

export interface SudokuPreferences {
  autoCleanNotes: boolean;
  highlightConflicts: boolean;
  lastDifficulty: SudokuDifficulty;
}

export interface SudokuStorageState {
  activeGame: ActiveSudokuGame | null;
  completedIds: string[];
  completedByDifficulty: Record<SudokuDifficulty, number>;
  nextSeedByDifficulty: Record<SudokuDifficulty, number>;
  preferences: SudokuPreferences;
}

export const DIFFICULTY_META: Record<
  SudokuDifficulty,
  {
    label: string;
    shortDesc: string;
    tagline: string;
  }
> = {
  gentle: {
    label: 'Gentle',
    shortDesc: 'Relaxed & breezy',
    tagline: 'Warm-up grids solved with calm scanning and clear singles.',
  },
  classic: {
    label: 'Classic',
    shortDesc: 'Balanced daily pace',
    tagline: 'Newspaper-style puzzles that reward steady row & box scanning.',
  },
  tricky: {
    label: 'Tricky',
    shortDesc: 'Notes shine here',
    tagline: 'Invites pencil marks, pointing pairs, and cozy deduction.',
  },
  expert: {
    label: 'Expert',
    shortDesc: 'Deep armchair logic',
    tagline: 'Rich, twisty grids crafted for patient pencil-mark thinkers.',
  },
};

export const DIFFICULTY_ORDER: SudokuDifficulty[] = [
  'gentle',
  'classic',
  'tricky',
  'expert',
];
