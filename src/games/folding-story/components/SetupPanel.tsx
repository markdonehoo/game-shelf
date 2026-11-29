import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Feather,
  PenLine,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { STORY_PROMPTS } from '../storage';
import type {
  ActiveStorySession,
  StoryGenre,
  StoryPrompt,
  TurnCountOption,
} from '../types';

interface SetupPanelProps {
  turns: TurnCountOption;
  players: string[];
  inProgress: ActiveStorySession | null;
  onChangeTurns: (turns: TurnCountOption) => void;
  onChangePlayers: (players: string[]) => void;
  onResumeInProgress: () => void;
  onDiscardInProgress: () => void;
  onStartStory: (config: {
    title: string;
    openingLine: string;
    genre?: StoryGenre;
  }) => void;
}

const TURN_OPTIONS: readonly { count: TurnCountOption; label: string; vibe: string }[] = [
  { count: 6, label: '6 Turns', vibe: 'Quick & snappy' },
  { count: 8, label: '8 Turns', vibe: 'Classic tale' },
  { count: 10, label: '10 Turns', vibe: 'Epic family saga' },
];

const GENRE_FILTERS: readonly ('All' | StoryGenre)[] = [
  'All',
  'Family Comedy',
  'Mystery',
  'Historical',
  'Whimsical',
  'Travel',
  'Cozy Adventure',
];

