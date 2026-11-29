import worldJson from './data/world.json';
import type {
  BookItem,
  BookshopWorld,
  CustomerProgress,
  CustomerVisit,
  RecommendationOutcome,
  TeaId,
  VillageCustomer,
} from './types';

export const BOOKSHOP_WORLD: BookshopWorld =
  worldJson as unknown as BookshopWorld;

export function getCustomerById(id: string): VillageCustomer | undefined {
  return BOOKSHOP_WORLD.customers.find((c) => c.id === id);
}

export function getTeaById(id: TeaId) {
  return BOOKSHOP_WORLD.teas.find((t) => t.id === id) ?? null;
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

function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks 3 distinct village regulars for the given Day, gently favoring
 * regulars with fewer visits so everyone gets to shine and advance their storyline.
 */
export function buildDailyVisitorQueue(
  day: number,
  progressMap: Record<string, CustomerProgress>,
  previousQueue: readonly string[] = []
): string[] {
  const rng = createRng(day * 4999 + 173);
  const prevSet = new Set(previousQueue);

  const ranked = [...BOOKSHOP_WORLD.customers].sort((a, b) => {
    const visitsA = progressMap[a.id]?.visitsCompleted ?? 0;
    const visitsB = progressMap[b.id]?.visitsCompleted ?? 0;
    // Slightly deprioritize yesterday's exact trio so each day feels fresh
    const scoreA = visitsA * 3 + (prevSet.has(a.id) ? 4 : 0) + rng() * 2.5;
    const scoreB = visitsB * 3 + (prevSet.has(b.id) ? 4 : 0) + rng() * 2.5;
    return scoreA - scoreB;
  });

  return ranked.slice(0, 3).map((c) => c.id);
}

export function getActiveVisitForCustomer(
  customer: VillageCustomer,
  progress?: CustomerProgress
): CustomerVisit {
  const completed = progress?.visitsCompleted ?? 0;
  const idx = completed % customer.visits.length;
  return customer.visits[idx];
}

/**
 * Selects 3 varied books for the current visitor:
 *  - 1 from preferredGenre (Great Match)
 *  - 1 from secondaryGenre (Good Match)
 *  - 1 wild-card from a different genre (Warm Reaction)
 * Deterministically shuffled by day + visitor index so refreshing keeps the same shelf offer.
 */
export function pickThreeBookChoices(
  visit: CustomerVisit,
  day: number,
  visitorIndex: number
): BookItem[] {
  const rng = createRng(day * 997 + visitorIndex * 131 + visit.prompt.length);

  const preferredPool = BOOKSHOP_WORLD.books.filter(
    (b) => b.genre === visit.preferredGenre
  );
  const secondaryPool = BOOKSHOP_WORLD.books.filter(
    (b) => b.genre === visit.secondaryGenre
  );
  const wildcardPool = BOOKSHOP_WORLD.books.filter(
    (b) =>
      b.genre !== visit.preferredGenre && b.genre !== visit.secondaryGenre
  );

  const pickOne = (pool: BookItem[]) =>
    pool[Math.floor(rng() * pool.length)] ?? BOOKSHOP_WORLD.books[0];

  const trio = [
    pickOne(preferredPool),
    pickOne(secondaryPool),
    pickOne(wildcardPool),
  ];

  return shuffleWithRng(trio, rng);
}

export function evaluateRecommendation(
  customer: VillageCustomer,
  visit: CustomerVisit,
  book: BookItem,
  teaId: TeaId | null,
  existingMilestones: readonly string[]
): RecommendationOutcome {
  let quality: 'great' | 'good' | 'warm';
  let baseCoins: number;
  let friendshipGained: number;
  let replyText: string;

  if (book.genre === visit.preferredGenre) {
    quality = 'great';
    baseCoins = 14;
    friendshipGained = 2;
    replyText = visit.greatReply;
  } else if (book.genre === visit.secondaryGenre) {
    quality = 'good';
    baseCoins = 10;
    friendshipGained = 1;
    replyText = visit.goodReply;
  } else {
    quality = 'warm';
    baseCoins = 7;
    friendshipGained = 1;
    replyText = visit.mildReply;
  }

  const tea = teaId ? getTeaById(teaId) : null;
  const teaMatched = Boolean(tea && tea.id === customer.favoriteTea);
  const teaBonusCoins = tea ? (teaMatched ? 5 : 2) : 0;

  let teaReplyText: string | null = null;
  if (tea && teaMatched) {
    teaReplyText = `“And ${tea.name}—my absolute favorite! How thoughtful of you!” (+5 Tea Bonus)`;
  } else if (tea) {
    teaReplyText = `“Thank you for the comforting cup of ${tea.name}—it smells heavenly!” (+2 Tea Bonus)`;
  }

  const newMilestone =
    quality !== 'warm' && !existingMilestones.includes(visit.milestone)
      ? visit.milestone
      : null;

  return {
    customerId: customer.id,
    book,
    tea,
    quality,
    teaMatched,
    coinsEarned: baseCoins + teaBonusCoins,
    friendshipGained,
    replyText,
    teaReplyText,
    newMilestone,
  };
}
