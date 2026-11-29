import { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Lightbulb,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  DIFFICULTY_TIERS,
  cycleCellMark,
  findGridMistakes,
  getCaseById,
  getNextDetectiveNudge,
  getNextUnsolvedCase,
  type DetectiveNudge,
} from './engine';
import { loadWhodunitState, saveWhodunitState } from './storage';
import type {
  AccusationDraft,
  CategoryKey,
  GridMarks,
  WhodunitCase,
  WhodunitPersistedState,
} from './types';
import { CasebookPanel } from './components/CasebookPanel';
import { LogicGrid } from './components/LogicGrid';
import { ClueNotebook } from './components/ClueNotebook';
import { AccusationPanel } from './components/AccusationPanel';

const EMPTY_DRAFT: AccusationDraft = {
  culpritId: '',
  locationId: '',
  objectId: '',
  motiveId: '',
};

export function TeaTimeWhodunitGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<WhodunitPersistedState>(() =>
    loadWhodunitState()
  );
  const [view, setView] = useState<'casebook' | 'case'>('casebook');
  const [currentCaseId, setCurrentCaseId] = useState<string | null>(
    () => persisted.activeCaseId
  );

  const [undoStack, setUndoStack] = useState<GridMarks[]>([]);
  const [mistakeKeys, setMistakeKeys] = useState<string[]>([]);
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null);
  const [bannerNote, setBannerNote] = useState<{
    tone: 'info' | 'warn' | 'good';
    text: string;
    nudge?: DetectiveNudge;
  } | null>(null);
  const [draft, setDraft] = useState<AccusationDraft>(EMPTY_DRAFT);
  const [accusationFeedback, setAccusationFeedback] = useState<string | null>(null);
  const [solvedNow, setSolvedNow] = useState(false);

  const updatePersisted = useCallback(
    (updater: (prev: WhodunitPersistedState) => WhodunitPersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        saveWhodunitState(next);
        return next;
      });
    },
    []
  );

  const activeCase: WhodunitCase | null = useMemo(
    () => (currentCaseId ? getCaseById(currentCaseId) ?? null : null),
    [currentCaseId]
  );

  const savedProgress = activeCase
    ? persisted.progressByCase[activeCase.id]
    : undefined;
  const marks: GridMarks = savedProgress?.marks ?? {};
  const checkedClues: number[] = savedProgress?.checkedClues ?? [];

  const isCaseSolved = Boolean(
    activeCase && (solvedNow || persisted.solvedCaseIds.includes(activeCase.id))
  );

  const openCase = useCallback(
    (mystery: WhodunitCase) => {
      setCurrentCaseId(mystery.id);
      setView('case');
      setUndoStack([]);
      setMistakeKeys([]);
      setHighlightedKey(null);
      setBannerNote(null);
      setDraft(EMPTY_DRAFT);
      setAccusationFeedback(null);
      setSolvedNow(persisted.solvedCaseIds.includes(mystery.id));

      updatePersisted((prev) => ({
        ...prev,
        activeCaseId: mystery.id,
      }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [persisted.solvedCaseIds, updatePersisted]
  );

  const saveCaseMarks = useCallback(
    (caseId: string, nextMarks: GridMarks, nextChecked?: number[], incHints = 0) => {
      updatePersisted((prev) => {
        const existing = prev.progressByCase[caseId] ?? {
          marks: {},
          checkedClues: [],
          hintsUsed: 0,
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          progressByCase: {
            ...prev.progressByCase,
            [caseId]: {
              marks: nextMarks,
              checkedClues: nextChecked ?? existing.checkedClues,
              hintsUsed: existing.hintsUsed + incHints,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [updatePersisted]
  );

  const handleCellTap = useCallback(
    (rowCat: CategoryKey, rowId: string, colCat: CategoryKey, colId: string) => {
      if (!activeCase || isCaseSolved) return;

      const nextMarks = cycleCellMark(
        activeCase,
        marks,
        rowCat,
        rowId,
        colCat,
        colId,
        persisted.autoCross
      );

      setUndoStack((prev) => [...prev.slice(-30), marks]);
      setMistakeKeys([]);
      setHighlightedKey(null);
      setAccusationFeedback(null);
      saveCaseMarks(activeCase.id, nextMarks);
    },
    [activeCase, isCaseSolved, marks, persisted.autoCross, saveCaseMarks]
  );

  const handleUndo = () => {
    if (!activeCase || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setMistakeKeys([]);
    setHighlightedKey(null);
    saveCaseMarks(activeCase.id, previous);
  };

  const handleClearGrid = () => {
    if (!activeCase) return;
    setUndoStack((prev) => [...prev.slice(-30), marks]);
    setMistakeKeys([]);
    setHighlightedKey(null);
    setBannerNote(null);
    saveCaseMarks(activeCase.id, {});
  };

  const handleToggleAutoCross = () => {
    updatePersisted((prev) => ({ ...prev, autoCross: !prev.autoCross }));
  };

  const handleToggleClue = (index: number) => {
    if (!activeCase) return;
    const set = new Set(checkedClues);
    if (set.has(index)) {
      set.delete(index);
    } else {
      set.add(index);
    }
    saveCaseMarks(activeCase.id, marks, Array.from(set));
  };

  const handleCheckMarks = () => {
    if (!activeCase) return;
    const totalMarked = Object.keys(marks).length;
    if (totalMarked === 0) {
      setBannerNote({
        tone: 'info',
        text: 'Tap a few squares on the grid first, and I’ll gladly double-check your deductions!',
      });
      return;
    }

    const mistakes = findGridMistakes(activeCase, marks);
    setMistakeKeys(mistakes);
    setHighlightedKey(null);

    if (mistakes.length === 0) {
      setBannerNote({
        tone: 'good',
        text: `Splendid work — all ${totalMarked} of your grid marks are 100% consistent with the clues!`,
      });
    } else {
      setBannerNote({
        tone: 'warn',
        text: `Hmm, ${mistakes.length} ${mistakes.length === 1 ? 'square doesn’t' : 'squares don’t'} quite fit the clues. I’ve softly highlighted ${mistakes.length === 1 ? 'it' : 'them'} in warm amber for a second look.`,
      });
    }
  };

  const handleRequestNudge = () => {
    if (!activeCase) return;
    const nudge = getNextDetectiveNudge(activeCase, marks);
    if (!nudge) {
      setBannerNote({
        tone: 'good',
        text: 'You’ve already confirmed every key pairing on the grid — go ahead and make your accusation below!',
      });
      return;
    }

    setMistakeKeys([]);
    setHighlightedKey(nudge.cellKey);
    setBannerNote({
      tone: 'info',
      text: `Detective’s Nudge: ${nudge.message}`,
      nudge,
    });
  };

  const handleApplyNudge = (nudge: DetectiveNudge) => {
    if (!activeCase) return;
    // Set the nudged cell directly to 'yes' (and auto-cross if enabled)
    const nextMarks: GridMarks = { ...marks };
    delete nextMarks[nudge.cellKey];
    const withNo = cycleCellMark(
      activeCase,
      nextMarks,
      nudge.rowCat,
      nudge.rowId,
      nudge.colCat,
      nudge.colId,
      false
    );
    const withYes = cycleCellMark(
      activeCase,
      withNo,
      nudge.rowCat,
      nudge.rowId,
      nudge.colCat,
      nudge.colId,
      persisted.autoCross
    );

    setUndoStack((prev) => [...prev.slice(-30), marks]);
    saveCaseMarks(activeCase.id, withYes, undefined, 1);
    setHighlightedKey(nudge.cellKey);
    setBannerNote({
      tone: 'good',
      text: `Marked on the grid: ${nudge.message}`,
    });
  };

  const handleSubmitAccusation = () => {
    if (!activeCase) return;
    const hasMotive = Boolean(activeCase.motives && activeCase.motives.length > 0);
    const sol = activeCase.solution;

    const checks = [
      draft.culpritId === sol.culpritId,
      draft.locationId === sol.locationId,
      draft.objectId === sol.objectId,
      ...(hasMotive ? [draft.motiveId === sol.motiveId] : []),
    ];

    const matchedCount = checks.filter(Boolean).length;
    const totalNeeded = checks.length;

    if (matchedCount === totalNeeded) {
      setAccusationFeedback(null);
      setBannerNote(null);
      setMistakeKeys([]);
      setSolvedNow(true);

      updatePersisted((prev) => ({
        ...prev,
        solvedCaseIds: prev.solvedCaseIds.includes(activeCase.id)
          ? prev.solvedCaseIds
          : [...prev.solvedCaseIds, activeCase.id],
      }));
    } else {
      setAccusationFeedback(
        matchedCount === 0
          ? 'Not quite yet — take another peek at the Key Evidence clue and double-check your grid!'
          : `So close! ${matchedCount} of your ${totalNeeded} details are right on the mark. Double-check the clues and try again!`
      );
    }
  };

  const handleReplayCase = () => {
    if (!activeCase) return;
    setSolvedNow(false);
    setDraft(EMPTY_DRAFT);
    setAccusationFeedback(null);
    setBannerNote(null);
    setMistakeKeys([]);
    setHighlightedKey(null);
    setUndoStack([]);
    saveCaseMarks(activeCase.id, {}, []);
  };

  const nextUnsolved = useMemo(
    () =>
      activeCase
        ? getNextUnsolvedCase(
            persisted.solvedCaseIds,
            activeCase.difficulty,
            activeCase.id
          )
        : null,
    [activeCase, persisted.solvedCaseIds]
  );

  const tierMeta = activeCase
    ? DIFFICULTY_TIERS.find((t) => t.id === activeCase.difficulty)
    : null;

  const isGrandManor = activeCase?.difficulty === 'grand-manor';

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-5 sm:px-6 sm:pt-7">
      {view === 'casebook' || !activeCase ? (
        <CasebookPanel
          solvedCaseIds={persisted.solvedCaseIds}
          progressByCase={persisted.progressByCase}
          activeCaseId={persisted.activeCaseId}
          onSelectCase={openCase}
        />
      ) : (
        <div className="animate-fade-up flex flex-col gap-5">
          {/* Top Navigation Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setView('casebook')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
            >
              <ArrowLeft className="h-4 w-4 text-plum-deep" />
              <span>All 36 Cases</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {tierMeta && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-plum-deep/25 bg-plum-soft px-3 py-1 text-xs font-bold text-plum-deep">
                  <BookOpen className="h-3.5 w-3.5" />
                  {tierMeta.label} ({tierMeta.gridLabel})
                </span>
              )}
              <span className="rounded-full border border-oak bg-card px-3 py-1 text-xs font-bold text-ink-muted">
                Case #{activeCase.caseNumber}
              </span>
            </div>
          </div>

          {/* Cozy Story Header */}
          <section className="shelf-card overflow-hidden rounded-3xl">
            <div className="h-2 w-full bg-plum-deep" />
            <div className="p-5 sm:p-6">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {activeCase.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                {activeCase.settingBlurb}
              </p>
            </div>
          </section>

          {/* Gentle Detective Check / Nudge Banner */}
          {bannerNote && (
            <div
              role="status"
              className={`animate-fade-up flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                bannerNote.tone === 'good'
                  ? 'border-teal-deep/30 bg-teal-soft/80 text-teal-deep'
                  : bannerNote.tone === 'warn'
                    ? 'border-amber-honey/40 bg-amber-soft/80 text-ink'
                    : 'border-plum-deep/30 bg-plum-soft/80 text-ink'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {bannerNote.tone === 'good' ? (
                  <ShieldCheck className="h-5 w-5 shrink-0 text-teal-deep" />
                ) : (
                  <Lightbulb className="h-5 w-5 shrink-0 text-amber-honey" />
                )}
                <span>{bannerNote.text}</span>
              </div>

              <div className="flex items-center gap-2">
                {bannerNote.nudge && (
                  <button
                    type="button"
                    onClick={() => handleApplyNudge(bannerNote.nudge!)}
                    className="min-h-[38px] rounded-xl bg-plum-deep px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-plum-hover"
                  >
                    Mark ✓ on Grid
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBannerNote(null)}
                  aria-label="Dismiss detective note"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-black/5 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Main Workspace: Side-by-side on 3x3 & 4x4 desktop/tablet, spacious full-width stack on Grand Manor 4x4+Motive */}
          <div
            className={
              isGrandManor
                ? 'flex flex-col gap-5'
                : 'grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.95fr)]'
            }
          >
            <LogicGrid
              mystery={activeCase}
              marks={marks}
              autoCross={persisted.autoCross}
              canUndo={undoStack.length > 0}
              mistakeKeys={mistakeKeys}
              highlightedKey={highlightedKey}
              disabled={isCaseSolved}
              onCellTap={handleCellTap}
              onToggleAutoCross={handleToggleAutoCross}
              onUndo={handleUndo}
              onClearGrid={handleClearGrid}
              onCheckMarks={handleCheckMarks}
              onRequestNudge={handleRequestNudge}
            />

            <ClueNotebook
              mystery={activeCase}
              checkedClues={checkedClues}
              onToggleClue={handleToggleClue}
            />
          </div>

          {/* Accusation / Solved Denouement Panel */}
          <AccusationPanel
            mystery={activeCase}
            marks={marks}
            draft={draft}
            isSolved={isCaseSolved}
            feedback={accusationFeedback}
            hasNextCase={nextUnsolved !== null}
            onChangeDraft={(next) => {
              setDraft(next);
              setAccusationFeedback(null);
            }}
            onSubmitAccusation={handleSubmitAccusation}
            onNextCase={() => {
              if (nextUnsolved) openCase(nextUnsolved);
            }}
            onBackToCasebook={() => setView('casebook')}
            onReplayCase={handleReplayCase}
          />
        </div>
      )}
    </main>
  );
}
