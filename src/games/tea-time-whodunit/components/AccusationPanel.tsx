import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { makeCellKey } from '../engine';
import type {
  AccusationDraft,
  GridMarks,
  SimpleEntity,
  WhodunitCase,
} from '../types';

interface AccusationPanelProps {
  mystery: WhodunitCase;
  marks: GridMarks;
  draft: AccusationDraft;
  isSolved: boolean;
  feedback: string | null;
  hasNextCase: boolean;
  onChangeDraft: (next: AccusationDraft) => void;
  onSubmitAccusation: () => void;
  onNextCase: () => void;
  onBackToCasebook: () => void;
  onReplayCase: () => void;
}

function OptionPillGroup({
  label,
  items,
  selectedId,
  onSelect,
}: {
  label: string;
  items: SimpleEntity[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-plum-deep">
        {label}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const active = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={active}
              className={`flex min-h-[48px] items-center gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition active:scale-[0.98] ${
                active
                  ? 'border-plum-deep bg-plum-soft text-plum-deep shadow-2xs'
                  : 'border-oak bg-card text-ink hover:border-oak-strong hover:bg-card-warm'
              }`}
            >
              <span className="text-lg leading-none" aria-hidden="true">
                {item.icon}
              </span>
              <span className="truncate">{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AccusationPanel({
  mystery,
  marks,
  draft,
  isSolved,
  feedback,
  hasNextCase,
  onChangeDraft,
  onSubmitAccusation,
  onNextCase,
  onBackToCasebook,
  onReplayCase,
}: AccusationPanelProps) {
  const hasMotive = Boolean(mystery.motives && mystery.motives.length > 0);

  const isComplete =
    Boolean(draft.culpritId) &&
    Boolean(draft.locationId) &&
    Boolean(draft.objectId) &&
    (!hasMotive || Boolean(draft.motiveId));

  // Helper: fill location/object/motive from ✓ marks on the selected suspect's row
  const canFillFromGrid = (() => {
    if (!draft.culpritId) return false;
    const hasLoc = mystery.locations.some(
      (l) => marks[makeCellKey('suspect', draft.culpritId, 'location', l.id)] === 'yes'
    );
    const hasObj = mystery.objects.some(
      (o) => marks[makeCellKey('suspect', draft.culpritId, 'object', o.id)] === 'yes'
    );
    const hasMot = hasMotive
      ? (mystery.motives ?? []).some(
          (m) => marks[makeCellKey('suspect', draft.culpritId, 'motive', m.id)] === 'yes'
        )
      : false;
    return hasLoc || hasObj || hasMot;
  })();

  const handleFillFromMarks = () => {
    if (!draft.culpritId) return;
    const foundLoc = mystery.locations.find(
      (l) => marks[makeCellKey('suspect', draft.culpritId, 'location', l.id)] === 'yes'
    );
    const foundObj = mystery.objects.find(
      (o) => marks[makeCellKey('suspect', draft.culpritId, 'object', o.id)] === 'yes'
    );
    const foundMot = hasMotive
      ? (mystery.motives ?? []).find(
          (m) => marks[makeCellKey('suspect', draft.culpritId, 'motive', m.id)] === 'yes'
        )
      : undefined;

    onChangeDraft({
      culpritId: draft.culpritId,
      locationId: foundLoc?.id ?? draft.locationId,
      objectId: foundObj?.id ?? draft.objectId,
      motiveId: foundMot?.id ?? draft.motiveId,
    });
  };

  if (isSolved) {
    const culprit = mystery.suspects.find((s) => s.id === mystery.solution.culpritId);
    const loc = mystery.locations.find((l) => l.id === mystery.solution.locationId);
    const obj = mystery.objects.find((o) => o.id === mystery.solution.objectId);
    const mot = mystery.motives?.find((m) => m.id === mystery.solution.motiveId);

    return (
      <section
        role="status"
        className="animate-gentle-pop shelf-card overflow-hidden rounded-3xl border-2 border-teal-deep/45 bg-teal-soft/45"
      >
        <div className="h-2 w-full bg-teal-deep" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-deep px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-2xs">
                <Award className="h-4 w-4" />
                Case Solved!
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-honey/35 bg-amber-soft px-3 py-1 text-xs font-bold text-amber-honey">
                <Sparkles className="h-3.5 w-3.5" />
                Splendid Deduction
              </span>
            </div>

            {/* Culprit Summary Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {culprit && (
                <span className="inline-flex items-center gap-1.5 rounded-2xl border border-teal-deep/30 bg-card px-3.5 py-2 text-sm font-bold text-ink">
                  <span>{culprit.icon}</span>
                  <span>{culprit.name}</span>
                </span>
              )}
              {loc && (
                <span className="inline-flex items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-semibold text-ink">
                  <span>{loc.icon}</span>
                  <span>{loc.name}</span>
                </span>
              )}
              {obj && (
                <span className="inline-flex items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-semibold text-ink">
                  <span>{obj.icon}</span>
                  <span>{obj.name}</span>
                </span>
              )}
              {mot && (
                <span className="inline-flex items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-semibold text-ink">
                  <span>{mot.icon}</span>
                  <span>{mot.name}</span>
                </span>
              )}
            </div>

            {/* Charming Denouement Reveal */}
            <div className="rounded-2xl border border-oak bg-card/95 p-4 sm:p-5">
              <div className="mb-1 text-xs font-extrabold uppercase tracking-wider text-plum-deep">
                The Denouement
              </div>
              <p className="font-serif text-base leading-relaxed text-ink sm:text-lg">
                {mystery.denouement}
              </p>
            </div>

            {/* Full Solution Breakdown Table */}
            <div className="rounded-2xl border border-oak bg-card/90 p-4">
              <div className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                Complete Case Notes
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {mystery.solution.assignments.map((row) => {
                  const s = mystery.suspects.find((x) => x.id === row.suspectId);
                  const l = mystery.locations.find((x) => x.id === row.locationId);
                  const o = mystery.objects.find((x) => x.id === row.objectId);
                  const m = mystery.motives?.find((x) => x.id === row.motiveId);
                  const isCulprit = row.suspectId === mystery.solution.culpritId;

                  return (
                    <div
                      key={row.suspectId}
                      className={`flex flex-col gap-1 rounded-xl border px-3 py-2.5 text-xs ${
                        isCulprit
                          ? 'border-teal-deep/45 bg-teal-soft/60'
                          : 'border-oak/80 bg-linen/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-serif text-sm font-bold text-ink">
                        <span>
                          {s?.icon} {s?.name}
                        </span>
                        {isCulprit && (
                          <span className="rounded-full bg-teal-deep px-2 py-0.5 font-sans text-[10px] font-bold uppercase text-white">
                            Culprit
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-medium text-ink-muted">
                        <span>
                          {l?.icon} {l?.name}
                        </span>
                        <span>·</span>
                        <span>
                          {o?.icon} {o?.name}
                        </span>
                        {m && (
                          <>
                            <span>·</span>
                            <span>
                              {m.icon} {m.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next Case Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {hasNextCase && (
                <button
                  type="button"
                  onClick={onNextCase}
                  className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-plum-deep px-7 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-plum-hover active:scale-[0.98] sm:flex-initial"
                >
                  <span>Next Unsolved Mystery</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              )}

              <button
                type="button"
                onClick={onBackToCasebook}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-5 py-3 text-sm font-bold text-ink transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
              >
                <BookOpen className="h-4 w-4 text-plum-deep" />
                <span>Casebook</span>
              </button>

              <button
                type="button"
                onClick={onReplayCase}
                className="inline-flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border border-oak bg-linen px-4 py-3 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Clean Grid</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="shelf-card overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-oak bg-card-warm/80 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-plum-deep" />
          <h3 className="font-serif text-lg font-bold text-ink sm:text-xl">
            Make Your Accusation
          </h3>
        </div>

        {canFillFromGrid && (
          <button
            type="button"
            onClick={handleFillFromMarks}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-teal-deep/30 bg-teal-soft px-3 py-1.5 text-xs font-bold text-teal-deep transition hover:bg-teal-deep hover:text-white active:scale-95"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Fill from my ✓ marks</span>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div
          className={`grid grid-cols-1 gap-5 ${
            hasMotive ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
          }`}
        >
          <OptionPillGroup
            label="Who did it?"
            items={mystery.suspects}
            selectedId={draft.culpritId}
            onSelect={(id) => onChangeDraft({ ...draft, culpritId: id })}
          />
          <OptionPillGroup
            label="Where were they?"
            items={mystery.locations}
            selectedId={draft.locationId}
            onSelect={(id) => onChangeDraft({ ...draft, locationId: id })}
          />
          <OptionPillGroup
            label="With what object?"
            items={mystery.objects}
            selectedId={draft.objectId}
            onSelect={(id) => onChangeDraft({ ...draft, objectId: id })}
          />
          {hasMotive && mystery.motives && (
            <OptionPillGroup
              label="What was their motive?"
              items={mystery.motives}
              selectedId={draft.motiveId}
              onSelect={(id) => onChangeDraft({ ...draft, motiveId: id })}
            />
          )}
        </div>

        {feedback && (
          <div
            role="status"
            className="animate-fade-up rounded-2xl border border-amber-honey/35 bg-amber-soft/75 px-4 py-3 text-sm font-semibold text-ink"
          >
            {feedback}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-oak/75 pt-4">
          <p className="text-xs font-medium text-ink-muted">
            Zero penalty for double-checking — take your time and enjoy your cuppa!
          </p>

          <button
            type="button"
            disabled={!isComplete}
            onClick={onSubmitAccusation}
            className={`inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl px-7 py-3.5 text-base font-bold transition active:scale-[0.98] sm:w-auto ${
              isComplete
                ? 'bg-plum-deep text-white shadow-sm hover:bg-plum-hover'
                : 'cursor-not-allowed border border-oak bg-linen-deep text-ink-soft'
            }`}
          >
            <Send className="h-4 w-4" />
            <span>Reveal the Culprit</span>
          </button>
        </div>
      </div>
    </section>
  );
}
