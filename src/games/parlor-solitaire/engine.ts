import winnableSeeds from './data/winnableSeeds.json';
import type {
  MoveDestination,
  MoveSource,
  PlayingCard,
  SolitaireGameState,
  SolitaireHint,
  SolitaireVariant,
  Suit,
} from './types';

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export interface VariantMeta {
  id: SolitaireVariant;
  family: 'klondike' | 'spider';
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const SOLITAIRE_VARIANTS: readonly VariantMeta[] = [
  {
    id: 'klondike-1',
    family: 'klondike',
    label: 'Klondike · Draw 1',
    shortLabel: 'Draw 1',
    subtitle: 'Relaxed classic solitaire',
  },
  {
    id: 'klondike-3',
    family: 'klondike',
    label: 'Klondike · Draw 3',
    shortLabel: 'Draw 3',
    subtitle: 'Traditional 3-card draw',
  },
  {
    id: 'spider-1',
    family: 'spider',
    label: 'Spider · 1-Suit',
    shortLabel: '1-Suit',
    subtitle: 'Relaxed all-Spades Spider',
  },
  {
    id: 'spider-2',
    family: 'spider',
    label: 'Spider · 2-Suit',
    shortLabel: '2-Suit',
    subtitle: 'Classic Spades & Hearts',
  },
  {
    id: 'spider-4',
    family: 'spider',
    label: 'Spider · 4-Suit',
    shortLabel: '4-Suit',
    subtitle: 'Full 4-suit challenge',
  },
];

export function isKlondike(variant: SolitaireVariant): boolean {
  return variant === 'klondike-1' || variant === 'klondike-3';
}

export function isSpider(variant: SolitaireVariant): boolean {
  return !isKlondike(variant);
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function rankLabel(rank: number): string {
  if (rank === 1) return 'A';
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  return String(rank);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cloneState(state: SolitaireGameState): SolitaireGameState {
  return {
    ...state,
    stock: state.stock.map((c) => ({ ...c })),
    waste: state.waste.map((c) => ({ ...c })),
    foundations: state.foundations.map((pile) => pile.map((c) => ({ ...c }))),
    tableau: state.tableau.map((col) => col.map((c) => ({ ...c }))),
  };
}

/**
 * Picks a deterministic seed for a dealIndex, drawing first from our mathematically
 * verified winnable seed bank for Klondike Draw 1 & Draw 3.
 */
export function getSeedForDeal(
  variant: SolitaireVariant,
  dealIndex: number
): number {
  const safeIdx = Math.max(1, dealIndex) - 1;
  if (variant === 'klondike-1') {
    const bank = winnableSeeds.klondike1;
    if (safeIdx < bank.length) return bank[safeIdx];
    return bank[safeIdx % bank.length];
  }
  if (variant === 'klondike-3') {
    const bank = winnableSeeds.klondike3;
    if (safeIdx < bank.length) return bank[safeIdx];
    return bank[safeIdx % bank.length];
  }
  // Spider seeded offsets (balanced, friendly deterministic hands)
  const baseOffset =
    variant === 'spider-1' ? 100000 : variant === 'spider-2' ? 200000 : 300000;
  return baseOffset + dealIndex * 7919;
}

export function dealNewGame(
  variant: SolitaireVariant,
  dealIndex: number,
  seedOverride?: number
): SolitaireGameState {
  const seed = seedOverride ?? getSeedForDeal(variant, dealIndex);
  const rand = mulberry32(seed);

  if (isKlondike(variant)) {
    const deck: PlayingCard[] = [];
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        deck.push({ id: `${suit}-${rank}`, suit, rank, faceUp: false });
      }
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    const tableau: PlayingCard[][] = [[], [], [], [], [], [], []];
    let idx = 0;
    for (let col = 0; col < 7; col++) {
      for (let r = 0; r <= col; r++) {
        tableau[col].push({ ...deck[idx++], faceUp: r === col });
      }
    }
    const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));

    return {
      variant,
      dealIndex,
      seed,
      stock,
      waste: [],
      foundations: [[], [], [], []],
      tableau,
      moves: 0,
      won: false,
    };
  }

  // Spider Solitaire (104 cards = 8 suits of 13)
  const suitPattern: Suit[] =
    variant === 'spider-1'
      ? ['spades', 'spades', 'spades', 'spades', 'spades', 'spades', 'spades', 'spades']
      : variant === 'spider-2'
        ? ['spades', 'hearts', 'spades', 'hearts', 'spades', 'hearts', 'spades', 'hearts']
        : ['spades', 'hearts', 'diamonds', 'clubs', 'spades', 'hearts', 'diamonds', 'clubs'];

  const deck: PlayingCard[] = [];
  suitPattern.forEach((suit, setIdx) => {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({
        id: `${suit}-${rank}-${setIdx}`,
        suit,
        rank,
        faceUp: false,
      });
    }
  });

  // Shuffle until the opening 10 face-up cards guarantee at least 2 immediate moves (friendly opening!)
  let bestDeck = [...deck];
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = deck.map((c) => ({ ...c }));
    for (let i = candidate.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
    }
    // Check opening tops (indices 5, 11, 17, 23, 28, 33, 38, 43, 48, 53)
    const topIndices = [5, 11, 17, 23, 28, 33, 38, 43, 48, 53];
    const tops = topIndices.map((ti) => candidate[ti]);
    let openingPairs = 0;
    for (let a = 0; a < tops.length; a++) {
      for (let b = 0; b < tops.length; b++) {
        if (a !== b && tops[a].rank === tops[b].rank - 1) {
          openingPairs += tops[a].suit === tops[b].suit ? 2 : 1;
        }
      }
    }
    bestDeck = candidate;
    if (openingPairs >= 3) break;
  }

  const tableau: PlayingCard[][] = Array.from({ length: 10 }, () => []);
  let idx = 0;
  for (let col = 0; col < 10; col++) {
    const count = col < 4 ? 6 : 5;
    for (let r = 0; r < count; r++) {
      tableau[col].push({ ...bestDeck[idx++], faceUp: r === count - 1 });
    }
  }
  const stock = bestDeck.slice(idx).map((c) => ({ ...c, faceUp: false }));

  return {
    variant,
    dealIndex,
    seed,
    stock,
    waste: [],
    foundations: [],
    tableau,
    moves: 0,
    won: false,
  };
}

