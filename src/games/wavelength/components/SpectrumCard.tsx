import { ArrowLeftRight, SkipForward } from 'lucide-react';
import { PACK_LABEL_MAP } from '../engine';
import type { SpectrumPrompt } from '../types';

interface SpectrumCardProps {
  prompt: SpectrumPrompt;
  /** Optional active needle value (0..100) to softly highlight the pole being leaned toward */
  activeValue?: number | null;
  /** Optional Skip Card action shown on Clue-Giver screen */
  onSkipCard?: () => void;
  /** Round number label */
  roundNumber?: number;
}

export function SpectrumCard({
  prompt,
  activeValue = null,
  onSkipCard,
  roundNumber,
}: SpectrumCardProps) {
  const leaningLeft = activeValue !== null && activeValue < 45;
  const leaningRight = activeValue !== null && activeValue > 55;

  return (
    <div className="shelf-card rounded-3xl p-4 sm:p-5">
      {/* Header metadata + optional Skip Card */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-teal-deep/20 bg-teal-soft px-3 py-1 text-xs font-bold text-teal-deep">
            {PACK_LABEL_MAP[prompt.pack]}
          </span>
          {roundNumber !== undefined && (
            <span className="text-xs font-semibold text-ink-soft">
              Round {roundNumber}
            </span>
          )}
        </div>

        {onSkipCard && (
          <button
            type="button"
            onClick={onSkipCard}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-oak bg-linen px-3.5 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:bg-card-warm hover:text-ink active:scale-[0.98]"
            title="Draw a different spectrum card"
          >
            <SkipForward className="h-3.5 w-3.5 text-teal-deep" />
            <span>Skip Card</span>
          </button>
        )}
      </div>

      {/* Left <-> Right Spectrum Poles */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2.5 sm:gap-4">
        {/* Left Pole */}
        <div
          className={`flex flex-col justify-center rounded-2xl border px-3.5 py-3.5 text-left transition sm:px-5 sm:py-4 ${
            leaningLeft
              ? 'border-teal-deep bg-teal-soft shadow-xs'
              : 'border-teal-deep/20 bg-teal-soft/50'
          }`}
        >
          <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-deep">
            <span className="h-2 w-2 rounded-full bg-teal-deep" aria-hidden="true" />
            Left Pole
          </span>
          <span className="font-serif text-lg font-bold leading-snug text-ink sm:text-xl">
            {prompt.left}
          </span>
        </div>

        {/* Center Double Arrow */}
        <div
          className="flex items-center justify-center self-center rounded-full border border-oak bg-card p-2 text-ink-soft shadow-2xs"
          aria-hidden="true"
        >
          <ArrowLeftRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>

        {/* Right Pole */}
        <div
          className={`flex flex-col justify-center rounded-2xl border px-3.5 py-3.5 text-right transition sm:px-5 sm:py-4 ${
            leaningRight
              ? 'border-amber-honey bg-amber-soft shadow-xs'
              : 'border-amber-honey/25 bg-amber-soft/55'
          }`}
        >
          <span className="mb-1 flex items-center justify-end gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-honey">
            Right Pole
            <span className="h-2 w-2 rounded-full bg-amber-honey" aria-hidden="true" />
          </span>
          <span className="font-serif text-lg font-bold leading-snug text-ink sm:text-xl">
            {prompt.right}
          </span>
        </div>
      </div>
    </div>
  );
}
