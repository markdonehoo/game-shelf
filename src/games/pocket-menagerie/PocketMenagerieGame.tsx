import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookHeart,
  Cookie,
  Droplets,
  Egg,
  Heart,
  Moon,
  Pencil,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  archivePetToMemoryBook,
  computeGrowthStage,
  createFoundEgg,
  getGrowthProgress,
} from './engine';
import { loadMenagerieState, saveMenagerieState } from './storage';
import {
  EGG_HATCH_TAPS,
  MAX_ACTIVE_PETS,
  PATTERN_META,
  SPECIES_META,
  STAGE_LABEL,
  TRICK_META,
  type HybridSpecies,
  type MenageriePet,
  type MenagerieStorageState,
  type TrickId,
} from './types';
import {
  PetIllustration,
  type PetMoodVisual,
} from './components/PetIllustration';
import { FindEggModal } from './components/FindEggModal';
import { NamePetModal } from './components/NamePetModal';
import { MemoryBookModal } from './components/MemoryBookModal';
import { TricksDrawer } from './components/TricksDrawer';

interface FloatingParticle {
  id: number;
  emoji: string;
  leftPct: number;
  topPct: number;
}

interface BubbleTarget {
  id: number;
  x: number; // %
  y: number; // %
  size: number;
  popped: boolean;
}

type ActivePlayGame =
  | null
  | {
      kind: 'bubbles';
      bubbles: BubbleTarget[];
    }
  | {
      kind: 'ball';
      catches: number;
      targetCatches: number;
      ballX: number;
      ballY: number;
      petOffsetX: number;
    };

