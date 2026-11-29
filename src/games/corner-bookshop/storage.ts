import type { GameCardMeta } from '../../types/game';
import { BOOKSHOP_WORLD, buildDailyVisitorQueue } from './engine';
import type { BookshopStorageState } from './types';

const STORAGE_KEY = 'game-shelf:corner-bookshop:v1';

function createDefaultState(): BookshopStorageState {
  const initialQueue = buildDailyVisitorQueue(1, {});
  return {
    day: 1,
    coins: 12, // A cozy little till of starter coins
    totalServed: 0,
    purchasedUpgrades: [],
    customerProgress: {},
    todayQueue: initialQueue,
    todayIndex: 0,
    todayCoinsEarned: 0,
    todayHighlights: [],
  };
}

export function loadBookshopState(): BookshopStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<BookshopStorageState>;
    const defaults = createDefaultState();

    const day = Math.max(1, Number(parsed.day) || 1);
    const customerProgress =
      parsed.customerProgress && typeof parsed.customerProgress === 'object'
        ? parsed.customerProgress
        : {};
    const todayQueue =
      Array.isArray(parsed.todayQueue) && parsed.todayQueue.length === 3
        ? parsed.todayQueue
        : buildDailyVisitorQueue(day, customerProgress);

    return {
      day,
      coins: typeof parsed.coins === 'number' ? parsed.coins : defaults.coins,
      totalServed: Number(parsed.totalServed) || 0,
      purchasedUpgrades: Array.isArray(parsed.purchasedUpgrades)
        ? parsed.purchasedUpgrades
        : [],
      customerProgress,
      todayQueue,
      todayIndex:
        typeof parsed.todayIndex === 'number'
          ? Math.max(0, Math.min(3, parsed.todayIndex))
          : 0,
      todayCoinsEarned: Number(parsed.todayCoinsEarned) || 0,
      todayHighlights: Array.isArray(parsed.todayHighlights)
        ? parsed.todayHighlights
        : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveBookshopState(state: BookshopStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getBookshopCardMeta(): GameCardMeta | null {
  try {
    const state = loadBookshopState();
    if (state.totalServed === 0 && state.purchasedUpgrades.length === 0) {
      return null;
    }

    const totalUpgrades = BOOKSHOP_WORLD.upgrades.length;
    return {
      primary: `Day ${state.day} · ${state.coins} Cozy Coins`,
      secondary: `${state.purchasedUpgrades.length}/${totalUpgrades} shop upgrades · ${state.totalServed} regulars served`,
    };
  } catch {
    return null;
  }
}
