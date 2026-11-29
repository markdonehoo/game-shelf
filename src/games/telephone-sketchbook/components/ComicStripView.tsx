import { useState } from 'react';
import {
  ArrowDown,
  Brush,
  MessageSquareQuote,
  PenLine,
  Sparkles,
} from 'lucide-react';
import type { ChainStep } from '../types';

interface ComicStripViewProps {
  title: string;
  dateLabel?: string;
  players: string[];
  steps: ChainStep[];
  onChangeTitle?: (nextTitle: string) => void;
}

export function ComicStripView({
  title,
  dateLabel,
  players,
  steps,
  onChangeTitle,
}: ComicStripViewProps) {
  const [editingTitle, setEditingTitle] = useState(false);

  const firstPrompt = steps[0]?.text ?? '';
  const finalGuess = steps[steps.length - 1]?.text ?? '';

  return (
    <div className="flex flex-col gap-5">
      {/* Header Comparison Card: Where It Started -> Where It Ended */}
      <section className="shelf-card overflow-hidden rounded-3xl border-2 border-coral/35">
        <div className="h-2.5 w-full bg-coral" />
        <div className="p-5 text-center sm:p-7">
          {onChangeTitle && editingTitle ? (
            <div className="mx-auto mb-3 flex max-w-lg flex-col items-center gap-1.5">
              <input
                type="text"
                autoFocus
                maxLength={75}
                value={title}
                onChange={(e) => onChangeTitle(e.target.value)}
                onBlur={() => setEditingTitle(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setEditingTitle(false);
                }}
                aria-label="Edit sketchbook album title"
                className="min-h-[48px] w-full rounded-2xl border-2 border-coral bg-card px-4 text-center font-serif text-2xl font-bold text-ink focus:outline-none"
              />
              <span className="text-xs font-semibold text-ink-soft">
                Press Enter or tap outside to keep
              </span>
            </div>
          ) : (
            <div className="mb-3 flex flex-col items-center">
              <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                {title || 'Our Sketchbook Chain'}
              </h2>
              {onChangeTitle && (
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  className="mt-1.5 inline-flex min-h-[34px] items-center gap-1 rounded-xl px-3 py-1 text-xs font-bold text-coral transition hover:bg-coral-soft"
                >
                  <PenLine className="h-3.5 w-3.5" />
                  <span>Rename Album</span>
                </button>
              )}
            </div>
          )}

          <p className="text-xs font-semibold text-ink-soft">
            {players.join(' · ')}
            {dateLabel ? ` · ${dateLabel}` : ''}
          </p>

          {/* Before & After Punchline Comparison */}
          {firstPrompt && finalGuess && (
            <div className="mt-5 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
              <div className="rounded-2xl border border-teal-deep/25 bg-teal-soft/65 p-4">
                <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-deep">
                  Started As
                </div>
                <p className="font-serif text-base font-bold text-ink sm:text-lg">
                  “{firstPrompt}”
                </p>
              </div>
              <div className="rounded-2xl border border-coral/30 bg-coral-soft/75 p-4">
                <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-coral">
                  Ended Up As
                </div>
                <p className="font-serif text-base font-bold text-ink sm:text-lg">
                  “{finalGuess}”
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Vertical Comic Strip Panels */}
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3">
        {steps.map((step, idx) => (
          <div key={step.id} className="flex w-full flex-col items-center gap-3">
            <article className="shelf-card w-full overflow-hidden rounded-3xl border-2 border-oak">
              {/* Comic Panel Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-oak bg-card-warm/80 px-4 py-2.5 sm:px-5">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white ${
                      step.kind === 'prompt'
                        ? 'bg-teal-deep'
                        : step.kind === 'drawing'
                          ? 'bg-coral'
                          : 'bg-amber-honey'
                    }`}
                  >
                    {step.kind === 'prompt' ? (
                      <Sparkles className="h-3 w-3" />
                    ) : step.kind === 'drawing' ? (
                      <Brush className="h-3 w-3" />
                    ) : (
                      <MessageSquareQuote className="h-3 w-3" />
                    )}
                    {step.kind === 'prompt'
                      ? 'Original Prompt'
                      : step.kind === 'drawing'
                        ? 'Sketch'
                        : 'Guess'}
                  </span>
                  <span className="text-xs font-bold text-ink-soft">
                    Panel #{step.stepNumber}
                  </span>
                </div>

                <span className="text-xs font-bold text-ink">
                  by {step.author}
                </span>
              </div>

              {/* Comic Panel Body */}
              {step.kind === 'drawing' && step.imageDataUrl ? (
                <div className="bg-[#FFFDF8] p-3 sm:p-4">
                  <img
                    src={step.imageDataUrl}
                    alt={`Drawing by ${step.author}`}
                    className="mx-auto block w-full rounded-2xl border border-oak/80 bg-[#FFFDF8]"
                  />
                </div>
              ) : (
                <div className="px-5 py-5 text-center sm:px-7 sm:py-6">
                  <p className="font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
                    “{step.text}”
                  </p>
                </div>
              )}
            </article>

            {idx < steps.length - 1 && (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full border border-oak bg-card text-coral shadow-2xs"
                aria-hidden="true"
              >
                <ArrowDown className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
