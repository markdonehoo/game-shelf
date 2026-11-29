#!/usr/bin/env node
/**
 * Generates and strictly verifies 64 uniquely solvable 9x9 Sudoku puzzles
 * (16 each for Gentle, Classic, Tricky, Expert) with 180-degree rotational symmetry
 * and writes them to src/games/cozy-sudoku/data/puzzles.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/cozy-sudoku/data/puzzles.json'
);

// Deterministic Mulberry32 PRNG
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Precompute unit lookup tables
const ROW_OF = new Uint8Array(81);
const COL_OF = new Uint8Array(81);
const BOX_OF = new Uint8Array(81);
const PEERS = Array.from({ length: 81 }, () => []);
const ROWS = Array.from({ length: 9 }, () => []);
const COLS = Array.from({ length: 9 }, () => []);
const BOXES = Array.from({ length: 9 }, () => []);

for (let i = 0; i < 81; i++) {
  const r = Math.floor(i / 9);
  const c = i % 9;
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  ROW_OF[i] = r;
  COL_OF[i] = c;
  BOX_OF[i] = b;
  ROWS[r].push(i);
  COLS[c].push(i);
  BOXES[b].push(i);
}

for (let i = 0; i < 81; i++) {
  const set = new Set([
    ...ROWS[ROW_OF[i]],
    ...COLS[COL_OF[i]],
    ...BOXES[BOX_OF[i]],
  ]);
  set.delete(i);
  PEERS[i] = Array.from(set);
}

const ALL_UNITS = [...ROWS, ...COLS, ...BOXES];
const ALL_CANDS = 0x1ff; // bits 0..8 represent digits 1..9

function bitCount(mask) {
  let n = mask;
  let count = 0;
  while (n) {
    n &= n - 1;
    count++;
  }
  return count;
}

function lowestDigit(mask) {
  let d = 1;
  let m = mask;
  while ((m & 1) === 0) {
    m >>= 1;
    d++;
  }
  return d;
}

function digitsOf(mask) {
  const res = [];
  for (let d = 1; d <= 9; d++) {
    if (mask & (1 << (d - 1))) res.push(d);
  }
  return res;
}

// Generate a complete valid 9x9 Sudoku grid
function generateSolvedGrid(rng) {
  const grid = new Uint8Array(81);
  const rowMask = new Uint16Array(9);
  const colMask = new Uint16Array(9);
  const boxMask = new Uint16Array(9);

  function fill(pos) {
    if (pos === 81) return true;
    const r = ROW_OF[pos];
    const c = COL_OF[pos];
    const b = BOX_OF[pos];
    const used = rowMask[r] | colMask[c] | boxMask[b];
    const avail = ALL_CANDS & ~used;
    if (!avail) return false;

    const candidates = shuffle(digitsOf(avail), rng);
    for (const d of candidates) {
      const bit = 1 << (d - 1);
      grid[pos] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      if (fill(pos + 1)) return true;
      grid[pos] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;
      boxMask[b] &= ~bit;
    }
    return false;
  }

  fill(0);
  return grid;
}

// Fast exact solution counter (stops at limit, e.g., 2)
function countSolutions(grid, limit = 2) {
  const board = Uint8Array.from(grid);
  const rowMask = new Uint16Array(9);
  const colMask = new Uint16Array(9);
  const boxMask = new Uint16Array(9);

  for (let i = 0; i < 81; i++) {
    const d = board[i];
    if (d !== 0) {
      const bit = 1 << (d - 1);
      const r = ROW_OF[i];
      const c = COL_OF[i];
      const b = BOX_OF[i];
      if ((rowMask[r] | colMask[c] | boxMask[b]) & bit) {
        return 0;
      }
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
    }
  }

  let count = 0;

  function search() {
    if (count >= limit) return;

    // Pick empty cell with Minimum Remaining Values (MRV)
    let bestIdx = -1;
    let bestAvail = 0;
    let bestCount = 10;

    for (let i = 0; i < 81; i++) {
      if (board[i] === 0) {
        const avail =
          ALL_CANDS & ~(rowMask[ROW_OF[i]] | colMask[COL_OF[i]] | boxMask[BOX_OF[i]]);
        if (avail === 0) return;
        const cnt = bitCount(avail);
        if (cnt < bestCount) {
          bestCount = cnt;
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
      const d = lowestDigit(bit);
      board[bestIdx] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      search();
      board[bestIdx] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;
      boxMask[b] &= ~bit;
      if (count >= limit) return;
    }
  }

  search();
  return count;
}

/**
 * Human-logic difficulty grader.
 * Applies progressively harder techniques:
 *   Tier 1: Naked Singles
 *   Tier 2: Hidden Singles
 *   Tier 3: Pointing / Claiming (Locked Candidates) & Naked Pairs
 *   Tier 4: Hidden Pairs / X-Wing / Requires deeper chains
 */
