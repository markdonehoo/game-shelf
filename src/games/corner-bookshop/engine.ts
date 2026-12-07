import worldJson from './data/world.json';
import {
  GENRE_META,
  type BookGenre,
  type BookItem,
  type BookshopWorld,
  type CustomerProgress,
  type CustomerVisit,
  type MorningForecast,
  type RecommendationOutcome,
  type ShopUpgradeId,
  type TeaId,
  type VillageCustomer,
} from './types';

export const BOOKSHOP_WORLD: BookshopWorld =
  worldJson as unknown as BookshopWorld;

export function getCustomerById(id: string): VillageCustomer | undefined {
  return BOOKSHOP_WORLD.customers.find((c) => c.id === id);
}

export function getBookById(id: string): BookItem | undefined {
  return BOOKSHOP_WORLD.books.find((b) => b.id === id);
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
 * Generates an accurate Morning Village Weather & Gossip Note derived from
 * today's actual 3 incoming regulars so attentive morning curation pays off!
 */
export function buildMorningForecast(
  day: number,
  todayQueue: readonly string[],
  progressMap: Record<string, CustomerProgress>
): MorningForecast {
  const weatherHeadlines = [
    'Sunlit Market Morning',
    'Gentle Rain on the Cobbles',
    'Crisp Autumn Breeze',
    'Misty Meadow Dawn',
  ];
  const headline = weatherHeadlines[(day - 1) % weatherHeadlines.length];

  const genres: BookGenre[] = [];
  let suggestedTea: TeaId = 'earl-grey';

  todayQueue.forEach((cid, idx) => {
    const cust = getCustomerById(cid);
    if (!cust) return;
    if (idx === 0) suggestedTea = cust.favoriteTea;
    const visit = getActiveVisitForCustomer(cust, progressMap[cid]);
    if (!genres.includes(visit.preferredGenre)) {
      genres.push(visit.preferredGenre);
    }
  });

  const genreNames = genres.map((g) => GENRE_META[g].label).join(', ');
  const teaName = getTeaById(suggestedTea)?.name ?? 'Earl Grey';

  return {
    headline,
    likelyGenres: genres,
    suggestedTea,
    note: `Village word says neighbors are in the mood for ${genreNames} today—and ${teaName} smells especially inviting!`,
  };
}

/**
 * Deals 9 varied backroom books for morning curation, guaranteeing at least
 * 1 book matching each of today's 3 visitors' preferred genres + rich variety!
 */
export function getMorningBackroomCrate(
  day: number,
  todayQueue: readonly string[],
  progressMap: Record<string, CustomerProgress>
): BookItem[] {
  const rng = createRng(day * 1777 + 41);
  const chosen: BookItem[] = [];
  const usedIds = new Set<string>();

  for (const cid of todayQueue) {
    const cust = getCustomerById(cid);
    if (!cust) continue;
    const visit = getActiveVisitForCustomer(cust, progressMap[cid]);
    const pool = shuffleWithRng(
      BOOKSHOP_WORLD.books.filter(
        (b) => b.genre === visit.preferredGenre && !usedIds.has(b.id)
      ),
      rng
    );
    if (pool[0]) {
      chosen.push(pool[0]);
      usedIds.add(pool[0].id);
    }
  }

  const rest = shuffleWithRng(
    BOOKSHOP_WORLD.books.filter((b) => !usedIds.has(b.id)),
    rng
  );
  for (const b of rest) {
    if (chosen.length >= 9) break;
    chosen.push(b);
    usedIds.add(b.id);
  }

  return shuffleWithRng(chosen, rng);
}

export function fetchEmergencyBackroomBook(
  preferredGenre: BookGenre,
  currentShelfIds: readonly string[]
): BookItem {
  const shelfSet = new Set(currentShelfIds);
  const match = BOOKSHOP_WORLD.books.find(
    (b) => b.genre === preferredGenre && !shelfSet.has(b.id)
  );
  return (
    match ??
    BOOKSHOP_WORLD.books.find((b) => !shelfSet.has(b.id)) ??
    BOOKSHOP_WORLD.books[0]
  );
}

export function evaluateRecommendation(
  customer: VillageCustomer,
  visit: CustomerVisit,
  book: BookItem,
  teaId: TeaId | null,
  existingMilestones: readonly string[],
  ownedUpgrades: readonly ShopUpgradeId[]
): RecommendationOutcome {
  const has = (id: ShopUpgradeId) => ownedUpgrades.includes(id);

  let quality: 'great' | 'good' | 'warm';
  let baseCoins: number;
  let friendshipGained: number;
  let replyText: string;

  if (book.genre === visit.preferredGenre) {
    quality = 'great';
    baseCoins = 14;
    friendshipGained = 2 + (has('fairy-lights') ? 1 : 0);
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

  let perkBonusCoins = 0;
  if (has('fireplace')) perkBonusCoins += 3;
  if (quality === 'great' && has('flower-vase')) perkBonusCoins += 2;
  if (quality === 'warm' && has('window-cushions')) perkBonusCoins += 3;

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
    coinsEarned: baseCoins + teaBonusCoins + perkBonusCoins,
    perkBonusCoins,
    friendshipGained,
    replyText,
    teaReplyText,
    newMilestone,
  };
}
