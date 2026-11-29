import { useState } from 'react';
import { Dices, Sparkles, X } from 'lucide-react';
import { pickRandomName } from '../engine';
import {
  PATTERN_META,
  SPECIES_META,
  type MenageriePet,
} from '../types';
import { PetIllustration } from './PetIllustration';

interface NamePetModalProps {
  pet: MenageriePet;
  isNewHatch: boolean;
  existingNames: string[];
  onSaveName: (name: string) => void;
  onClose?: () => void;
}

export function NamePetModal({
  pet,
  isNewHatch,
  existingNames,
  onSaveName,
  onClose,
}: NamePetModalProps) {
  const [name, setName] = useState<string>(() =>
    isNewHatch ? pickRandomName(existingNames) : pet.name
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    onSaveName(cleaned || pickRandomName(existingNames));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isNewHatch ? 'Name your newly hatched pet' : 'Rename your pet'}
      onClick={() => {
        if (!isNewHatch && onClose) onClose();
      }}
    >
      <div
        className="animate-gentle-pop w-full max-w-md overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-b from-amber-soft/75 to-card px-6 pb-2 pt-6 text-center">
          {!isNewHatch && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-oak bg-card text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {isNewHatch && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-glow/75 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">
              <Sparkles className="h-3.5 w-3.5" />
              Egg Hatched!
            </span>
          )}

          <div className="mx-auto flex justify-center">
            <PetIllustration
              species={pet.species}
              stage={pet.stage}
              palette={pet.palette}
              pattern={pet.pattern}
              mood="happy"
              className="h-36 w-36"
            />
          </div>

          <h2 className="font-serif text-2xl font-bold text-ink">
            {isNewHatch
              ? `Meet your baby ${SPECIES_META[pet.species].name}!`
              : `Rename ${pet.name}`}
          </h2>
          <p className="mt-1 text-xs font-semibold text-ink-muted">
            {pet.palette.name} · {PATTERN_META[pet.pattern].label}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6 pb-6 pt-4">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={name}
              maxLength={22}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              placeholder="Give your friend a cozy name..."
              className="min-h-[52px] flex-1 rounded-2xl border border-oak-strong bg-linen/50 px-4 text-base font-bold text-ink outline-none focus:border-meadow focus:bg-card focus:ring-2 focus:ring-meadow/20"
            />
            <button
              type="button"
              onClick={() => setName(pickRandomName([...existingNames, name]))}
              title="Random Cute Name"
              className="inline-flex min-h-[52px] items-center gap-1.5 rounded-2xl border border-oak bg-card-warm px-3.5 text-xs font-bold text-ink transition hover:border-meadow/50 hover:bg-meadow-soft/60 active:scale-[0.97]"
            >
              <Dices className="h-4 w-4 text-meadow" />
              <span>Random</span>
            </button>
          </div>

          <button
            type="submit"
            className="min-h-[52px] w-full rounded-2xl bg-meadow px-5 py-3 text-base font-bold text-white shadow-xs transition hover:bg-meadow-hover active:scale-[0.98]"
          >
            {isNewHatch ? 'Welcome Home!' : 'Save Name'}
          </button>
        </form>
      </div>
    </div>
  );
}
