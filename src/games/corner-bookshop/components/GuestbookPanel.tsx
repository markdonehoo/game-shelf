import { Coffee, Heart, Sparkles } from 'lucide-react';
import { BOOKSHOP_WORLD, getTeaById } from '../engine';
import {
  getFriendshipTier,
  type CustomerProgress,
} from '../types';

interface GuestbookPanelProps {
  customerProgress: Record<string, CustomerProgress>;
}

export function GuestbookPanel({ customerProgress }: GuestbookPanelProps) {
  const metCount = BOOKSHOP_WORLD.customers.filter(
    (c) => (customerProgress[c.id]?.visitsCompleted ?? 0) > 0
  ).length;

  return (
    <div className="animate-fade-up rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
      <div className="mb-4">
        <h3 className="font-serif text-2xl font-bold text-ink">
          Regulars&apos; Guestbook ({metCount}/{BOOKSHOP_WORLD.customers.length}{' '}
          Met)
        </h3>
        <p className="text-sm text-ink-muted">
          Track friendship levels, favorite teas discovered, and village story
          milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {BOOKSHOP_WORLD.customers.map((cust) => {
          const prog = customerProgress[cust.id];
          const visits = prog?.visitsCompleted ?? 0;
          const tier = getFriendshipTier(prog?.friendship ?? 0);
          const favTea = prog?.discoveredTea
            ? getTeaById(cust.favoriteTea)
            : null;

          return (
            <article
              key={cust.id}
              className={`rounded-2xl border p-4 ${
                visits > 0
                  ? 'border-oak bg-card-warm/75'
                  : 'border-dashed border-oak-strong bg-linen/45 opacity-85'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-serif text-sm font-extrabold text-white shadow-2xs"
                  style={{ backgroundColor: cust.avatarColor }}
                >
                  {cust.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <h4 className="font-serif text-base font-bold text-ink">
                      {cust.name}
                    </h4>
                    <span className="rounded-full bg-walnut-soft px-2 py-0.5 text-[10px] font-bold text-walnut">
                      {tier.label}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-ink-muted">
                    {cust.role}
                  </p>

                  {/* Friendship Hearts + Discovered Favorite Tea */}
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 4 }, (_, i) => (
                        <Heart
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < tier.hearts
                              ? 'fill-coral text-coral'
                              : 'text-oak-strong'
                          }`}
                        />
                      ))}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted">
                      <Coffee className="h-3 w-3 text-walnut" />
                      {favTea ? `Loves ${favTea.name}` : 'Favorite tea: ?'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Story Milestones */}
              {prog && prog.milestones.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-oak/60 pt-2.5">
                  {prog.milestones.map((m) => (
                    <span
                      key={m}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-honey/35 bg-amber-soft/75 px-2.5 py-0.5 text-[11px] font-semibold text-ink"
                    >
                      <Sparkles className="h-2.5 w-2.5 text-amber-honey" />
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