function gradePuzzle(grid) {
  const board = Uint8Array.from(grid);
  const cands = new Uint16Array(81);

  for (let i = 0; i < 81; i++) {
    cands[i] = board[i] === 0 ? ALL_CANDS : 0;
  }

  function eliminate(idx, bit) {
    if (cands[idx] & bit) {
      cands[idx] &= ~bit;
      return true;
    }
    return false;
  }

  function place(idx, d) {
    const bit = 1 << (d - 1);
    board[idx] = d;
    cands[idx] = 0;
    for (const p of PEERS[idx]) {
      cands[p] &= ~bit;
    }
  }

  // Initial constraint propagation
  for (let i = 0; i < 81; i++) {
    if (board[i] !== 0) {
      const bit = 1 << (board[i] - 1);
      for (const p of PEERS[i]) {
        cands[p] &= ~bit;
      }
    }
  }

  let nakedSingles = 0;
  let hiddenSingles = 0;
  let lockedCandidates = 0;
  let nakedPairs = 0;
  let hiddenPairs = 0;
  let maxTechnique = 1;

  while (true) {
    let remaining = 0;
    for (let i = 0; i < 81; i++) if (board[i] === 0) remaining++;
    if (remaining === 0) {
      return {
        solvedByLogic: true,
        maxTechnique,
        nakedSingles,
        hiddenSingles,
        lockedCandidates,
        nakedPairs,
        hiddenPairs,
      };
    }

    // 1. Naked Singles
    let progressed = false;
    for (let i = 0; i < 81; i++) {
      if (board[i] === 0 && bitCount(cands[i]) === 1) {
        place(i, lowestDigit(cands[i]));
        nakedSingles++;
        progressed = true;
      }
    }
    if (progressed) continue;

    // 2. Hidden Singles
    for (const unit of ALL_UNITS) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << (d - 1);
        let spot = -1;
        let count = 0;
        for (const cell of unit) {
          if (board[cell] === 0 && (cands[cell] & bit)) {
            spot = cell;
            count++;
            if (count > 1) break;
          }
        }
        if (count === 1) {
          place(spot, d);
          hiddenSingles++;
          maxTechnique = Math.max(maxTechnique, 2);
          progressed = true;
          break;
        }
      }
      if (progressed) break;
    }
    if (progressed) continue;

    // 3a. Locked Candidates (Pointing in box -> eliminate in row/col)
    for (let b = 0; b < 9; b++) {
      const box = BOXES[b];
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << (d - 1);
        const cells = [];
        for (const cell of box) {
          if (board[cell] === 0 && (cands[cell] & bit)) cells.push(cell);
        }
        if (cells.length >= 2 && cells.length <= 3) {
          const r0 = ROW_OF[cells[0]];
          if (cells.every((cell) => ROW_OF[cell] === r0)) {
            let changed = false;
            for (const peer of ROWS[r0]) {
              if (BOX_OF[peer] !== b && eliminate(peer, bit)) changed = true;
            }
            if (changed) {
              lockedCandidates++;
              maxTechnique = Math.max(maxTechnique, 3);
              progressed = true;
              break;
            }
          }
          const c0 = COL_OF[cells[0]];
          if (cells.every((cell) => COL_OF[cell] === c0)) {
            let changed = false;
            for (const peer of COLS[c0]) {
              if (BOX_OF[peer] !== b && eliminate(peer, bit)) changed = true;
            }
            if (changed) {
              lockedCandidates++;
              maxTechnique = Math.max(maxTechnique, 3);
              progressed = true;
              break;
            }
          }
        }
      }
      if (progressed) break;
    }
    if (progressed) continue;

    // 3b. Locked Candidates (Claiming in row/col -> eliminate in box)
    for (const line of [...ROWS, ...COLS]) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << (d - 1);
        const cells = [];
        for (const cell of line) {
          if (board[cell] === 0 && (cands[cell] & bit)) cells.push(cell);
        }
        if (cells.length >= 2 && cells.length <= 3) {
          const b0 = BOX_OF[cells[0]];
          if (cells.every((cell) => BOX_OF[cell] === b0)) {
            let changed = false;
            for (const peer of BOXES[b0]) {
              if (!line.includes(peer) && eliminate(peer, bit)) changed = true;
            }
            if (changed) {
              lockedCandidates++;
              maxTechnique = Math.max(maxTechnique, 3);
              progressed = true;
              break;
            }
          }
        }
      }
      if (progressed) break;
    }
    if (progressed) continue;

    // 3c. Naked Pairs
    for (const unit of ALL_UNITS) {
      const pairs = unit.filter((c) => board[c] === 0 && bitCount(cands[c]) === 2);
      for (let a = 0; a < pairs.length; a++) {
        for (let b = a + 1; b < pairs.length; b++) {
          if (cands[pairs[a]] === cands[pairs[b]]) {
            const pairMask = cands[pairs[a]];
            let changed = false;
            for (const cell of unit) {
              if (cell !== pairs[a] && cell !== pairs[b] && board[cell] === 0) {
                if (cands[cell] & pairMask) {
                  cands[cell] &= ~pairMask;
                  changed = true;
                }
              }
            }
            if (changed) {
              nakedPairs++;
              maxTechnique = Math.max(maxTechnique, 3);
              progressed = true;
              break;
            }
          }
        }
        if (progressed) break;
      }
      if (progressed) break;
    }
    if (progressed) continue;

    // 4. Hidden Pairs
    for (const unit of ALL_UNITS) {
      const posByDigit = new Map();
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << (d - 1);
        const cells = unit.filter((c) => board[c] === 0 && (cands[c] & bit));
        if (cells.length === 2) {
          posByDigit.set(d, cells);
        }
      }
      const digits = Array.from(posByDigit.keys());
      for (let a = 0; a < digits.length; a++) {
        for (let b = a + 1; b < digits.length; b++) {
          const cA = posByDigit.get(digits[a]);
          const cB = posByDigit.get(digits[b]);
          if (cA[0] === cB[0] && cA[1] === cB[1]) {
            const keepMask = (1 << (digits[a] - 1)) | (1 << (digits[b] - 1));
            let changed = false;
            for (const cell of cA) {
              if (cands[cell] !== keepMask) {
                cands[cell] = keepMask;
                changed = true;
              }
            }
            if (changed) {
              hiddenPairs++;
              maxTechnique = Math.max(maxTechnique, 4);
              progressed = true;
              break;
            }
          }
        }
        if (progressed) break;
      }
      if (progressed) break;
    }
    if (progressed) continue;

    // Stuck with basic/intermediate logic -> Expert!
    return {
      solvedByLogic: false,
      maxTechnique: 5,
      nakedSingles,
      hiddenSingles,
      lockedCandidates,
      nakedPairs,
      hiddenPairs,
    };
  }
}

