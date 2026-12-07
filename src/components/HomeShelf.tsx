import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import type { GameAccent, GameDefinition } from '../types/game';

interface HomeShelfProps {
  games: GameDefinition[];
  onSelectGame: (gameId: string) => void;
}

const ACCENT_STYLES: Record<
  GameAccent,
  {
    badge: string;
    button: string;
    pill: string;
    borderTop: string;
  }
> = {
  amber: {
    badge: 'bg-amber-soft text-amber-honey border-amber-honey/25',
    button: 'bg-teal-deep text-white hover:bg-teal-hover',
    pill: 'bg-amber-soft/80 text-ink',
    borderTop: 'bg-amber-honey',
  },
  teal: {
    badge: 'bg-teal-soft text-teal-deep border-teal-deep/20',
    button: 'bg-teal-deep text-white hover:bg-teal-hover',
    pill: 'bg-teal-soft/80 text-teal-deep',
    borderTop: 'bg-teal-deep',
  },
  navy: {
    badge: 'bg-navy-soft text-navy-deep border-navy-deep/20',
    button: 'bg-navy-deep text-white hover:bg-navy-deep/90',
    pill: 'bg-navy-soft/80 text-navy-deep',
    borderTop: 'bg-navy-deep',
  },
  plum: {
    badge: 'bg-plum-soft text-plum-deep border-plum-deep/20',
    button: 'bg-plum-deep text-white hover:bg-plum-hover',
    pill: 'bg-plum-soft/80 text-plum-deep',
    borderTop: 'bg-plum-deep',
  },
  terracotta: {
    badge: 'bg-terracotta-soft text-terracotta border-terracotta/25',
    button: 'bg-terracotta text-white hover:bg-terracotta-hover',
    pill: 'bg-terracotta-soft/80 text-terracotta',
    borderTop: 'bg-terracotta',
  },
  pine: {
    badge: 'bg-pine-soft text-pine border-pine/25',
    button: 'bg-pine text-white hover:bg-pine-hover',
    pill: 'bg-pine-soft/80 text-pine',
    borderTop: 'bg-pine',
  },
  sepia: {
    badge: 'bg-sepia-soft text-sepia border-sepia/25',
    button: 'bg-sepia text-white hover:bg-sepia-hover',
    pill: 'bg-sepia-soft/80 text-sepia',
    borderTop: 'bg-sepia',
  },
  slate: {
    badge: 'bg-slate-ink-soft text-slate-ink border-slate-ink/25',
    button: 'bg-slate-ink text-white hover:bg-slate-ink-hover',
    pill: 'bg-slate-ink-soft/80 text-slate-ink',
    borderTop: 'bg-slate-ink',
  },
  coral: {
    badge: 'bg-coral-soft text-coral border-coral/25',
    button: 'bg-coral text-white hover:bg-coral-hover',
    pill: 'bg-coral-soft/80 text-coral',
    borderTop: 'bg-coral',
  },
  emerald: {
    badge: 'bg-emerald-soft text-emerald border-emerald/25',
    button: 'bg-emerald text-white hover:bg-emerald-hover',
    pill: 'bg-emerald-soft/80 text-emerald',
    borderTop: 'bg-emerald',
  },
  indigo: {
    badge: 'bg-indigo-ink-soft text-indigo-ink border-indigo-ink/25',
    button: 'bg-indigo-ink text-white hover:bg-indigo-ink-hover',
    pill: 'bg-indigo-ink-soft/80 text-indigo-ink',
    borderTop: 'bg-indigo-ink',
  },
  orchid: {
    badge: 'bg-orchid-soft text-orchid border-orchid/25',
    button: 'bg-orchid text-white hover:bg-orchid-hover',
    pill: 'bg-orchid-soft/80 text-orchid',
    borderTop: 'bg-orchid',
  },
  meadow: {
    badge: 'bg-meadow-soft text-meadow border-meadow/25',
    button: 'bg-meadow text-white hover:bg-meadow-hover',
    pill: 'bg-meadow-soft/80 text-meadow',
    borderTop: 'bg-meadow',
  },
  crimson: {
    badge: 'bg-crimson-soft text-crimson border-crimson/25',
    button: 'bg-crimson text-white hover:bg-crimson-hover',
    pill: 'bg-crimson-soft/80 text-crimson',
    borderTop: 'bg-crimson',
  },
  burgundy: {
    badge: 'bg-burgundy-soft text-burgundy border-burgundy/25',
    button: 'bg-burgundy text-white hover:bg-burgundy-hover',
    pill: 'bg-burgundy-soft/80 text-burgundy',
    borderTop: 'bg-burgundy',
  },
  bronze: {
    badge: 'bg-bronze-soft text-bronze border-bronze/25',
    button: 'bg-bronze text-white hover:bg-bronze-hover',
    pill: 'bg-bronze-soft/80 text-bronze',
    borderTop: 'bg-bronze',
  },
  walnut: {
    badge: 'bg-walnut-soft text-walnut border-walnut/25',
    button: 'bg-walnut text-white hover:bg-walnut-hover',
    pill: 'bg-walnut-soft/80 text-walnut',
    borderTop: 'bg-walnut',
  },
  sage: {
    badge: 'bg-sage-soft text-sage border-sage/25',
    button: 'bg-sage text-white hover:bg-sage-hover',
    pill: 'bg-sage-soft/80 text-sage',
    borderTop: 'bg-sage',
  },
  cobalt: {
    badge: 'bg-cobalt-soft text-cobalt border-cobalt/25',
    button: 'bg-cobalt text-white hover:bg-cobalt-hover',
    pill: 'bg-cobalt-soft/80 text-cobalt',
    borderTop: 'bg-cobalt',
  },
  saddle: {
    badge: 'bg-saddle-soft text-saddle border-saddle/25',
    button: 'bg-saddle text-white hover:bg-saddle-hover',
    pill: 'bg-saddle-soft/80 text-saddle',
    borderTop: 'bg-saddle',
  },
  wedgwood: {
    badge: 'bg-wedgwood-soft text-wedgwood border-wedgwood/25',
    button: 'bg-wedgwood text-white hover:bg-wedgwood-hover',
    pill: 'bg-wedgwood-soft/80 text-wedgwood',
    borderTop: 'bg-wedgwood',
  },
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function HomeShelf({ games, onSelectGame }: HomeShelfProps) {
  const [comingSoonNotice, setComingSoonNotice] = useState<string | null>(null);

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

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-6 sm:px-6 sm:pt-9 lg:px-8">
      {/* Warm Welcome Header */}
      <section className="mb-7 flex flex-col gap-2 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-amber-honey">
            {getGreeting()}
          </p>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Pick a box from The Shelf
          </h2>
          <p className="mt-2 max-w-2xl text-base text-ink-muted">
            Zero timers, zero ads, and 100% offline. Your progress and streaks stay right here on
            this device.
          </p>
        </div>

        <div className="mt-2 inline-flex items-center gap-2 self-start rounded-2xl border border-oak bg-card px-4 py-2.5 text-sm font-medium text-ink-muted shadow-xs sm:mt-0 sm:self-end">
          <BookOpen className="h-4 w-4 shrink-0 text-teal-deep" />
          <span>
            <strong className="font-semibold text-ink">
              {games.filter((g) => g.status === 'playable').length}
            </strong>{' '}
            {games.every((g) => g.status === 'playable') ? (
              <>boxes ready to play offline</>
            ) : (
              <>
                ready to play ·{' '}
                <strong className="font-semibold text-ink">
                  {games.filter((g) => g.status === 'coming-soon').length}
                </strong>{' '}
                coming soon
              </>
            )}
          </span>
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

      {/* Game Boxes Grid */}
      <section
        aria-label="Games on the shelf"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {games.map((game) => {
          const isPlayable = game.status === 'playable';
          const styles = ACCENT_STYLES[game.accent];
          const liveMeta = isPlayable && game.getCardMeta ? game.getCardMeta() : null;
          const Artwork = game.Artwork;

          return (
            <article
              key={game.id}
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
                {/* Artwork header */}
                <div className="relative mb-5 overflow-hidden rounded-2xl border border-oak/70">
                  <Artwork className="h-36 w-full object-cover" />
                  <div className="absolute right-3 top-3">
                    {isPlayable ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-xs backdrop-blur-sm ${styles.badge}`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Playable Now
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
                <div className="mb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                    {game.subtitle}
                  </p>
                  <h3 className="mt-0.5 font-serif text-2xl font-bold text-ink">{game.title}</h3>
                </div>

                {/* Description */}
                <p className="mb-5 flex-1 text-sm leading-relaxed text-ink-muted">
                  {game.description}
                </p>

                {/* Live progress / streak summary for playable games */}
                {liveMeta && (
                  <div
                    className={`mb-4 rounded-2xl border px-4 py-2.5 text-sm ${
                      game.accent === 'teal'
                        ? 'border-teal-deep/20 bg-teal-soft/65'
                        : game.accent === 'navy'
                          ? 'border-navy-deep/20 bg-navy-soft/65'
                          : game.accent === 'plum'
                            ? 'border-plum-deep/20 bg-plum-soft/65'
                            : game.accent === 'terracotta'
                              ? 'border-terracotta/25 bg-terracotta-soft/65'
                              : game.accent === 'pine'
                                ? 'border-pine/25 bg-pine-soft/65'
                                : game.accent === 'sepia'
                                  ? 'border-sepia/25 bg-sepia-soft/65'
                                  : game.accent === 'slate'
                                    ? 'border-slate-ink/25 bg-slate-ink-soft/65'
                                    : game.accent === 'coral'
                                      ? 'border-coral/25 bg-coral-soft/65'
                                      : game.accent === 'emerald'
                                        ? 'border-emerald/25 bg-emerald-soft/65'
                                        : game.accent === 'indigo'
                                          ? 'border-indigo-ink/25 bg-indigo-ink-soft/65'
                                          : game.accent === 'orchid'
                                            ? 'border-orchid/25 bg-orchid-soft/65'
                                            : game.accent === 'meadow'
                                              ? 'border-meadow/25 bg-meadow-soft/65'
                                              : game.accent === 'crimson'
                                                ? 'border-crimson/25 bg-crimson-soft/65'
                                                : game.accent === 'burgundy'
                                                  ? 'border-burgundy/25 bg-burgundy-soft/65'
                                                  : game.accent === 'bronze'
                                                    ? 'border-bronze/25 bg-bronze-soft/65'
                                                    : game.accent === 'walnut'
                                                      ? 'border-walnut/25 bg-walnut-soft/65'
                                                      : game.accent === 'sage'
                                                        ? 'border-sage/25 bg-sage-soft/65'
                                                        : game.accent === 'cobalt'
                                                          ? 'border-cobalt/25 bg-cobalt-soft/65'
                                                          : game.accent === 'saddle'
                                                            ? 'border-saddle/25 bg-saddle-soft/65'
                                                            : game.accent === 'wedgwood'
                                                              ? 'border-wedgwood/25 bg-wedgwood-soft/65'
                                                              : 'border-amber-honey/25 bg-amber-soft/65'
                    }`}
                  >
                    <div className="font-semibold text-ink">{liveMeta.primary}</div>
                    {liveMeta.secondary && (
                      <div className="mt-0.5 text-xs font-medium text-ink-muted">
                        {liveMeta.secondary}
                      </div>
                    )}
                  </div>
                )}

                {/* Tags */}
                <div className="mb-5 flex flex-wrap gap-2">
                  {game.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-oak bg-linen px-3 py-1 text-xs font-semibold text-ink-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Primary Tactile CTA */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardAction(game);
                  }}
                  disabled={false}
                  className={`inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-bold transition active:scale-[0.98] ${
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
        })}
      </section>

      {/* Cozy Wooden Shelf Plank Accent (visible on medium/large screens) */}
      <div className="mt-8 hidden md:block" aria-hidden="true">
        <div className="h-4 rounded-full bg-gradient-to-b from-shelf-light to-shelf shadow-md" />
        <div className="mx-8 h-3 rounded-b-2xl bg-gradient-to-b from-[#6C4B2A]/25 to-transparent" />
      </div>
    </main>
  );
}
