import {
  Brush,
  Layers,
  Play,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { DRAWABLE_PROMPTS } from '../storage';
import type { ChainRoundLength } from '../types';

interface SetupPanelProps {
  players: string[];
  rounds: ChainRoundLength;
  onChangePlayers: (players: string[]) => void;
  onChangeRounds: (rounds: ChainRoundLength) => void;
  onStartChain: () => void;
}

export function SetupPanel({
  players,
  rounds,
  onChangePlayers,
  onChangeRounds,
  onStartChain,
}: SetupPanelProps) {
  const handleChangePlayer = (idx: number, value: string) => {
    const next = [...players];
    next[idx] = value;
    onChangePlayers(next);
  };

  const handleAddPlayer = () => {
    if (players.length >= 6) return;
    onChangePlayers([...players, `Player ${players.length + 1}`]);
  };

  const handleRemovePlayer = (idx: number) => {
    if (players.length <= 2) return;
    onChangePlayers(players.filter((_, i) => i !== idx));
  };

  const firstPlayer = players[0]?.trim() || 'Player 1';

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Hero Banner */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-coral" />
        <div className="p-6 sm:p-8">
          <p className="mb-1 text-xs font-extrabold uppercase tracking-widest text-coral">
            Pass-the-Surface · Finger, Surface Pen &amp; Mouse
          </p>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Draw, Guess &amp; Watch the Story Drift!
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
            Zero scores and maximum laughs: one player writes a secret prompt, the next draws it,
            the next guesses what on earth they drew, and so on—until the whole vertical comic
            strip unfolds together!
          </p>
        </div>
      </section>

      {/* Step 1: Players & Chain Length */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Players (2-6) */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-coral" />
                <h3 className="font-serif text-xl font-bold text-ink">
                  1. Artists ({players.length})
                </h3>
              </div>
              {players.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddPlayer}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1 text-xs font-bold text-coral transition hover:border-oak-strong hover:bg-card-warm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Player</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {players.map((name, idx) => (
                <div key={idx} className="relative flex items-center">
                  <input
                    type="text"
                    maxLength={22}
                    value={name}
                    onChange={(e) => handleChangePlayer(idx, e.target.value)}
                    aria-label={`Player ${idx + 1} name`}
                    placeholder={`Player ${idx + 1}`}
                    className="min-h-[46px] w-full rounded-xl border border-oak bg-linen/65 px-3.5 pr-9 text-sm font-semibold text-ink focus:border-coral focus:bg-card focus:outline-none"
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

          {/* Chain Length (4 or 6 rounds) */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Layers className="h-5 w-5 text-coral" />
              <h3 className="font-serif text-xl font-bold text-ink">
                2. Chain Length
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onChangeRounds(4)}
                aria-pressed={rounds === 4}
                className={`flex min-h-[104px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                  rounds === 4
                    ? 'border-coral bg-coral-soft/75 shadow-2xs'
                    : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
                }`}
              >
                <div className="font-serif text-lg font-bold text-ink">
                  4 Rounds
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Write → Draw → Guess → Draw → Guess. Crisp, quick, and hilarious!
                </p>
              </button>

              <button
                type="button"
                onClick={() => onChangeRounds(6)}
                aria-pressed={rounds === 6}
                className={`flex min-h-[104px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                  rounds === 6
                    ? 'border-coral bg-coral-soft/75 shadow-2xs'
                    : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
                }`}
              >
                <div className="font-serif text-lg font-bold text-ink">
                  6 Rounds
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Write → 3 Drawings &amp; 3 Guesses. Extra drift for even wilder reveals!
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Cozy Prompt Info + Launch CTA */}
      <section className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-oak bg-card px-3.5 py-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-honey" />
            {firstPlayer} gets a secret “Random Cozy Prompt” button ({DRAWABLE_PROMPTS.length} ideas!)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-oak bg-card px-3.5 py-2">
            <Brush className="h-3.5 w-3.5 text-coral" />
            Surface Pen eraser supported automatically
          </span>
        </div>

        <button
          type="button"
          onClick={onStartChain}
          className="inline-flex min-h-[58px] w-full shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-coral px-8 py-4 text-base font-bold text-white shadow-sm transition hover:bg-coral-hover active:scale-[0.98] sm:w-auto"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>Start Sketchbook Chain</span>
        </button>
      </section>
    </div>
  );
}