// Dig symmetric holes from a solved grid down to minClues while preserving uniqueness
function digPuzzle(solution, rng, minClues) {
  const puzzle = Uint8Array.from(solution);
  // Symmetric pairs (0..40)
  const pairs = shuffle(
    Array.from({ length: 41 }, (_, i) => i),
    rng
  );
  let clues = 81;

  for (const idx of pairs) {
    if (clues <= minClues) break;
    const mirror = 80 - idx;
    const removed = idx === mirror ? 1 : 2;
    if (clues - removed < minClues) continue;

    const savedA = puzzle[idx];
    const savedB = puzzle[mirror];
    puzzle[idx] = 0;
    puzzle[mirror] = 0;

    if (countSolutions(puzzle, 2) === 1) {
      clues -= removed;
    } else {
      puzzle[idx] = savedA;
      puzzle[mirror] = savedB;
    }
  }
  return { puzzle, clues };
}

function gridToString(grid) {
  return Array.from(grid).join('');
}

const TARGET_PER_TIER = 16;
const buckets = {
  gentle: [],
  classic: [],
  tricky: [],
  expert: [],
};
const seen = new Set();

const rng = createRng(20261129);
let attempts = 0;
const startTime = Date.now();

function allFull() {
  return (
    buckets.gentle.length >= TARGET_PER_TIER &&
    buckets.classic.length >= TARGET_PER_TIER &&
    buckets.tricky.length >= TARGET_PER_TIER &&
    buckets.expert.length >= TARGET_PER_TIER
  );
}