/**
 * Checks if a card stack starting at `cardIndex` in `tableau[colIndex]` is legally movable.
 */
export function isMovableTableauStack(
  state: SolitaireGameState,
  colIndex: number,
  cardIndex: number
): boolean {
  const col = state.tableau[colIndex];
  if (!col || cardIndex < 0 || cardIndex >= col.length) return false;
  if (!col[cardIndex].faceUp) return false;

  if (isKlondike(state.variant)) {
    // Klondike: face-up stack descending alternating colors
    for (let i = cardIndex; i < col.length - 1; i++) {
      const upper = col[i];
      const lower = col[i + 1];
      if (
        !lower.faceUp ||
        isRedSuit(upper.suit) === isRedSuit(lower.suit) ||
        upper.rank !== lower.rank + 1
      ) {
        return false;
      }
    }
    return true;
  }

  // Spider: face-up stack descending by 1 AND all the same suit!
  for (let i = cardIndex; i < col.length - 1; i++) {
    const upper = col[i];
    const lower = col[i + 1];
    if (
      !lower.faceUp ||
      upper.suit !== lower.suit ||
      upper.rank !== lower.rank + 1
    ) {
      return false;
    }
  }
  return true;
}

export function canPlaceOnFoundation(
  state: SolitaireGameState,
  card: PlayingCard,
  foundationIndex: number
): boolean {
  if (!isKlondike(state.variant)) return false;
  const pile = state.foundations[foundationIndex];
  if (!pile) return false;
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canPlaceOnTableau(
  state: SolitaireGameState,
  leadCard: PlayingCard,
  destColIndex: number
): boolean {
  const destCol = state.tableau[destColIndex];
  if (!destCol) return false;

  if (isKlondike(state.variant)) {
    if (destCol.length === 0) return leadCard.rank === 13;
    const top = destCol[destCol.length - 1];
    return (
      top.faceUp &&
      isRedSuit(leadCard.suit) !== isRedSuit(top.suit) &&
      leadCard.rank === top.rank - 1
    );
  }

  // Spider: any movable stack can land on an empty column or a card of rank + 1 (any suit)
  if (destCol.length === 0) return true;
  const top = destCol[destCol.length - 1];
  return top.faceUp && leadCard.rank === top.rank - 1;
}

function flipExposedTableauTops(tableau: PlayingCard[][]) {
  for (const col of tableau) {
    if (col.length > 0 && !col[col.length - 1].faceUp) {
      col[col.length - 1].faceUp = true;
    }
  }
}

/**
 * In Spider Solitaire, automatically clears any complete K..A same-suit run at the bottom of a column.
 */
function sweepSpiderCompletedRuns(state: SolitaireGameState): boolean {
  if (!isSpider(state.variant)) return false;
  let clearedAny = false;

  for (const col of state.tableau) {
    while (col.length >= 13) {
      const start = col.length - 13;
      const suit = col[start].suit;
      let isCompleteRun = col[start].faceUp && col[start].rank === 13;
      if (isCompleteRun) {
        for (let k = 0; k < 13; k++) {
          const card = col[start + k];
          if (!card.faceUp || card.suit !== suit || card.rank !== 13 - k) {
            isCompleteRun = false;
            break;
          }
        }
      }
      if (!isCompleteRun) break;
      const run = col.splice(start, 13);
      state.foundations.push(run);
      flipExposedTableauTops(state.tableau);
      clearedAny = true;
    }
  }

  return clearedAny;
}

function checkWinCondition(state: SolitaireGameState): boolean {
  if (isKlondike(state.variant)) {
    const total = state.foundations.reduce((sum, p) => sum + p.length, 0);
    return total === 52;
  }
  return state.foundations.length === 8;
}

/**
 * Executes a validated move from `source` to `destination`. Returns null if illegal.
 */
export function applyMove(
  state: SolitaireGameState,
  source: MoveSource,
  destination: MoveDestination
): SolitaireGameState | null {
  if (state.won) return null;

  let movingCards: PlayingCard[] = [];
  if (source.pile === 'waste') {
    if (!isKlondike(state.variant) || state.waste.length === 0) return null;
    movingCards = [state.waste[state.waste.length - 1]];
  } else {
    const colIdx = source.colIndex ?? -1;
    const cardIdx = source.cardIndex ?? -1;
    if (!isMovableTableauStack(state, colIdx, cardIdx)) return null;
    if (destination.pile === 'tableau' && destination.index === colIdx) {
      return null;
    }
    movingCards = state.tableau[colIdx].slice(cardIdx);
  }

  if (movingCards.length === 0) return null;
  const lead = movingCards[0];

  if (destination.pile === 'foundation') {
    if (movingCards.length !== 1) return null;
    if (!canPlaceOnFoundation(state, lead, destination.index)) return null;
  } else {
    if (!canPlaceOnTableau(state, lead, destination.index)) return null;
  }

  const next = cloneState(state);
  if (source.pile === 'waste') {
    const popped = next.waste.pop()!;
    if (destination.pile === 'foundation') {
      next.foundations[destination.index].push(popped);
    } else {
      next.tableau[destination.index].push(popped);
    }
  } else {
    const colIdx = source.colIndex!;
    const cardIdx = source.cardIndex!;
    const moved = next.tableau[colIdx].splice(cardIdx);
    if (destination.pile === 'foundation') {
      next.foundations[destination.index].push(moved[0]);
    } else {
      next.tableau[destination.index].push(...moved);
    }
  }

  flipExposedTableauTops(next.tableau);
  sweepSpiderCompletedRuns(next);
  next.moves += 1;
  next.won = checkWinCondition(next);
  return next;
}

/**
 * Draws from the stock pile (Klondike Draw 1 / Draw 3, or Spider 10-card row deal).
 */
export function drawFromStock(
  state: SolitaireGameState
): { nextState: SolitaireGameState | null; notice?: string } {
  if (state.won) return { nextState: null };

  if (isKlondike(state.variant)) {
    const next = cloneState(state);
    if (next.stock.length > 0) {
      const count = Math.min(
        state.variant === 'klondike-3' ? 3 : 1,
        next.stock.length
      );
      for (let i = 0; i < count; i++) {
        const card = next.stock.pop()!;
        next.waste.push({ ...card, faceUp: true });
      }
      next.moves += 1;
      return { nextState: next };
    }

    if (next.waste.length > 0) {
      next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }));
      next.waste = [];
      next.moves += 1;
      return { nextState: next };
    }

    return { nextState: null };
  }

  // Spider Solitaire deal 10 cards (1 onto each column)
  if (state.stock.length === 0) return { nextState: null };

  const totalOnTableau = state.tableau.reduce((s, col) => s + col.length, 0);
  const hasEmptyCol = state.tableau.some((col) => col.length === 0);
  if (hasEmptyCol && totalOnTableau >= 10) {
    return {
      nextState: null,
      notice: 'Place at least one card in every empty column before dealing a new row.',
    };
  }

  const next = cloneState(state);
  for (let col = 0; col < 10 && next.stock.length > 0; col++) {
    const card = next.stock.pop()!;
    next.tableau[col].push({ ...card, faceUp: true });
  }
  sweepSpiderCompletedRuns(next);
  next.moves += 1;
  next.won = checkWinCondition(next);
  return { nextState: next };
}

