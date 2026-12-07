import { CheckCircle2, Coins, Sparkles } from 'lucide-react';
import { BOOKSHOP_WORLD } from '../engine';
import { UPGRADE_PERK_LABELS, type ShopUpgradeId } from '../types';

interface ShopUpgradesPanelProps {
  coins: number;
  purchasedUpgrades: readonly ShopUpgradeId[];
  onBuyUpgrade: (id: ShopUpgradeId) => void;
}

export function ShopUpgradesPanel({
  coins,
  purchasedUpgrades,
  onBuyUpgrade,
}: ShopUpgradesPanelProps) {
  const ownedSet = new Set(purchasedUpgrades);

  return (
    <div className="animate-fade-up rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-2xl font-bold text-ink">
            Shop Upgrades &amp; Cozy Perks ({purchasedUpgrades.length}/
            {BOOKSHOP_WORLD.upgrades.length})
          </h3>
          <p className="text-sm text-ink-muted">
            Every upgrade visibly transforms your bookshop scene AND unlocks a
            permanent shopkeeping perk!
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-honey/35 bg-amber-soft px-3.5 py-2 text-sm font-extrabold text-ink">
          <Coins className="h-4 w-4 text-amber-honey" />
          <span>{coins} Cozy Coins</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {BOOKSHOP_WORLD.upgrades.map((up) => {
          const owned = ownedSet.has(up.id);
          const canAfford = coins >= up.cost;

          return (
            <article
              key={up.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                owned
                  ? 'border-emerald/35 bg-emerald-soft/45'
                  : 'border-oak bg-card-warm/70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-serif text-lg font-bold text-ink">
                    {up.name}
                  </h4>
                  {owned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2.5 py-0.5 text-xs font-bold text-emerald">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/35 bg-amber-soft px-2.5 py-0.5 text-xs font-extrabold text-ink">
                      <Coins className="h-3 w-3 text-amber-honey" />
                      {up.cost}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {up.description}
                </p>
                <p className="mt-2 rounded-xl bg-card/85 px-2.5 py-1.5 text-[11px] font-extrabold text-walnut">
                  ✨ {UPGRADE_PERK_LABELS[up.id]}
                </p>
              </div>

              {!owned && (
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyUpgrade(up.id)}
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-walnut px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-walnut-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-oak-strong disabled:text-ink-muted"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {canAfford
                      ? `Buy & Unlock Perk (${up.cost} Coins)`
                      : `Need ${up.cost - coins} more coins`}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
