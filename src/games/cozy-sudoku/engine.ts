import puzzlesJson from './data/puzzles.json';
import type {
  ActiveSudokuGame,
  SudokuDifficulty,
  SudokuHint,
  SudokuPuzzle,
} from './types';

export const BUNDLED_PUZZLES: readonly SudokuPuzzle[] =
  puzzlesJson as SudokuPuzzle[];

const ALL_CANDS = 0x1ff; // bits 0..8 for digits 1..9

// Precomputed 9x9 unit tables
export const ROW_OF: readonly number[] = Array.from({ length: 81 }, (_, i) =>
  Math.floor(i / 9)
);
export const COL_OF: readonly number[] = Array.from(
  { length: 81 },
  (_, i) => i % 9
);
export const BOX_OF: readonly number[] = Array.from(
  { length: 81 },
  (_, i) => Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3)
);

export const ROWS: readonly (readonly number[])[] = Array.from(
  { length: 9 },
  (_, r) => Array.from({ length: 9 }, (_, c) => r * 9 + c)
);
export const COLS: readonly (readonly number[])[] = Array.from(
  { length: 9 },
  (_, c) => Array.from({ length: 9 }, (_, r) => r * 9 + c)
);
export const BOXES: readonly (readonly number[])[] = Array.from(
  { length: 9 },
  (_, b) => {
    const br = Math.floor(b / 3) * 3;
    const bc = (b % 3) * 3;
    const cells: number[] = [];
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        cells.push((br + dr) * 9 + (bc + dc));
      }
    }
    return cells;
  }
);

export const PEERS: readonly (readonly number[])[] = Array.from(
  { length: 81 },
  (_, i) => {
    const set = new Set<number>([
      ...ROWS[ROW_OF[i]],
      ...COLS[COL_OF[i]],
      ...BOXES[BOX_OF[i]],
    ]);
    set.delete(i);
    return Array.from(set);
  }
);

export function digitBit(digit: number): number {
  return 1 << (digit - 1);
}

export function hasNote(mask: number, digit: number): boolean {
  return (mask & digitBit(digit)) !== 0;
}

export function toggleNoteBit(mask: number, digit: number): number {
  return mask ^ digitBit(digit);
}

export function bitCount(mask: number): number {
  let n = mask;
  let c = 0;
  while (n) {
    n &= n - 1;
    c++;
  }
  return c;
}

export function lowestDigit(mask: number): number {
  let d = 1;
  let m = mask;
  while ((m & 1) === 0) {
    m >>= 1;
    d++;
  }
  return d;
}

export function maskToDigits(mask: number): number[] {
  const digits: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (mask & digitBit(d)) digits.push(d);
  }
  return digits;
}

export function parseGridString(str: string): number[] {
  return str.split('').map((ch) => Number(ch) || 0);
}

export function getPuzzlesByDifficulty(
  difficulty: SudokuDifficulty
): SudokuPuzzle[] {
  return BUNDLED_PUZZLES.filter((p) => p.difficulty === difficulty);
}

export function createActiveGame(puzzle: SudokuPuzzle): ActiveSudokuGame {
  return {
    puzzle,
    values: parseGridString(puzzle.givens),
    notes: Array(81).fill(0),
    undoStack: [],
    isCompleted: false,
    hintsUsed: 0,
    startedAt: Date.now(),
  };
}

/**
 * Returns a boolean[81] map of cells that currently violate a Sudoku rule
 * (duplicate placed digit in the same row, column, or 3x3 box).
 */
export function computeRuleConflicts(values: readonly number[]): boolean[] {
  const conflicts = Array<boolean>(81).fill(false);

  const checkUnit = (unit: readonly number[]) => {
    const firstSeen = new Map<number, number>();
    for (const idx of unit) {
      const val = values[idx];
      if (val === 0) continue;
      const prev = firstSeen.get(val);
      if (prev !== undefined) {
        conflicts[prev] = true;
        conflicts[idx] = true;
      } else {
        firstSeen.set(val, idx);
      }
    }
  };

  for (const row of ROWS) checkUnit(row);
  for (const col of COLS) checkUnit(col);
  for (const box of BOXES) checkUnit(box);

  return conflicts;
}