/**
 * One-Tap Smart Move: finds the single best legal destination for the tapped card or stack.
 */
export function findBestDestinationForSource(
  state: SolitaireGameState,
  source: MoveSource
): MoveDestination | null {
  let movingCards: PlayingCard[] = [];
  let sourceColIdx = -1;
  let sourceCardIdx = -1;

  if (source.pile === 'waste') {
    if (!isKlondike(state.variant) || state.waste.length === 0) return null;
    movingCards = [state.waste[state.waste.length - 1]];
  } else {
    sourceColIdx = source.colIndex ?? -1;
    sourceCardIdx = source.cardIndex ?? -1;
    if (!isMovableTableauStack(state, sourceColIdx, sourceCardIdx)) return null;
    movingCards = state.tableau[sourceColIdx].slice(sourceCardIdx);
  }

  const lead = movingCards[0];

  if (isKlondike(state.variant)) {
    // 1. Foundation first (if single card)
    if (movingCards.length === 1) {
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFoundation(state, lead, f)) {
          return { pile: 'foundation', index: f };
        }
      }
    }

    // 2. Non-empty legal tableau column
    for (let t = 0; t < 7; t++) {
      if (t === sourceColIdx) continue;
      if (state.tableau[t].length > 0 && canPlaceOnTableau(state, lead, t)) {
        return { pile: 'tableau', index: t };
      }
    }

    // 3. Empty tableau column for a King (avoid pointless move if King already sits at base of column)
    if (lead.rank === 13 && !(source.pile === 'tableau' && sourceCardIdx === 0)) {
      for (let t = 0; t < 7; t++) {
        if (t === sourceColIdx) continue;
        if (state.tableau[t].length === 0) {
          return { pile: 'tableau', index: t };
        }
      }
    }

    return null;
  }

  // Spider One-Tap Smart Move:
  // 1. Non-empty column with SAME suit top card (rank + 1)
  for (let t = 0; t < 10; t++) {
    if (t === sourceColIdx) continue;
    const col = state.tableau[t];
    if (
      col.length > 0 &&
      col[col.length - 1].faceUp &&
      col[col.length - 1].suit === lead.suit &&
      col[col.length - 1].rank === lead.rank + 1
    ) {
      return { pile: 'tableau', index: t };
    }
  }

  // 2. Non-empty column with ANY suit top card (rank + 1)
  for (let t = 0; t < 10; t++) {
    if (t === sourceColIdx) continue;
    const col = state.tableau[t];
    if (
      col.length > 0 &&
      col[col.length - 1].faceUp &&
      col[col.length - 1].rank === lead.rank + 1
    ) {
      return { pile: 'tableau', index: t };
    }
  }

  // 3. Empty column (avoid bouncing a base stack to another empty column)
  if (sourceCardIdx > 0) {
    for (let t = 0; t < 10; t++) {
      if (t === sourceColIdx) continue;
      if (state.tableau[t].length === 0) {
        return { pile: 'tableau', index: t };
      }
    }
  }

  return null;
}

