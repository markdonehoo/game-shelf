import puzzlesJson from './data/puzzles.json';
import type {
  CellMark,
  QuiltBoardProgress,
  QuiltHintResult,
  QuiltPuzzle,
  QuiltSize,
  QuiltThemeId,
} from './types';

export const ALL_QUILT_PUZZLES: readonly QuiltPuzzle[] =
  puzzlesJson as unknown as QuiltPuzzle[];

export function getQuiltPuzzleById(id: string): QuiltPuzzle | undefined {
  return ALL_QUILT_PUZZLES.find((p) => p.id === id);
}

export function getQuiltPuzzlesByTheme(theme: QuiltThemeId): QuiltPuzzle[] {
  return ALL_QUILT_PUZZLES.filter((p) => p.theme === theme);
}

export function getQuiltPuzzlesBySize(size: QuiltSize): QuiltPuzzle[] {
  return ALL_QUILT_PUZZLES.filter((p) => p.size === size);
}

export function createEmptyProgress(puzzle: QuiltPuzzle): QuiltBoardProgress {
  return {
    puzzleId: puzzle.id,
    cells: Array<CellMark>(puzzle.size * puzzle.size).fill(0),
    isCompleted: false,
    hintsUsed: 0,
  };
}

export function isSolutionFilled(
  puzzle: QuiltPuzzle,
  row: number,
  col: number
): boolean {
  return puzzle.colorGrid[row][col] !== '.';
}

export function computeRunsFromCells(line: readonly CellMark[]): number[] {
  const runs: number[] = [];
  let cur = 0;
  for (const cell of line) {
    if (cell === 1) {
      cur++;
    } else if (cur > 0) {
      runs.push(cur);
      cur = 0;
    }
  }
  if (cur > 0) runs.push(cur);
  return runs.length > 0 ? runs : [0];
}

export function runsEqual(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Returns a boolean array (same length as `clues`) indicating which clue
 * numbers in this row/column are currently satisfied (for auto-dimming/strikethrough).
 */
export function computeSatisfiedClues(
  line: readonly CellMark[],
  clues: readonly number[]
): { satisfied: boolean[]; lineComplete: boolean } {
  const actualRuns = computeRunsFromCells(line);
  const lineComplete = runsEqual(actualRuns, clues);

  if (lineComplete) {
    return {
      satisfied: clues.map(() => true),
      lineComplete: true,
    };
  }

  // Zero-clue line: satisfied if every cell is crossed out
  if (clues.length === 1 && clues[0] === 0) {
    const allCrossed = line.every((c) => c === 2);
    return { satisfied: [allCrossed], lineComplete: allCrossed };
  }

  const satisfied = clues.map(() => false);
  const n = line.length;

  // Match anchored runs from the left (stopping at first empty cell 0)
  let leftClueIdx = 0;
  let i = 0;
  while (i < n && leftClueIdx < clues.length) {
    if (line[i] === 0) break;
    if (line[i] === 2) {
      i++;
      continue;
    }
    let len = 0;
    while (i < n && line[i] === 1) {
      len++;
      i++;
    }
    // Must be cleanly bounded on the right by end-of-line or an X (not empty 0)
    const bounded = i === n || line[i] === 2;
    if (bounded && len === clues[leftClueIdx]) {
      satisfied[leftClueIdx] = true;
      leftClueIdx++;
    } else {
      break;
    }
  }

  // Match anchored runs from the right (stopping at first empty cell 0)
  let rightClueIdx = clues.length - 1;
  let j = n - 1;
  while (j >= 0 && rightClueIdx >= leftClueIdx) {
    if (line[j] === 0) break;
    if (line[j] === 2) {
      j--;
      continue;
    }
    let len = 0;
    while (j >= 0 && line[j] === 1) {
      len++;
      j--;
    }
    const bounded = j < 0 || line[j] === 2;
    if (bounded && len === clues[rightClueIdx]) {
      satisfied[rightClueIdx] = true;
      rightClueIdx--;
    } else {
      break;
    }
  }

  return { satisfied, lineComplete: false };
}

/**
 * Automatically fills remaining empty cells with X (2) on any row/column
 * whose filled cells completely satisfy its clues.
 */
export function applyAutoCrossLines(
  puzzle: QuiltPuzzle,
  cells: readonly CellMark[]
): CellMark[] {
  const n = puzzle.size;
  const next = [...cells];

  // Rows
  for (let r = 0; r < n; r++) {
    const rowSlice: CellMark[] = [];
    for (let c = 0; c < n; c++) rowSlice.push(next[r * n + c]);
    if (runsEqual(computeRunsFromCells(rowSlice), puzzle.rowClues[r])) {
      for (let c = 0; c < n; c++) {
        if (next[r * n + c] === 0) next[r * n + c] = 2;
      }
    }
  }

  // Columns
  for (let c = 0; c < n; c++) {
    const colSlice: CellMark[] = [];
    for (let r = 0; r < n; r++) colSlice.push(next[r * n + c]);
    if (runsEqual(computeRunsFromCells(colSlice), puzzle.colClues[c])) {
      for (let r = 0; r < n; r++) {
        if (next[r * n + c] === 0) next[r * n + c] = 2;
      }
    }
  }

  return next;
}

/**
 * Checks whether all filled cells exactly match the unique puzzle solution.
 */
export function isQuiltSolved(
  puzzle: QuiltPuzzle,
  cells: readonly CellMark[]
): boolean {
  const n = puzzle.size;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const shouldFill = isSolutionFilled(puzzle, r, c);
      const isFilled = cells[r * n + c] === 1;
      if (shouldFill !== isFilled) return false;
    }
  }
  return true;
}

