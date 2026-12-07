import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Flame,
  Mail,
  RotateCcw,
  Save,
  Sparkles,
  Star,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import { ESTATE_ROOMS, SOCIAL_BACKGROUNDS } from './data/world';
import { STORYLINES } from './data/storylines';
import {
  buildParserContext,
  createNewSession,
  executeCommand,
  getItemsInRoom,
  getNpcsInRoom,
} from './engine';
import {
  buildSaveSlotLabel,
  loadSeasonsGambitState,
  recordEndingIfNew,
  saveSeasonsGambitState,
} from './storage';
import type {
  CharacterSheet,
  ManualSaveSlot,
  SeasonsGambitStorageState,
  StorylineId,
} from './types';
import { CharacterCreator } from './components/CharacterCreator';
import { EstateViewportSvg } from './components/EstateViewportSvg';
import { DiceRollCard } from './components/DiceRollCard';
import { SyntaxCommandInput } from './components/SyntaxCommandInput';
import {
  JournalAndSavesModal,
  type BinderTab,
} from './components/JournalAndSavesModal';

function renderFormattedText(text: string) {
  // Light inline bold (`**...**`) and code (`` `...` ``) formatter for cozy narrative text
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded-md border border-oak bg-linen px-1.5 py-0.5 font-mono text-[0.88em] font-bold text-teal-deep"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function SeasonsGambitGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<SeasonsGambitStorageState>(() =>
    loadSeasonsGambitState()
  );
  const [binderOpen, setBinderOpen] = useState(false);
  const [binderTab, setBinderTab] = useState<BinderTab>('rumors');

  const chronicleEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveSeasonsGambitState(store);
  }, [store]);

  const session = store.activeSession;

  useEffect(() => {
    chronicleEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [session?.log.length]);

  const handleStartStoryline = useCallback(
    (storylineId: StorylineId, character: CharacterSheet) => {
      const fresh = createNewSession(storylineId, character);
      setStore((prev) => ({
        ...prev,
        activeSession: fresh,
      }));
    },
    []
  );

  const handleRunCommand = useCallback((cmd: string) => {
    setStore((prev) => {
      if (!prev.activeSession) return prev;
      const updated = executeCommand(prev.activeSession, cmd);
      const nextEndings = recordEndingIfNew(
        prev.unlockedEndings,
        updated.completedEnding
      );
      return {
        ...prev,
        activeSession: updated,
        unlockedEndings: nextEndings,
      };
    });
  }, []);

  const handleSaveToSlot = useCallback((slotIndex: 0 | 1 | 2) => {
    setStore((prev) => {
      if (!prev.activeSession) return prev;
      const nextSlots = [...prev.saveSlots] as [
        ManualSaveSlot | null,
        ManualSaveSlot | null,
        ManualSaveSlot | null,
      ];
      nextSlots[slotIndex] = {
        slotIndex,
        label: buildSaveSlotLabel(prev.activeSession),
        savedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        session: JSON.parse(JSON.stringify(prev.activeSession)),
      };
      return {
        ...prev,
        saveSlots: nextSlots,
      };
    });
  }, []);

  const handleLoadFromSlot = useCallback((slot: ManualSaveSlot) => {
    setBinderOpen(false);
    setStore((prev) => ({
      ...prev,
      activeSession: JSON.parse(JSON.stringify(slot.session)),
    }));
  }, []);

  const handleReturnToCreator = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      activeSession: null,
    }));
  }, []);

  const parserContext = useMemo(
    () =>
      session
        ? buildParserContext(session)
        : { validDirections: [], recognizedPhrases: [] },
    [session]
  );

  if (!session) {
    return (
      <>
        <CharacterCreator
          unlockedEndings={store.unlockedEndings}
          saveSlots={store.saveSlots}
          onBackToShelf={onBackToShelf}
          onStartStoryline={handleStartStoryline}
          onLoadSaveSlot={handleLoadFromSlot}
          onOpenEndingsModal={() => {
            setBinderTab('endings');
            setBinderOpen(true);
          }}
        />
        <JournalAndSavesModal
          open={binderOpen}
          initialTab={binderTab === 'rumors' ? 'endings' : binderTab}
          onChangeTab={setBinderTab}
          session={null}
          saveSlots={store.saveSlots}
          unlockedEndings={store.unlockedEndings}
          onSaveToSlot={handleSaveToSlot}
          onLoadFromSlot={handleLoadFromSlot}
          onClose={() => setBinderOpen(false)}
        />
      </>
    );
  }

  const currentRoom = ESTATE_ROOMS[session.currentRoom];
  const roomNpcs = getNpcsInRoom(session);
  const roomItems = getItemsInRoom(session);
  const bgDef = SOCIAL_BACKGROUNDS.find(
    (b) => b.id === session.character.background
  );
  const storyTitle = STORYLINES[session.storylineId].meta.title;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-10 pt-3 sm:px-6">
      {/* Compact Top Navigation + Good Society Status Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-1.5 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Shelf</span>
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-lg font-bold text-ink sm:text-xl">
                {session.character.name}
              </h2>
              <span className="rounded-full bg-wedgwood-soft px-2.5 py-0.5 text-[11px] font-extrabold text-wedgwood">
                {bgDef?.title}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-ink-muted">
              {storyTitle}
            </p>
          </div>
        </div>

        {/* Action Buttons: Rumor & Letter Log, Saves, New Story */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setBinderTab('rumors');
              setBinderOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-honey/45 bg-amber-soft/80 px-3 py-1.5 text-xs font-extrabold text-ink transition hover:bg-amber-soft"
          >
            <Mail className="h-3.5 w-3.5 text-amber-honey" />
            <span>
              Rumors &amp; Letters ({session.collectedEntries.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBinderTab('saves');
              setBinderOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-ink transition hover:border-wedgwood"
          >
            <Save className="h-3.5 w-3.5 text-wedgwood" />
            <span>Saves</span>
          </button>

          <button
            type="button"
            onClick={handleReturnToCreator}
            title="Start a new storyline or character"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:bg-linen-deep hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Chapters</span>
          </button>
        </div>
      </div>

      {/* Reputation, Scandal & 4 Regency Stats Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 font-extrabold text-emerald">
            <Star className="h-3.5 w-3.5 fill-emerald text-emerald" />
            Reputation {session.reputation}/10
          </span>
          <span className="inline-flex items-center gap-1 font-extrabold text-burgundy">
            <Flame className="h-3.5 w-3.5 text-burgundy" />
            Scandal {session.scandal}/5
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-ink-muted">
          <span className="rounded-lg bg-linen px-2 py-0.5">
            Wit <strong className="text-ink">+{session.character.stats.wit}</strong>
          </span>
          <span className="rounded-lg bg-linen px-2 py-0.5">
            Charm{' '}
            <strong className="text-ink">+{session.character.stats.charm}</strong>
          </span>
          <span className="rounded-lg bg-linen px-2 py-0.5">
            Composure{' '}
            <strong className="text-ink">
              +{session.character.stats.composure}
            </strong>
          </span>
          <span className="rounded-lg bg-linen px-2 py-0.5">
            Observation{' '}
            <strong className="text-ink">
              +{session.character.stats.observation}
            </strong>
          </span>
        </div>
      </div>

      {/* King's Quest–Style Illustrated Room Viewport */}
      <div className="mb-3">
        <EstateViewportSvg
          room={currentRoom}
          npcs={roomNpcs}
          items={roomItems}
          onQuickCommand={handleRunCommand}
        />
      </div>

      {/* Scrollable Story & Parser Chronicle */}
      <section
        aria-label="Story chronicle"
        className="cozy-scroll mb-3 max-h-[34vh] min-h-[210px] flex-1 space-y-3 overflow-y-auto rounded-3xl border border-oak bg-card p-4 shadow-xs sm:p-5"
      >
        {session.log.map((entry) => {
          const isEpilogue = entry.tone === 'epilogue';
          return (
            <div
              key={entry.id}
              className={`space-y-1.5 ${
                isEpilogue
                  ? 'rounded-2xl border-2 border-emerald bg-emerald-soft/55 p-4'
                  : 'border-b border-oak/50 pb-3 last:border-b-0 last:pb-0'
              }`}
            >
              {entry.command && (
                <div className="font-mono text-xs font-extrabold text-wedgwood">
                  &gt; {entry.command}
                </div>
              )}

              {entry.badge && (
                <div className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                  <Sparkles className="h-3 w-3 text-amber-honey" />
                  <span>{entry.badge}</span>
                </div>
              )}

              {entry.diceRoll && <DiceRollCard roll={entry.diceRoll} />}

              {entry.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="font-serif text-sm leading-relaxed text-ink sm:text-[15px]"
                >
                  {renderFormattedText(p)}
                </p>
              ))}
            </div>
          );
        })}
        <div ref={chronicleEndRef} />
      </section>

      {/* Ending Celebration Action Bar OR Live Syntax-Highlighted Command Prompt */}
      {session.completedEnding ? (
        <div className="animate-gentle-pop flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-emerald bg-card p-4 shadow-xs">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald">
              Chapter Complete · {session.completedEnding.tier}
            </div>
            <div className="font-serif text-lg font-bold text-ink">
              {session.completedEnding.title}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBinderTab('endings');
                setBinderOpen(true);
              }}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border border-oak-strong bg-linen px-4 py-2 text-xs font-bold text-ink transition hover:bg-linen-deep"
            >
              <Award className="h-4 w-4 text-wedgwood" />
              <span>View Endings ({store.unlockedEndings.length}/9)</span>
            </button>
            <button
              type="button"
              onClick={handleReturnToCreator}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-wedgwood px-5 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-wedgwood-hover"
            >
              <Sparkles className="h-4 w-4" />
              <span>Play Another Storyline</span>
            </button>
          </div>
        </div>
      ) : (
        <SyntaxCommandInput
          context={parserContext}
          roomNpcs={roomNpcs}
          roomItems={roomItems}
          onSubmitCommand={handleRunCommand}
        />
      )}

      {/* Society Folio Modal (Rumors & Letters / 3 Save Slots / Endings Gallery) */}
      <JournalAndSavesModal
        open={binderOpen}
        initialTab={binderTab}
        onChangeTab={setBinderTab}
        session={session}
        saveSlots={store.saveSlots}
        unlockedEndings={store.unlockedEndings}
        onSaveToSlot={handleSaveToSlot}
        onLoadFromSlot={handleLoadFromSlot}
        onClose={() => setBinderOpen(false)}
      />
    </main>
  );
}
