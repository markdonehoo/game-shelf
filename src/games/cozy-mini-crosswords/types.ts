export type CrosswordThemeId = 'all' | 'us-history' | 'classic-lit' | 'everyday';
export type SpecificCrosswordThemeId = Exclude<CrosswordThemeId, 'all'>;

export type CrosswordDirection = 'across' | 'down';

export interface CrosswordClue {
  number: number;
  row: number;
  col: number;
  length: number;
  answer: string;
  clue: string;
}

export interface MiniCrosswordPuzzle {
  id: string;
  puzzleNumber: number;
  title: string;
  theme: SpecificCrosswordThemeId;
  size: 5 | 7;
  sizeLabel: string;
  /** Rows of uppercase letters and '#' for black squares */
  grid: string[];
  across: CrosswordClue[];
  down: CrosswordClue[];
}

export interface CellCoord {
  row: number;
  col: number;
}

export interface SavedCrosswordProgress {
  /** Keyed by "r,c" -> uppercase letter A-Z */
  letters: Record<string, string>;
  /** Keys "r,c" revealed via Reveal Letter helper */
  revealedCells: string[];
  completed: boolean;
  completedAt?: number;
  updatedAt: number;
}

export interface CrosswordPersistedState {
  selectedTheme: CrosswordThemeId;
  activePuzzleId: string | null;
  autoSkipFilled: boolean;
  progressByPuzzle: Record<string, SavedCrosswordProgress>;
}
