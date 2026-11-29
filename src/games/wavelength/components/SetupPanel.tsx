import {
  Check,
  Coffee,
  Flame,
  HandHeart,
  Layers,
  Play,
  Sparkles,
  Users,
} from 'lucide-react';
import { THEME_PACKS } from '../engine';
import type {
  ThemePackId,
  WavelengthCoopStats,
  WavelengthMode,
} from '../types';

interface SetupPanelProps {
  mode: WavelengthMode;
  pack: ThemePackId;
  stats: WavelengthCoopStats;
  hasActiveRound: boolean;
  onSelectMode: (mode: WavelengthMode) => void;
  onSelectPack: (pack: ThemePackId) => void;
  onStartGame: () => void;
  onResumeRound?: () => void;
}

export function SetupPanel({
  mode,
  pack,
  stats,
  hasActiveRound,
  onSelectMode,
  onSelectPack,
  onStartGame,
  onResumeRound,
}: SetupPanelProps) {
  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Warm Hero Banner */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-teal-deep" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-teal-deep">
                Pass-the-Surface · 2+ Players
              </p>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Tune Into Each Other’s Wavelength
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
                One player peeks at a hidden target along a spectrum and offers a clue. Pass the
                Surface over, drag the dial together, and open the curtain to see how closely your
                minds align.
              </p>
            </div>

            {mode === 'coop' && (stats.totalRounds > 0 || stats.currentStreak > 0) && (
              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-amber-honey/30 bg-amber-soft/70 px-4 py-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-honey text-white shadow-xs">
                  <Flame className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-honey">
                    Team Streak
                  </div>
                  <div className="font-serif text-2xl font-bold leading-tight text-ink">
                    {stats.currentStreak}
                    <span className="ml-1.5 font-sans text-xs font-semibold text-ink-muted">
                      (Best {stats.bestStreak})
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step 1: Choose Play Style */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-teal-deep" />
          <h3 className="font-serif text-xl font-bold text-ink">1. Choose Your Vibe</h3>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSelectMode('coop')}
            aria-pressed={mode === 'coop'}
            className={`group flex min-h-[112px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] sm:p-5 ${
              mode === 'coop'
                ? 'border-teal-deep bg-teal-soft/75 shadow-xs'
                : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    mode === 'coop'
                      ? 'bg-teal-deep text-white'
                      : 'bg-teal-soft text-teal-deep'
                  }`}
                >
                  <HandHeart className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-ink">Co-Op Mode</div>
                  <div className="text-xs font-semibold text-teal-deep">
                    Shared Team Streak
                  </div>
                </div>
              </div>
              {mode === 'coop' && (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-deep text-white">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Work together to keep your cozy team streak alive and celebrate bullseyes along the
              way.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('freeplay')}
            aria-pressed={mode === 'freeplay'}
            className={`group flex min-h-[112px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] sm:p-5 ${
              mode === 'freeplay'
                ? 'border-amber-honey bg-amber-soft/75 shadow-xs'
                : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    mode === 'freeplay'
                      ? 'bg-amber-honey text-white'
                      : 'bg-amber-soft text-amber-honey'
                  }`}
                >
                  <Coffee className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-ink">Casual Freeplay</div>
                  <div className="text-xs font-semibold text-amber-honey">
                    Zero Score · Pure Conversation
                  </div>
                </div>
              </div>
              {mode === 'freeplay' && (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-honey text-white">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              No streaks, no numbers, no pressure — just fun clues, laughs, and surprising
              reveals.
            </p>
          </button>
        </div>
      </section>

      {/* Step 2: Optional Theme Pack */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-teal-deep" />
            <h3 className="font-serif text-xl font-bold text-ink">2. Pick a Theme Pack</h3>
          </div>
          <span className="text-xs font-semibold text-ink-soft">
            Switch packs anytime between rounds
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {THEME_PACKS.map((item) => {
            const selected = pack === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPack(item.id)}
                aria-pressed={selected}
                className={`flex min-h-[84px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                  selected
                    ? 'border-teal-deep bg-teal-soft/70 shadow-xs'
                    : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-base font-bold text-ink">{item.label}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      selected
                        ? 'bg-teal-deep text-white'
                        : 'bg-linen-deep text-ink-muted'
                    }`}
                  >
                    {item.count}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Gentle How-To-Play Strip + Primary Action */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-oak bg-card px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-honey" />
            1. Clue-Giver peeks &amp; gives clue
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-oak bg-card px-3 py-1.5">
            2. Pass the Surface behind curtain
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-oak bg-card px-3 py-1.5">
            3. Guesser(s) drag dial &amp; reveal!
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
          {hasActiveRound && onResumeRound && (
            <button
              type="button"
              onClick={onResumeRound}
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-3 text-base font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
            >
              Resume Round
            </button>
          )}
          <button
            type="button"
            onClick={onStartGame}
            className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2.5 rounded-2xl bg-teal-deep px-7 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-teal-hover active:scale-[0.98] sm:flex-initial"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{hasActiveRound ? 'Deal Fresh Card' : 'Start Playing'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
