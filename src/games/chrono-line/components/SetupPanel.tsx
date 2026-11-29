import {
  BookOpen,
  Check,
  Clock,
  Heart,
  Play,
  Plus,
  Sparkles,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { HISTORY_ERAS } from '../engine';
import type { ChronoMode, ChronoStats, HistoryEraId } from '../types';

interface SetupPanelProps {
  mode: ChronoMode;
  era: HistoryEraId;
  coopEnabled: boolean;
  players: string[];
  stats: ChronoStats;
  hasActiveGame: boolean;
  onSelectMode: (mode: ChronoMode) => void;
  onSelectEra: (era: HistoryEraId) => void;
  onToggleCoop: (enabled: boolean) => void;
  onUpdatePlayers: (players: string[]) => void;
  onStartGame: () => void;
  onResumeGame?: () => void;
}

export function SetupPanel({
  mode,
  era,
  coopEnabled,
  players,
  stats,
  hasActiveGame,
  onSelectMode,
  onSelectEra,
  onToggleCoop,
  onUpdatePlayers,
  onStartGame,
  onResumeGame,
}: SetupPanelProps) {
  const handleChangePlayerName = (index: number, value: string) => {
    const next = [...players];
    next[index] = value;
    onUpdatePlayers(next);
  };

  const handleAddPlayer = () => {
    if (players.length >= 6) return;
    onUpdatePlayers([...players, `Player ${players.length + 1}`]);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= 2) return;
    onUpdatePlayers(players.filter((_, i) => i !== index));
  };

  const bestRecord = Math.max(stats.bestClassicTimeline, stats.bestRelaxedTimeline);

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Warm Hero Banner */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-navy-deep" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-navy-deep">
                1600 to Present · Solo or Pass &amp; Debate
              </p>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Build the Story of American History
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
                Place inventions, National Parks, landmarks, books, and everyday milestones into
                chronological order. Tap any{' '}
                <strong className="font-semibold text-ink">+ Place Here</strong> slot (or drag the
                card) to flip it open and discover the story behind the year.
              </p>
            </div>

            {bestRecord > 0 && (
              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-navy-deep/20 bg-navy-soft/75 px-4 py-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-deep text-white shadow-xs">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-navy-deep">
                    Longest Line
                  </div>
                  <div className="font-serif text-2xl font-bold leading-tight text-ink">
                    {bestRecord}{' '}
                    <span className="font-sans text-xs font-semibold text-ink-muted">cards</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step 1: Game Mode */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-navy-deep" />
          <h3 className="font-serif text-xl font-bold text-ink">1. Choose Your Mode</h3>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSelectMode('relaxed')}
            aria-pressed={mode === 'relaxed'}
            className={`flex min-h-[116px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] sm:p-5 ${
              mode === 'relaxed'
                ? 'border-teal-deep bg-teal-soft/70 shadow-xs'
                : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    mode === 'relaxed'
                      ? 'bg-teal-deep text-white'
                      : 'bg-teal-soft text-teal-deep'
                  }`}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-ink">Relaxed Mode</div>
                  <div className="text-xs font-semibold text-teal-deep">
                    No Game-Over · Cozy History Browse
                  </div>
                </div>
              </div>
              {mode === 'relaxed' && (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-deep text-white">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Misplaced cards gently snap to their true year with a friendly explanation and fun
              fact—keep building your timeline as long as you like.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('classic')}
            aria-pressed={mode === 'classic'}
            className={`flex min-h-[116px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] sm:p-5 ${
              mode === 'classic'
                ? 'border-navy-deep bg-navy-soft/80 shadow-xs'
                : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    mode === 'classic'
                      ? 'bg-navy-deep text-white'
                      : 'bg-navy-soft text-navy-deep'
                  }`}
                >
                  <Heart className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-lg font-bold text-ink">
                    Classic Streak Mode
                  </div>
                  <div className="text-xs font-semibold text-navy-deep">
                    3 Hearts · Test Your Timeline Run
                  </div>
                </div>
              </div>
              {mode === 'classic' && (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-deep text-white">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Start with 3 hearts and see how long a chronological timeline you can weave before
              running out of lives.
            </p>
          </button>
        </div>
      </section>

      {/* Step 2: Solo or Pass & Debate Co-Op */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-navy-deep" />
            <h3 className="font-serif text-xl font-bold text-ink">
              2. Solo or Pass &amp; Debate Co-Op
            </h3>
          </div>
          <span className="text-xs font-semibold text-ink-soft">Optional turn banner</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onToggleCoop(false)}
            aria-pressed={!coopEnabled}
            className={`flex min-h-[72px] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition active:scale-[0.99] ${
              !coopEnabled
                ? 'border-navy-deep bg-navy-soft/75'
                : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
            }`}
          >
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-navy-deep" />
              <div>
                <div className="font-serif text-base font-bold text-ink">Solo Play</div>
                <div className="text-xs text-ink-muted">Just you and the timeline</div>
              </div>
            </div>
            {!coopEnabled && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-deep text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleCoop(true)}
            aria-pressed={coopEnabled}
            className={`flex min-h-[72px] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition active:scale-[0.99] ${
              coopEnabled
                ? 'border-amber-honey bg-amber-soft/75'
                : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
            }`}
          >
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-amber-honey" />
              <div>
                <div className="font-serif text-base font-bold text-ink">
                  Pass &amp; Debate Co-Op
                </div>
                <div className="text-xs text-ink-muted">
                  Take turns debating placements together (2–6 players)
                </div>
              </div>
            </div>
            {coopEnabled && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-honey text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>
        </div>

        {/* Optional Player Names Editor when Pass & Debate Co-Op is active */}
        {coopEnabled && (
          <div className="animate-fade-up mt-4 rounded-2xl border border-oak bg-linen/70 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Players ({players.length}) — Tap names to customize
              </span>
              {players.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddPlayer}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-navy-deep transition hover:border-oak-strong hover:bg-card-warm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Player
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {players.map((name, idx) => (
                <div key={idx} className="relative flex items-center">
                  <input
                    type="text"
                    maxLength={22}
                    value={name}
                    onChange={(e) => handleChangePlayerName(idx, e.target.value)}
                    aria-label={`Player ${idx + 1} name`}
                    placeholder={`Player ${idx + 1}`}
                    className="min-h-[46px] w-full rounded-xl border border-oak bg-card px-3.5 pr-9 text-sm font-semibold text-ink focus:border-navy-deep focus:outline-none"
                  />
                  {players.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(idx)}
                      aria-label={`Remove ${name || `Player ${idx + 1}`}`}
                      className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft hover:bg-linen-deep hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Step 3: Optional Era Filter */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-navy-deep" />
            <h3 className="font-serif text-xl font-bold text-ink">
              3. Filter by Era <span className="text-sm font-normal text-ink-muted">(optional)</span>
            </h3>
          </div>
          <span className="text-xs font-semibold text-ink-soft">
            160 verified milestones bundled offline
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HISTORY_ERAS.map((item) => {
            const selected = era === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectEra(item.id)}
                aria-pressed={selected}
                className={`flex min-h-[88px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                  selected
                    ? 'border-navy-deep bg-navy-soft/80 shadow-xs'
                    : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-serif text-base font-bold leading-snug text-ink">
                      {item.label}
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-navy-deep/80">
                      {item.span}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      selected
                        ? 'bg-navy-deep text-white'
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

      {/* Primary Action */}
      <section className="flex flex-wrap items-center justify-end gap-3">
        {hasActiveGame && onResumeGame && (
          <button
            type="button"
            onClick={onResumeGame}
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-3 text-base font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
          >
            Resume Timeline
          </button>
        )}
        <button
          type="button"
          onClick={onStartGame}
          className="inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-navy-deep px-8 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-navy-deep/90 active:scale-[0.98] sm:w-auto"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>{hasActiveGame ? 'Start New Timeline' : 'Deal Starter Card'}</span>
        </button>
      </section>
    </div>
  );
}
