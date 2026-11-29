import boardsJson from './data/boards.json';
import type {
  ActiveHintState,
  BoardProgress,
  ConnectionsBoard,
  ConnectionsGroup,
  ConnectionsPackId,
  GroupDifficulty,
} from './types';

export const ALL_BOARDS: readonly ConnectionsBoard[] =
  boardsJson as ConnectionsBoard[];

export function getBoardById(id: string): ConnectionsBoard | undefined {
  return ALL_BOARDS.find((b) => b.id === id);
}

export function getBoardsByPack(pack: ConnectionsPackId): ConnectionsBoard[] {
  return ALL_BOARDS.filter((b) => b.pack === pack);
}

// Deterministic seeded shuffle so initial board layout is nicely scrambled & reproducible
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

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

export function shuffleWords(
  words: readonly string[],
  seed?: number
): string[] {
  const arr = [...words];
  const rng = seed !== undefined ? createRng(seed) : Math.random;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createInitialProgress(board: ConnectionsBoard): BoardProgress {
  const allWords = board.groups.flatMap((g) => g.words);
  const shuffled = shuffleWords(allWords, hashString(board.id + ':v1'));
  return {
    boardId: board.id,
    tileOrder: shuffled,
    solvedDifficulties: [],
    mistakesMade: 0,
    guessHistory: [],
    guessTiers: [],
    status: 'playing',
    hint: null,
    hintsUsed: 0,
  };
}

export function getWordDifficulty(
  board: ConnectionsBoard,
  word: string
): GroupDifficulty {
  for (const g of board.groups) {
    if (g.words.includes(word)) return g.difficulty;
  }
  return 'yellow';
}

export function getGroupByDifficulty(
  board: ConnectionsBoard,
  difficulty: GroupDifficulty
): ConnectionsGroup | undefined {
  return board.groups.find((g) => g.difficulty === difficulty);
}

export type GuessEvaluation =
  | { kind: 'duplicate' }
  | { kind: 'match'; group: ConnectionsGroup; tiers: GroupDifficulty[] }
  | { kind: 'one-away'; tiers: GroupDifficulty[] }
  | { kind: 'miss'; tiers: GroupDifficulty[] };

export function evaluateGuess(
  board: ConnectionsBoard,
  selectedWords: readonly string[],
  previousGuesses: readonly (readonly string[])[]
): GuessEvaluation {
  const sorted = [...selectedWords].sort();
  const key = sorted.join('|');
  const alreadyGuessed = previousGuesses.some(
    (g) => [...g].sort().join('|') === key
  );
  if (alreadyGuessed) {
    return { kind: 'duplicate' };
  }

  const tiers = selectedWords.map((w) => getWordDifficulty(board, w));

  // Count how many selected words belong to each group
  for (const group of board.groups) {
    const matches = selectedWords.filter((w) => group.words.includes(w)).length;
    if (matches === 4) {
      return { kind: 'match', group, tiers };
    }
    if (matches === 3) {
      return { kind: 'one-away', tiers };
    }
  }

  return { kind: 'miss', tiers };
}

/**
 * Progressive Gentle Hint:
 * - If no hint is active for an unsolved group, reveal the category title of the
 *   easiest unsolved group (Yellow -> Green -> Blue -> Purple).
 * - If the title hint is already shown for that group, upgrade it to also highlight
 *   2 words on the board that belong to that group!
 */
export function computeNextHint(
  board: ConnectionsBoard,
  progress: BoardProgress
): ActiveHintState | null {
  const solvedSet = new Set(progress.solvedDifficulties);
  const unsolvedGroups = board.groups.filter(
    (g) => !solvedSet.has(g.difficulty)
  );
  if (unsolvedGroups.length === 0) return null;

  // If current hint is still unsolved and only at 'title' stage, upgrade to 'pair'
  if (
    progress.hint &&
    !solvedSet.has(progress.hint.difficulty) &&
    progress.hint.stage === 'title'
  ) {
    const targetGroup = getGroupByDifficulty(board, progress.hint.difficulty);
    if (targetGroup) {
      const remaining = targetGroup.words.filter((w) =>
        progress.tileOrder.includes(w)
      );
      return {
        difficulty: targetGroup.difficulty,
        stage: 'pair',
        highlightedWords: remaining.slice(0, 2),
      };
    }
  }

  // Otherwise pick the easiest unsolved group (or next unsolved group if pair already shown)
  let target = unsolvedGroups[0];
  if (
    progress.hint &&
    progress.hint.stage === 'pair' &&
    unsolvedGroups.length > 1
  ) {
    const nextGroup = unsolvedGroups.find(
      (g) => g.difficulty !== progress.hint!.difficulty
    );
    if (nextGroup) target = nextGroup;
  }

  return {
    difficulty: target.difficulty,
    stage: 'title',
    highlightedWords: [],
  };
}
