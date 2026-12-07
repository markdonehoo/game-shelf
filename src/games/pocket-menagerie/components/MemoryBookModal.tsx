import { BookHeart, Sparkles, X } from 'lucide-react';
import {
  KEEPSAKE_META,
  PATTERN_META,
  RIBBON_META,
  SPECIES_META,
  STAGE_LABEL,
  TRICK_META,
  type ArchivedPet,
} from '../types';
import { PetIllustration } from './PetIllustration';

interface MemoryBookModalProps {
  memories: ArchivedPet[];
  onClose: () => void;
}

export function MemoryBookModal({ memories, onClose }: MemoryBookModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Meadow Memory Book"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-oak bg-amber-soft/55 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-meadow text-white shadow-xs">
              <BookHeart className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                Meadow Memory Book
              </h2>
              <p className="text-sm text-ink-muted">
                Every friend set free to roam the wild sunlit meadow lives here
                forever—keepsakes, ribbons, and all.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close memory book"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted transition hover:bg-linen hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 overflow-y-auto px-6 py-5">
          {memories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-oak-strong bg-linen/50 px-6 py-10 text-center">
              <Sparkles className="mx-auto mb-3 h-8 w-8 text-meadow" />
              <h3 className="font-serif text-xl font-bold text-ink">
                No meadow postcards yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
                When your 3-pet sanctuary is full and you adopt a new egg, you
                can gently set a grown friend free to the meadow—their keepsake,
                ribbons, and tricks will be treasured right here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {memories.map((pet) => (
                <article
                  key={`${pet.id}-${pet.releasedAt}`}
                  className="flex items-center gap-3.5 rounded-3xl border border-oak bg-card-warm/80 p-4 shadow-2xs"
                >
                  <div className="rounded-2xl bg-gradient-to-b from-[#DCEEF4] to-[#CBE1BE] p-1">
                    <PetIllustration
                      species={pet.species}
                      stage={pet.stage}
                      palette={pet.palette}
                      pattern={pet.pattern}
                      keepsake={pet.keepsake}
                      mood="happy"
                      animated={false}
                      className="h-24 w-24 shrink-0"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-serif text-lg font-bold text-ink">
                        {pet.name}
                      </h3>
                      <span className="rounded-full bg-meadow-soft px-2 py-0.5 text-[10px] font-bold text-meadow">
                        {STAGE_LABEL[pet.stage]}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-ink-muted">
                      {SPECIES_META[pet.species].name} ·{' '}
                      {PATTERN_META[pet.pattern].label}
                    </p>
                    {pet.keepsake && (
                      <p className="text-[11px] font-bold text-amber-honey">
                        Keepsake: {KEEPSAKE_META[pet.keepsake].label}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {pet.ribbons?.map((r) => (
                        <span
                          key={r}
                          title={RIBBON_META[r].label}
                          className="rounded-full bg-amber-soft px-1.5 py-0.5 text-[10px] font-bold text-ink"
                        >
                          {RIBBON_META[r].emoji}
                        </span>
                      ))}
                      {pet.tricks.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-oak bg-card px-2 py-0.5 text-[10px] font-bold text-ink-muted"
                        >
                          {TRICK_META[t].label}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
