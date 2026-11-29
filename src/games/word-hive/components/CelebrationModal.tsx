import { Crown, Sparkles, Shuffle } from 'lucide-react';

export interface CelebrationPayload {
  kind: 'pangram' | 'queen-bee';
  word?: string;
  points?: number;
  totalWords: number;
  totalScore: number;
  pangramCount: number;
  mode: 'daily' | 'endless';
}

interface CelebrationModalProps {
  payload: CelebrationPayload | null;
  onClose: () => void;
  onStartNewEndless?: () => void;
}

export function CelebrationModal({
  payload,
  onClose,
  onStartNewEndless,
}: CelebrationModalProps) {
  if (!payload) return null;

  const isQueenBee = payload.kind === 'queen-bee';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={onClose}
    >
      <div
        className="shelf-card animate-gentle-pop relative w-full max-w-md overflow-hidden rounded-3xl p-6 text-center sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm golden ribbon accent */}
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-amber-glow via-amber-honey to-teal-deep" />

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-honey/30 bg-amber-soft text-amber-honey shadow-xs">
          {isQueenBee ? <Crown className="h-8 w-8" /> : <Sparkles className="h-8 w-8" />}
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-amber-honey">
          {isQueenBee ? 'Hive Complete' : 'Pangram Discovered'}
        </p>

        <h2
          id="celebration-title"
          className="mt-1 font-serif text-3xl font-bold text-ink"
        >
          {isQueenBee ? 'Queen Bee!' : 'Every Letter Used!'}
        </h2>

        {payload.word && (
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {payload.word.toUpperCase().split('').map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className="flex h-10 w-9 items-center justify-center rounded-xl border border-amber-honey/40 bg-amber-soft text-base font-extrabold text-ink shadow-2xs"
              >
                {ch}
              </span>
            ))}
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          {isQueenBee ? (
            <>
              You uncovered all{' '}
              <strong className="font-bold text-ink">{payload.totalWords}</strong> words
              and scored{' '}
              <strong className="font-bold text-ink">{payload.totalScore} points</strong>.
              A wonderfully calm sweep of the hive.
            </>
          ) : (
            <>
              Splendid eye! Finding a pangram earns a{' '}
              <strong className="font-bold text-ink">+7 bonus</strong>
              {payload.points ? ` (${payload.points} points total)` : ''}. Take your time
              exploring the rest of the hive.
            </>
          )}
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-teal-deep px-6 py-3 text-base font-bold text-white transition hover:bg-teal-hover active:scale-[0.98]"
          >
            {isQueenBee ? 'Admire My Hive' : 'Keep Playing'}
          </button>

          {isQueenBee && onStartNewEndless && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartNewEndless();
              }}
              className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border border-oak bg-linen px-5 py-3 text-base font-bold text-ink transition hover:bg-linen-deep active:scale-[0.98]"
            >
              <Shuffle className="h-4 w-4 text-amber-honey" />
              New Endless Hive
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