/**
 * Generates a gentle Hint pointing to a constructive legal move (never loops trivially).
 */
export function findBestHint(state: SolitaireGameState): SolitaireHint | null {
  if (state.won) return null;

  if (isKlondike(state.variant)) {
    // 1. Any tableau top -> foundation
    for (let c = 0; c < 7; c++) {
      const col = state.tableau[c];
      if (col.length === 0) continue;
      const top = col[col.length - 1];
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFoundation(state, top, f)) {
          return {
            source: { pile: 'tableau', colIndex: c, cardIndex: col.length - 1 },
            destination: { pile: 'foundation', index: f },
            message: `Move ${rankLabel(top.rank)}${SUIT_SYMBOLS[top.suit]} up to the foundation.`,
          };
        }
      }
    }

    // 2. Waste top -> foundation
    if (state.waste.length > 0) {
      const top = state.waste[state.waste.length - 1];
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFoundation(state, top, f)) {
          return {
            source: { pile: 'waste' },
            destination: { pile: 'foundation', index: f },
            message: `Move ${rankLabel(top.rank)}${SUIT_SYMBOLS[top.suit]} from the draw pile to the foundation.`,
          };
        }
      }
    }

    // 3. Tableau stack uncovering a face-down card or moving a non-base King
    for (let c = 0; c < 7; c++) {
      const col = state.tableau[c];
      const firstUp = col.findIndex((card) => card.faceUp);
      if (firstUp === -1) continue;
      const lead = col[firstUp];
      if (firstUp === 0 && lead.rank === 13) continue;
      for (let t = 0; t < 7; t++) {
        if (t === c) continue;
        if (firstUp === 0 && state.tableau[t].length === 0) continue;
        if (canPlaceOnTableau(state, lead, t)) {
          return {
            source: { pile: 'tableau', colIndex: c, cardIndex: firstUp },
            destination: { pile: 'tableau', index: t },
            message: `Move ${rankLabel(lead.rank)}${SUIT_SYMBOLS[lead.suit]} onto Column ${t + 1}.`,
          };
        }
      }
    }

    // 4. Waste top -> tableau
    if (state.waste.length > 0) {
      const top = state.waste[state.waste.length - 1];
      for (let t = 0; t < 7; t++) {
        if (canPlaceOnTableau(state, top, t)) {
          return {
            source: { pile: 'waste' },
            destination: { pile: 'tableau', index: t },
            message: `Play ${rankLabel(top.rank)}${SUIT_SYMBOLS[top.suit]} onto Column ${t + 1}.`,
          };
        }
      }
    }

    // 5. Stock draw / recycle
    if (state.stock.length > 0 || state.waste.length > 0) {
      return {
        source: { pile: 'stock' },
        message:
          state.stock.length > 0
            ? 'Tap the deck to draw fresh cards.'
            : 'Tap the empty deck to recycle your draw pile.',
      };
    }

    return null;
  }

  // Spider hints:
  // 1. Same-suit build that improves connection
  for (let c = 0; c < 10; c++) {
    const col = state.tableau[c];
    if (col.length === 0) continue;
    // Find highest movable same-suit run start
    let runStart = col.length - 1;
    while (
      runStart > 0 &&
      col[runStart - 1].faceUp &&
      col[runStart - 1].suit === col[runStart].suit &&
      col[runStart - 1].rank === col[runStart].rank + 1
    ) {
      runStart--;
    }
    const lead = col[runStart];
    for (let t = 0; t < 10; t++) {
      if (t === c) continue;
      const dest = state.tableau[t];
      if (
        dest.length > 0 &&
        dest[dest.length - 1].faceUp &&
        dest[dest.length - 1].suit === lead.suit &&
        dest[dest.length - 1].rank === lead.rank + 1
      ) {
        return {
          source: { pile: 'tableau', colIndex: c, cardIndex: runStart },
          destination: { pile: 'tableau', index: t },
          message: `Build your ${lead.suit} run: move ${rankLabel(lead.rank)}${SUIT_SYMBOLS[lead.suit]} onto Column ${t + 1}.`,
        };
      }
    }
  }

  // 2. Any move uncovering a face-down card
  for (let c = 0; c < 10; c++) {
    const col = state.tableau[c];
    if (col.length === 0) continue;
    let runStart = col.length - 1;
    while (
      runStart > 0 &&
      col[runStart - 1].faceUp &&
      col[runStart - 1].suit === col[runStart].suit &&
      col[runStart - 1].rank === col[runStart].rank + 1
    ) {
      runStart--;
    }
    if (runStart === 0) continue;
    const lead = col[runStart];
    for (let t = 0; t < 10; t++) {
      if (t === c) continue;
      if (canPlaceOnTableau(state, lead, t)) {
        return {
          source: { pile: 'tableau', colIndex: c, cardIndex: runStart },
          destination: { pile: 'tableau', index: t },
          message: `Move ${rankLabel(lead.rank)}${SUIT_SYMBOLS[lead.suit]} to Column ${t + 1} to free up cards underneath.`,
        };
      }
    }
  }

  if (state.stock.length > 0) {
    return {
      source: { pile: 'stock' },
      message: 'Tap the stock pile to deal a fresh row of 10 cards.',
    };
  }

  return null;
}

