import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  Dices,
  FolderOpen,
  Heart,
  Sparkles,
  User,
} from 'lucide-react';
import {
  HEARTS_DESIRES,
  SAMPLE_REGENCY_NAMES,
  SOCIAL_BACKGROUNDS,
} from '../data/world';
import { STORYLINE_LIST } from '../data/storylines';
import type {
  CharacterSheet,
  EndingUnlock,
  HeartsDesireId,
  ManualSaveSlot,
  SocialBackgroundId,
  StorylineId,
} from '../types';

interface CharacterCreatorProps {
  unlockedEndings: readonly EndingUnlock[];
  saveSlots: readonly (ManualSaveSlot | null)[];
  onBackToShelf: () => void;
  onStartStoryline: (storylineId: StorylineId, character: CharacterSheet) => void;
  onLoadSaveSlot: (slot: ManualSaveSlot) => void;
  onOpenEndingsModal: () => void;
}

export function CharacterCreator({
  unlockedEndings,
  saveSlots,
  onBackToShelf,
  onStartStoryline,
  onLoadSaveSlot,
  onOpenEndingsModal,
}: CharacterCreatorProps) {
  const [selectedStory, setSelectedStory] =
    useState<StorylineId>('lost-codicil');
  const [name, setName] = useState<string>(SAMPLE_REGENCY_NAMES[0]);
  const [backgroundId, setBackgroundId] =
    useState<SocialBackgroundId>('witty-author');
  const [desireId, setDesireId] = useState<HeartsDesireId>('uncover-truth');

  const activeBg =
    SOCIAL_BACKGROUNDS.find((b) => b.id === backgroundId) ??
    SOCIAL_BACKGROUNDS[0];

  const handleRandomName = () => {
    const others = SAMPLE_REGENCY_NAMES.filter((n) => n !== name);
    const pick = others[Math.floor(Math.random() * others.length)];
    setName(pick);
  };

  const handleBegin = () => {
    const cleanName = name.trim() || SAMPLE_REGENCY_NAMES[0];
    onStartStoryline(selectedStory, {
      name: cleanName,
      background: activeBg.id,
      desire: desireId,
      stats: { ...activeBg.stats },
    });
  };

  const populatedSaves = saveSlots.filter(
    (s): s is ManualSaveSlot => s !== null
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Shelf</span>
          </button>

          <div>
            <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              The Season&apos;s Gambit
            </h2>
            <p className="text-xs text-ink-muted">
              An Illustrated Regency Text Adventure of Wit, Letters &amp; Society
              Dice
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenEndingsModal}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-wedgwood/30 bg-wedgwood-soft px-4 py-2 text-xs font-extrabold text-wedgwood shadow-2xs transition hover:bg-wedgwood hover:text-white"
        >
          <Award className="h-4 w-4" />
          <span>Endings &amp; Saves ({unlockedEndings.length}/9)</span>
        </button>
      </div>

      {/* Quick Resume from Manual Save Slots if Any Exist */}
      {populatedSaves.length > 0 && (
        <section className="mb-5 rounded-3xl border border-oak bg-card p-4 shadow-2xs sm:p-5">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-wedgwood">
            <FolderOpen className="h-4 w-4" />
            <span>Resume a Saved Calling Card</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {populatedSaves.map((slot) => (
              <button
                key={slot.slotIndex}
                type="button"
                onClick={() => onLoadSaveSlot(slot)}
                className="flex flex-col justify-between rounded-2xl border border-oak-strong bg-card-warm/70 p-3 text-left transition hover:border-wedgwood hover:bg-wedgwood-soft/45"
              >
                <div className="text-xs font-extrabold text-ink">
                  Slot {slot.slotIndex + 1}: {slot.session.character.name}
                </div>
                <div className="mt-1 text-[11px] text-ink-muted">
                  {slot.label}
                </div>
                <div className="mt-1.5 text-[10px] font-bold text-wedgwood">
                  Saved {slot.savedAt}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* STEP 1: Choose Storyline */}
      <section className="mb-5 rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-wedgwood">
          <BookMarked className="h-4 w-4" />
          <span>Step 1 · Select Your Country-House Storyline</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {STORYLINE_LIST.map((st) => {
            const active = selectedStory === st.id;
            const solvedCount = unlockedEndings.filter(
              (e) => e.storylineId === st.id
            ).length;

            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStory(st.id)}
                className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition ${
                  active
                    ? 'border-wedgwood bg-wedgwood-soft/65 shadow-xs'
                    : 'border-oak bg-card-warm/50 hover:border-wedgwood/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-wedgwood">
                      {st.durationLabel}
                    </span>
                    {solvedCount > 0 && (
                      <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-extrabold text-emerald">
                        {solvedCount}/3 Endings
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-bold text-ink">
                    {st.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                    {st.subtitle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {st.premise}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 2: Name & Social Background */}
      <section className="mb-5 rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-wedgwood">
          <User className="h-4 w-4" />
          <span>Step 2 · Calling Card &amp; Social Background</span>
        </div>

        <div className="mb-5 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Regency Name & Title..."
            aria-label="Character name and title"
            className="min-h-[48px] flex-1 rounded-2xl border-2 border-oak-strong bg-card-warm/60 px-4 py-2 font-serif text-base font-bold text-ink focus:border-wedgwood focus:bg-card focus:outline-none"
          />
          <button
            type="button"
            onClick={handleRandomName}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-oak-strong bg-linen px-4 py-2 text-xs font-bold text-ink transition hover:bg-linen-deep active:scale-98"
          >
            <Dices className="h-4 w-4 text-wedgwood" />
            <span>Suggest Regency Name</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SOCIAL_BACKGROUNDS.map((bg) => {
            const active = backgroundId === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => setBackgroundId(bg.id)}
                className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition ${
                  active
                    ? 'border-wedgwood bg-wedgwood-soft/65 shadow-xs'
                    : 'border-oak bg-card-warm/50 hover:border-wedgwood/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-serif text-base font-bold text-ink">
                      {bg.title}
                    </h4>
                    <span className="rounded-full bg-amber-soft px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                      {bg.subtitle}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {bg.perkSummary}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="rounded-lg bg-card px-2 py-0.5 text-ink">
                    Wit +{bg.stats.wit}
                  </span>
                  <span className="rounded-lg bg-card px-2 py-0.5 text-ink">
                    Charm +{bg.stats.charm}
                  </span>
                  <span className="rounded-lg bg-card px-2 py-0.5 text-ink">
                    Composure +{bg.stats.composure}
                  </span>
                  <span className="rounded-lg bg-card px-2 py-0.5 text-ink">
                    Observation +{bg.stats.observation}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 3: Heart's Desire & Start */}
      <section className="rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-wedgwood">
          <Heart className="h-4 w-4" />
          <span>Step 3 · Choose Your Heart&apos;s Desire</span>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {HEARTS_DESIRES.map((hd) => {
            const active = desireId === hd.id;
            return (
              <button
                key={hd.id}
                type="button"
                onClick={() => setDesireId(hd.id)}
                className={`rounded-2xl border-2 p-3.5 text-left transition ${
                  active
                    ? 'border-wedgwood bg-wedgwood-soft/65 shadow-2xs'
                    : 'border-oak bg-card-warm/50 hover:border-wedgwood/45'
                }`}
              >
                <div className="font-serif text-base font-bold text-ink">
                  {hd.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {hd.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleBegin}
            className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-wedgwood px-7 py-3 text-base font-extrabold text-white shadow-sm transition hover:bg-wedgwood-hover active:scale-[0.98] sm:w-auto"
          >
            <Sparkles className="h-5 w-5" />
            <span>Arrive at Ashbourne Hall</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>
    </main>
  );
}
