import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Coffee,
  Coins,
  Heart,
  Moon,
  Sparkles,
  Store,
  Sun,
  Users,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  BOOKSHOP_WORLD,
  buildDailyVisitorQueue,
  evaluateRecommendation,
  getActiveVisitForCustomer,
  getCustomerById,
  getTeaById,
  pickThreeBookChoices,
} from './engine';
import { loadBookshopState, saveBookshopState } from './storage';
import {
  GENRE_META,
  getFriendshipTier,
  type BookshopStorageState,
  type RecommendationOutcome,
  type ShopUpgradeId,
  type TeaId,
} from './types';
import { BookshopScene } from './components/BookshopScene';
import { ShopUpgradesPanel } from './components/ShopUpgradesPanel';
import { GuestbookPanel } from './components/GuestbookPanel';

type BookshopTab = 'counter' | 'upgrades' | 'guestbook';

export function CornerBookshopGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<BookshopStorageState>(() =>
    loadBookshopState()
  );
  const [tab, setTab] = useState<BookshopTab>('counter');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [selectedTeaId, setSelectedTeaId] = useState<TeaId | null>(null);
  const [outcome, setOutcome] = useState<RecommendationOutcome | null>(null);
  const [upgradeBanner, setUpgradeBanner] = useState<string | null>(null);

  useEffect(() => {
    saveBookshopState(store);
  }, [store]);

  const isDayDone = store.todayIndex >= 3 && !outcome;

  const currentCustomerId =
    store.todayIndex < store.todayQueue.length
      ? store.todayQueue[store.todayIndex]
      : null;

  const currentCustomer = useMemo(
    () => (currentCustomerId ? getCustomerById(currentCustomerId) ?? null : null),
    [currentCustomerId]
  );

  const currentProgress = currentCustomer
    ? store.customerProgress[currentCustomer.id]
    : undefined;

  const activeVisit = useMemo(
    () =>
      currentCustomer
        ? getActiveVisitForCustomer(currentCustomer, currentProgress)
        : null,
    [currentCustomer, currentProgress]
  );

  const bookChoices = useMemo(() => {
    if (!activeVisit) return [];
    return pickThreeBookChoices(activeVisit, store.day, store.todayIndex);
  }, [activeVisit, store.day, store.todayIndex]);

  const handleServeCustomer = useCallback(() => {
    if (!currentCustomer || !activeVisit || !selectedBookId) return;
    const chosenBook = bookChoices.find((b) => b.id === selectedBookId);
    if (!chosenBook) return;

    const existing = store.customerProgress[currentCustomer.id] ?? {
      friendship: 0,
      visitsCompleted: 0,
      discoveredTea: false,
      milestones: [],
    };

    const result = evaluateRecommendation(
      currentCustomer,
      activeVisit,
      chosenBook,
      selectedTeaId,
      existing.milestones
    );

    setOutcome(result);

    setStore((prev) => {
      const prevCust = prev.customerProgress[currentCustomer.id] ?? {
        friendship: 0,
        visitsCompleted: 0,
        discoveredTea: false,
        milestones: [],
      };
      const updatedMilestones = result.newMilestone
        ? [...prevCust.milestones, result.newMilestone]
        : prevCust.milestones;

      return {
        ...prev,
        coins: prev.coins + result.coinsEarned,
        totalServed: prev.totalServed + 1,
        todayCoinsEarned: prev.todayCoinsEarned + result.coinsEarned,
        todayHighlights: [
          ...prev.todayHighlights,
          `${currentCustomer.name} loved “${chosenBook.title}”${
            result.tea ? ` with ${result.tea.name}` : ''
          } (+${result.coinsEarned} coins)`,
        ],
        customerProgress: {
          ...prev.customerProgress,
          [currentCustomer.id]: {
            friendship: prevCust.friendship + result.friendshipGained,
            visitsCompleted: prevCust.visitsCompleted + 1,
            discoveredTea: prevCust.discoveredTea || result.teaMatched,
            milestones: updatedMilestones,
          },
        },
      };
    });
  }, [
    activeVisit,
    bookChoices,
    currentCustomer,
    selectedBookId,
    selectedTeaId,
    store.customerProgress,
  ]);

  const handleNextVisitor = useCallback(() => {
    setOutcome(null);
    setSelectedBookId(null);
    setSelectedTeaId(null);
    setStore((prev) => ({
      ...prev,
      todayIndex: Math.min(3, prev.todayIndex + 1),
    }));
  }, []);

  const handleStartNextDay = useCallback(() => {
    setOutcome(null);
    setSelectedBookId(null);
    setSelectedTeaId(null);
    setUpgradeBanner(null);
    setStore((prev) => {
      const nextDay = prev.day + 1;
      const nextQueue = buildDailyVisitorQueue(
        nextDay,
        prev.customerProgress,
        prev.todayQueue
      );
      return {
        ...prev,
        day: nextDay,
        todayQueue: nextQueue,
        todayIndex: 0,
        todayCoinsEarned: 0,
        todayHighlights: [],
      };
    });
    setTab('counter');
  }, []);

  const handleBuyUpgrade = useCallback((id: ShopUpgradeId) => {
    const up = BOOKSHOP_WORLD.upgrades.find((u) => u.id === id);
    if (!up) return;

    setStore((prev) => {
      if (prev.purchasedUpgrades.includes(id) || prev.coins < up.cost) {
        return prev;
      }
      return {
        ...prev,
        coins: prev.coins - up.cost,
        purchasedUpgrades: [...prev.purchasedUpgrades, id],
      };
    });
    setUpgradeBanner(`✨ Placed your new ${up.name} in the bookshop!`);
  }, []);

  const canAffordAnyUpgrade = BOOKSHOP_WORLD.upgrades.some(
    (u) => !store.purchasedUpgrades.includes(u.id) && store.coins >= u.cost
  );

  const metCount = BOOKSHOP_WORLD.customers.filter(
    (c) => (store.customerProgress[c.id]?.visitsCompleted ?? 0) > 0
  ).length;

  const visitorLabel = isDayDone
    ? 'Closed for the Evening'
    : `Visitor ${Math.min(3, store.todayIndex + 1)} of 3`;

  const knownFavTea =
    currentCustomer && currentProgress?.discoveredTea
      ? getTeaById(currentCustomer.favoriteTea)
      : null;

  const currentTier = getFriendshipTier(currentProgress?.friendship ?? 0);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Shelf</span>
          </button>

          <div>
            <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
              The Corner Bookshop
            </h2>
            <p className="text-xs text-ink-muted">
              Zero timers · Zero rent · Cozy books, tea &amp; village friends
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-honey/35 bg-amber-soft px-4 py-2 text-sm font-extrabold text-ink shadow-2xs">
          <Coins className="h-4 w-4 text-amber-honey" />
          <span>{store.coins} Cozy Coins</span>
        </div>
      </div>

      {/* Live Upgrading Inline SVG Bookshop Scene */}
      <BookshopScene
        purchasedUpgrades={store.purchasedUpgrades}
        day={store.day}
        visitorCountLabel={visitorLabel}
        isNightClosed={isDayDone}
        className="mb-4"
      />

      {upgradeBanner && (
        <div
          role="status"
          className="animate-gentle-pop mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald/30 bg-emerald-soft/80 px-4 py-2.5 text-sm font-bold text-emerald"
        >
          <span>{upgradeBanner}</span>
          <button
            type="button"
            onClick={() => setUpgradeBanner(null)}
            className="text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3-Tab Navigation: Front Counter / Shop Upgrades / Regulars' Guestbook */}
      <div
        role="tablist"
        aria-label="Bookshop sections"
        className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-oak bg-card p-1.5 shadow-2xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'counter'}
          onClick={() => setTab('counter')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'counter'
              ? 'bg-walnut text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>Front Counter</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'upgrades'}
          onClick={() => setTab('upgrades')}
          className={`relative inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'upgrades'
              ? 'bg-walnut text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <Store className="h-4 w-4 shrink-0" />
          <span>
            Upgrades ({store.purchasedUpgrades.length}/
            {BOOKSHOP_WORLD.upgrades.length})
          </span>
          {canAffordAnyUpgrade && tab !== 'upgrades' && (
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-amber-honey"
            />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'guestbook'}
          onClick={() => setTab('guestbook')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'guestbook'
              ? 'bg-walnut text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <Users className="h-4 w-4 shrink-0" />
          <span>
            Guestbook ({metCount}/{BOOKSHOP_WORLD.customers.length})
          </span>
        </button>
      </div>

      {/* TAB 1: FRONT COUNTER */}
      {tab === 'counter' && (
        <section className="animate-fade-up rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
          {isDayDone ? (
            /* Evening Close-Up Summary */
            <div className="py-4 text-center">
              <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-ink-soft text-indigo-ink">
                <Moon className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-ink">
                A Lovely Day {store.day} at the Shop!
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                You earned{' '}
                <strong className="text-ink">
                  {store.todayCoinsEarned} Cozy Coins
                </strong>{' '}
                today and sent three neighbors home smiling.
              </p>

              {store.todayHighlights.length > 0 && (
                <ul className="mx-auto mt-5 max-w-lg space-y-2 text-left">
                  {store.todayHighlights.map((line, idx) => (
                    <li
                      key={idx}
                      className="rounded-2xl border border-oak bg-card-warm/80 px-4 py-2.5 text-sm font-medium text-ink"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleStartNextDay}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-walnut px-6 py-2.5 text-base font-bold text-white shadow-xs transition hover:bg-walnut-hover active:scale-[0.98]"
                >
                  <Sun className="h-5 w-5 text-amber-glow" />
                  <span>Open for Day {store.day + 1}</span>
                </button>

                {canAffordAnyUpgrade && (
                  <button
                    type="button"
                    onClick={() => setTab('upgrades')}
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-amber-honey/45 bg-amber-soft px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-amber-glow/50"
                  >
                    <Sparkles className="h-4 w-4 text-amber-honey" />
                    <span>Browse Shop Upgrades</span>
                  </button>
                )}
              </div>
            </div>
          ) : outcome && currentCustomer ? (
            /* Warm Customer Reaction Card */
            <div className="animate-gentle-pop">
              <div className="flex items-start gap-3.5">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-serif text-lg font-extrabold text-white shadow-xs"
                  style={{ backgroundColor: currentCustomer.avatarColor }}
                >
                  {currentCustomer.initials}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-ink">
                      {currentCustomer.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                        outcome.quality === 'great'
                          ? 'bg-emerald-soft text-emerald'
                          : outcome.quality === 'good'
                            ? 'bg-amber-soft text-amber-honey'
                            : 'bg-walnut-soft text-walnut'
                      }`}
                    >
                      {outcome.quality === 'great'
                        ? 'Spot-On Match!'
                        : outcome.quality === 'good'
                          ? 'Lovely Match'
                          : 'Warm Discovery'}
                    </span>
                  </div>

                  <p className="mt-2 rounded-2xl border border-oak bg-card-warm px-4 py-3 font-serif text-base leading-relaxed text-ink">
                    “{outcome.replyText}”
                  </p>

                  {outcome.teaReplyText && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-walnut">
                      <Coffee className="h-3.5 w-3.5" />
                      <span>{outcome.teaReplyText}</span>
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-3 py-1 text-ink">
                      <Coins className="h-3.5 w-3.5 text-amber-honey" />+
                      {outcome.coinsEarned} Cozy Coins
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-coral-soft px-3 py-1 text-coral">
                      <Heart className="h-3.5 w-3.5 fill-coral" />+
                      {outcome.friendshipGained} Friendship
                    </span>
                    {outcome.newMilestone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-soft px-3 py-1 text-emerald">
                        <Sparkles className="h-3.5 w-3.5" />
                        Guestbook: {outcome.newMilestone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextVisitor}
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-walnut px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-walnut-hover active:scale-[0.98]"
                >
                  <span>
                    {store.todayIndex >= 2
                      ? 'Close Shop for the Evening'
                      : 'Welcome Next Regular'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : currentCustomer && activeVisit ? (
            /* Active Customer Prompt + 3 Books + Optional Tea */
            <div>
              {/* Customer Header & Dialogue */}
              <div className="mb-5 flex items-start gap-3.5">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-serif text-lg font-extrabold text-white shadow-xs"
                  style={{ backgroundColor: currentCustomer.avatarColor }}
                >
                  {currentCustomer.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-ink">
                      {currentCustomer.name}
                    </h3>
                    <span className="text-xs font-semibold text-ink-muted">
                      · {currentCustomer.role}
                    </span>
                    <span className="rounded-full bg-walnut-soft px-2.5 py-0.5 text-[11px] font-bold text-walnut">
                      {currentTier.label}
                    </span>
                    {knownFavTea && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">
                        <Coffee className="h-3 w-3 text-amber-honey" />
                        Loves {knownFavTea.name}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 rounded-2xl border border-oak bg-card-warm px-4 py-3.5 font-serif text-base leading-relaxed text-ink sm:text-[1.06rem]">
                    “{activeVisit.prompt}”
                  </p>
                </div>
              </div>

              {/* 1. Choose 1 of 3 Books */}
              <div className="mb-5">
                <div className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                  1. Recommend a Book
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {bookChoices.map((book) => {
                    const selected = selectedBookId === book.id;
                    return (
                      <button
                        key={book.id}
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className={`flex overflow-hidden rounded-2xl border text-left transition active:scale-[0.98] ${
                          selected
                            ? 'border-walnut bg-walnut-soft/75 ring-2 ring-walnut/30 shadow-xs'
                            : 'border-oak bg-card hover:border-walnut/45 hover:bg-card-warm'
                        }`}
                      >
                        <div
                          className="w-3 shrink-0"
                          style={{ backgroundColor: book.spine }}
                          aria-hidden="true"
                        />
                        <div className="flex flex-1 flex-col p-3.5">
                          <span className="mb-1 self-start rounded-full border border-oak bg-linen px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                            {GENRE_META[book.genre].label}
                          </span>
                          <div className="font-serif text-base font-bold leading-snug text-ink">
                            {book.title}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-ink-soft">
                            by {book.author}
                          </div>
                          <p className="mt-2 flex-1 text-xs leading-relaxed text-ink-muted">
                            {book.blurb}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Optional Tea Pairing */}
              <div className="mb-6">
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                  2. Pair with a Cup of Tea (Optional)
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTeaId(null)}
                    className={`min-h-[42px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                      selectedTeaId === null
                        ? 'border-walnut bg-walnut text-white'
                        : 'border-oak bg-linen/70 text-ink-muted hover:text-ink'
                    }`}
                  >
                    Book Only
                  </button>
                  {BOOKSHOP_WORLD.teas.map((tea) => {
                    const active = selectedTeaId === tea.id;
                    return (
                      <button
                        key={tea.id}
                        type="button"
                        onClick={() => setSelectedTeaId(tea.id)}
                        title={tea.note}
                        className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-walnut bg-walnut text-white shadow-2xs'
                            : 'border-oak bg-card text-ink hover:border-walnut/45 hover:bg-card-warm'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: tea.color }}
                        />
                        <span>{tea.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Serve CTA */}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!selectedBookId}
                  onClick={handleServeCustomer}
                  className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-walnut px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-walnut-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-oak-strong disabled:text-ink-muted sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Recommend &amp; Serve</span>
                </button>
              </div>
            </div>
          ) : null}
        </section>
      )}

      {/* TAB 2: SHOP UPGRADES */}
      {tab === 'upgrades' && (
        <ShopUpgradesPanel
          coins={store.coins}
          purchasedUpgrades={store.purchasedUpgrades}
          onBuyUpgrade={handleBuyUpgrade}
        />
      )}

      {/* TAB 3: REGULARS' GUESTBOOK */}
      {tab === 'guestbook' && (
        <GuestbookPanel customerProgress={store.customerProgress} />
      )}
    </main>
  );
}
