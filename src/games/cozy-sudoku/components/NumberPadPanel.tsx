import {
  Check,
  Eraser,
  Lightbulb,
  PenTool,
  Pencil,
  ShieldAlert,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { hasNote } from '../engine';
import type { InputMode } from '../types';

interface NumberPadPanelProps {
  mode: InputMode;
  onChangeMode: (mode: InputMode) => void;
  digitCounts: number[]; // index 1..9
  activeDigit: number | null;
  selectedCellValue: number;
  selectedCellIsGiven: boolean;
  selectedCellNotes: number;
  canUndo: boolean;
  canErase: boolean;
  autoCleanNotes: boolean;
  highlightConflicts: boolean;
  isCompleted: boolean;
  onDigitPress: (digit: number) => void;
  onUndo: () => void;
  onErase: () => void;
  onHint: () => void;
  onToggleAutoClean: () => void;
  onToggleConflicts: () => void;
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function NumberPadPanel({
  mode,
  onChangeMode,
  digitCounts,
  activeDigit,
  selectedCellValue,
  selectedCellIsGiven,
  selectedCellNotes,
  canUndo,
  canErase,
  autoCleanNotes,
  highlightConflicts,
  isCompleted,
  onDigitPress,
  onUndo,
  onErase,
  onHint,
  onToggleAutoClean,
  onToggleConflicts,
}: NumberPadPanelProps) {
  const isPencil = mode === 'pencil';

  return (
    <div className="flex flex-col gap-4">
      {/* Unmistakable Pen vs. Pencil Mode Switcher */}
      <div className="rounded-3xl border border-oak bg-card p-3 shadow-xs">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            Writing Tool
          </span>
          <span className="rounded-full border border-oak bg-linen px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
            Space / N
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Pen or Pencil mode"
          className="grid grid-cols-2 gap-2.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={!isPencil}
            onClick={() => onChangeMode('pen')}
            className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-2 text-sm font-bold transition active:scale-[0.98] ${
              !isPencil
                ? 'bg-indigo-ink text-white shadow-sm ring-2 ring-indigo-ink/30'
                : 'border border-oak bg-linen/70 text-ink-muted hover:bg-linen-deep/70 hover:text-ink'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-base">
              <PenTool className="h-4 w-4" />
              Pen
            </span>
            <span
              className={`text-[11px] font-medium ${
                !isPencil ? 'text-white/80' : 'text-ink-soft'
              }`}
            >
              Final numbers
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={isPencil}
            onClick={() => onChangeMode('pencil')}
            className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-2 text-sm font-bold transition active:scale-[0.98] ${
              isPencil
                ? 'border-2 border-dashed border-amber-honey bg-amber-soft text-ink shadow-sm ring-2 ring-amber-glow/40'
                : 'border-2 border-dashed border-oak-strong/75 bg-card-warm/60 text-ink-muted hover:border-amber-honey/60 hover:bg-amber-soft/40 hover:text-ink'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-base">
              <Pencil className="h-4 w-4 text-amber-honey" />
              Pencil
            </span>
            <span className="text-[11px] font-medium text-ink-muted">
              3×3 corner notes
            </span>
          </button>
        </div>
      </div>

      {/* Smart Number Pad — Visually transforms between solid Pen Ink & sketchy Pencil Notes */}
      <div
        className={`rounded-3xl p-3.5 transition-all ${
          isPencil
            ? 'border-2 border-dashed border-amber-honey/80 bg-amber-soft/45 shadow-xs'
            : 'border border-indigo-ink/25 bg-card shadow-xs'
        }`}
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            {isPencil ? (
              <>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-dashed border-amber-honey bg-amber-soft text-amber-honey">
                  <Pencil className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-ink">
                  Pencil Marks · Tap to toggle note
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-ink text-white">
                  <PenTool className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-ink">
                  Pen Ink · Tap to place number
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {DIGITS.map((digit) => {
            const placed = digitCounts[digit] ?? 0;
            const remaining = Math.max(0, 9 - placed);
            const isCompleteDigit = remaining === 0;
            const isActiveScan = activeDigit === digit;
            const noteIsOnInSelected =
              isPencil &&
              !selectedCellIsGiven &&
              selectedCellValue === 0 &&
              hasNote(selectedCellNotes, digit);

            return (
              <button
                key={digit}
                type="button"
                disabled={isCompleted}
                onClick={() => onDigitPress(digit)}
                aria-label={`${isPencil ? 'Toggle pencil note' : 'Place number'} ${digit}${
                  isCompleteDigit
                    ? ', all 9 placed'
                    : `, ${remaining} remaining`
                }`}
                className={`group relative flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-2 py-2 transition active:scale-[0.96] disabled:opacity-45 ${
                  isPencil
                    ? noteIsOnInSelected
                      ? 'border-2 border-amber-honey bg-amber-glow/55 text-ink shadow-xs'
                      : 'border-2 border-dashed border-ink-soft/45 bg-card text-ink hover:border-amber-honey hover:bg-amber-soft/70'
                    : isActiveScan && !isCompleteDigit
                      ? 'bg-indigo-ink-hover text-white shadow-sm ring-2 ring-amber-glow ring-offset-1'
                      : 'bg-indigo-ink text-white shadow-xs hover:bg-indigo-ink-hover'
                } ${isCompleteDigit ? 'opacity-45' : ''}`}
              >
                {/* Tiny pencil mark dot indicator when a note is toggled ON in the selected cell */}
                {noteIsOnInSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-amber-honey"
                  />
                )}

                <span
                  className={`font-serif leading-none ${
                    isPencil
                      ? 'text-2xl font-bold tracking-tight'
                      : 'text-[1.7rem] font-extrabold'
                  }`}
                >
                  {digit}
                </span>

                {/* Subtle remaining-count badge */}
                <span
                  className={`mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    isPencil
                      ? isCompleteDigit
                        ? 'bg-emerald-soft text-emerald'
                        : noteIsOnInSelected
                          ? 'bg-card/85 text-ink'
                          : 'bg-linen text-ink-soft'
                      : isCompleteDigit
                        ? 'bg-white/20 text-white'
                        : 'bg-white/15 text-white/90'
                  }`}
                >
                  {isCompleteDigit ? (
                    <>
                      <Check className="h-2.5 w-2.5" />
                      Done
                    </>
                  ) : (
                    `${remaining} left`
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Action Buttons: Undo, Erase, Gentle Hint */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo || isCompleted}
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Undo2 className="h-4 w-4 text-indigo-ink" />
          <span>Undo</span>
        </button>

        <button
          type="button"
          onClick={onErase}
          disabled={!canErase || isCompleted}
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Eraser className="h-4 w-4 text-terracotta" />
          <span>Erase</span>
        </button>

        <button
          type="button"
          onClick={onHint}
          disabled={isCompleted}
          className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border border-amber-honey/40 bg-amber-soft/80 px-2 py-2 text-xs font-bold text-ink transition hover:bg-amber-soft active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Lightbulb className="h-4 w-4 text-amber-honey" />
          <span>Gentle Hint</span>
        </button>
      </div>

      {/* Stress-Free Helpers (Auto-Clean Notes + Highlight Conflicts) */}
      <div className="flex flex-col gap-2 rounded-3xl border border-oak bg-card p-3.5 shadow-xs">
        <button
          type="button"
          role="switch"
          aria-checked={autoCleanNotes}
          onClick={onToggleAutoClean}
          className="flex min-h-[44px] items-center justify-between gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-linen/70"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-ink" />
            <div>
              <div className="text-sm font-bold text-ink">Auto-Clean Notes</div>
              <div className="text-xs text-ink-muted">
                Clears matching notes in row, col &amp; box
              </div>
            </div>
          </div>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              autoCleanNotes ? 'bg-indigo-ink' : 'bg-oak-strong'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                autoCleanNotes ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>

        <div className="h-px bg-oak/60" />

        <button
          type="button"
          role="switch"
          aria-checked={highlightConflicts}
          onClick={onToggleConflicts}
          className="flex min-h-[44px] items-center justify-between gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-linen/70"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-coral" />
            <div>
              <div className="text-sm font-bold text-ink">
                Highlight Conflicts
              </div>
              <div className="text-xs text-ink-muted">
                Gently marks clashing digits in soft coral
              </div>
            </div>
          </div>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              highlightConflicts ? 'bg-coral' : 'bg-oak-strong'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                highlightConflicts ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
