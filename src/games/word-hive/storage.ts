import { readStorage, writeStorage } from '../../lib/storage';
import type { GameCardMeta } from '../../types/game';
import {
  computeTotalScore,
  getCurrentRank,
  getDailyPuzzle,
  getLocalDateKey,
  getPreviousDateKey,
  type WordHiveMode,
} from './engine';

const STORAGE_KEY = 'word-hive-state';

export interface SavedPuzzleProgress {
  spec: string;
  foundWords: string[];
  outerOrder: string[];
  celebratedPangrams: string[];
  celebratedQueenBee: boolean;
  updatedAt: number;
}

export interface SavedEndlessProgress extends SavedPuzzleProgress {
  puzzleNumber: number;
}

export interface DailyStreakState {
  current: number;
  best: number;
  lastPlayedDate: string | null;
}

export interface WordHiveStats {
  totalWordsFound: number;
  totalPangramsFound: number;
  queenBeesEarned: number;
  endlessPlayed: number;
}

export interface WordHivePersistedState {
  activeMode: WordHiveMode;
  dailySessions: Record<string, SavedPuzzleProgress>;
  endlessCurrent: SavedEndlessProgress | null;
  endlessUsedSpecs: string[];
  dailyStreak: DailyStreakState;
  stats: WordHiveStats;
}

const DEFAULT_STATE: WordHivePersistedState = {
  activeMode: 'daily',
  dailySessions: {},
  endlessCurrent: null,
  endlessUsedSpecs: [],
  dailyStreak: {
    current: 0,
    best: 0,
    lastPlayedDate: null,
  },
  stats: {
    totalWordsFound: 0,
    totalPangramsFound: 0,
    queenBeesEarned: 0,
    endlessPlayed: 0,
  },
};

export function loadWordHiveState(): WordHivePersistedState {
  const raw = readStorage<Partial<WordHivePersistedState>>(STORAGE_KEY, {});
  return {
    activeMode: raw.activeMode === 'endless' ? 'endless' : 'daily',
    dailySessions: raw.dailySessions ?? {},
    endlessCurrent: raw.endlessCurrent ?? null,
    endlessUsedSpecs: Array.isArray(raw.endlessUsedSpecs) ? raw.endlessUsedSpecs : [],
    dailyStreak: {
      ...DEFAULT_STATE.dailyStreak,
      ...(raw.dailyStreak ?? {}),
    },
    stats: {
      ...DEFAULT_STATE.stats,
      ...(raw.stats ?? {}),
    },
  };
}

export function saveWordHiveState(state: WordHivePersistedState): void {
  // Prune daily sessions older than 60 entries to keep localStorage tiny and fast
  const keys = Object.keys(state.dailySessions).sort();
  let prunedDaily = state.dailySessions;
  if (keys.length > 60) {
    prunedDaily = {};
    for (const k of keys.slice(-60)) {
      prunedDaily[k] = state.dailySessions[k];
    }
  }

  writeStorage(STORAGE_KEY, {
    ...state,
    dailySessions: prunedDaily,
  });
}

export function getEffectiveDailyStreak(streak: DailyStreakState, todayKey: string): number {
  if (!streak.lastPlayedDate || streak.current <= 0) return 0;
  if (streak.lastPlayedDate === todayKey) return streak.current;
  if (streak.lastPlayedDate === getPreviousDateKey(todayKey)) return streak.current;
  return 0;
}

export function updateStreakForToday(
  streak: DailyStreakState,
  todayKey: string
): DailyStreakState {
  if (streak.lastPlayedDate === todayKey) {
    return streak;
  }

  const yesterdayKey = getPreviousDateKey(todayKey);
  const nextCurrent = streak.lastPlayedDate === yesterdayKey ? streak.current + 1 : 1;

  return {
    current: nextCurrent,
    best: Math.max(streak.best, nextCurrent),
    lastPlayedDate: todayKey,
  };
}

export function getWordHiveCardMeta(): GameCardMeta | null {
  const state = loadWordHiveState();
  const todayKey = getLocalDateKey();
  const todayPuzzle = getDailyPuzzle(todayKey);
  const todaySession = state.dailySessions[todayKey];
  const activeStreak = getEffectiveDailyStreak(state.dailyStreak, todayKey);

  if (todaySession && todaySession.foundWords.length > 0) {
    const score = computeTotalScore(todaySession.foundWords, todayPuzzle.pangramSet);
    const { current } = getCurrentRank(score, todayPuzzle.ranks);
    return {
      primary: `Today’s Hive: ${current.title} (${todaySession.foundWords.length}/${todayPuzzle.validWords.length} words)`,
      secondary:
        activeStreak > 0
          ? `${activeStreak}-day streak · ${state.stats.totalWordsFound} lifetime words`
          : `${state.stats.totalWordsFound} lifetime words found`,
    };
  }

  if (activeStreak > 0) {
    return {
      primary: `Fresh Daily Hive ready (${todayPuzzle.validWords.length} words)`,
      secondary: `${activeStreak}-day streak active`,
    };
  }

  return {
    primary: `Today’s Daily Hive ready · ${todayPuzzle.validWords.length} words`,
    secondary: 'Plus unlimited Endless Mode offline',
  };
}
