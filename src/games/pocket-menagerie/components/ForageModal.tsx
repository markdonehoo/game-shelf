import { useState } from 'react';
import { Sparkles, Trees, X } from 'lucide-react';
import { TREAT_META, TREAT_ORDER, type TreatId } from '../types';

interface ForageTile {
  id: number;
  treat: TreatId | 'dewdrop';
  flipped: boolean;
  rustleHint: boolean;
}

interface ForageModalProps {
  onFinishForage: (found: Record<TreatId, number>) => void;
  onClose: () => void;
}

function buildCloverPatch(): ForageTile[] {
  // 9 clover tufts: 7 hold juicy treats (2 of one, 2 of another, etc.), 2 hold bonus sparkle dewdrops
  const pool: (TreatId | 'dewdrop')[] = [
    ...TREAT_ORDER,
    TREAT_ORDER[Math.floor(Math.random() * 4)],
    TREAT_ORDER[Math.floor(Math.random() * 4)],
    TREAT_ORDER[Math.floor(Math.random() * 4)],
    'dewdrop',
    'dewdrop',
  ];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.map((item, idx) => ({
    id: idx,
    treat: item,
    flipped: false,
    rustleHint: item !== 'dewdrop' && Math.random() < 0.55,
  }));
}

export function ForageModal({ onFinishForage, onClose }: ForageModalProps) {
  const [tiles, setTiles] = useState<ForageTile[]>(() => buildCloverPatch());
  const [picksLeft, setPicksLeft] = useState(5);
  const [basket, setBasket] = useState<Record<TreatId, number>>({
    banana: 0,
    berry: 0,
    clover: 0,
    acorn: 0,
  });

  const handleFlip = (idx: number) => {
    if (picksLeft <= 0 || tiles[idx].flipped) return;
    const tile = tiles[idx];
    const nextPicks = picksLeft - 1;

    setTiles((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, flipped: true } : t))
    );

    if (tile.treat === 'dewdrop') {
      // Dewdrop grants +1 extra pick!
      setPicksLeft(nextPicks + 1);
    } else {
      const treatKey = tile.treat;
      setPicksLeft(nextPicks);
      setBasket((prev) => ({
        ...prev,
        [treatKey]: prev[treatKey] + 1,
      }));
    }
  };

  const totalGathered = Object.values(basket).reduce((a, b) => a + b, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Forage in the Meadow Clover"
      onClick={onClose}
    >
      <div
        className="animate-gentle-pop w-full max-w-lg overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-oak bg-meadow-soft/75 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Trees className="h-5 w-5 text-meadow" />
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Meadow Clover Foraging
              </h2>
              <p className="text-xs text-ink-muted">
                Rustling tufts hide treats! Dewdrops grant a bonus search.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-oak bg-card text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-meadow/25 bg-meadow-soft/45 px-4 py-2 text-xs font-bold text-ink">
            <span>Searches left: {picksLeft}</span>
            <span>Basket: {totalGathered} treats gathered</span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {tiles.map((tile, idx) => (
              <button
                key={tile.id}
                type="button"
                disabled={tile.flipped || picksLeft <= 0}
                onClick={() => handleFlip(idx)}
                className={`relative flex min-h-[82px] flex-col items-center justify-center rounded-2xl border p-2 transition active:scale-95 ${
                  tile.flipped
                    ? 'border-amber-honey/45 bg-amber-soft/70'
                    : tile.rustleHint
                      ? 'pm-breathe border-meadow/50 bg-gradient-to-b from-[#D9ECCF] to-[#BBD8AC] hover:border-meadow'
                      : 'border-oak bg-gradient-to-b from-[#E5F1DE] to-[#CCE3BF] hover:border-meadow/50'
                }`}
              >
                {tile.flipped ? (
                  tile.treat === 'dewdrop' ? (
                    <>
                      <span className="text-2xl">💧</span>
                      <span className="mt-0.5 text-[10px] font-extrabold text-teal-deep">
                        +1 Search!
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-2xl">
                        {TREAT_META[tile.treat].emoji}
                      </span>
                      <span className="mt-0.5 text-[10px] font-bold text-ink">
                        {TREAT_META[tile.treat].name.split(' ').slice(-1)[0]}
                      </span>
                    </>
                  )
                ) : (
                  <>
                    <span className="text-2xl">🍀</span>
                    {tile.rustleHint && (
                      <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-meadow">
                        Rustling!
                      </span>
                    )}
                  </>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onFinishForage(basket)}
            className="mt-5 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-meadow px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-meadow-hover active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {picksLeft === 0
                ? `Carry ${totalGathered} Treats Home to Pantry`
                : `Finish Early (${totalGathered} in Basket)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