/**
 * For each empty cell, returns a bitmask of digits already present in its peers
 * (useful for gently flagging conflicting pencil notes when Auto-Clean is OFF).
 */
export function computePeerUsedMasks(values: readonly number[]): number[] {
  const masks = Array<number>(81).fill(0);
  for (let i = 0; i < 81; i++) {
    const val = values[i];
    if (val !== 0) {
      const bit = digitBit(val);
      for (const peer of PEERS[i]) {
        masks[peer] |= bit;
      }
    }
  }
  return masks;
}

/**
 * Counts how many times each digit 1..9 is currently placed on the board.
 * Index 1..9 holds the count (index 0 unused).
 */
export function countPlacedDigits(values: readonly number[]): number[] {
  const counts = Array<number>(10).fill(0);
  for (const v of values) {
    if (v >= 1 && v <= 9) counts[v]++;
  }
  return counts;
}

/**
 * Removes `digit` from the pencil notes of every peer (same row, column, or 3x3 box).
 */
export function autoCleanPeerNotes(
  notes: readonly number[],
  cellIndex: number,
  digit: number
): number[] {
  const next = [...notes];
  const bit = digitBit(digit);
  next[cellIndex] = 0;
  for (const peer of PEERS[cellIndex]) {
    next[peer] &= ~bit;
  }
  return next;
}

/**
 * Checks whether the board is completely filled and matches the verified unique solution.
 */
export function isBoardSolved(
  values: readonly number[],
  solutionStr: string
): boolean {
  for (let i = 0; i < 81; i++) {
    if (values[i] !== Number(solutionStr[i])) return false;
  }
  return true;
}

function boxLabel(boxIndex: number): string {
  const rowNames = ['top', 'middle', 'bottom'];
  const colNames = ['left', 'center', 'right'];
  const r = Math.floor(boxIndex / 3);
  const c = boxIndex % 3;
  if (r === 1 && c === 1) return 'center';
  return `${rowNames[r]}-${colNames[c]}`;
}

/**
 * Computes a warm, human-readable "Gentle Hint" for the current board state.
 * Explains *why* a specific cell is solvable before offering to fill it.
 */
