import rawPuzzles from './data/puzzles.json';
import type {
  CellCoord,
  CrosswordClue,
  CrosswordDirection,
  CrosswordThemeId,
  MiniCrosswordPuzzle,
  SpecificCrosswordThemeId,
} from './types';

export const MINI_CROSSWORDS: readonly MiniCrosswordPuzzle[] =
  rawPuzzles as MiniCrosswordPuzzle[];

export interface CrosswordThemeMeta {
  id: CrosswordThemeId;
  label: string;
  shortLabel: string;
  description: string;
  count: number;
}

export const CROSSWORD_THEMES: readonly CrosswordThemeMeta[] = [
  {
    id: 'all',
    label: 'All Themes',
    shortLabel: 'All (36)',
    description: 'Every 5×5 Quick Cup and 7×7 Afternoon mini together',
    count: MINI_CROSSWORDS.length,
  },
  {
    id: 'us-history',
    label: 'US History',
    shortLabel: 'US History',
    description: 'Founding milestones, landmarks, and American tales',
    count: MINI_CROSSWORDS.filter((p) => p.theme === 'us-history').length,
  },
  {
    id: 'classic-lit',
    label: 'Classic Literature & British Culture',
    shortLabel: 'Classic Lit & Tea',
    description: 'Beloved authors, country manors, tea, and timeless books',
    count: MINI_CROSSWORDS.filter((p) => p.theme === 'classic-lit').length,
  },
  {
    id: 'everyday',
    label: 'Everyday Wordplay',
    shortLabel: 'Everyday Wordplay',
    description: 'Cozy seasonal favorites, baking, nature, and warm wit',
    count: MINI_CROSSWORDS.filter((p) => p.theme === 'everyday').length,
  },
];

export const THEME_LABEL_MAP: Record<SpecificCrosswordThemeId, string> = {
  'us-history': 'US History',
  'classic-lit': 'Classic Lit & British Culture',
  everyday: 'Everyday Wordplay',
};

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function getPuzzleById(id: string): MiniCrosswordPuzzle | undefined {
  return MINI_CROSSWORDS.find((p) => p.id === id);
}

export function getPuzzlesByTheme(theme: CrosswordThemeId): MiniCrosswordPuzzle[] {
  if (theme === 'all') return [...MINI_CROSSWORDS];
  return MINI_CROSSWORDS.filter((p) => p.theme === theme);
}

/**
 * Returns a map of "r,c" -> clue number for rendering top-left cell numbers cleanly.
 */
export function buildCellNumberMap(
  puzzle: MiniCrosswordPuzzle
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const clue of [...puzzle.across, ...puzzle.down]) {
    map[cellKey(clue.row, clue.col)] = clue.number;
  }
  return map;
}

export function getClueCells(
  clue: CrosswordClue,
  direction: CrosswordDirection
): CellCoord[] {
  const cells: CellCoord[] = [];
  for (let i = 0; i < clue.length; i++) {
    cells.push({
      row: direction === 'across' ? clue.row : clue.row + i,
      col: direction === 'across' ? clue.col + i : clue.col,
    });
  }
  return cells;
}

/**
 * Finds the clue containing (row, col) in the requested direction (if one exists).
 */
export function findClueForCell(
  puzzle: MiniCrosswordPuzzle,
  row: number,
  col: number,
  direction: CrosswordDirection
): CrosswordClue | null {
  const list = direction === 'across' ? puzzle.across : puzzle.down;
  for (const clue of list) {
    if (direction === 'across') {
      if (row === clue.row && col >= clue.col && col < clue.col + clue.length) {
        return clue;
      }
    } else {
      if (col === clue.col && row >= clue.row && row < clue.row + clue.length) {
        return clue;
      }
    }
  }
  return null;
}

export function getFirstWhiteCell(puzzle: MiniCrosswordPuzzle): CellCoord {
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (puzzle.grid[r][c] !== '#') return { row: r, col: c };
    }
  }
  return { row: 0, col: 0 };
}

/**
 * Checks whether every white cell matches the puzzle's solution grid.
 */
export function isCrosswordSolved(
  puzzle: MiniCrosswordPuzzle,
  letters: Record<string, string>
): boolean {
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      const target = puzzle.grid[r][c];
      if (target === '#') continue;
      if ((letters[cellKey(r, c)] ?? '').toUpperCase() !== target) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Advances cursor inside the active word after typing a letter, honoring autoSkipFilled.
 */
export function getNextCellAfterInput(
  _puzzle: MiniCrosswordPuzzle,
  activeClue: CrosswordClue,
  direction: CrosswordDirection,
  currentCell: CellCoord,
  letters: Record<string, string>,
  autoSkipFilled: boolean
): CellCoord {
  const cells = getClueCells(activeClue, direction);
  const idx = cells.findIndex(
    (c) => c.row === currentCell.row && c.col === currentCell.col
  );
  if (idx < 0) return currentCell;

  if (autoSkipFilled) {
    // Prefer next blank cell forward in this word
    for (let i = idx + 1; i < cells.length; i++) {
      if (!letters[cellKey(cells[i].row, cells[i].col)]) {
        return cells[i];
      }
    }
    // Wrap inside this word to any remaining blank cell
    for (let i = 0; i < idx; i++) {
      if (!letters[cellKey(cells[i].row, cells[i].col)]) {
        return cells[i];
      }
    }
  }

  // Otherwise step to immediate next cell in word if available
  if (idx + 1 < cells.length) {
    return cells[idx + 1];
  }
  return currentCell;
}

/**
 * Steps backward within the active word on Backspace when current cell is empty.
 */
export function getPrevCellInWord(
  activeClue: CrosswordClue,
  direction: CrosswordDirection,
  currentCell: CellCoord
): CellCoord {
  const cells = getClueCells(activeClue, direction);
  const idx = cells.findIndex(
    (c) => c.row === currentCell.row && c.col === currentCell.col
  );
  if (idx > 0) return cells[idx - 1];
  return currentCell;
}

/**
 * Returns the next or previous clue in unified reading order (all Across, then all Down).
 */
export function stepToAdjacentClue(
  puzzle: MiniCrosswordPuzzle,
  currentClue: CrosswordClue | null,
  direction: CrosswordDirection,
  delta: 1 | -1
): { clue: CrosswordClue; direction: CrosswordDirection } {
  const combined: Array<{ clue: CrosswordClue; direction: CrosswordDirection }> = [
    ...puzzle.across.map((clue) => ({ clue, direction: 'across' as const })),
    ...puzzle.down.map((clue) => ({ clue, direction: 'down' as const })),
  ];

  const idx = currentClue
    ? combined.findIndex(
        (item) =>
          item.direction === direction && item.clue.number === currentClue.number
      )
    : 0;

  const nextIdx = (idx + delta + combined.length) % combined.length;
  return combined[nextIdx];
}

/**
 * Finds the next unsolved puzzle (preferring the currently selected theme).
 */
export function getNextUnsolvedPuzzle(
  completedIds: ReadonlySet<string>,
  theme: CrosswordThemeId,
  excludeId?: string
): MiniCrosswordPuzzle | null {
  const inTheme = getPuzzlesByTheme(theme).find(
    (p) => !completedIds.has(p.id) && p.id !== excludeId
  );
  if (inTheme) return inTheme;

  return (
    MINI_CROSSWORDS.find((p) => !completedIds.has(p.id) && p.id !== excludeId) ??
    null
  );
}