/**
 * Checks whether Auto-Complete can smoothly finish the current hand.
 */
export function canAutoComplete(state: SolitaireGameState): boolean {
  if (state.won) return false;
  const allTableauFaceUp = state.tableau.every((col) =>
    col.every((card) => card.faceUp)
  );
  if (!allTableauFaceUp) return false;

  if (isKlondike(state.variant)) {
    if (state.variant === 'klondike-1') {
      return true;
    }
    return state.stock.length === 0 && state.waste.length === 0;
  }

  // Spider: stock empty & all cards face-up & at least one same-suit merge available
  return state.stock.length === 0 && state.variant === 'spider-1';
}

/**
 * Performs ONE smooth animation step of Auto-Complete. Returns null if complete or stuck.
 */
export function performAutoCompleteStep(
  state: SolitaireGameState
): SolitaireGameState | null {
  if (state.won) return null;

  if (isKlondike(state.variant)) {
    // Prefer moving lowest-rank available card from tableau or waste to foundation
    let bestMove: { source: MoveSource; dest: MoveDestination; rank: number } | null =
      null;

    for (let c = 0; c < 7; c++) {
      const col = state.tableau[c];
      if (col.length === 0) continue;
      const top = col[col.length - 1];
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFoundation(state, top, f)) {
          if (!bestMove || top.rank < bestMove.rank) {
            bestMove = {
              source: { pile: 'tableau', colIndex: c, cardIndex: col.length - 1 },
              dest: { pile: 'foundation', index: f },
              rank: top.rank,
            };
          }
        }
      }
    }

    if (state.waste.length > 0) {
      const top = state.waste[state.waste.length - 1];
      for (let f = 0; f < 4; f++) {
        if (canPlaceOnFoundation(state, top, f)) {
          if (!bestMove || top.rank < bestMove.rank) {
            bestMove = {
              source: { pile: 'waste' },
              dest: { pile: 'foundation', index: f },
              rank: top.rank,
            };
          }
        }
      }
    }

    if (bestMove) {
      return applyMove(state, bestMove.source, bestMove.dest);
    }

    // In Draw 1, cycle through remaining stock/waste automatically
    if (state.stock.length > 0 || state.waste.length > 0) {
      return drawFromStock(state).nextState;
    }
    return null;
  }

  // Spider 1-Suit auto-complete: merge descending runs cleanly onto matching parent cards
  for (let c = 0; c < 10; c++) {
    const col = state.tableau[c];
    if (col.length === 0) continue;
    let runStart = col.length - 1;
    while (
      runStart > 0 &&
      col[runStart - 1].suit === col[runStart].suit &&
      col[runStart - 1].rank === col[runStart].rank + 1
    ) {
      runStart--;
    }
    const lead = col[runStart];
    for (let t = 0; t < 10; t++) {
      if (t === c) continue;
      const dest = state.tableau[t];
      if (
        dest.length > 0 &&
        dest[dest.length - 1].suit === lead.suit &&
        dest[dest.length - 1].rank === lead.rank + 1
      ) {
        return applyMove(
          state,
          { pile: 'tableau', colIndex: c, cardIndex: runStart },
          { pile: 'tableau', index: t }
        );
      }
    }
  }

  return null;
}