export function computeGentleHint(
  values: readonly number[],
  givensStr: string,
  solutionStr: string
): SudokuHint | null {
  const solution = parseGridString(solutionStr);
  const givens = parseGridString(givensStr);

  // 1. Check if the player has any misplaced digit that disagrees with the unique solution
  for (let i = 0; i < 81; i++) {
    if (givens[i] === 0 && values[i] !== 0 && values[i] !== solution[i]) {
      const r = ROW_OF[i] + 1;
      const c = COL_OF[i] + 1;
      return {
        cellIndex: i,
        digit: solution[i],
        kind: 'mistake',
        isFix: true,
        title: `Double-check Row ${r}, Column ${c}`,
        explanation: `The ${values[i]} in Row ${r}, Column ${c} doesn't fit with the rest of the puzzle. Try clearing it—or tap below to fix it.`,
        highlightCells: [i],
      };
    }
  }

  // Compute legal candidates for every empty cell from currently placed numbers
  const peerMasks = computePeerUsedMasks(values);
  const cands = Array<number>(81).fill(0);
  let emptyCount = 0;
  for (let i = 0; i < 81; i++) {
    if (values[i] === 0) {
      cands[i] = ALL_CANDS & ~peerMasks[i];
      emptyCount++;
    }
  }
  if (emptyCount === 0) return null;

  // 2. Naked Single (only one legal candidate left for a cell)
  for (let i = 0; i < 81; i++) {
    if (values[i] === 0 && bitCount(cands[i]) === 1) {
      const d = lowestDigit(cands[i]);
      const r = ROW_OF[i] + 1;
      const c = COL_OF[i] + 1;
      return {
        cellIndex: i,
        digit: d,
        kind: 'naked-single',
        title: 'Last possible number',
        explanation: `Only one number can go in Row ${r}, Column ${c} — all eight other digits already appear in its row, column, or 3×3 box.`,
        highlightCells: [...PEERS[i], i],
      };
    }
  }

  // 3. Hidden Single in a 3x3 Box (often easiest to spot visually!)
  for (let b = 0; b < 9; b++) {
    const box = BOXES[b];
    for (let d = 1; d <= 9; d++) {
      const bit = digitBit(d);
      let spot = -1;
      let count = 0;
      for (const cell of box) {
        if (values[cell] === 0 && (cands[cell] & bit)) {
          spot = cell;
          count++;
        }
      }
      if (count === 1 && spot !== -1) {
        return {
          cellIndex: spot,
          digit: d,
          kind: 'hidden-single-box',
          title: 'Only spot in this 3×3 box',
          explanation: `In the ${boxLabel(b)} 3×3 box, there is only one cell where ${d} can go without clashing with another row or column.`,
          highlightCells: [...box],
        };
      }
    }
  }

  // 4. Hidden Single in a Row
  for (let r = 0; r < 9; r++) {
    const row = ROWS[r];
    for (let d = 1; d <= 9; d++) {
      const bit = digitBit(d);
      let spot = -1;
      let count = 0;
      for (const cell of row) {
        if (values[cell] === 0 && (cands[cell] & bit)) {
          spot = cell;
          count++;
        }
      }
      if (count === 1 && spot !== -1) {
        return {
          cellIndex: spot,
          digit: d,
          kind: 'hidden-single-row',
          title: `Only spot in Row ${r + 1}`,
          explanation: `Looking across Row ${r + 1}, every other open cell is blocked for ${d} — leaving just one valid home.`,
          highlightCells: [...row],
        };
      }
    }
  }

  // 5. Hidden Single in a Column
  for (let c = 0; c < 9; c++) {
    const col = COLS[c];
    for (let d = 1; d <= 9; d++) {
      const bit = digitBit(d);
      let spot = -1;
      let count = 0;
      for (const cell of col) {
        if (values[cell] === 0 && (cands[cell] & bit)) {
          spot = cell;
          count++;
        }
      }
      if (count === 1 && spot !== -1) {
        return {
          cellIndex: spot,
          digit: d,
          kind: 'hidden-single-col',
          title: `Only spot in Column ${c + 1}`,
          explanation: `Looking down Column ${c + 1}, every other open square already sees a ${d} in its row or box.`,
          highlightCells: [...col],
        };
      }
    }
  }

  // 6. Advanced board (Tricky/Expert step): pick empty cell with fewest legal candidates
  let bestCell = -1;
  let bestCount = 10;
  for (let i = 0; i < 81; i++) {
    if (values[i] === 0) {
      const cnt = bitCount(cands[i]);
      if (cnt > 0 && cnt < bestCount) {
        bestCount = cnt;
        bestCell = i;
      }
    }
  }
  if (bestCell === -1) return null;

  const r = ROW_OF[bestCell] + 1;
  const c = COL_OF[bestCell] + 1;
  const candidateList = maskToDigits(cands[bestCell]);

  return {
    cellIndex: bestCell,
    digit: solution[bestCell],
    kind: 'deduction',
    title: `Key square at Row ${r}, Column ${c}`,
    explanation: `This is a deeper logic step! Row ${r}, Column ${c} is narrowed down to just ${candidateList.join(' or ')} — pencil-marking its peers reveals the right fit, or tap below to place it.`,
    highlightCells: [...BOXES[BOX_OF[bestCell]]],
  };
}

// ---------- On-demand deterministic puzzle generator (unlimited offline play) ----------

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArr<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateSolvedBoard(rng: () => number): number[] {
  const grid = Array<number>(81).fill(0);
  const rowM = Array<number>(9).fill(0);
  const colM = Array<number>(9).fill(0);
  const boxM = Array<number>(9).fill(0);

  const fill = (pos: number): boolean => {
    if (pos === 81) return true;
    const r = ROW_OF[pos];
    const c = COL_OF[pos];
    const b = BOX_OF[pos];
    const avail = ALL_CANDS & ~(rowM[r] | colM[c] | boxM[b]);
    if (!avail) return false;
    for (const d of shuffleArr(maskToDigits(avail), rng)) {
      const bit = digitBit(d);
      grid[pos] = d;
      rowM[r] |= bit;
      colM[c] |= bit;
      boxM[b] |= bit;
      if (fill(pos + 1)) return true;
      grid[pos] = 0;
      rowM[r] &= ~bit;
      colM[c] &= ~bit;
      boxM[b] &= ~bit;
    }
    return false;
  };

  fill(0);
  return grid;
}

