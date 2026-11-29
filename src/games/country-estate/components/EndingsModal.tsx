import {
  BookOpen,
  Coffee,
  Crown,
  Feather,
  Heart,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ESTATE_STORY } from '../engine';
import type { EndingDefinition, EstateEndingId } from '../types';

interface EndingsModalProps {
  unlockedEndings: EstateEndingId[];
  onClose: () => void;
}

function EndingEmblem({ emblem }: { emblem: EndingDefinition['emblem'] }) {
  const cls = 'h-5 w-5';
  switch (emblem) {
    case 'heart':
      return <Heart className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'quill':
      return <Feather className={cls} />;
    case 'teacup':
      return <Coffee className={cls} />;
    case 'magnifier':
      return <Search className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
  }
}

export function EndingsModal({ unlockedEndings, onClose }: EndingsModalProps) {
  const unlockedSet = new Set(unlockedEndings);
  const total = ESTATE_STORY.endings.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Endings Collected"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-oak bg-burgundy-soft/60 px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              Endings Collected ({unlockedEndings.length}/{total})
            </h2>
            <p className="text-sm text-ink-muted">
              Every weekend at Pemberton Hall leads to a warm, rewarding epilogue.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close endings collection"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {ESTATE_STORY.endings.map((ending) => {
              const unlocked = unlockedSet.has(ending.id);
              return (
                <article
                  key={ending.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                    unlocked
                      ? 'border-burgundy/30 bg-burgundy-soft/45 shadow-2xs'
                      : 'border-dashed border-oak-strong bg-linen/50'
                  }`}
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          unlocked
                            ? 'bg-burgundy text-white shadow-2xs'
                            : 'bg-oak/60 text-ink-soft'
                        }`}
                      >
                        {unlocked ? (
                          <EndingEmblem emblem={ending.emblem} />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </span>
                      {unlocked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-honey">
                          <Sparkles className="h-3 w-3" />
                          Discovered
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-lg font-bold text-ink">
                      {unlocked ? ending.title : 'Undiscovered Epilogue'}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-burgundy/90">
                      {unlocked ? ending.subtitle : 'Awaiting another visit'}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {unlocked ? ending.hint : `Hint: ${ending.hint}`}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