export function SetupPanel({
  turns,
  players,
  inProgress,
  onChangeTurns,
  onChangePlayers,
  onResumeInProgress,
  onDiscardInProgress,
  onStartStory,
}: SetupPanelProps) {
  const [starterMode, setStarterMode] = useState<'prompts' | 'custom'>('prompts');
  const [genreFilter, setGenreFilter] = useState<'All' | StoryGenre>('All');
  const [pageOffset, setPageOffset] = useState(0);
  const [selectedPromptId, setSelectedPromptId] = useState<string>(STORY_PROMPTS[0].id);
  const [customTitle, setCustomTitle] = useState('');
  const [customOpening, setCustomOpening] = useState('');

  const filteredPrompts = useMemo(() => {
    if (genreFilter === 'All') return STORY_PROMPTS;
    return STORY_PROMPTS.filter((p) => p.genre === genreFilter);
  }, [genreFilter]);

  const visiblePrompts = useMemo(() => {
    const pageSize = 6;
    const total = filteredPrompts.length;
    if (total <= pageSize) return filteredPrompts;
    const start = pageOffset % total;
    const result: StoryPrompt[] = [];
    for (let i = 0; i < pageSize; i++) {
      result.push(filteredPrompts[(start + i) % total]);
    }
    return result;
  }, [filteredPrompts, pageOffset]);

  const selectedPrompt =
    STORY_PROMPTS.find((p) => p.id === selectedPromptId) ?? STORY_PROMPTS[0];

  const handlePlayerChange = (idx: number, val: string) => {
    const next = [...players];
    next[idx] = val;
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

  const handleShuffleVisible = () => {
    setPageOffset((prev) => prev + 6);
  };

  const canStart =
    starterMode === 'prompts'
      ? Boolean(selectedPrompt)
      : customOpening.trim().length >= 8;

  const handleStart = () => {
    if (!canStart) return;
    if (starterMode === 'prompts') {
      onStartStory({
        title: selectedPrompt.title,
        openingLine: selectedPrompt.openingLine,
        genre: selectedPrompt.genre,
      });
    } else {
      onStartStory({
        title: customTitle.trim() || 'Our Unfolded Story',
        openingLine: customOpening.trim(),
      });
    }
  };

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Resume In-Progress Story Banner (if saved mid-game) */}
      {inProgress && inProgress.currentTurn <= inProgress.totalTurns && (
        <section className="shelf-card overflow-hidden rounded-3xl border-2 border-amber-honey/45 bg-amber-soft/65">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-honey">
                <BookOpen className="h-3.5 w-3.5" />
                Unfinished Folded Story Waiting
              </div>
              <h3 className="font-serif text-xl font-bold text-ink">
                “{inProgress.title}”
              </h3>
              <p className="mt-0.5 text-sm text-ink-muted">
                Paused at Line {inProgress.currentTurn} of {inProgress.totalTurns} ·{' '}
                {inProgress.players.join(', ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onResumeInProgress}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-sepia px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sepia-hover active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Resume Story</span>
              </button>
              <button
                type="button"
                onClick={onDiscardInProgress}
                className="min-h-[48px] rounded-2xl border border-oak bg-card px-4 py-2.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink"
              >
                Start Fresh
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Hero Welcome */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-sepia" />
        <div className="p-6 sm:p-8">
          <p className="mb-1 text-xs font-extrabold uppercase tracking-widest text-sepia">
            Pass-the-Surface Party Game · Zero Score, Pure Laughs
          </p>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Fold the Paper, Pass the Quill
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
            Just like classic folded-paper storytelling: each writer sees{' '}
            <strong className="font-semibold text-ink">only the single previous line</strong>,
            adds 1–2 sentences of their own, and folds it away. At the end, unfold the whole
            hilarious tale together!
          </p>
        </div>
      </section>

      {/* Step 1: Story Length & Players */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Number of Turns */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Feather className="h-5 w-5 text-sepia" />
              <h3 className="font-serif text-xl font-bold text-ink">1. Story Length</h3>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {TURN_OPTIONS.map((opt) => {
                const selected = turns === opt.count;
                return (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => onChangeTurns(opt.count)}
                    aria-pressed={selected}
                    className={`flex min-h-[78px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-3 text-center transition active:scale-[0.98] ${
                      selected
                        ? 'border-sepia bg-sepia-soft text-sepia shadow-2xs'
                        : 'border-oak bg-card text-ink hover:border-oak-strong hover:bg-card-warm'
                    }`}
                  >
                    <span className="font-serif text-lg font-bold">{opt.label}</span>
                    <span className="mt-0.5 text-[11px] font-semibold text-ink-muted">
                      {opt.vibe}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Players */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-sepia" />
                <h3 className="font-serif text-xl font-bold text-ink">
                  2. Writers ({players.length})
                </h3>
              </div>
              {players.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddPlayer}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1 text-xs font-bold text-sepia transition hover:border-oak-strong hover:bg-card-warm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Writer</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {players.map((name, idx) => (
                <div key={idx} className="relative flex items-center">
                  <input
                    type="text"
                    maxLength={24}
                    value={name}
                    onChange={(e) => handlePlayerChange(idx, e.target.value)}
                    aria-label={`Writer ${idx + 1} name`}
                    placeholder={`Player ${idx + 1}`}
                    className="min-h-[46px] w-full rounded-xl border border-oak bg-linen/65 px-3.5 pr-9 text-sm font-semibold text-ink focus:border-sepia focus:bg-card focus:outline-none"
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
        </div>
      </section>

      {/* Step 3: Starter Prompt or Custom Opening Line */}
      <section className="shelf-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-sepia" />
            <h3 className="font-serif text-xl font-bold text-ink">
              3. Pick Your Opening Line
            </h3>
          </div>

          <div className="inline-flex rounded-2xl border border-oak bg-linen p-1">
            <button
              type="button"
              onClick={() => setStarterMode('prompts')}
              className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                starterMode === 'prompts'
                  ? 'bg-sepia text-white shadow-2xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Starter Prompts ({STORY_PROMPTS.length})
            </button>
            <button
              type="button"
              onClick={() => setStarterMode('custom')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                starterMode === 'custom'
                  ? 'bg-sepia text-white shadow-2xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Write Custom</span>
            </button>
          </div>
        </div>

        {starterMode === 'prompts' ? (
          <div className="flex flex-col gap-4">
            {/* Genre filter + Shuffle Ideas */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {GENRE_FILTERS.map((g) => {
                  const active = genreFilter === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGenreFilter(g);
                        setPageOffset(0);
                      }}
                      className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-bold transition ${
                        active
                          ? 'border-sepia bg-sepia-soft text-sepia'
                          : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>

              {filteredPrompts.length > 6 && (
                <button
                  type="button"
                  onClick={handleShuffleVisible}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink active:scale-95"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-sepia" />
                  <span>More Ideas</span>
                </button>
              )}
            </div>

            {/* Prompt Cards Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visiblePrompts.map((prompt) => {
                const selected = selectedPromptId === prompt.id;
                return (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => setSelectedPromptId(prompt.id)}
                    aria-pressed={selected}
                    className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                      selected
                        ? 'border-sepia bg-sepia-soft/80 shadow-xs'
                        : 'border-oak bg-card hover:border-oak-strong hover:bg-card-warm'
                    }`}
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="rounded-full border border-oak bg-card px-2.5 py-0.5 text-[11px] font-bold text-ink-muted">
                          {prompt.genre}
                        </span>
                        {selected && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sepia text-white">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <h4 className="font-serif text-base font-bold text-ink">
                        {prompt.title}
                      </h4>
                      <p className="mt-1.5 text-xs italic leading-relaxed text-ink-muted">
                        “{prompt.openingLine}”
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-2xl border border-oak bg-linen/55 p-4 sm:p-5">
            <div>
              <label
                htmlFor="fs-custom-title"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-sepia"
              >
                Working Title (optional — you can rename it at the end!)
              </label>
              <input
                id="fs-custom-title"
                type="text"
                maxLength={70}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., The Great Sunday Brunch Caper"
                className="min-h-[50px] w-full rounded-2xl border border-oak bg-card px-4 text-base font-semibold text-ink placeholder:text-ink-soft focus:border-sepia focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fs-custom-opening"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-sepia"
              >
                Opening Sentence
              </label>
              <textarea
                id="fs-custom-opening"
                rows={3}
                maxLength={240}
                value={customOpening}
                onChange={(e) => setCustomOpening(e.target.value)}
                placeholder="Write a vivid opening sentence to kick off the story…"
                className="w-full resize-none rounded-2xl border border-oak bg-card p-4 text-base leading-relaxed text-ink placeholder:text-ink-soft focus:border-sepia focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* Primary Launch Button */}
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-xs font-semibold text-ink-muted">
          {starterMode === 'prompts'
            ? `Selected: “${selectedPrompt.title}” · ${turns} turns`
            : 'Type an opening sentence above to begin'}
        </p>

        <button
          type="button"
          disabled={!canStart}
          onClick={handleStart}
          className={`inline-flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl px-8 py-4 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
            canStart
              ? 'bg-sepia text-white shadow-sm hover:bg-sepia-hover'
              : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
          }`}
        >
          <Feather className="h-5 w-5" />
          <span>Fold Paper &amp; Begin Story</span>
        </button>
      </div>
    </div>
  );
}
