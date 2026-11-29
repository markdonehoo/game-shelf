export type BookGenre =
  | 'wit'
  | 'mystery'
  | 'adventure'
  | 'nature'
  | 'comfort'
  | 'poetry';

export type TeaId = 'earl-grey' | 'chamomile' | 'peppermint' | 'spiced-chai';

export type ShopUpgradeId =
  | 'flower-vase'
  | 'tea-kettle'
  | 'fairy-lights'
  | 'window-cushions'
  | 'vintage-globe'
  | 'oak-ladder'
  | 'shop-cat'
  | 'fireplace';

export interface TeaItem {
  id: TeaId;
  name: string;
  note: string;
  color: string;
}

export interface ShopUpgrade {
  id: ShopUpgradeId;
  name: string;
  cost: number;
  description: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  genre: BookGenre;
  blurb: string;
  spine: string;
}

export interface CustomerVisit {
  prompt: string;
  preferredGenre: BookGenre;
  secondaryGenre: BookGenre;
  milestone: string;
  greatReply: string;
  goodReply: string;
  mildReply: string;
}

export interface VillageCustomer {
  id: string;
  name: string;
  role: string;
  avatarColor: string;
  initials: string;
  favoriteTea: TeaId;
  visits: CustomerVisit[];
}

export interface BookshopWorld {
  teas: TeaItem[];
  upgrades: ShopUpgrade[];
  books: BookItem[];
  customers: VillageCustomer[];
}

export interface CustomerProgress {
  friendship: number; // 0..10+
  visitsCompleted: number;
  discoveredTea: boolean;
  milestones: string[];
}

export interface RecommendationOutcome {
  customerId: string;
  book: BookItem;
  tea: TeaItem | null;
  quality: 'great' | 'good' | 'warm';
  teaMatched: boolean;
  coinsEarned: number;
  friendshipGained: number;
  replyText: string;
  teaReplyText: string | null;
  newMilestone: string | null;
}

export interface BookshopStorageState {
  day: number;
  coins: number;
  totalServed: number;
  purchasedUpgrades: ShopUpgradeId[];
  customerProgress: Record<string, CustomerProgress>;
  todayQueue: string[]; // 3 customer IDs for the current day
  todayIndex: number; // 0, 1, 2 (3 = day complete)
  todayCoinsEarned: number;
  todayHighlights: string[];
}

export const GENRE_META: Record<BookGenre, { label: string }> = {
  wit: { label: 'Witty & Regency' },
  mystery: { label: 'Cozy Mystery' },
  adventure: { label: 'Sea & Travel' },
  nature: { label: 'Garden & Nature' },
  comfort: { label: 'Baking & Comfort' },
  poetry: { label: 'Poetry & Reflection' },
};

export function getFriendshipTier(points: number): {
  label: string;
  hearts: number;
} {
  if (points >= 6) return { label: 'Kindred Spirit', hearts: 4 };
  if (points >= 4) return { label: 'Dear Friend', hearts: 3 };
  if (points >= 2) return { label: 'Warm Regular', hearts: 2 };
  if (points >= 1) return { label: 'Friendly Face', hearts: 1 };
  return { label: 'First Visit', hearts: 0 };
}
