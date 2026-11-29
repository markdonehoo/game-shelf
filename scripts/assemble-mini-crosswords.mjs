import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMP_GRIDS_PATH = path.resolve(__dirname, 'solved-grids-temp.json');
const CLUES_A_PATH = path.resolve(__dirname, 'mini-clues-a.json');
const CLUES_B_PATH = path.resolve(__dirname, 'mini-clues-b.json');
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/cozy-mini-crosswords/data/puzzles.json'
);

const { solvedPuzzles } = JSON.parse(fs.readFileSync(TEMP_GRIDS_PATH, 'utf8'));
const cluesMap = {
  ...JSON.parse(fs.readFileSync(CLUES_A_PATH, 'utf8')),
  ...JSON.parse(fs.readFileSync(CLUES_B_PATH, 'utf8')),
};

function verifyConnectivity(rows) {
  const H = rows.length;
  const W = rows[0].length;
  let totalWhite = 0;
  let start = null;
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      if (rows[r][c] !== '#') {
        totalWhite++;
        if (!start) start = [r, c];
      }
    }
  }
  const visited = new Set();
  const queue = [start];
  visited.add(`${start[0]},${start[1]}`);
  while (queue.length > 0) {
    const [r, c] = queue.shift();
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      const k = `${nr},${nc}`;
      if (nr >= 0 && nr < H && nc >= 0 && nc < W && rows[nr][nc] !== '#' && !visited.has(k)) {
        visited.add(k);
        queue.push([nr, nc]);
      }
    }
  }
  return visited.size === totalWhite;
}

const finalPuzzles = [];
const missingClues = new Set();

for (let i = 0; i < solvedPuzzles.length; i++) {
  const raw = solvedPuzzles[i];
  const rows = raw.rows;
  const size = raw.size;

  // 1. Exact dimension validation
  if (rows.length !== size || rows.some((r) => r.length !== size)) {
    throw new Error(`Dimension mismatch on ${raw.id}`);
  }

  // 2. Connectivity validation
  if (!verifyConnectivity(rows)) {
    throw new Error(`Disconnected white cells in ${raw.id}`);
  }

  // 3. Extract standard crossword numbering + strictly validate Across/Down words
  const across = [];
  const down = [];
  const seenInPuzzle = new Set();
  let clueNum = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (rows[r][c] === '#') continue;

      const startsAcross =
        (c === 0 || rows[r][c - 1] === '#') &&
        c + 1 < size &&
        rows[r][c + 1] !== '#';
      const startsDown =
        (r === 0 || rows[r - 1][c] === '#') &&
        r + 1 < size &&
        rows[r + 1][c] !== '#';

      if (!startsAcross && !startsDown) continue;
      clueNum++;

      if (startsAcross) {
        let answer = '';
        let cc = c;
        while (cc < size && rows[r][cc] !== '#') {
          answer += rows[r][cc];
          cc++;
        }
        if (answer.length < 3) {
          throw new Error(`Too-short Across word "${answer}" in ${raw.id}`);
        }
        if (seenInPuzzle.has(answer)) {
          throw new Error(`Duplicate word "${answer}" in ${raw.id}`);
        }
        seenInPuzzle.add(answer);
        const clue = cluesMap[answer];
        if (!clue) {
          missingClues.add(answer);
        }
        across.push({
          number: clueNum,
          row: r,
          col: c,
          length: answer.length,
          answer,
          clue: clue || '',
        });
      }

      if (startsDown) {
        let answer = '';
        let rr = r;
        while (rr < size && rows[rr][c] !== '#') {
          answer += rows[rr][c];
          rr++;
        }
        if (answer.length < 3) {
          throw new Error(`Too-short Down word "${answer}" in ${raw.id}`);
        }
        if (seenInPuzzle.has(answer)) {
          throw new Error(`Duplicate word "${answer}" in ${raw.id}`);
        }
        seenInPuzzle.add(answer);
        const clue = cluesMap[answer];
        if (!clue) {
          missingClues.add(answer);
        }
        down.push({
          number: clueNum,
          row: r,
          col: c,
          length: answer.length,
          answer,
          clue: clue || '',
        });
      }
    }
  }

  // 4. Independent letter-for-letter intersection cross-check
  const reconstructed = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => (rows[r][c] === '#' ? '#' : ''))
  );
  for (const entry of across) {
    for (let k = 0; k < entry.length; k++) {
      reconstructed[entry.row][entry.col + k] = entry.answer[k];
    }
  }
  for (const entry of down) {
    for (let k = 0; k < entry.length; k++) {
      const existing = reconstructed[entry.row + k][entry.col];
      if (existing && existing !== entry.answer[k]) {
        throw new Error(
          `Intersection mismatch in ${raw.id} at (${entry.row + k}, ${entry.col}): ${existing} vs ${entry.answer[k]}`
        );
      }
      reconstructed[entry.row + k][entry.col] = entry.answer[k];
    }
  }

  for (let r = 0; r < size; r++) {
    if (reconstructed[r].join('') !== rows[r]) {
      throw new Error(`Uncovered cell in ${raw.id} row ${r}`);
    }
  }

  finalPuzzles.push({
    id: raw.id,
    puzzleNumber: i + 1,
    title: raw.title,
    theme: raw.theme,
    size,
    sizeLabel: size === 5 ? 'Quick Cup (5×5)' : 'Afternoon (7×7)',
    grid: rows,
    across,
    down,
  });
}

if (missingClues.size > 0) {
  console.error('❌ Missing clues for words:', [...missingClues]);
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(finalPuzzles, null, 2) + '\n', 'utf8');
fs.unlinkSync(TEMP_GRIDS_PATH);

const byTheme = finalPuzzles.reduce((a, p) => {
  a[p.theme] = (a[p.theme] || 0) + 1;
  return a;
}, {});
const bySize = finalPuzzles.reduce((a, p) => {
  a[`${p.size}x${p.size}`] = (a[`${p.size}x${p.size}`] || 0) + 1;
  return a;
}, {});

console.log('✅ Strictly validated & assembled all 36 Cozy Mini Crosswords!');
console.log(JSON.stringify({ total: finalPuzzles.length, byTheme, bySize }, null, 2));
