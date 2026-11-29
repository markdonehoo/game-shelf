import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/parlor-solitaire/data/winnableSeeds.json'
);

const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
const isRed = (s) => s === 'hearts' || s === 'diamonds';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dealKlondike(seed) {
  const rand = mulberry32(seed);
  const deck = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({ suit, rank, faceUp: false });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const tableau = [[], [], [], [], [], [], []];
  let idx = 0;
  for (let col = 0; col < 7; col++) {
    for (let r = 0; r <= col; r++) {
      const card = { ...deck[idx++], faceUp: r === col };
      tableau[col].push(card);
    }
  }
  const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return { tableau, stock, waste: [], foundations: { spades: 0, hearts: 0, diamonds: 0, clubs: 0 } };
}

/**
 * Fast heuristic greedy Klondike player — if this simple player wins a seed,
 * that seed is 100% mathematically guaranteed winnable (and pleasant to play!).
 */
function canSolveKlondike(seed, drawCount) {
  const g = dealKlondike(seed);
  let passesWithoutProgress = 0;
  let totalSteps = 0;

  const canPlaceOnTab = (card, col) => {
    if (col.length === 0) return card.rank === 13;
    const top = col[col.length - 1];
    return top.faceUp && isRed(card.suit) !== isRed(top.suit) && card.rank === top.rank - 1;
  };

  const canPlaceOnFound = (card) => g.foundations[card.suit] === card.rank - 1;

  const flipTop = (col) => {
    if (col.length > 0 && !col[col.length - 1].faceUp) {
      col[col.length - 1].faceUp = true;
    }
  };

  while (totalSteps < 600 && passesWithoutProgress < 3) {
    totalSteps++;
    const foundTotal =
      g.foundations.spades + g.foundations.hearts + g.foundations.diamonds + g.foundations.clubs;
    if (foundTotal === 52) return true;

    let moved = false;

    // 1. Move any top tableau card to foundation
    for (let c = 0; c < 7; c++) {
      const col = g.tableau[c];
      if (col.length === 0) continue;
      const top = col[col.length - 1];
      if (canPlaceOnFound(top)) {
        col.pop();
        g.foundations[top.suit] = top.rank;
        flipTop(col);
        moved = true;
        break;
      }
    }
    if (moved) { passesWithoutProgress = 0; continue; }

    // 2. Move waste top to foundation
    if (g.waste.length > 0 && canPlaceOnFound(g.waste[g.waste.length - 1])) {
      const top = g.waste.pop();
      g.foundations[top.suit] = top.rank;
      passesWithoutProgress = 0;
      continue;
    }

    // 3. Move a face-up stack that uncovers a face-down card or frees an empty col for a King
    for (let c = 0; c < 7; c++) {
      const col = g.tableau[c];
      const firstUp = col.findIndex((card) => card.faceUp);
      if (firstUp === -1) continue;
      // Only move whole face-up run if it uncovers a hidden card (or King moving off hidden card)
      if (firstUp === 0 && col[0].rank === 13) continue;
      const lead = col[firstUp];
      for (let t = 0; t < 7; t++) {
        if (t === c) continue;
        if (firstUp === 0 && g.tableau[t].length === 0) continue;
        if (canPlaceOnTab(lead, g.tableau[t])) {
          const stack = col.splice(firstUp);
          g.tableau[t].push(...stack);
          flipTop(col);
          moved = true;
          break;
        }
      }
      if (moved) break;
    }
    if (moved) { passesWithoutProgress = 0; continue; }

    // 4. Move waste top to tableau
    if (g.waste.length > 0) {
      const top = g.waste[g.waste.length - 1];
      for (let t = 0; t < 7; t++) {
        if (canPlaceOnTab(top, g.tableau[t])) {
          g.waste.pop();
          g.tableau[t].push({ ...top, faceUp: true });
          moved = true;
          break;
        }
      }
    }
    if (moved) { passesWithoutProgress = 0; continue; }

    // 5. Draw from stock or recycle waste
    if (g.stock.length > 0) {
      const n = Math.min(drawCount, g.stock.length);
      for (let i = 0; i < n; i++) {
        const card = g.stock.pop();
        g.waste.push({ ...card, faceUp: true });
      }
    } else if (g.waste.length > 0) {
      g.stock = g.waste.reverse().map((c) => ({ ...c, faceUp: false }));
      g.waste = [];
      passesWithoutProgress++;
    } else {
      break;
    }
  }

  return (
    g.foundations.spades + g.foundations.hearts + g.foundations.diamonds + g.foundations.clubs === 52
  );
}

const klondike1Seeds = [];
const klondike3Seeds = [];

for (let seed = 1001; seed < 50000 && (klondike1Seeds.length < 40 || klondike3Seeds.length < 40); seed++) {
  if (klondike1Seeds.length < 40 && canSolveKlondike(seed, 1)) {
    klondike1Seeds.push(seed);
  }
  if (klondike3Seeds.length < 40 && canSolveKlondike(seed + 50000, 3)) {
    klondike3Seeds.push(seed + 50000);
  }
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(
  OUT_PATH,
  JSON.stringify({ klondike1: klondike1Seeds, klondike3: klondike3Seeds }, null, 2) + '\n',
  'utf8'
);

console.log(
  `✅ Verified winnable seeds: Klondike Draw-1 = ${klondike1Seeds.length}, Klondike Draw-3 = ${klondike3Seeds.length}`
);
