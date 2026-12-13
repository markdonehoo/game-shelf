import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Grid2x2,
  Heart,
  History,
  Layers,
  Puzzle,
  RotateCcw,
  Sparkles,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import {
  FILTER_TAG_BY_ID,
  getGameCategory,
  getGameFilterTags,
  getGameShelfOrder,
  SHELF_CATEGORIES,
  SHELF_FILTER_TAGS,
} from '../games/shelfCatalog';
import type {
  GameAccent,
  GameCardMeta,
  GameDefinition,
  ShelfCategoryId,
  ShelfFilterTagId,
} from '../types/game';

interface HomeShelfProps {
  games: GameDefinition[];
  onSelectGame: (gameId: string) => void;
  favoriteGameIds?: readonly string[];
  recentGameIds?: readonly string[];
  quickShelfCollapsed?: boolean;
  onToggleFavoriteGame?: (gameId: string) => void;
  onToggleQuickShelfCollapsed?: () => void;
}

const ACCENT_STYLES: Record<
  GameAccent,
  {
    badge: string;
    button: string;
    pill: string;
    borderTop: string;
    liveMeta: string;
  }
> = {
  amber: {
    badge: 'bg-amber-soft text-amber-honey border-amber-honey/25',
    button: 'bg-teal-deep text-white hover:bg-teal-hover',
    pill: 'bg-amber-soft/80 text-ink',
    borderTop: 'bg-amber-honey',
    liveMeta: 'border-amber-honey/25 bg-amber-soft/65',
  },
  teal: {
    badge: 'bg-teal-soft text-teal-deep border-teal-deep/20',
    button: 'bg-teal-deep text-white hover:bg-teal-hover',
    pill: 'bg-teal-soft/80 text-teal-deep',
    borderTop: 'bg-teal-deep',
    liveMeta: 'border-teal-deep/20 bg-teal-soft/65',
  },
  navy: {
    badge: 'bg-navy-soft text-navy-deep border-navy-deep/20',
    button: 'bg-navy-deep text-white hover:bg-navy-deep/90',
    pill: 'bg-navy-soft/80 text-navy-deep',
    borderTop: 'bg-navy-deep',
    liveMeta: 'border-navy-deep/20 bg-navy-soft/65',
  },
  plum: {
    badge: 'bg-plum-soft text-plum-deep border-plum-deep/20',
    button: 'bg-plum-deep text-white hover:bg-plum-hover',
    pill: 'bg-plum-soft/80 text-plum-deep',
    borderTop: 'bg-plum-deep',
    liveMeta: 'border-plum-deep/20 bg-plum-soft/65',
  },
  terracotta: {
    badge: 'bg-terracotta-soft text-terracotta border-terracotta/25',
    button: 'bg-terracotta text-white hover:bg-terracotta-hover',
    pill: 'bg-terracotta-soft/80 text-terracotta',
    borderTop: 'bg-terracotta',
    liveMeta: 'border-terracotta/25 bg-terracotta-soft/65',
  },
  pine: {
    badge: 'bg-pine-soft text-pine border-pine/25',
    button: 'bg-pine text-white hover:bg-pine-hover',
    pill: 'bg-pine-soft/80 text-pine',
    borderTop: 'bg-pine',
    liveMeta: 'border-pine/25 bg-pine-soft/65',
  },
  sepia: {
    badge: 'bg-sepia-soft text-sepia border-sepia/25',
    button: 'bg-sepia text-white hover:bg-sepia-hover',
    pill: 'bg-sepia-soft/80 text-sepia',
    borderTop: 'bg-sepia',
    liveMeta: 'border-sepia/25 bg-sepia-soft/65',
  },
  slate: {
    badge: 'bg-slate-ink-soft text-slate-ink border-slate-ink/25',
    button: 'bg-slate-ink text-white hover:bg-slate-ink-hover',
    pill: 'bg-slate-ink-soft/80 text-slate-ink',
    borderTop: 'bg-slate-ink',
    liveMeta: 'border-slate-ink/25 bg-slate-ink-soft/65',
  },
  coral: {
    badge: 'bg-coral-soft text-coral border-coral/25',
    button: 'bg-coral text-white hover:bg-coral-hover',
    pill: 'bg-coral-soft/80 text-coral',
    borderTop: 'bg-coral',
    liveMeta: 'border-coral/25 bg-coral-soft/65',
  },
  emerald: {
    badge: 'bg-emerald-soft text-emerald border-emerald/25',
    button: 'bg-emerald text-white hover:bg-emerald-hover',
    pill: 'bg-emerald-soft/80 text-emerald',
    borderTop: 'bg-emerald',
    liveMeta: 'border-emerald/25 bg-emerald-soft/65',
  },
  indigo: {
    badge: 'bg-indigo-ink-soft text-indigo-ink border-indigo-ink/25',
    button: 'bg-indigo-ink text-white hover:bg-indigo-ink-hover',
    pill: 'bg-indigo-ink-soft/80 text-indigo-ink',
    borderTop: 'bg-indigo-ink',
    liveMeta: 'border-indigo-ink/25 bg-indigo-ink-soft/65',
  },
  orchid: {
    badge: 'bg-orchid-soft text-orchid border-orchid/25',
    button: 'bg-orchid text-white hover:bg-orchid-hover',
    pill: 'bg-orchid-soft/80 text-orchid',
    borderTop: 'bg-orchid',
    liveMeta: 'border-orchid/25 bg-orchid-soft/65',
  },
  meadow: {
    badge: 'bg-meadow-soft text-meadow border-meadow/25',
    button: 'bg-meadow text-white hover:bg-meadow-hover',
    pill: 'bg-meadow-soft/80 text-meadow',
    borderTop: 'bg-meadow',
    liveMeta: 'border-meadow/25 bg-meadow-soft/65',
  },
  crimson: {
    badge: 'bg-crimson-soft text-crimson border-crimson/25',
    button: 'bg-crimson text-white hover:bg-crimson-hover',
    pill: 'bg-crimson-soft/80 text-crimson',
    borderTop: 'bg-crimson',
    liveMeta: 'border-crimson/25 bg-crimson-soft/65',
  },
  burgundy: {
    badge: 'bg-burgundy-soft text-burgundy border-burgundy/25',
    button: 'bg-burgundy text-white hover:bg-burgundy-hover',
    pill: 'bg-burgundy-soft/80 text-burgundy',
    borderTop: 'bg-burgundy',
    liveMeta: 'border-burgundy/25 bg-burgundy-soft/65',
  },
  bronze: {
    badge: 'bg-bronze-soft text-bronze border-bronze/25',
    button: 'bg-bronze text-white hover:bg-bronze-hover',
    pill: 'bg-bronze-soft/80 text-bronze',
    borderTop: 'bg-bronze',
    liveMeta: 'border-bronze/25 bg-bronze-soft/65',
  },
  walnut: {
    badge: 'bg-walnut-soft text-walnut border-walnut/25',
    button: 'bg-walnut text-white hover:bg-walnut-hover',
    pill: 'bg-walnut-soft/80 text-walnut',
    borderTop: 'bg-walnut',
    liveMeta: 'border-walnut/25 bg-walnut-soft/65',
  },
  sage: {
    badge: 'bg-sage-soft text-sage border-sage/25',
    button: 'bg-sage text-white hover:bg-sage-hover',
    pill: 'bg-sage-soft/80 text-sage',
    borderTop: 'bg-sage',
    liveMeta: 'border-sage/25 bg-sage-soft/65',
  },
  cobalt: {
    badge: 'bg-cobalt-soft text-cobalt border-cobalt/25',
    button: 'bg-cobalt text-white hover:bg-cobalt-hover',
    pill: 'bg-cobalt-soft/80 text-cobalt',
    borderTop: 'bg-cobalt',
    liveMeta: 'border-cobalt/25 bg-cobalt-soft/65',
  },
  saddle: {
    badge: 'bg-saddle-soft text-saddle border-saddle/25',
    button: 'bg-saddle text-white hover:bg-saddle-hover',
    pill: 'bg-saddle-soft/80 text-saddle',
    borderTop: 'bg-saddle',
    liveMeta: 'border-saddle/25 bg-saddle-soft/65',
  },
  wedgwood: {
    badge: 'bg-wedgwood-soft text-wedgwood border-wedgwood/25',
    button: 'bg-wedgwood text-white hover:bg-wedgwood-hover',
    pill: 'bg-wedgwood-soft/80 text-wedgwood',
    borderTop: 'bg-wedgwood',
    liveMeta: 'border-wedgwood/25 bg-wedgwood-soft/65',
  },
};

