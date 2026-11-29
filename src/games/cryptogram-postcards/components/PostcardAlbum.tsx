import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  MailOpen,
  Sparkles,
} from 'lucide-react';
import {
  CRYPTOGRAM_QUOTES,
  PACK_LABEL_MAP,
  QUOTE_PACKS,
  getQuotesForPack,
} from '../engine';
import type {
  CryptogramQuote,
  QuotePackId,
  UnlockedPostcard,
} from '../types';
import { VintagePostcard } from './VintagePostcard';

interface PostcardAlbumProps {
  unlockedPostcards: Record<string, UnlockedPostcard>;
  onSelectQuoteToPlay: (quote: CryptogramQuote) => void;
}

export function PostcardAlbum({
  unlockedPostcards,
  onSelectQuoteToPlay,
}: PostcardAlbumProps) {
  const [filterPack, setFilterPack] = useState<QuotePackId>('all');
  const [viewerIndex, setViewerIndex] = useState(0);

  const packQuotes = useMemo(() => getQuotesForPack(filterPack), [filterPack]);

  const unlockedInFilter = useMemo(() => {
    return packQuotes
      .filter((q) => Boolean(unlockedPostcards[q.id]))
      .sort(
        (a, b) =>
          (unlockedPostcards[b.id]?.solvedAt ?? 0) -
          (unlockedPostcards[a.id]?.solvedAt ?? 0)
      );
  }, [packQuotes, unlockedPostcards]);

  const safeViewerIdx =
    unlockedInFilter.length > 0
      ? Math.min(viewerIndex, unlockedInFilter.length - 1)
      : 0;

  const featuredQuote = unlockedInFilter[safeViewerIdx] ?? null;
  const featuredMeta = featuredQuote
    ? unlockedPostcards[featuredQuote.id]
    : null;

  const totalUnlocked = Object.keys(unlockedPostcards).length;

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      {/* Album Header + Pack Filter */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-terracotta">
              Personal Keepsake Collection
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Postcard Album
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Every decoded cryptogram earns a stamped vintage postcard saved right on this
              device.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl border border-terracotta/25 bg-terracotta-soft px-4 py-2.5 text-sm font-bold text-terracotta sm:self-center">
            <MailOpen className="h-4 w-4" />
            <span>
              {totalUnlocked} / {CRYPTOGRAM_QUOTES.length} Collected
            </span>
          </div>
        </div>

        {/* Pack Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUOTE_PACKS.map((pack) => {
            const active = filterPack === pack.id;
            const packSolvedCount = getQuotesForPack(pack.id).filter((q) =>
              Boolean(unlockedPostcards[q.id])
            ).length;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => {
                  setFilterPack(pack.id);
                  setViewerIndex(0);
                }}
                aria-pressed={active}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-2xl border px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                  active
                    ? 'border-terracotta bg-terracotta text-white shadow-2xs'
                    : 'border-oak bg-card text-ink-muted hover:border-oak-strong hover:text-ink'
                }`}
              >
                <span>{pack.shortLabel}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-linen-deep text-ink-muted'
                  }`}
                >
                  {packSolvedCount}/{pack.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Flip-Through Postcard Viewer */}
      {featuredQuote && featuredMeta ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">
              Viewing Postcard {safeViewerIdx + 1} of {unlockedInFilter.length}
            </span>

            {unlockedInFilter.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setViewerIndex(
                      (safeViewerIdx - 1 + unlockedInFilter.length) %
                        unlockedInFilter.length
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setViewerIndex((safeViewerIdx + 1) % unlockedInFilter.length)
                  }
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <VintagePostcard
            entry={featuredQuote}
            solvedDateLabel={featuredMeta.solvedDateLabel}
          />
        </section>
      ) : (
        <section className="shelf-card rounded-3xl p-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
            <Sparkles className="h-7 w-7" />
          </div>
          <h3 className="font-serif text-xl font-bold text-ink">
            Your Album Is Ready for Its First Stamp!
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Decode any quote in this pack to unlock its vintage illustrated postcard and add it
            to your collection.
          </p>
          {packQuotes[0] && (
            <button
              type="button"
              onClick={() => onSelectQuoteToPlay(packQuotes[0])}
              className="mt-5 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-terracotta px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-terracotta-hover active:scale-[0.98]"
            >
              <span>Decode Your First Postcard</span>
            </button>
          )}
        </section>
      )}

      {/* Full Pack Grid (Unlocked Mini Postcards + Locked Mystery Slots) */}
      <section className="flex flex-col gap-3">
        <h3 className="font-serif text-lg font-bold text-ink">
          All Postcards in {QUOTE_PACKS.find((p) => p.id === filterPack)?.label}
        </h3>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {packQuotes.map((entry, idx) => {
            const unlocked = unlockedPostcards[entry.id];
            if (unlocked) {
              const idxInUnlocked = unlockedInFilter.findIndex(
                (q) => q.id === entry.id
              );
              const isSelected = featuredQuote?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    if (idxInUnlocked >= 0) setViewerIndex(idxInUnlocked);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`rounded-3xl text-left transition hover:-translate-y-0.5 active:scale-[0.99] ${
                    isSelected ? 'ring-3 ring-terracotta' : ''
                  }`}
                >
                  <VintagePostcard
                    entry={entry}
                    solvedDateLabel={unlocked.solvedDateLabel}
                    compact
                  />
                </button>
              );
            }

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectQuoteToPlay(entry)}
                className="flex min-h-[146px] flex-col justify-between rounded-3xl border-2 border-dashed border-oak-strong/80 bg-linen/65 p-5 text-left transition hover:border-terracotta hover:bg-card active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                    Postcard #{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-oak bg-card px-2.5 py-0.5 text-[11px] font-bold text-ink-muted">
                    <Lock className="h-3 w-3" />
                    Sealed
                  </span>
                </div>

                <div className="my-2">
                  <div className="font-serif text-base font-bold text-ink">
                    {PACK_LABEL_MAP[entry.pack]}
                  </div>
                  <div className="mt-0.5 text-xs text-ink-muted">
                    Theme: {entry.postcardTheme} · Tap to decode
                  </div>
                </div>

                <span className="text-xs font-bold text-terracotta">
                  Open Cipher →
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