export function PocketMenagerieGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<MenagerieStorageState>(() =>
    loadMenagerieState()
  );
  const [showFindEgg, setShowFindEgg] = useState(false);
  const [showMemoryBook, setShowMemoryBook] = useState(false);
  const [showTricks, setShowTricks] = useState(false);
  const [namingTarget, setNamingTarget] = useState<{
    petId: string;
    isNewHatch: boolean;
  } | null>(null);

  const [animClass, setAnimClass] = useState<string>('');
  const [tempMood, setTempMood] = useState<PetMoodVisual | null>(null);
  const [propOverlay, setPropOverlay] = useState<'treat' | 'water' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Tap your friend anytime for gentle pets!'
  );
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [playGame, setPlayGame] = useState<ActivePlayGame>(null);
  const [playToggle, setPlayToggle] = useState(0);

  const animTimerRef = useRef<number | null>(null);
  const particleIdRef = useRef(1);

  useEffect(() => {
    saveMenagerieState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    };
  }, []);

  const activePet: MenageriePet | null = useMemo(() => {
    if (store.activePets.length === 0) return null;
    return (
      store.activePets.find((p) => p.id === store.selectedPetId) ??
      store.activePets[0]
    );
  }, [store.activePets, store.selectedPetId]);

  const spawnParticles = useCallback((emojis: string[], count = 5) => {
    const created: FloatingParticle[] = Array.from({ length: count }, (_, i) => ({
      id: particleIdRef.current++,
      emoji: emojis[i % emojis.length],
      leftPct: 30 + Math.random() * 40,
      topPct: 26 + Math.random() * 28,
    }));
    setParticles((prev) => [...prev, ...created]);
    const ids = new Set(created.map((p) => p.id));
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1150);
  }, []);

  const triggerAnimation = useCallback(
    (
      css: string,
      mood: PetMoodVisual | null,
      durationMs = 950,
      prop: 'treat' | 'water' | null = null
    ) => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
      setAnimClass('');
      setTempMood(mood);
      setPropOverlay(prop);
      // Force re-trigger on next frame if the same trick is clicked twice
      window.requestAnimationFrame(() => {
        setAnimClass(css);
      });
      animTimerRef.current = window.setTimeout(() => {
        setAnimClass('');
        setTempMood(null);
        setPropOverlay(null);
      }, durationMs);
    },
    []
  );

  const updatePet = useCallback(
    (petId: string, updater: (pet: MenageriePet) => MenageriePet) => {
      setStore((prev) => ({
        ...prev,
        activePets: prev.activePets.map((p) => (p.id === petId ? updater(p) : p)),
      }));
    },
    []
  );

  const addBondAndMessage = useCallback(
    (
      pet: MenageriePet,
      deltaBond: number,
      baseMessage: string,
      carePatch?: Partial<MenageriePet['care']>,
      extraTricks?: TrickId[]
    ) => {
      const nextBond = pet.bond + deltaBond;
      const nextStage = computeGrowthStage(pet.stage, nextBond);
      const grewUp = nextStage !== pet.stage;

      updatePet(pet.id, (prev) => ({
        ...prev,
        bond: nextBond,
        stage: nextStage,
        care: { ...prev.care, ...(carePatch ?? {}) },
        tricks: extraTricks ?? prev.tricks,
        interactionsCount: prev.interactionsCount + 1,
      }));

      if (grewUp) {
        spawnParticles(['🌟', '✨', '💛', '🌿'], 7);
        setStatusMessage(
          `✨ Wonderful! ${pet.name} grew into a happy ${STAGE_LABEL[nextStage]}!`
        );
      } else {
        setStatusMessage(baseMessage);
      }
    },
    [spawnParticles, updatePet]
  );

  const handleAdoptEgg = useCallback(
    (choice: HybridSpecies | 'surprise', releasePetId?: string) => {
      setStore((prev) => {
        let nextActive = [...prev.activePets];
        let nextMemory = [...prev.memoryBook];

        if (releasePetId) {
          const toRelease = nextActive.find((p) => p.id === releasePetId);
          if (toRelease) {
            nextMemory = [archivePetToMemoryBook(toRelease), ...nextMemory];
            nextActive = nextActive.filter((p) => p.id !== releasePetId);
          }
        }

        const existingPaletteIds = nextActive.map((p) => p.palette.id);
        const newEgg = createFoundEgg(choice, existingPaletteIds);
        nextActive = [...nextActive, newEgg];

        return {
          ...prev,
          activePets: nextActive,
          selectedPetId: newEgg.id,
          memoryBook: nextMemory,
          totalEggsFound: prev.totalEggsFound + 1,
        };
      });

      setShowFindEgg(false);
      setPlayGame(null);
      setShowTricks(false);
      setStatusMessage(
        'You found a warm patterned egg in the clover! Tap it gently 3 times to hatch.'
      );
    },
    []
  );

  const handleSelectPet = useCallback((petId: string) => {
    setStore((prev) => ({ ...prev, selectedPetId: petId }));
    setPlayGame(null);
    setAnimClass('');
    setTempMood(null);
    setPropOverlay(null);
  }, []);

  const handleTapPet = useCallback(() => {
    if (!activePet || playGame) return;

    // Egg tapping flow
    if (activePet.stage === 'egg') {
      const nextTaps = activePet.eggTaps + 1;
      if (nextTaps >= EGG_HATCH_TAPS) {
        updatePet(activePet.id, (prev) => ({
          ...prev,
          eggTaps: EGG_HATCH_TAPS,
          stage: 'baby',
        }));
        spawnParticles(['✨', '💛', '🌸', '🌟'], 8);
        triggerAnimation('pm-trick-hop', 'happy', 900);
        setNamingTarget({ petId: activePet.id, isNewHatch: true });
        setStatusMessage('Your cozy egg hatched!');
      } else {
        updatePet(activePet.id, (prev) => ({
          ...prev,
          eggTaps: nextTaps,
        }));
        spawnParticles(['✨', '💛'], 3);
        triggerAnimation('pm-egg-wobble', null, 550);
        setStatusMessage(
          nextTaps === 1
            ? 'The egg wiggled warmly! Tap gently again.'
            : 'Almost there — one more gentle tap!'
        );
      }
      return;
    }

    // Wake up if napping
    if (activePet.care.asleep) {
      triggerAnimation('pm-wiggle', 'happy', 800);
      spawnParticles(['☀️', '✨', '💛'], 4);
      addBondAndMessage(
        activePet,
        10,
        `${activePet.name} stretched and woke up refreshed!`,
        { asleep: false, fed: false, watered: false, played: false }
      );
      return;
    }

    // Petting for happy wiggle
    triggerAnimation('pm-wiggle', 'happy', 750);
    spawnParticles(['💛', '💕', '✨'], 4);
    addBondAndMessage(
      activePet,
      6,
      `${activePet.name} wiggled happily from your gentle pets!`
    );
  }, [
    activePet,
    addBondAndMessage,
    playGame,
    spawnParticles,
    triggerAnimation,
    updatePet,
  ]);

  const handleFeed = useCallback(() => {
    if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) return;
    setPlayGame(null);
    const treat = SPECIES_META[activePet.species].favoriteTreat;
    triggerAnimation('pm-trick-hop', 'eating', 1050, 'treat');
    spawnParticles(['💕', '🍪', '💛'], 5);
    addBondAndMessage(
      activePet,
      14,
      `${activePet.name} happily munched a ${treat}! (+14 Bond)`,
      { fed: true, played: false }
    );
  }, [activePet, addBondAndMessage, spawnParticles, triggerAnimation]);

  const handleWater = useCallback(() => {
    if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) return;
    setPlayGame(null);
    triggerAnimation('pm-wiggle', 'drinking', 1000, 'water');
    spawnParticles(['💧', '✨', '💙'], 5);
    addBondAndMessage(
      activePet,
      12,
      `${activePet.name} sipped cool spring water and feels refreshed! (+12 Bond)`,
      { watered: true }
    );
  }, [activePet, addBondAndMessage, spawnParticles, triggerAnimation]);

  const handleStartPlay = useCallback(() => {
    if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) return;
    setShowTricks(false);
    const useBubbles = playToggle % 2 === 0;
    setPlayToggle((n) => n + 1);

    if (useBubbles) {
      const bubbles: BubbleTarget[] = [
        { id: 1, x: 18, y: 26, size: 54, popped: false },
        { id: 2, x: 76, y: 24, size: 58, popped: false },
        { id: 3, x: 30, y: 54, size: 50, popped: false },
        { id: 4, x: 68, y: 56, size: 52, popped: false },
        { id: 5, x: 50, y: 18, size: 56, popped: false },
      ];
      setPlayGame({ kind: 'bubbles', bubbles });
      setStatusMessage(
        `Pop all 5 meadow bubbles with ${activePet.name}!`
      );
    } else {
      setPlayGame({
        kind: 'ball',
        catches: 0,
        targetCatches: 3,
        ballX: 24,
        ballY: 66,
        petOffsetX: 0,
      });
      setStatusMessage(
        `Tap anywhere on the sunlit meadow to toss the ball for ${activePet.name}!`
      );
    }
  }, [activePet, playToggle]);

  const finishPlaySession = useCallback(() => {
    if (!activePet) return;
    setPlayGame(null);
    triggerAnimation('pm-trick-hop', 'happy', 950);
    spawnParticles(['🌟', '💛', '✨', '🌿'], 6);
    addBondAndMessage(
      activePet,
      22,
      `What a joyful playtime! ${activePet.name} is beaming and content. (+22 Bond)`,
      { played: true, fed: false, watered: false }
    );
  }, [activePet, addBondAndMessage, spawnParticles, triggerAnimation]);

  const handlePopBubble = useCallback(
    (bubbleId: number) => {
      if (!playGame || playGame.kind !== 'bubbles') return;
      const nextBubbles = playGame.bubbles.map((b) =>
        b.id === bubbleId ? { ...b, popped: true } : b
      );
      triggerAnimation('pm-trick-hop', 'happy', 550);
      spawnParticles(['🫧', '✨'], 3);

      const allPopped = nextBubbles.every((b) => b.popped);
      if (allPopped) {
        finishPlaySession();
      } else {
        setPlayGame({ kind: 'bubbles', bubbles: nextBubbles });
      }
    },
    [finishPlaySession, playGame, spawnParticles, triggerAnimation]
  );

  const handleTossBall = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!playGame || playGame.kind !== 'ball') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const xPct = Math.max(
        14,
        Math.min(86, ((e.clientX - rect.left) / rect.width) * 100)
      );
      const yPct = Math.max(
        32,
        Math.min(78, ((e.clientY - rect.top) / rect.height) * 100)
      );
      const nextCatches = playGame.catches + 1;
      const offsetPx = ((xPct - 50) / 50) * 85;

      triggerAnimation('pm-trick-hop', 'happy', 650);
      spawnParticles(['⚽', '✨'], 3);

      if (nextCatches >= playGame.targetCatches) {
        setPlayGame({
          ...playGame,
          catches: nextCatches,
          ballX: xPct,
          ballY: yPct,
          petOffsetX: offsetPx,
        });
        window.setTimeout(() => {
          finishPlaySession();
        }, 550);
      } else {
        setPlayGame({
          ...playGame,
          catches: nextCatches,
          ballX: xPct,
          ballY: yPct,
          petOffsetX: offsetPx,
        });
      }
    },
    [finishPlaySession, playGame, spawnParticles, triggerAnimation]
  );

  const handlePerformOrTeachTrick = useCallback(
    (trick: TrickId) => {
      if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) {
        return;
      }
      const meta = TRICK_META[trick];
      const alreadyLearned = activePet.tricks.includes(trick);
      const nextTricks = alreadyLearned
        ? activePet.tricks
        : [...activePet.tricks, trick];

      triggerAnimation(meta.cssClass, 'happy', 1050);
      spawnParticles([meta.sparkle, '✨', '💛'], 5);

      if (alreadyLearned) {
        addBondAndMessage(
          activePet,
          8,
          `${activePet.name} ${meta.verb} (+8 Bond)`,
          undefined,
          nextTricks
        );
      } else {
        addBondAndMessage(
          activePet,
          18,
          `🎉 ${activePet.name} learned "${meta.label}" and ${meta.verb} (+18 Bond)`,
          undefined,
          nextTricks
        );
      }
    },
    [activePet, addBondAndMessage, spawnParticles, triggerAnimation]
  );

  const handleToggleSleep = useCallback(() => {
    if (!activePet || activePet.stage === 'egg') return;
    setPlayGame(null);
    if (activePet.care.asleep) {
      triggerAnimation('pm-wiggle', 'happy', 850);
      spawnParticles(['☀️', '✨', '💛'], 4);
      addBondAndMessage(
        activePet,
        10,
        `Good morning! ${activePet.name} woke up cozy and refreshed! (+10 Bond)`,
        { asleep: false, fed: false, watered: false, played: false }
      );
    } else {
      setShowTricks(false);
      updatePet(activePet.id, (prev) => ({
        ...prev,
        care: { ...prev.care, asleep: true },
      }));
      setStatusMessage(
        `${activePet.name} curled up for a peaceful nap under the stars.`
      );
    }
  }, [activePet, addBondAndMessage, spawnParticles, triggerAnimation, updatePet]);

  const handleSaveName = useCallback(
    (newName: string) => {
      if (!namingTarget) return;
      updatePet(namingTarget.petId, (prev) => ({ ...prev, name: newName }));
      setStatusMessage(`Welcome to the meadow, ${newName}!`);
      setNamingTarget(null);
    },
    [namingTarget, updatePet]
  );

  const namingPet = namingTarget
    ? store.activePets.find((p) => p.id === namingTarget.petId) ?? null
    : null;

  const isAsleep = Boolean(activePet?.care.asleep && activePet.stage !== 'egg');
  const displayMood: PetMoodVisual = isAsleep
    ? 'sleeping'
    : tempMood ?? 'idle';

  const growth = activePet ? getGrowthProgress(activePet) : null;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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
            <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
              Pocket Menagerie
            </h2>
            <p className="text-xs text-ink-muted">
              Zero timers · Zero guilt · Always happy to see you
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMemoryBook(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-3.5 py-2 text-sm font-bold text-ink transition hover:border-meadow/50 hover:bg-meadow-soft/45"
          >
            <BookHeart className="h-4 w-4 text-meadow" />
            <span>Meadow Book</span>
            {store.memoryBook.length > 0 && (
              <span className="rounded-full bg-meadow-soft px-2 py-0.5 text-xs font-extrabold text-meadow">
                {store.memoryBook.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowFindEgg(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-meadow px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-meadow-hover active:scale-[0.98]"
          >
            <Egg className="h-4 w-4" />
            <span>Find an Egg</span>
          </button>
        </div>
      </div>

      {/* 3-Slot Active Sanctuary Roster */}
      <div className="mb-4 grid grid-cols-3 gap-2.5 sm:gap-3">
        {Array.from({ length: MAX_ACTIVE_PETS }).map((_, slotIdx) => {
          const pet = store.activePets[slotIdx];
          if (!pet) {
            return (
              <button
                key={`empty-${slotIdx}`}
                type="button"
                onClick={() => setShowFindEgg(true)}
                className="flex min-h-[74px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-oak-strong/75 bg-card/65 px-2 py-2.5 text-xs font-bold text-ink-muted transition hover:border-meadow hover:bg-meadow-soft/45 hover:text-meadow"
              >
                <Plus className="h-4 w-4" />
                <span>Find an Egg</span>
              </button>
            );
          }

          const isSelected = activePet?.id === pet.id;
          return (
            <button
              key={pet.id}
              type="button"
              onClick={() => handleSelectPet(pet.id)}
              className={`flex min-h-[74px] items-center gap-2 rounded-2xl border px-2.5 py-2 text-left transition active:scale-[0.98] sm:gap-3 sm:px-3.5 ${
                isSelected
                  ? 'border-meadow bg-meadow-soft/80 shadow-xs ring-2 ring-meadow/25'
                  : 'border-oak bg-card hover:border-meadow/45 hover:bg-card-warm'
              }`}
            >
              <PetIllustration
                species={pet.species}
                stage={pet.stage}
                palette={pet.palette}
                pattern={pet.pattern}
                eggTaps={pet.eggTaps}
                mood={pet.care.asleep ? 'sleeping' : 'idle'}
                animated={false}
                className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate font-serif text-sm font-bold text-ink sm:text-base">
                    {pet.name}
                  </span>
                  {pet.care.asleep && pet.stage !== 'egg' && (
                    <Moon className="h-3.5 w-3.5 shrink-0 text-indigo-ink" />
                  )}
                </div>
                <div className="truncate text-[11px] font-semibold text-ink-muted">
                  {pet.stage === 'egg'
                    ? 'Egg · Tap to hatch'
                    : `${STAGE_LABEL[pet.stage]} ${SPECIES_META[pet.species].name}`}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Meadow Stage OR Empty Welcome Clearing */}
      {!activePet ? (
        <section className="flex flex-col items-center justify-center rounded-3xl border border-oak bg-gradient-to-b from-[#DCEEF4] via-[#ECF6E8] to-[#C6DEB8] px-6 py-12 text-center shadow-sm">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-card/90 text-meadow shadow-sm">
            <Egg className="h-8 w-8" />
          </div>
          <h3 className="font-serif text-3xl font-bold text-ink">
            Welcome to Your Sunlit Meadow
          </h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
            Discover up to 3 adorable hybrid critters—Monkey-Ducks, Kitty-Saurs,
            Sheep-Aroos, and Pony-Foxes—each with unique cozy colors and coat
            patterns. They never get sick or sad while you&apos;re away.
          </p>
          <button
            type="button"
            onClick={() => setShowFindEgg(true)}
            className="mt-6 inline-flex min-h-[54px] items-center gap-2 rounded-2xl bg-meadow px-7 py-3 text-base font-bold text-white shadow-sm transition hover:bg-meadow-hover active:scale-[0.98]"
          >
            <Sparkles className="h-5 w-5" />
            <span>Find Your First Egg</span>
          </button>
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Interactive Sunlit Meadow / Starry Cozy Nap Habitat */}
          <section
            className={`relative overflow-hidden rounded-3xl border border-oak shadow-sm transition-colors duration-700 ${
              isAsleep
                ? 'bg-gradient-to-b from-[#23314D] via-[#344668] to-[#3B5249]'
                : 'bg-gradient-to-b from-[#D4EBF4] via-[#E9F5E3] to-[#BCD7AA]'
            }`}
          >
            {/* Sky & Hills SVG Scenery */}
            <svg
              viewBox="0 0 800 360"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {isAsleep ? (
                <>
                  {/* Crescent Moon & Twinkling Stars */}
                  <circle cx="690" cy="64" r="24" fill="#F9E5A5" />
                  <circle cx="700" cy="58" r="20" fill="#23314D" />
                  {[
                    [92, 52],
                    [184, 38],
                    [280, 68],
                    [410, 44],
                    [532, 62],
                    [615, 36],
                    [742, 110],
                    [130, 112],
                  ].map(([sx, sy], i) => (
                    <circle
                      key={i}
                      cx={sx}
                      cy={sy}
                      r={i % 2 === 0 ? 2.5 : 1.8}
                      fill="#FFF8DF"
                      opacity="0.85"
                    />
                  ))}
                  <path
                    d="M0 245 Q220 205 430 236 T800 226 L800 360 L0 360 Z"
                    fill="#344C42"
                  />
                  <path
                    d="M0 278 Q280 250 540 274 T800 264 L800 360 L0 360 Z"
                    fill="#2B4037"
                  />
                </>
              ) : (
                <>
                  {/* Warm Sun & Fluffy Clouds */}
                  <circle cx="704" cy="58" r="30" fill="#FDE59B" opacity="0.92" />
                  <circle cx="704" cy="58" r="44" fill="#FDE59B" opacity="0.25" />
                  <g fill="#FFFDF8" opacity="0.85">
                    <ellipse cx="145" cy="56" rx="46" ry="16" />
                    <ellipse cx="172" cy="48" rx="30" ry="15" />
                    <ellipse cx="475" cy="70" rx="38" ry="13" />
                    <ellipse cx="496" cy="63" rx="24" ry="12" />
                  </g>
                  {/* Rolling Meadow Hills */}
                  <path
                    d="M0 242 Q210 198 430 232 T800 220 L800 360 L0 360 Z"
                    fill="#B2D19E"
                  />
                  <path
                    d="M0 274 Q260 245 530 272 T800 262 L800 360 L0 360 Z"
                    fill="#95BC7E"
                  />
                  {/* Tiny Meadow Wildflowers */}
                  {[
                    [96, 294, '#FFFDF8'],
                    [152, 312, '#F7D774'],
                    [652, 298, '#FFFDF8'],
                    [712, 316, '#F4C5C1'],
                    [232, 304, '#FFFDF8'],
                  ].map(([fx, fy, col], i) => (
                    <circle
                      key={i}
                      cx={fx as number}
                      cy={fy as number}
                      r="4"
                      fill={col as string}
                      opacity="0.9"
                    />
                  ))}
                </>
              )}
            </svg>

            {/* Top Info Strip inside Habitat */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
              <div
                className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 backdrop-blur-sm ${
                  isAsleep
                    ? 'bg-ink/35 text-white'
                    : 'bg-card/85 text-ink shadow-2xs'
                }`}
              >
                <span className="font-serif text-lg font-bold">
                  {activePet.name}
                </span>
                {activePet.stage !== 'egg' && (
                  <button
                    type="button"
                    onClick={() =>
                      setNamingTarget({
                        petId: activePet.id,
                        isNewHatch: false,
                      })
                    }
                    aria-label="Rename pet"
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${
                      isAsleep
                        ? 'text-white/80 hover:bg-white/15'
                        : 'text-ink-muted hover:bg-linen hover:text-ink'
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isAsleep
                      ? 'bg-white/15 text-white'
                      : 'bg-meadow-soft text-meadow'
                  }`}
                >
                  {activePet.stage === 'egg'
                    ? 'Mystery Egg'
                    : `${STAGE_LABEL[activePet.stage]} ${SPECIES_META[activePet.species].name}`}
                </span>
              </div>

              {/* Coat Color & Pattern Tag */}
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur-sm ${
                  isAsleep
                    ? 'bg-ink/35 text-white/90'
                    : 'bg-card/85 text-ink-muted shadow-2xs'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-ink/25"
                  style={{ backgroundColor: activePet.palette.primary }}
                />
                <span
                  className="h-3 w-3 rounded-full border border-ink/25"
                  style={{ backgroundColor: activePet.palette.secondary }}
                />
                <span>
                  {activePet.palette.name} ·{' '}
                  {PATTERN_META[activePet.pattern].label}
                </span>
              </div>
            </div>

            {/* Interactive Play & Pet Stage */}
            <div
              onClick={playGame?.kind === 'ball' ? handleTossBall : undefined}
              className={`relative z-10 flex min-h-[290px] sm:min-h-[320px] flex-col items-center justify-end px-4 pb-6 pt-4 ${
                playGame?.kind === 'ball' ? 'cursor-crosshair' : ''
              }`}
            >
              {/* Floating Reaction Particles */}
              {particles.map((p) => (
                <span
                  key={p.id}
                  aria-hidden="true"
                  style={{ left: `${p.leftPct}%`, top: `${p.topPct}%` }}
                  className="pm-float-up pointer-events-none absolute z-30 text-2xl select-none"
                >
                  {p.emoji}
                </span>
              ))}

              {/* Mini-Game 1: Meadow Bubbles */}
              {playGame?.kind === 'bubbles' && (
                <div className="pointer-events-none absolute inset-0 z-20">
                  {playGame.bubbles.map(
                    (b) =>
                      !b.popped && (
                        <button
                          key={b.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePopBubble(b.id);
                          }}
                          style={{
                            left: `${b.x}%`,
                            top: `${b.y}%`,
                            width: `${b.size}px`,
                            height: `${b.size}px`,
                          }}
                          aria-label="Pop meadow bubble"
                          className="pm-breathe pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/90 bg-gradient-to-br from-white/80 via-[#C8ECFF]/65 to-[#EBD8FF]/70 shadow-md transition hover:scale-110 active:scale-90"
                        >
                          <span className="absolute left-2.5 top-2 h-2.5 w-2.5 rounded-full bg-white/90" />
                        </button>
                      )
                  )}
                </div>
              )}

              {/* Mini-Game 2: Meadow Ball Toss */}
              {playGame?.kind === 'ball' && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `${playGame.ballX}%`,
                    top: `${playGame.ballY}%`,
                  }}
                  className="pointer-events-none absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink/30 bg-gradient-to-br from-[#FDE28A] to-[#E28A3B] text-lg shadow-md transition-all duration-300"
                >
                  <span className="h-3 w-3 rounded-full bg-white/60" />
                </div>
              )}

              {/* Play Mini-Game Banner & Early Exit */}
              {playGame && (
                <div className="absolute top-2 z-30 flex items-center gap-3 rounded-full border border-amber-honey/45 bg-card/95 px-4 py-1.5 text-xs font-bold text-ink shadow-sm">
                  <Sparkles className="h-3.5 w-3.5 text-amber-honey" />
                  <span>
                    {playGame.kind === 'bubbles'
                      ? `Pop the bubbles! (${
                          playGame.bubbles.filter((b) => b.popped).length
                        }/${playGame.bubbles.length})`
                      : `Tap the meadow to toss the ball! (${playGame.catches}/${playGame.targetCatches})`}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      finishPlaySession();
                    }}
                    className="rounded-full bg-meadow-soft px-2 py-0.5 text-[11px] font-bold text-meadow hover:bg-meadow hover:text-white"
                  >
                    Done
                  </button>
                </div>
              )}

              {/* Pet Centerpiece with Live CSS Trick & Care Animations */}
              <div
                style={
                  playGame?.kind === 'ball'
                    ? { transform: `translateX(${playGame.petOffsetX}px)` }
                    : undefined
                }
                className="relative transition-transform duration-300"
              >
                <button
                  type="button"
                  onClick={handleTapPet}
                  aria-label={
                    activePet.stage === 'egg'
                      ? 'Tap egg gently to help it hatch'
                      : isAsleep
                        ? `Wake up ${activePet.name}`
                        : `Pet ${activePet.name}`
                  }
                  className={`group relative flex items-center justify-center rounded-full focus:outline-none ${animClass}`}
                >
                  <PetIllustration
                    species={activePet.species}
                    stage={activePet.stage}
                    palette={activePet.palette}
                    pattern={activePet.pattern}
                    eggTaps={activePet.eggTaps}
                    mood={displayMood}
                    className="h-52 w-52 transition-transform group-active:scale-95 sm:h-60 sm:w-60"
                  />
                </button>

                {/* Cute Treat / Water Bowl Prop Overlay */}
                {propOverlay === 'treat' && (
                  <div
                    aria-hidden="true"
                    className="animate-gentle-pop pointer-events-none absolute bottom-4 right-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-honey/40 bg-card/95 text-2xl shadow-md"
                  >
                    🍪
                  </div>
                )}
                {propOverlay === 'water' && (
                  <div
                    aria-hidden="true"
                    className="animate-gentle-pop pointer-events-none absolute bottom-4 left-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-deep/30 bg-card/95 text-2xl shadow-md"
                  >
                    💧
                  </div>
                )}
              </div>

              {/* Warm Cozy Status Caption */}
              <div
                role="status"
                className={`mt-1 max-w-lg rounded-2xl px-4 py-2 text-center text-sm font-semibold backdrop-blur-sm ${
                  isAsleep
                    ? 'bg-ink/40 text-white'
                    : 'bg-card/88 text-ink shadow-2xs'
                }`}
              >
                {statusMessage}
              </div>
            </div>

            {/* Care States & Bond / Growth Bar Strip */}
            <div className="relative z-10 border-t border-oak/70 bg-card/95 px-5 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Gentle Positive Care States (Zero Decay) */}
                {activePet.stage !== 'egg' ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        activePet.care.fed
                          ? 'bg-meadow-soft text-meadow'
                          : 'bg-amber-soft text-amber-honey'
                      }`}
                    >
                      {activePet.care.fed ? 'Full & Happy' : 'Ready for Snack'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        activePet.care.watered
                          ? 'bg-teal-soft text-teal-deep'
                          : 'bg-linen text-ink-muted'
                      }`}
                    >
                      {activePet.care.watered ? 'Refreshed' : 'Ready for Water'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        activePet.care.played
                          ? 'bg-orchid-soft text-orchid'
                          : 'bg-linen text-ink-muted'
                      }`}
                    >
                      {activePet.care.played ? 'Content' : 'Playful'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        isAsleep
                          ? 'bg-indigo-ink-soft text-indigo-ink'
                          : 'bg-linen text-ink-muted'
                      }`}
                    >
                      {isAsleep ? 'Cozy Nap' : 'Awake'}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-meadow">
                    Tap the cozy egg {EGG_HATCH_TAPS - activePet.eggTaps} more{' '}
                    {EGG_HATCH_TAPS - activePet.eggTaps === 1 ? 'time' : 'times'}{' '}
                    to hatch!
                  </span>
                )}

                {/* Bond & Growth Progress */}
                {growth && (
                  <div className="flex min-w-[200px] flex-1 items-center justify-end gap-3">
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-ink">
                        <Heart className="h-3.5 w-3.5 text-coral" />
                        <span>{growth.label}</span>
                      </div>
                      {growth.nextStageLabel && (
                        <div className="text-[10px] font-semibold text-ink-soft">
                          {growth.nextStageLabel}
                        </div>
                      )}
                    </div>
                    <div className="h-3 w-28 overflow-hidden rounded-full bg-linen-deep sm:w-36">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-meadow to-amber-glow transition-all duration-500"
                        style={{ width: `${growth.percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Large Tactile Bottom Care Action Buttons */}
          {activePet.stage === 'egg' ? (
            <button
              type="button"
              onClick={handleTapPet}
              className="inline-flex min-h-[60px] w-full items-center justify-center gap-2 rounded-3xl bg-meadow px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-meadow-hover active:scale-[0.98]"
            >
              <Sparkles className="h-5 w-5" />
              <span>
                Tap Egg Gently ({activePet.eggTaps}/{EGG_HATCH_TAPS})
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              <button
                type="button"
                disabled={isAsleep}
                onClick={handleFeed}
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-amber-honey hover:bg-amber-soft/65 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              >
                <Cookie className="h-5 w-5 text-amber-honey" />
                <span>Feed</span>
              </button>

              <button
                type="button"
                disabled={isAsleep}
                onClick={handleWater}
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-teal-deep hover:bg-teal-soft/65 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              >
                <Droplets className="h-5 w-5 text-teal-deep" />
                <span>Water</span>
              </button>

              <button
                type="button"
                disabled={isAsleep}
                onClick={handleStartPlay}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm ${
                  playGame
                    ? 'border-meadow bg-meadow text-white'
                    : 'border-oak bg-card text-ink hover:border-meadow hover:bg-meadow-soft/65'
                }`}
              >
                <Sparkles
                  className={`h-5 w-5 ${playGame ? 'text-white' : 'text-meadow'}`}
                />
                <span>Play</span>
              </button>

              <button
                type="button"
                disabled={isAsleep}
                onClick={() => {
                  setPlayGame(null);
                  setShowTricks((prev) => !prev);
                }}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm ${
                  showTricks
                    ? 'border-amber-honey bg-amber-soft text-ink ring-2 ring-amber-glow/45'
                    : 'border-oak bg-card text-ink hover:border-amber-honey hover:bg-amber-soft/65'
                }`}
              >
                <Award className="h-5 w-5 text-amber-honey" />
                <span>Tricks</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSleep}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] sm:text-sm ${
                  isAsleep
                    ? 'border-indigo-ink bg-indigo-ink text-white hover:bg-indigo-ink-hover'
                    : 'border-oak bg-card text-ink hover:border-indigo-ink hover:bg-indigo-ink-soft/65'
                }`}
              >
                {isAsleep ? (
                  <>
                    <Sun className="h-5 w-5 text-amber-glow" />
                    <span>Wake Up</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-5 w-5 text-indigo-ink" />
                    <span>Sleep</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Tricks Drawer */}
          {showTricks && activePet.stage !== 'egg' && (
            <TricksDrawer
              petName={activePet.name}
              learnedTricks={activePet.tricks}
              isAsleep={isAsleep}
              disabled={Boolean(playGame)}
              onPerformOrTeach={handlePerformOrTeachTrick}
            />
          )}
        </div>
      )}

      {/* Modals */}
      {showFindEgg && (
        <FindEggModal
          activePets={store.activePets}
          onAdoptEgg={handleAdoptEgg}
          onClose={() => setShowFindEgg(false)}
        />
      )}

      {namingPet && namingTarget && (
        <NamePetModal
          pet={namingPet}
          isNewHatch={namingTarget.isNewHatch}
          existingNames={store.activePets
            .filter((p) => p.id !== namingPet.id)
            .map((p) => p.name)}
          onSaveName={handleSaveName}
          onClose={
            namingTarget.isNewHatch ? undefined : () => setNamingTarget(null)
          }
        />
      )}

      {showMemoryBook && (
        <MemoryBookModal
          memories={store.memoryBook}
          onClose={() => setShowMemoryBook(false)}
        />
      )}
    </main>
  );
}
