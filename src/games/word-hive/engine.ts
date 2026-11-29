import dictionaryRaw from './data/dictionary.json';
import puzzleSpecsRaw from './data/puzzles.json';

export type WordHiveMode = 'daily' | 'endless';

export interface RankDefinition {
  id: string;
  title: string;
  ratio: number;
  minPoints: number;
  tagline: string;
}

export interface WordHivePuzzle {
  id: string;
  spec: string; // 7 chars: [center, ...6 outer]
  center: string;
  outer: string[];
  letters: string[]; // all 7 letters
  validWords: string[]; // sorted A-Z
  validWordSet: Set<string>;
  pangrams: string[];
  pangramSet: Set<string>;
  maxScore: number;
  ranks: RankDefinition[];
  mode: WordHiveMode;
  label: string;
  dateKey?: string;
}

export interface ValidationResult {
  ok: boolean;
  reason?: 'empty' | 'too-short' | 'bad-letter' | 'missing-center' | 'already-found' | 'not-in-dict';
  message: string;
  points?: number;
  isPangram?: boolean;
}

export interface LetterHintRow {
  letter: string;
  lengths: Array<{ length: number; isPangram: boolean }>;
  remainingCount: number;
}

const DICTIONARY: readonly string[] = dictionaryRaw as string[];
const PUZZLE_SPECS: readonly string[] = puzzleSpecsRaw as string[];

const BASE_RANKS: Array<{ id: string; title: string; ratio: number; tagline: string }> = [
  { id: 'sprout', title: 'Sprout', ratio: 0, tagline: 'Just warming up' },
  { id: 'budding', title: 'Budding', ratio: 0.12, tagline: 'Finding your rhythm' },
  { id: 'clever', title: 'Clever', ratio: 0.25, tagline: 'Seeing hidden patterns' },
  { id: 'sharp', title: 'Sharp', ratio: 0.45, tagline: 'Impressive vocabulary' },
  { id: 'wordsmith', title: 'Wordsmith', ratio: 0.7, tagline: 'A true craftsperson of words' },
  { id: 'queen-bee', title: 'Queen Bee', ratio: 1, tagline: 'Every single word discovered!' },
];

const PRAISE_WORDS = [
  'Lovely!',
  'Nice find!',
  'Well spotted!',
  'Clever!',
  'Splendid!',
  'Warm work!',
];

export function isPangramWord(word: string, allLetters: readonly string[]): boolean {
  if (word.length < 7) return false;
  for (const ch of allLetters) {
    if (!word.includes(ch)) return false;
  }
  return true;
}

export function scoreWord(word: string, pangramSet: Set<string>): number {
  if (word.length === 4) return 1;
  return word.length + (pangramSet.has(word) ? 7 : 0);
}

export function computeTotalScore(foundWords: readonly string[], pangramSet: Set<string>): number {
  let total = 0;
  for (const w of foundWords) {
    total += scoreWord(w, pangramSet);
  }
  return total;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailySpecForDate(dateKey: string): string {
  // Use days since fixed epoch (2025-01-01) so consecutive calendar days always get distinct puzzles
  const [y, m, d] = dateKey.split('-').map(Number);
  const utcDay = Math.floor(Date.UTC(y, (m ?? 1) - 1, d ?? 1) / 86_400_000);
  const epochDay = Math.floor(Date.UTC(2025, 0, 1) / 86_400_000);
  const offset = utcDay - epochDay;
  const idx = ((offset % PUZZLE_SPECS.length) + PUZZLE_SPECS.length) % PUZZLE_SPECS.length;
  return PUZZLE_SPECS[idx];
}

export function pickNextEndlessSpec(
  usedSpecs: readonly string[],
  avoidSpec?: string
): string {
  const usedSet = new Set(usedSpecs);
  if (avoidSpec) usedSet.add(avoidSpec);

  const unused = PUZZLE_SPECS.filter((s) => !usedSet.has(s));
  const pool = unused.length > 0 ? unused : PUZZLE_SPECS.filter((s) => s !== avoidSpec);
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? PUZZLE_SPECS[0];
}

const puzzleCache = new Map<string, WordHivePuzzle>();

export function buildPuzzleFromSpec(
  spec: string,
  options: {
    id: string;
    mode: WordHiveMode;
    label: string;
    dateKey?: string;
  }
): WordHivePuzzle {
  const cacheKey = `${options.id}:${spec}`;
  const cached = puzzleCache.get(cacheKey);
  if (cached) return cached;

  const normalized = spec.toLowerCase();
  const center = normalized[0];
  const outer = normalized.slice(1, 7).split('');
  const letters = [center, ...outer];
  const letterSet = new Set(letters);

  const validWords: string[] = [];
  const pangrams: string[] = [];

  for (let i = 0; i < DICTIONARY.length; i++) {
    const word = DICTIONARY[i];
    if (!word.includes(center)) continue;
    let valid = true;
    for (let j = 0; j < word.length; j++) {
      if (!letterSet.has(word[j])) {
        valid = false;
        break;
      }
    }
    if (!valid) continue;
    validWords.push(word);
    if (isPangramWord(word, letters)) {
      pangrams.push(word);
    }
  }

  validWords.sort();
  pangrams.sort();

  const validWordSet = new Set(validWords);
  const pangramSet = new Set(pangrams);
  const maxScore = computeTotalScore(validWords, pangramSet);

  // Compute monotonically increasing rank thresholds
  let lastMin = -1;
  const ranks: RankDefinition[] = BASE_RANKS.map((r) => {
    let minPoints = r.ratio === 1 ? maxScore : Math.round(maxScore * r.ratio);
    if (r.ratio === 0) minPoints = 0;
    else if (r.ratio < 1 && minPoints <= lastMin) minPoints = lastMin + 1;
    if (r.ratio < 1 && minPoints >= maxScore) minPoints = Math.max(lastMin + 1, maxScore - 1);
    lastMin = minPoints;
    return {
      ...r,
      minPoints,
    };
  });

  const puzzle: WordHivePuzzle = {
    id: options.id,
    spec: normalized,
    center,
    outer,
    letters,
    validWords,
    validWordSet,
    pangrams,
    pangramSet,
    maxScore,
    ranks,
    mode: options.mode,
    label: options.label,
    dateKey: options.dateKey,
  };

  puzzleCache.set(cacheKey, puzzle);
  return puzzle;
}

export function getDailyPuzzle(dateKey: string = getLocalDateKey()): WordHivePuzzle {
  const spec = getDailySpecForDate(dateKey);
  return buildPuzzleFromSpec(spec, {
    id: `daily-${dateKey}`,
    mode: 'daily',
    label: `Daily Hive · ${formatReadableDate(dateKey)}`,
    dateKey,
  });
}

export function getEndlessPuzzle(spec: string, puzzleNumber: number): WordHivePuzzle {
  return buildPuzzleFromSpec(spec, {
    id: `endless-${puzzleNumber}-${spec}`,
    mode: 'endless',
    label: `Endless Hive #${puzzleNumber}`,
  });
}

export function getCurrentRank(
  score: number,
  ranks: readonly RankDefinition[]
): { current: RankDefinition; next: RankDefinition | null; index: number } {
  let idx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (score >= ranks[i].minPoints) {
      idx = i;
    }
  }
  return {
    current: ranks[idx],
    next: idx + 1 < ranks.length ? ranks[idx + 1] : null,
    index: idx,
  };
}