const CATEGORY_ICONS: Record<ShelfCategoryId, ReactNode> = {
  wordplay: <BookOpen className="h-4 w-4 shrink-0" />,
  'logic-cards': <Puzzle className="h-4 w-4 shrink-0" />,
  'stories-history': <Compass className="h-4 w-4 shrink-0" />,
  'cozy-sims': <Heart className="h-4 w-4 shrink-0" />,
  party: <Users className="h-4 w-4 shrink-0" />,
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function WoodenShelfPlank() {
  return (
    <div className="mt-6 hidden sm:block" aria-hidden="true">
      <div className="h-3.5 rounded-full bg-gradient-to-b from-shelf-light to-shelf shadow-md" />
      <div className="mx-6 h-2.5 rounded-b-2xl bg-gradient-to-b from-[#6C4B2A]/22 to-transparent" />
    </div>
  );
}

export function HomeShelf({
  games,
  onSelectGame,
  favoriteGameIds = [],
  recentGameIds = [],
  quickShelfCollapsed = false,
  onToggleFavoriteGame,
  onToggleQuickShelfCollapsed,
}: HomeShelfProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    ShelfCategoryId | 'all'
  >('all');
  const [selectedTags, setSelectedTags] = useState<ShelfFilterTagId[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyInProgress, setOnlyInProgress] = useState(false);
  const [comingSoonNotice, setComingSoonNotice] = useState<string | null>(null);

  const favoriteSet = useMemo(
    () => new Set(favoriteGameIds),
    [favoriteGameIds]
  );

  // Pre-compute live card meta once per render so we can support "In Progress" filtering cleanly
  const liveMetaById = useMemo(() => {
    const map = new Map<string, GameCardMeta | null>();
    for (const g of games) {
      map.set(
        g.id,
        g.status === 'playable' && g.getCardMeta ? g.getCardMeta() : null
      );
    }
    return map;
  }, [games]);

  const inProgressCount = useMemo(
    () => games.filter((g) => Boolean(liveMetaById.get(g.id))).length,
    [games, liveMetaById]
  );

  // Build "Favorites & Continue Playing" quick shelf items
  const quickShelfEntries = useMemo(() => {
    const entries: Array<{
      game: GameDefinition;
      reason: 'favorite' | 'recent';
    }> = [];
    const seen = new Set<string>();

    // 1. All Pinned Favorites (in the order they were pinned)
    for (const favId of favoriteGameIds) {
      const game = games.find((g) => g.id === favId);
      if (game && !seen.has(game.id)) {
        seen.add(game.id);
        entries.push({ game, reason: 'favorite' });
      }
    }

    // 2. Recently Played boxes (up to 3 extras, capped at 6 total unless more favorites exist)
    let extrasAdded = 0;
    for (const recId of recentGameIds) {
      if (extrasAdded >= 3 || entries.length >= 6) break;
      const game = games.find((g) => g.id === recId);
      if (game && !seen.has(game.id)) {
        seen.add(game.id);
        entries.push({ game, reason: 'recent' });
        extrasAdded++;
      }
    }

    // 3. Fallback: any other In-Progress boxes with saved data if recents aren't populated yet
    if (extrasAdded < 3 && entries.length < 6) {
      for (const game of games) {
        if (extrasAdded >= 3 || entries.length >= 6) break;
        if (!seen.has(game.id) && liveMetaById.get(game.id)) {
          seen.add(game.id);
          entries.push({ game, reason: 'recent' });
          extrasAdded++;
        }
      }
    }

    return entries;
  }, [favoriteGameIds, games, liveMetaById, recentGameIds]);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedTags.length > 0 ||
    onlyFavorites ||
    onlyInProgress;

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSelectedTags([]);
    setOnlyFavorites(false);
    setOnlyInProgress(false);
  };

  const toggleFilterTag = (tagId: ShelfFilterTagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((t) => t !== tagId)
        : [...prev, tagId]
    );
  };

  // Games matching current status + tag filters (used for per-category tab counts and shelf sections)
  const tagFilteredGames = useMemo(() => {
    return games.filter((game) => {
      if (onlyFavorites && !favoriteSet.has(game.id)) return false;
      if (onlyInProgress && !liveMetaById.get(game.id)) return false;
      if (selectedTags.length > 0) {
        const gTags = getGameFilterTags(game);
        if (!selectedTags.every((t) => gTags.includes(t))) return false;
      }
      return true;
    });
  }, [favoriteSet, games, liveMetaById, onlyFavorites, onlyInProgress, selectedTags]);

  const visibleShelves = useMemo(() => {
    const targetCategories =
      selectedCategory === 'all'
        ? SHELF_CATEGORIES
        : SHELF_CATEGORIES.filter((c) => c.id === selectedCategory);

    return targetCategories
      .map((cat) => {
        const shelfGames = tagFilteredGames
          .filter((g) => getGameCategory(g) === cat.id)
          .sort((a, b) => getGameShelfOrder(a) - getGameShelfOrder(b));
        return {
          category: cat,
          games: shelfGames,
        };
      })
      .filter((section) => section.games.length > 0);
  }, [selectedCategory, tagFilteredGames]);

  const totalMatchingCount = useMemo(
    () => visibleShelves.reduce((sum, s) => sum + s.games.length, 0),
    [visibleShelves]
  );

  const handleCardAction = (game: GameDefinition) => {
    if (game.status === 'playable' && game.Component) {
      setComingSoonNotice(null);
      onSelectGame(game.id);
    } else {
      setComingSoonNotice(
        `${game.title} is currently being crafted for a future shelf update. Enjoy the playable boxes on The Shelf in the meantime!`
      );
    }
  };

  const renderGameCard = (
    game: GameDefinition,
    quickRibbon?: 'favorite' | 'recent'
  ) => {
    const isPlayable = game.status === 'playable';
    const styles = ACCENT_STYLES[game.accent];
    const liveMeta = liveMetaById.get(game.id) ?? null;
    const isFav = favoriteSet.has(game.id);
    const filterTags = getGameFilterTags(game);
    const Artwork = game.Artwork;

    return (
      <article
        key={`${quickRibbon ?? 'shelf'}-${game.id}`}
        className={`shelf-card relative flex flex-col overflow-hidden rounded-3xl ${
          isPlayable
            ? 'shelf-card-interactive cursor-pointer'
            : 'opacity-92 transition hover:border-oak-strong'
        }`}
        onClick={() => handleCardAction(game)}
      >
        {/* Colored board-game box spine accent */}
        <div className={`h-2 w-full ${styles.borderTop}`} />

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          {/* Artwork header + Favorite Star Pin + Status Badge */}
          <div className="relative mb-4 overflow-hidden rounded-2xl border border-oak/70">
            <Artwork className="h-36 w-full object-cover" />

            {/* Pin Favorite Star Button (Top-Left) */}
            {onToggleFavoriteGame && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavoriteGame(game.id);
                }}
                aria-label={
                  isFav
                    ? `Unpin ${game.title} from Favorites`
                    : `Pin ${game.title} to Favorites`
                }
                title={isFav ? 'Pinned to Favorites' : 'Pin to Favorites'}
                className={`absolute left-2.5 top-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-xs backdrop-blur-sm transition active:scale-90 ${
                  isFav
                    ? 'border-amber-honey bg-amber-soft text-amber-honey'
                    : 'border-oak-strong/80 bg-card/85 text-ink-soft hover:bg-card hover:text-amber-honey'
                }`}
              >
                <Star
                  className={`h-4 w-4 ${
                    isFav ? 'fill-amber-honey text-amber-honey' : ''
                  }`}
                />
              </button>
            )}

            {/* Status / Quick-Shelf Ribbon Badge (Top-Right) */}
            <div className="absolute right-2.5 top-2.5">
              {quickRibbon === 'favorite' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/50 bg-amber-soft/95 px-3 py-1 text-xs font-extrabold text-ink shadow-xs backdrop-blur-sm">
                  <Star className="h-3 w-3 fill-amber-honey text-amber-honey" />
                  Pinned
                </span>
              ) : quickRibbon === 'recent' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-teal-deep/30 bg-card/95 px-3 py-1 text-xs font-bold text-teal-deep shadow-xs backdrop-blur-sm">
                  <History className="h-3.5 w-3.5" />
                  Continue
                </span>
              ) : isPlayable ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-xs backdrop-blur-sm ${styles.badge}`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Playable
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-oak-strong bg-card/95 px-3 py-1 text-xs font-bold text-ink-muted shadow-xs">
                  <Clock className="h-3.5 w-3.5" />
                  Coming Soon
                </span>
              )}
            </div>
          </div>

          {/* Title & subtitle */}
          <div className="mb-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
              {game.subtitle}
            </p>
            <h3 className="mt-0.5 font-serif text-2xl font-bold text-ink">
              {game.title}
            </h3>
          </div>

          {/* Description */}
          <p className="mb-4 flex-1 text-sm leading-relaxed text-ink-muted">
            {game.description}
          </p>

          {/* Live progress / streak summary */}
          {liveMeta && (
            <div
              className={`mb-4 rounded-2xl border px-3.5 py-2.5 text-sm ${styles.liveMeta}`}
            >
              <div className="font-semibold text-ink">{liveMeta.primary}</div>
              {liveMeta.secondary && (
                <div className="mt-0.5 text-xs font-medium text-ink-muted">
                  {liveMeta.secondary}
                </div>
              )}
            </div>
          )}

          {/* Feature Tags + Clickable Filter Tags */}
          <div className="mb-4 flex flex-wrap gap-1.5">
            {game.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-oak bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted"
              >
                {tag}
              </span>
            ))}
            {filterTags.map((ftId) => {
              const def = FILTER_TAG_BY_ID[ftId];
              if (!def) return null;
              const active = selectedTags.includes(ftId);
              return (
                <button
                  key={ftId}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFilterTag(ftId);
                  }}
                  title={`Filter shelf by "${def.label}"`}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                    active
                      ? 'border-teal-deep bg-teal-deep text-white'
                      : 'border-teal-deep/25 bg-teal-soft/55 text-teal-deep hover:bg-teal-soft'
                  }`}
                >
                  <Tag className="h-2.5 w-2.5" />
                  <span>{def.label}</span>
                </button>
              );
            })}
          </div>

          {/* Primary Tactile CTA */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCardAction(game);
            }}
            className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-base font-bold transition active:scale-[0.98] ${
              isPlayable
                ? styles.button
                : 'border border-oak bg-linen-deep/80 text-ink-muted hover:bg-linen-deep'
            }`}
          >
            {isPlayable ? (
              <>
                <span>Open Box &amp; Play</span>
                <ArrowRight className="h-5 w-5" />
              </>
            ) : (
              <span>Coming Soon</span>
            )}
          </button>
        </div>
      </article>
    );
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-14 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      {/* Warm Welcome Header */}
      <section className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-amber-honey">
            {getGreeting()}
          </p>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Pick a box from The Shelf
          </h2>
          <p className="mt-1.5 max-w-2xl text-base text-ink-muted">
            Zero timers, zero ads, and 100% offline. Browse by wooden shelf
            below, pin your ★ favorites, or tap any mood tag to filter.
          </p>
        </div>

        <div className="mt-2 inline-flex items-center gap-2 self-start rounded-2xl border border-oak bg-card px-4 py-2.5 text-sm font-medium text-ink-muted shadow-xs sm:mt-0 sm:self-end">
          <Layers className="h-4 w-4 shrink-0 text-teal-deep" />
          <span>
            <strong className="font-semibold text-ink">
              {games.filter((g) => g.status === 'playable').length}
            </strong>{' '}
            offline boxes across{' '}
            <strong className="font-semibold text-ink">5</strong> shelves
          </span>
        </div>
      </section>

      {/* Shelf Category Tabs + Mood & Status Filter Bar */}
      <section
        aria-label="Shelf categories and tag filters"
        className="mb-8 rounded-3xl border border-oak bg-card p-3.5 shadow-xs sm:p-4"
      >
        {/* Row 1: High-Level Shelf Category Tabs */}
        <div
          role="tablist"
          aria-label="High-level game shelves"
          className="flex flex-wrap items-center gap-1.5 border-b border-oak/70 pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
              selectedCategory === 'all'
                ? 'bg-teal-deep text-white shadow-2xs'
                : 'bg-linen/80 text-ink-muted hover:bg-linen-deep hover:text-ink'
            }`}
          >
            <Grid2x2 className="h-4 w-4 shrink-0" />
            <span>All Shelves</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] ${
                selectedCategory === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-card text-ink-soft'
              }`}
            >
              {tagFilteredGames.length}
            </span>
          </button>

          {SHELF_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = tagFilteredGames.filter(
              (g) => getGameCategory(g) === cat.id
            ).length;

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  setSelectedCategory((prev) =>
                    prev === cat.id ? 'all' : cat.id
                  )
                }
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                  active
                    ? 'bg-teal-deep text-white shadow-2xs'
                    : 'bg-linen/80 text-ink-muted hover:bg-linen-deep hover:text-ink'
                }`}
              >
                {CATEGORY_ICONS[cat.id]}
                <span>{cat.shortTitle}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-card text-ink-soft'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Row 2: Favorites, In-Progress & Mood Filter Tags */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-ink-soft">
              <Tag className="h-3.5 w-3.5 text-teal-deep" />
              Filter:
            </span>

            {/* Pin Favorites Toggle Pill */}
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                onlyFavorites
                  ? 'border-amber-honey bg-amber-honey text-white shadow-2xs'
                  : 'border-amber-honey/40 bg-amber-soft/65 text-ink hover:bg-amber-soft'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  onlyFavorites
                    ? 'fill-white text-white'
                    : 'fill-amber-honey text-amber-honey'
                }`}
              />
              <span>Favorites ({favoriteGameIds.length})</span>
            </button>

            {/* In Progress Toggle Pill */}
            <button
              type="button"
              onClick={() => setOnlyInProgress((v) => !v)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                onlyInProgress
                  ? 'border-teal-deep bg-teal-deep text-white shadow-2xs'
                  : 'border-oak bg-linen/75 text-ink-muted hover:bg-linen-deep hover:text-ink'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>In Progress ({inProgressCount})</span>
            </button>

            {/* 7 Curated Mood & Theme Filter Tags */}
            {SHELF_FILTER_TAGS.map((tag) => {
              const active = selectedTags.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleFilterTag(tag.id)}
                  className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-bold transition ${
                    active
                      ? 'border-teal-deep bg-teal-deep text-white shadow-2xs'
                      : 'border-oak bg-linen/75 text-ink-muted hover:border-teal-deep/40 hover:bg-teal-soft/45 hover:text-ink'
                  }`}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-oak-strong bg-card px-3 py-1 text-xs font-extrabold text-ink transition hover:bg-linen"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset ({totalMatchingCount})</span>
            </button>
          )}
        </div>
      </section>

      {/* Optional friendly toast if user taps a Coming Soon box */}
      {comingSoonNotice && (
        <div
          role="status"
          className="animate-fade-up mb-6 flex items-center justify-between gap-4 rounded-2xl border border-navy-deep/20 bg-navy-soft/75 px-5 py-3.5 text-sm font-medium text-navy-deep"
        >
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 shrink-0" />
            <span>{comingSoonNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setComingSoonNotice(null)}
            className="min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold text-navy-deep hover:bg-navy-deep/10"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TOP QUICK SHELF: "Favorites & Continue Playing" (shown on default unfiltered All Shelves view) */}
      {!hasActiveFilters && quickShelfEntries.length > 0 && (
        <section
          aria-label="Favorites and recently played games"
          className="mb-10"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-amber-honey/35 bg-amber-soft text-amber-honey shadow-2xs">
                <Star className="h-4 w-4 fill-amber-honey" />
              </span>
              <div>
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Favorites &amp; Continue Playing
                </h3>
                <p className="text-xs text-ink-muted">
                  Your ★ pinned boxes and most recent active sessions right at
                  arm&apos;s reach.
                </p>
              </div>
            </div>

            {onToggleQuickShelfCollapsed && (
              <button
                type="button"
                onClick={onToggleQuickShelfCollapsed}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink"
              >
                <span>
                  {quickShelfCollapsed
                    ? `Show (${quickShelfEntries.length})`
                    : 'Collapse'}
                </span>
                {quickShelfCollapsed ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          {!quickShelfCollapsed && (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {quickShelfEntries.map(({ game, reason }) =>
                  renderGameCard(game, reason)
                )}
              </div>
              <WoodenShelfPlank />
            </>
          )}
        </section>
      )}

      {/* 5 GROUPED WOODEN SHELVES */}
      {visibleShelves.length > 0 ? (
        <div className="space-y-11">
          {visibleShelves.map(({ category, games: shelfGames }) => (
            <section key={category.id} aria-label={category.title}>
              {/* Shelf Section Header */}
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-oak/75 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-teal-deep/20 bg-teal-soft text-teal-deep shadow-2xs">
                    {CATEGORY_ICONS[category.id]}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-ink">
                      {category.title}
                    </h3>
                    <p className="text-xs text-ink-muted sm:text-sm">
                      {category.subtitle}
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-oak bg-card px-3 py-1 text-xs font-bold text-ink-muted shadow-2xs">
                  {shelfGames.length}{' '}
                  {shelfGames.length === 1 ? 'box' : 'boxes'}
                </span>
              </div>

              {/* Shelf Boxes Grid */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {shelfGames.map((game) => renderGameCard(game))}
              </div>

              {/* Wooden Shelf Plank Underneath Every Section */}
              <WoodenShelfPlank />
            </section>
          ))}
        </div>
      ) : (
        /* Empty Filter Match State */
        <section className="rounded-3xl border border-dashed border-oak-strong bg-card/80 px-6 py-12 text-center shadow-2xs">
          <p className="font-serif text-xl font-bold text-ink">
            No boxes match that exact combination of filters
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            {onlyFavorites && favoriteGameIds.length === 0
              ? 'Tap the ★ star in the corner of any game box to pin it to your Favorites!'
              : 'Try removing one of the active filter tags or switching back to All Shelves.'}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-teal-deep px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-hover"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Show All 21 Boxes</span>
          </button>
        </section>
      )}
    </main>
  );
}