/**
 * Returns indices of cells where the player's mark disagrees with the solution
 * (either Filled on a blank square, or Crossed on a filled square).
 */
export function findMistakeIndices(
  puzzle: QuiltPuzzle,
  cells: readonly CellMark[]
): number[] {
  const n = puzzle.size;
  const mistakes: number[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const idx = r * n + c;
      const mark = cells[idx];
      if (mark === 0) continue;
      const shouldFill = isSolutionFilled(puzzle, r, c);
      if ((mark === 1 && !shouldFill) || (mark === 2 && shouldFill)) {
        mistakes.push(idx);
      }
    }
  }
  return mistakes;
}

// Generate all valid bitmasks for a single line given its clues and current known cells
function validLineMasks(
  n: number,
  clues: readonly number[],
  line: readonly CellMark[]
): number[] {
  if (clues.length === 1 && clues[0] === 0) {
    return line.every((c) => c !== 1) ? [0] : [];
  }
  const results: number[] = [];
  const k = clues.length;
  const minSuffix = new Array<number>(k + 1).fill(0);
  for (let i = k - 1; i >= 0; i--) {
    minSuffix[i] = clues[i] + (i < k - 1 ? 1 + minSuffix[i + 1] : 0);
  }

  const place = (idx: number, start: number, mask: number) => {
    if (idx === k) {
      // Verify against known cells
      for (let pos = 0; pos < n; pos++) {
        const bit = (mask >> pos) & 1;
        if (line[pos] === 1 && bit === 0) return;
        if (line[pos] === 2 && bit === 1) return;
      }
      results.push(mask);
      return;
    }
    const len = clues[idx];
    const maxStart = n - minSuffix[idx];
    for (let s = start; s <= maxStart; s++) {
      let nextMask = mask;
      for (let b = 0; b < len; b++) {
        nextMask |= 1 << (s + b);
      }
      place(idx + 1, s + len + 1, nextMask);
    }
  };

  place(0, 0, 0);
  return results;
}

/**
 * Finds one logical next square to reveal for Gentle Hint.
 * Prioritizes fixing a mistake if one exists, then a forced stitch from row/col clues.
 */
export function computeQuiltHint(
  puzzle: QuiltPuzzle,
  cells: readonly CellMark[]
): QuiltHintResult | null {
  const n = puzzle.size;

  // 1. Check for any mistake first
  const mistakes = findMistakeIndices(puzzle, cells);
  if (mistakes.length > 0) {
    const idx = mistakes[0];
    const r = Math.floor(idx / n);
    const c = idx % n;
    const shouldFill = isSolutionFilled(puzzle, r, c);
    return {
      row: r,
      col: c,
      action: shouldFill ? 'fill' : 'cross',
      message: `Fixed a small slip at Row ${r + 1}, Column ${c + 1}!`,
    };
  }

  // 2. Look for a forced Fill in any row
  for (let r = 0; r < n; r++) {
    const line: CellMark[] = [];
    for (let c = 0; c < n; c++) line.push(cells[r * n + c]);
    const opts = validLineMasks(n, puzzle.rowClues[r], line);
    if (opts.length > 0) {
      let forcedOne = (1 << n) - 1;
      for (const m of opts) forcedOne &= m;
      for (let c = 0; c < n; c++) {
        if (line[c] === 0 && ((forcedOne >> c) & 1)) {
          return {
            row: r,
            col: c,
            action: 'fill',
            message: `Row ${r + 1}'s clue guarantees a stitch at Row ${r + 1}, Column ${c + 1}.`,
          };
        }
      }
    }
  }

  // 3. Look for a forced Fill in any column
  for (let c = 0; c < n; c++) {
    const line: CellMark[] = [];
    for (let r = 0; r < n; r++) line.push(cells[r * n + c]);
    const opts = validLineMasks(n, puzzle.colClues[c], line);
    if (opts.length > 0) {
      let forcedOne = (1 << n) - 1;
      for (const m of opts) forcedOne &= m;
      for (let r = 0; r < n; r++) {
        if (line[r] === 0 && ((forcedOne >> r) & 1)) {
          return {
            row: r,
            col: c,
            action: 'fill',
            message: `Column ${c + 1}'s clue guarantees a stitch at Row ${r + 1}, Column ${c + 1}.`,
          };
        }
      }
    }
  }

  // 4. Fallback: reveal one unrevealed filled square
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (isSolutionFilled(puzzle, r, c) && cells[r * n + c] !== 1) {
        return {
          row: r,
          col: c,
          action: 'fill',
          message: `Here's a helpful stitch at Row ${r + 1}, Column ${c + 1}!`,
        };
      }
    }
  }

  return null;
}
