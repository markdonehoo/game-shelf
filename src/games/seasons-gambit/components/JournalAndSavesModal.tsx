import {
  Award,
  Briefcase,
  FolderOpen,
  Lock,
  Mail,
  Save,
  X,
} from 'lucide-react';
import { STORY_ITEMS } from '../data/world';
import { STORYLINES, STORYLINE_LIST } from '../data/storylines';
import type {
  ActiveGameSession,
  EndingUnlock,
  ManualSaveSlot,
} from '../types';

export type BinderTab = 'rumors' | 'saves' | 'endings';

interface JournalAndSavesModalProps {
  open: boolean;
  initialTab: BinderTab;
  onChangeTab: (tab: BinderTab) => void;
  session: ActiveGameSession | null;
  saveSlots: readonly (ManualSaveSlot | null)[];
  unlockedEndings: readonly EndingUnlock[];
  onSaveToSlot: (slotIndex: 0 | 1 | 2) => void;
  onLoadFromSlot: (slot: ManualSaveSlot) => void;
  onClose: () => void;
}

const ALL_ENDING_STUBS: Array<{
  endingId: string;
  storylineId: 'lost-codicil' | 'masquerade-match' | 'whispered-scandal';
  hint: string;
}> = [
  {
    endingId: 'codicil-rightful-legacy',
    storylineId: 'lost-codicil',
    hint: 'Present the authenticated codicil to Lady Pemberton with low Scandal.',
  },
  {
    endingId: 'codicil-scandalous-coup',
    storylineId: 'lost-codicil',
    hint: 'Present the codicil publicly while stirring high society Scandal (3+).',
  },
  {
    endingId: 'codicil-quiet-settlement',
    storylineId: 'lost-codicil',
    hint: 'Deliver the codicil directly to Lady Pemberton without postal witnesses.',
  },
  {
    endingId: 'match-moonlight-waltz',
    storylineId: 'masquerade-match',
    hint: 'Heal the rift, expose Bellingham, and play the Moonlight Waltz in the Ballroom.',
  },
  {
    endingId: 'match-garden-engagement',
    storylineId: 'masquerade-match',
    hint: 'Unite Eleanor and Captain Sterling privately beneath the Rose Garden gazebo.',
  },
  {
    endingId: 'match-spotlight',
    storylineId: 'masquerade-match',
    hint: 'Sweep the sweethearts into a bold ballroom dance before exposing Bellingham.',
  },
  {
    endingId: 'scandal-public-unmasking',
    storylineId: 'whispered-scandal',
    hint: 'Unmask The Silver Starling before the assembly with a chain of 3+ clues.',
  },
  {
    endingId: 'scandal-gentle-pact',
    storylineId: 'whispered-scandal',
    hint: 'Persuade Miss Penelope quietly in the Writing Parlor to burn the press plate.',
  },
  {
    endingId: 'scandal-coauthors',
    storylineId: 'whispered-scandal',
    hint: 'Write a secret letter to Miss Penelope proposing a satirical London novel!',
  },
];