while (!allFull() && attempts < 8000) {
  attempts++;
  const solution = generateSolvedGrid(rng);

  // Choose target digging depth based on what tiers still need puzzles
  const needed = [];
  if (buckets.gentle.length < TARGET_PER_TIER) needed.push('gentle');
  if (buckets.classic.length < TARGET_PER_TIER) needed.push('classic');
  if (buckets.tricky.length < TARGET_PER_TIER) needed.push('tricky');
  if (buckets.expert.length < TARGET_PER_TIER) needed.push('expert');

  const focus = needed[attempts % needed.length];
  let minClues = 22;
  if (focus === 'gentle') minClues = 37 + Math.floor(rng() * 5); // 37..41
  else if (focus === 'classic') minClues = 30 + Math.floor(rng() * 5); // 30..34
  else if (focus === 'tricky') minClues = 25 + Math.floor(rng() * 5); // 25..29
  else minClues = 21 + Math.floor(rng() * 4); // 21..24

  const { puzzle, clues } = digPuzzle(solution, rng, minClues);
  const key = gridToString(puzzle);
  if (seen.has(key)) continue;

  const grade = gradePuzzle(puzzle);
  let tier = null;

  if (
    grade.solvedByLogic &&
    grade.maxTechnique <= 2 &&
    grade.hiddenSingles <= 8 &&
    clues >= 36 &&
    clues <= 43
  ) {
    tier = 'gentle';
  } else if (
    grade.solvedByLogic &&
    grade.maxTechnique === 2 &&
    grade.hiddenSingles >= 9 &&
    clues >= 29 &&
    clues <= 36
  ) {
    tier = 'classic';
  } else if (
    grade.solvedByLogic &&
    grade.maxTechnique >= 3 &&
    (grade.lockedCandidates + grade.nakedPairs + grade.hiddenPairs) >= 1 &&
    clues >= 24 &&
    clues <= 32
  ) {
    tier = 'tricky';
  } else if (
    !grade.solvedByLogic &&
    clues >= 22 &&
    clues <= 29
  ) {
    tier = 'expert';
  }

  if (tier && buckets[tier].length < TARGET_PER_TIER) {
    // Double-check strict uniqueness!
    if (countSolutions(puzzle, 2) !== 1) continue;
    seen.add(key);
    const num = buckets[tier].length + 1;
    buckets[tier].push({
      id: `${tier}-${String(num).padStart(2, '0')}`,
      difficulty: tier,
      number: num,
      clues,
      givens: key,
      solution: gridToString(solution),
    });
  }
}

console.log(
  `Generated in ${Date.now() - startTime}ms over ${attempts} attempts:`
);
for (const [tier, list] of Object.entries(buckets)) {
  const avgClues =
    list.reduce((sum, p) => sum + p.clues, 0) / Math.max(1, list.length);
  console.log(`  ${tier}: ${list.length} puzzles (avg ${avgClues.toFixed(1)} givens)`);
}

if (!allFull()) {
  console.error('Failed to fill all tiers!');
  process.exit(1);
}

// Final strict verification pass on all 64 puzzles
const allPuzzles = [
  ...buckets.gentle,
  ...buckets.classic,
  ...buckets.tricky,
  ...buckets.expert,
];

for (const p of allPuzzles) {
  const g = Uint8Array.from(p.givens.split('').map(Number));
  const s = Uint8Array.from(p.solution.split('').map(Number));
  if (g.length !== 81 || s.length !== 81) {
    throw new Error(`Invalid length in ${p.id}`);
  }
  for (let i = 0; i < 81; i++) {
    if (g[i] !== 0 && g[i] !== s[i]) {
      throw new Error(`Given mismatch in ${p.id} at ${i}`);
    }
    if (s[i] < 1 || s[i] > 9) {
      throw new Error(`Invalid solution digit in ${p.id} at ${i}`);
    }
  }
  // Check every row/col/box in solution has 1..9
  for (const unit of ALL_UNITS) {
    let mask = 0;
    for (const idx of unit) mask |= 1 << (s[idx] - 1);
    if (mask !== ALL_CANDS) {
      throw new Error(`Invalid solution unit in ${p.id}`);
    }
  }
  if (countSolutions(g, 2) !== 1) {
    throw new Error(`Non-unique puzzle ${p.id}`);
  }
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(allPuzzles, null, 2) + '\n', 'utf8');
console.log(`Verified & wrote ${allPuzzles.length} unique puzzles to ${OUT_PATH}`);