function countSolutions(grid: readonly number[], limit = 2): number {
  const board = [...grid];
  const rowM = Array<number>(9).fill(0);
  const colM = Array<number>(9).fill(0);
  const boxM = Array<number>(9).fill(0);

  for (let i = 0; i < 81; i++) {
    const d = board[i];
    if (d !== 0) {
      const bit = digitBit(d);
      const r = ROW_OF[i];
      const c = COL_OF[i];
      const b = BOX_OF[i];
      if ((rowM[r] | colM[c] | boxM[b]) & bit) return 0;
      rowM[r] |= bit;
      colM[c] |= bit;
      boxM[b] |= bit;
    }
  }

  let count = 0;
  const search = () => {
    if (count >= limit) return;
    let bestIdx = -1;
    let bestAvail = 0;
    let bestCnt = 10;
    for (let i = 0; i < 81; i++) {
      if (board[i] === 0) {
        const avail =
          ALL_CANDS & ~(rowM[ROW_OF[i]] | colM[COL_OF[i]] | boxM[BOX_OF[i]]);
        if (avail === 0) return;
        const cnt = bitCount(avail);
        if (cnt < bestCnt) {
          bestCnt = cnt;
          bestIdx = i;
          bestAvail = avail;
          if (cnt === 1) break;
        }
      }
    }
    if (bestIdx === -1) {
      count++;
      return;
    }
    const r = ROW_OF[bestIdx];
    const c = COL_OF[bestIdx];
    const b = BOX_OF[bestIdx];
    let mask = bestAvail;
    while (mask) {
      const bit = mask & -mask;
      mask ^= bit;
      board[bestIdx] = lowestDigit(bit);
      rowM[r] |= bit;
      colM[c] |= bit;
      boxM[b] |= bit;
      search();
      board[bestIdx] = 0;
      rowM[r] &= ~bit;
      colM[c] &= ~bit;
      boxM[b] &= ~bit;
      if (count >= limit) return;
    }
  };
  search();
  return count;
}

const TARGET_CLUES_BY_DIFFICULTY: Record<SudokuDifficulty, number> = {
  gentle: 39,
  classic: 32,
  tricky: 28,
  expert: 24,
};

/**
 * Deterministically generates a fresh, uniquely solvable 180-degree symmetric Sudoku
 * if the player wants more puzzles beyond the 64 curated bundled grids.
 */
export function generateFreshPuzzle(
  difficulty: SudokuDifficulty,
  serialNumber: number
): SudokuPuzzle {
  const diffOffset =
    difficulty === 'gentle'
      ? 1000
      : difficulty === 'classic'
        ? 2000
        : difficulty === 'tricky'
          ? 3000
          : 4000;
  const rng = createRng(918273 + diffOffset * 97 + serialNumber * 7919);
  const solution = generateSolvedBoard(rng);
  const puzzle = [...solution];
  const minClues = TARGET_CLUES_BY_DIFFICULTY[difficulty];
  const pairs = shuffleArr(
    Array.from({ length: 41 }, (_, i) => i),
    rng
  );

  let clues = 81;
  for (const idx of pairs) {
    if (clues <= minClues) break;
    const mirror = 80 - idx;
    const removed = idx === mirror ? 1 : 2;
    if (clues - removed < minClues) continue;
    const a = puzzle[idx];
    const b = puzzle[mirror];
    puzzle[idx] = 0;
    puzzle[mirror] = 0;
    if (countSolutions(puzzle, 2) === 1) {
      clues -= removed;
    } else {
      puzzle[idx] = a;
      puzzle[mirror] = b;
    }
  }

  return {
    id: `${difficulty}-gen-${serialNumber}`,
    difficulty,
    number: serialNumber,
    clues,
    givens: puzzle.join(''),
    solution: solution.join(''),
    generated: true,
  };
}
