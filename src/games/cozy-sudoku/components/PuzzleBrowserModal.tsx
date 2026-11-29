import { useState } from 'react';
import { CheckCircle2, Shuffle, X } from 'lucide-react';
import { getPuzzlesByDifficulty } from '../engine';
import {
  DIFFICULTY_META,
  DIFFICULTY_ORDER,
  type SudokuDifficulty,
  type SudokuPuzzle,
} from '../types';

interface PuzzleBrowserModalProps {
  currentPuzzleId: string;
  initialDifficulty: SudokuDifficulty;
  completedIds: string[];
  completedByDifficulty: Record<SudokuDifficulty, number>;
  onSelectPuzzle: (puzzle: SudokuPuzzle) => void;
  onGenerateFresh: (difficulty: SudokuDifficulty) => void;
  onClose: () => void;
}

export function PuzzleBrowserModal({
  currentPuzzleId,
  initialDifficulty,
  completedIds,
  completedByDifficulty,
  onSelectPuzzle,
  onGenerateFresh,
  onClose,
}: PuzzleBrowserModalProps) {
  const [tab, setTab] = useState<SudokuDifficulty>(initialDifficulty);
  const completedSet = new Set(completedIds);
  const puzzles = getPuzzlesByDifficulty(tab);
  const meta = DIFFICULTY_META[tab];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Sudoku puzzle"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-oak bg-card-warm px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              Sudoku Puzzle Book
            </h2>
            <p className="text-sm text-ink-muted">
              64 verified puzzles across 4 difficulty tiers, plus unlimited fresh deals.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle book"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted transition hover:bg-linen hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Difficulty Tabs */}
        <div className="grid grid-cols-4 gap-2 border-b border-oak bg-linen/60 px-5 py-3">
          {DIFFICULTY_ORDER.map((diff) => {
            const active = tab === diff;
            const solvedCount = completedByDifficulty[diff] ?? 0;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setTab(diff)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-sm font-bold transition ${
                  active
                    ? 'bg-indigo-ink text-white shadow-xs'
                    : 'border border-oak bg-card text-ink-muted hover:text-ink'
                }`}
              >
                <span>{DIFFICULTY_META[diff].label}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? 'text-white/80' : 'text-ink-soft'
                  }`}
                >
                  {solvedCount} solved
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="cozy-scroll flex-1 overflow-y-auto px-6 py-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-ink/20 bg-indigo-ink-soft/65 px-4 py-3">
            <div>
              <div className="text-sm font-bold text-indigo-ink">
                {meta.label} · {meta.shortDesc}
              </div>
              <div className="text-xs text-ink-muted">{meta.tagline}</div>
            </div>

            <button
              type="button"
              onClick={() => onGenerateFresh(tab)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-ink px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-ink-hover active:scale-[0.98]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Fresh {meta.label} Grid
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {puzzles.map((puzzle) => {
              const isSolved = completedSet.has(puzzle.id);
              const isCurrent = puzzle.id === currentPuzzleId;

              return (
                <button
                  key={puzzle.id}
                  type="button"
                  onClick={() => onSelectPuzzle(puzzle)}
                  className={`flex min-h-[78px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.97] ${
                    isCurrent
                      ? 'border-indigo-ink bg-indigo-ink-soft ring-2 ring-indigo-ink/25'
                      : isSolved
                        ? 'border-emerald/35 bg-emerald-soft/55 hover:border-emerald/60'
                        : 'border-oak bg-card hover:border-indigo-ink/50 hover:bg-card-warm'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-serif text-lg font-bold text-ink">
                      #{puzzle.number}
                    </span>
                    {isSolved ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald" />
                    ) : isCurrent ? (
                      <span className="rounded-full bg-indigo-ink px-2 py-0.5 text-[10px] font-bold text-white">
                        Now
                      </span>
                    ) : null}
                  </div>
                  <span className="text-xs font-medium text-ink-muted">
                    {puzzle.clues} givens
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