export function validateGuess(
  rawInput: string,
  puzzle: WordHivePuzzle,
  foundWords: readonly string[]
): ValidationResult {
  const word = rawInput.trim().toLowerCase();
  if (!word) {
    return { ok: false, reason: 'empty', message: '' };
  }

  if (word.length < 4) {
    return {
      ok: false,
      reason: 'too-short',
      message: 'Too short — words need at least 4 letters',
    };
  }

  const allowed = new Set(puzzle.letters);
  for (const ch of word) {
    if (!allowed.has(ch)) {
      return {
        ok: false,
        reason: 'bad-letter',
        message: `“${ch.toUpperCase()}” isn’t in this hive`,
      };
    }
  }

  if (!word.includes(puzzle.center)) {
    return {
      ok: false,
      reason: 'missing-center',
      message: `Must use the center letter ${puzzle.center.toUpperCase()}`,
    };
  }

  if (foundWords.includes(word)) {
    return {
      ok: false,
      reason: 'already-found',
      message: 'Already in your found list',
    };
  }

  if (!puzzle.validWordSet.has(word)) {
    return {
      ok: false,
      reason: 'not-in-dict',
      message: 'Not in the Word Hive dictionary',
    };
  }

  const isPangram = puzzle.pangramSet.has(word);
  const points = scoreWord(word, puzzle.pangramSet);
  const praise = isPangram
    ? `Pangram! +${points} points`
    : `${PRAISE_WORDS[hashString(word) % PRAISE_WORDS.length]} +${points} ${
        points === 1 ? 'pt' : 'pts'
      }`;

  return {
    ok: true,
    message: praise,
    points,
    isPangram,
  };
}

export function getRemainingWords(
  puzzle: WordHivePuzzle,
  foundWords: readonly string[]
): string[] {
  const foundSet = new Set(foundWords);
  return puzzle.validWords.filter((w) => !foundSet.has(w));
}

export function buildLetterHintMatrix(
  remainingWords: readonly string[],
  pangramSet: Set<string>
): LetterHintRow[] {
  const byLetter = new Map<string, Array<{ length: number; isPangram: boolean }>>();

  for (const w of remainingWords) {
    const first = w[0];
    let list = byLetter.get(first);
    if (!list) {
      list = [];
      byLetter.set(first, list);
    }
    list.push({ length: w.length, isPangram: pangramSet.has(w) });
  }

  return Array.from(byLetter.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, items]) => ({
      letter,
      lengths: items.sort((a, b) => a.length - b.length),
      remainingCount: items.length,
    }));
}

export function orderHintCandidates(
  remainingWords: readonly string[],
  pangramSet: Set<string>
): string[] {
  // Prioritize shorter, approachable words first, then medium words, keeping pangrams discoverable
  return [...remainingWords].sort((a, b) => {
    const aP = pangramSet.has(a) ? 1 : 0;
    const bP = pangramSet.has(b) ? 1 : 0;
    if (a.length !== b.length) return a.length - b.length;
    if (aP !== bP) return aP - bP;
    return a.localeCompare(b);
  });
}

export function shuffleLetters(letters: readonly string[]): string[] {
  const copy = [...letters];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Ensure at least one letter moved when length > 1
  if (copy.length > 1 && copy.every((ch, idx) => ch === letters[idx])) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}