export function JournalAndSavesModal({
  open,
  initialTab,
  onChangeTab,
  session,
  saveSlots,
  unlockedEndings,
  onSaveToSlot,
  onLoadFromSlot,
  onClose,
}: JournalAndSavesModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seasons-binder-title"
      onClick={onClose}
    >
      <div
        className="cozy-scroll animate-gentle-pop max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-oak-strong bg-card p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3
              id="seasons-binder-title"
              className="font-serif text-2xl font-bold text-ink"
            >
              Ashbourne Society Folio
            </h3>
            <p className="text-xs text-ink-muted">
              Review collected letters &amp; gossip, manage 3 manual save slots,
              or browse unlocked endings.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close folio"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-oak bg-linen text-ink-muted transition hover:bg-linen-deep hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Folio Tabs */}
        <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-oak bg-linen/70 p-1">
          {session && (
            <button
              type="button"
              onClick={() => onChangeTab('rumors')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold transition ${
                initialTab === 'rumors'
                  ? 'bg-wedgwood text-white shadow-2xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Rumors &amp; Letters ({session.collectedEntries.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onChangeTab('saves')}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold transition ${
              initialTab === 'saves'
                ? 'bg-wedgwood text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Slots (3)</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('endings')}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold transition ${
              initialTab === 'endings'
                ? 'bg-wedgwood text-white shadow-2xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Endings ({unlockedEndings.length}/9)</span>
          </button>
        </div>

        {/* TAB 1: RUMORS, LETTERS & INVENTORY */}
        {initialTab === 'rumors' && session && (
          <div className="space-y-5">
            {/* Reticule / Inventory */}
            <div className="rounded-2xl border border-oak bg-card-warm/65 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-wedgwood">
                <Briefcase className="h-3.5 w-3.5" />
                <span>Carried in Your Reticule ({session.inventory.length})</span>
              </div>
              {session.inventory.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  Nothing pocketed yet—use `take [item]` when you spot letters,
                  spectacles, or clues!
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {session.inventory.map((itemId) => {
                    const item = STORY_ITEMS[itemId];
                    if (!item) return null;
                    return (
                      <div
                        key={itemId}
                        className="rounded-xl border border-oak bg-card p-3 text-xs"
                      >
                        <div className="font-bold text-ink">{item.name}</div>
                        <div className="mt-0.5 text-[11px] text-ink-muted">
                          {item.description}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Letters, Clues & Rumors */}
            <div className="space-y-3">
              {session.collectedEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-oak bg-card p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif text-base font-bold text-ink">
                      {entry.title}
                    </span>
                    <span className="rounded-full bg-amber-soft px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink">
                      {entry.kind}
                      {entry.source ? ` · ${entry.source}` : ''}
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-sm leading-relaxed text-ink-muted">
                    {entry.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: 3 MANUAL SAVE SLOTS */}
        {initialTab === 'saves' && (
          <div className="space-y-3">
            <p className="text-xs text-ink-muted">
              Your current session auto-saves automatically on every turn. Use
              these 3 manual slots to bookmark branches before trying bold
              social gambits!
            </p>

            {([0, 1, 2] as const).map((idx) => {
              const slot = saveSlots[idx];
              return (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-oak-strong bg-card-warm/60 p-4"
                >
                  <div>
                    <div className="font-serif text-base font-bold text-ink">
                      Calling-Card Slot {idx + 1}
                    </div>
                    {slot ? (
                      <>
                        <div className="text-xs font-semibold text-ink-muted">
                          {slot.label}
                        </div>
                        <div className="text-[11px] text-wedgwood">
                          Saved {slot.savedAt} · Rep {slot.session.reputation}/10 ·
                          Scandal {slot.session.scandal}/5
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-ink-soft">Empty Slot</div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {session && (
                      <button
                        type="button"
                        onClick={() => onSaveToSlot(idx)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-wedgwood px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-wedgwood-hover"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>{slot ? 'Overwrite' : 'Save Here'}</span>
                      </button>
                    )}
                    {slot && (
                      <button
                        type="button"
                        onClick={() => onLoadFromSlot(slot)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-oak-strong bg-card px-3.5 py-1.5 text-xs font-bold text-ink transition hover:border-wedgwood"
                      >
                        <FolderOpen className="h-3.5 w-3.5 text-wedgwood" />
                        <span>Load</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: COMPLETED STORYLINES & ENDINGS GALLERY */}
        {initialTab === 'endings' && (
          <div className="space-y-6">
            {STORYLINE_LIST.map((st) => {
              const stubs = ALL_ENDING_STUBS.filter(
                (s) => s.storylineId === st.id
              );
              return (
                <div key={st.id} className="space-y-2.5">
                  <h4 className="border-b border-oak pb-1.5 font-serif text-lg font-bold text-ink">
                    {STORYLINES[st.id].meta.title}
                  </h4>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {stubs.map((stub) => {
                      const found = unlockedEndings.find(
                        (u) => u.endingId === stub.endingId
                      );
                      return found ? (
                        <div
                          key={stub.endingId}
                          className="rounded-2xl border border-emerald/40 bg-emerald-soft/45 p-3.5"
                        >
                          <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-extrabold text-emerald">
                            {found.tier}
                          </span>
                          <div className="mt-1.5 font-serif text-sm font-bold text-ink">
                            {found.title}
                          </div>
                          <p className="mt-1 line-clamp-4 text-[11px] leading-relaxed text-ink-muted">
                            {found.epilogue}
                          </p>
                        </div>
                      ) : (
                        <div
                          key={stub.endingId}
                          className="flex flex-col justify-center rounded-2xl border border-dashed border-oak-strong bg-linen/50 p-3.5"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-bold text-ink-muted">
                            <Lock className="h-3.5 w-3.5 text-ink-soft" />
                            <span>Undiscovered Ending</span>
                          </div>
                          <p className="mt-1 text-[11px] text-ink-soft">
                            {stub.hint}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
