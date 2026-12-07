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
  Trees,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  archivePetToMemoryBook,
  computeGrowthStage,
  createFoundEgg,
  getGrowthProgress,
  resolveAdultKeepsake,
  rollNextCraving,
} from './engine';
import { loadMenagerieState, saveMenagerieState } from './storage';
import {
  CRAVING_META,
  EGG_HATCH_TAPS,
  KEEPSAKE_META,
  MAX_ACTIVE_PETS,
  MAX_DAILY_PAWS,
  PATTERN_META,
  RIBBON_META,
  SPECIES_META,
  STAGE_LABEL,
  TREAT_META,
  TREAT_ORDER,
  TRICK_META,
  type CareAffinity,
  type HybridSpecies,
  type MenageriePet,
  type MenagerieStorageState,
  type PetCraving,
  type TalentRibbonId,
  type TreatId,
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
import { ForageModal } from './components/ForageModal';

interface FloatingParticle {
  id: number;
  emoji: string;
  leftPct: number;
  topPct: number;
}

interface BubbleTarget {
  id: number;
  x: number;
  y: number;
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
  const [showForage, setShowForage] = useState(false);
  const [showPantry, setShowPantry] = useState(false);
  const [showTricks, setShowTricks] = useState(false);
  const [namingTarget, setNamingTarget] = useState<{
    petId: string;
    isNewHatch: boolean;
  } | null>(null);

  const [animClass, setAnimClass] = useState<string>('');
  const [tempMood, setTempMood] = useState<PetMoodVisual | null>(null);
  const [propOverlay, setPropOverlay] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Match your pet’s Thought-Bubble Craving for 3× Bond, forage treats in the clover, then take a Starlight Nap!'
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
    const created: FloatingParticle[] = Array.from(
      { length: count },
      (_, i) => ({
        id: particleIdRef.current++,
        emoji: emojis[i % emojis.length],
        leftPct: 30 + Math.random() * 40,
        topPct: 26 + Math.random() * 28,
      })
    );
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
      prop: string | null = null
    ) => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
      setAnimClass('');
      setTempMood(mood);
      setPropOverlay(prop);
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
        activePets: prev.activePets.map((p) =>
          p.id === petId ? updater(p) : p
        ),
      }));
    },
    []
  );

  /**
   * Spends 1 Action Paw, checks Thought-Bubble Craving match (3x Bond!),
   * updates care affinity, and assigns a care-shaped Adult Keepsake on reaching Adult!
   */
  const spendPawAndReward = useCallback(
    (
      pet: MenageriePet,
      actionType: PetCraving,
      affinityKey: keyof CareAffinity,
      bonusBond: number,
      messagePrefix: string,
      carePatch?: Partial<MenageriePet['care']>,
      extraPatch?: Partial<MenageriePet>
    ) => {
      const matchedCraving = pet.craving === actionType;
      const baseGain = matchedCraving ? 36 : 12;
      const totalGain = baseGain + bonusBond;
      const nextBond = pet.bond + totalGain;
      const nextStage = computeGrowthStage(pet.stage, nextBond);
      const grewUp = nextStage !== pet.stage;

      const nextAffinity: CareAffinity = {
        ...pet.affinity,
        [affinityKey]: pet.affinity[affinityKey] + (matchedCraving ? 2 : 1),
      };
      const nextKeepsake =
        nextStage === 'adult' && !pet.keepsake
          ? resolveAdultKeepsake(nextAffinity)
          : pet.keepsake;

      const nextCare = { ...pet.care, ...(carePatch ?? {}) };
      const nextPaws = Math.max(0, pet.pawsLeft - 1);

      updatePet(pet.id, (prev) => ({
        ...prev,
        bond: nextBond,
        stage: nextStage,
        pawsLeft: nextPaws,
        craving: rollNextCraving(nextCare, prev.craving),
        affinity: nextAffinity,
        keepsake: nextKeepsake,
        care: nextCare,
        interactionsCount: prev.interactionsCount + 1,
        ...(extraPatch ?? {}),
      }));

      if (grewUp && nextStage === 'adult' && nextKeepsake) {
        spawnParticles(['🌟', '✨', '💛', '🎀'], 8);
        setStatusMessage(
          `🌟 ${pet.name} grew into an Adult and earned the "${KEEPSAKE_META[nextKeepsake].label}" (${KEEPSAKE_META[nextKeepsake].styleNote})!`
        );
      } else if (grewUp) {
        spawnParticles(['🌟', '✨', '💛', '🌿'], 7);
        setStatusMessage(
          `✨ Wonderful! ${pet.name} grew into a happy ${STAGE_LABEL[nextStage]}!`
        );
      } else {
        setStatusMessage(
          `${messagePrefix} (+${totalGain} Bond${
            matchedCraving ? ' · Craving Matched 3×!' : ''
          })`
        );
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
      setShowPantry(false);
      setShowTricks(false);
      setStatusMessage(
        'You found a warm patterned egg in the clover! Tap it gently 3 times to hatch.'
      );
    },
    []
  );

  const handleTapPet = useCallback(() => {
    if (!activePet || playGame) return;

    if (activePet.stage === 'egg') {
      const nextTaps = activePet.eggTaps + 1;
      if (nextTaps >= EGG_HATCH_TAPS) {
        updatePet(activePet.id, (prev) => ({
          ...prev,
          eggTaps: EGG_HATCH_TAPS,
          stage: 'baby',
          pawsLeft: MAX_DAILY_PAWS,
          craving: 'treat',
        }));
        spawnParticles(['✨', '💛', '🌸', '🌟'], 8);
        triggerAnimation('pm-trick-hop', 'happy', 900);
        setNamingTarget({ petId: activePet.id, isNewHatch: true });
        setStatusMessage('Your cozy egg hatched!');
      } else {
        updatePet(activePet.id, (prev) => ({ ...prev, eggTaps: nextTaps }));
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

    if (activePet.care.asleep) {
      setStatusMessage(
        'Tap “Wake to Morning Sun” below to start a brand-new Sanctuary Day!'
      );
      return;
    }

    triggerAnimation('pm-wiggle', 'happy', 750);
    spawnParticles(['💛', '💕', '✨'], 4);

    if (activePet.pawsLeft <= 0) {
      setStatusMessage(
        `${activePet.name} purred sleepily — out of Action Paws today! Tap “Starlight Nap” to rest until morning.`
      );
      return;
    }

    spendPawAndReward(
      activePet,
      'cuddle',
      'cuddler',
      0,
      `${activePet.name} leaned into your gentle cuddles!`
    );
  }, [
    activePet,
    playGame,
    spawnParticles,
    spendPawAndReward,
    triggerAnimation,
    updatePet,
  ]);

  const handleFeedTreat = useCallback(
    (treatId: TreatId) => {
      if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) {
        return;
      }
      if (activePet.care.fed) {
        triggerAnimation('pm-wiggle', 'happy', 600);
        setStatusMessage(
          `${activePet.name}’s tummy is already full today! Try another activity or take a Starlight Nap.`
        );
        return;
      }
      if (activePet.pawsLeft <= 0) {
        setStatusMessage(
          `${activePet.name} is ready for a Starlight Nap before breakfast!`
        );
        return;
      }
      if ((store.pantry[treatId] ?? 0) <= 0) {
        setStatusMessage(
          `Out of ${TREAT_META[treatId].name}! Forage in the Meadow Clover to gather more.`
        );
        return;
      }

      const isFav = SPECIES_META[activePet.species].favoriteTreatId === treatId;
      setStore((prev) => ({
        ...prev,
        pantry: {
          ...prev.pantry,
          [treatId]: Math.max(0, prev.pantry[treatId] - 1),
        },
      }));

      setShowPantry(false);
      triggerAnimation(
        'pm-trick-hop',
        'eating',
        1050,
        TREAT_META[treatId].emoji
      );
      spawnParticles(['💕', TREAT_META[treatId].emoji, '💛'], 6);

      spendPawAndReward(
        activePet,
        'treat',
        'foodie',
        isFav ? 15 : 0,
        isFav
          ? `🎉 Favorite Treat! ${activePet.name} ADORES ${TREAT_META[treatId].name}!`
          : `${activePet.name} happily munched a ${TREAT_META[treatId].name}!`,
        { fed: true },
        isFav ? { discoveredFavoriteTreat: true } : undefined
      );
    },
    [
      activePet,
      spawnParticles,
      spendPawAndReward,
      store.pantry,
      triggerAnimation,
    ]
  );

  const handleWater = useCallback(() => {
    if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) {
      return;
    }
    if (activePet.care.watered) {
      setStatusMessage(
        `${activePet.name} is already cool and refreshed today!`
      );
      return;
    }
    if (activePet.pawsLeft <= 0) {
      setStatusMessage(
        `${activePet.name} is out of Action Paws today — tap Starlight Nap to rest!`
      );
      return;
    }
    setPlayGame(null);
    setShowPantry(false);
    triggerAnimation('pm-wiggle', 'drinking', 1000, '💧');
    spawnParticles(['💧', '✨', '💙'], 5);
    spendPawAndReward(
      activePet,
      'water',
      'cuddler',
      0,
      `${activePet.name} sipped cool spring water!`,
      { watered: true }
    );
  }, [activePet, spawnParticles, spendPawAndReward, triggerAnimation]);

  const handleStartPlay = useCallback(() => {
    if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) {
      return;
    }
    if (activePet.pawsLeft <= 0) {
      setStatusMessage(
        `${activePet.name} is sleepy from a full day! Tap Starlight Nap to wake up energized.`
      );
      return;
    }
    setShowTricks(false);
    setShowPantry(false);
    const useBubbles = playToggle % 2 === 0;
    setPlayToggle((n) => n + 1);

    if (useBubbles) {
      setPlayGame({
        kind: 'bubbles',
        bubbles: [
          { id: 1, x: 18, y: 26, size: 54, popped: false },
          { id: 2, x: 76, y: 24, size: 58, popped: false },
          { id: 3, x: 30, y: 54, size: 50, popped: false },
          { id: 4, x: 68, y: 56, size: 52, popped: false },
          { id: 5, x: 50, y: 18, size: 56, popped: false },
        ],
      });
      setStatusMessage(`Pop all 5 meadow bubbles with ${activePet.name}!`);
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
        `Tap anywhere on the meadow grass 3 times to toss the ball for ${activePet.name}!`
      );
    }
  }, [activePet, playToggle]);

  const finishPlaySession = useCallback(() => {
    if (!activePet) return;
    setPlayGame(null);
    triggerAnimation('pm-trick-hop', 'happy', 950);
    spawnParticles(['🌟', '💛', '✨', '🌿'], 6);
    spendPawAndReward(
      activePet,
      'play',
      'playful',
      6,
      `What a joyful playtime with ${activePet.name}!`,
      { played: true }
    );
  }, [activePet, spawnParticles, spendPawAndReward, triggerAnimation]);

  const handlePopBubble = useCallback(
    (bubbleId: number) => {
      if (!playGame || playGame.kind !== 'bubbles') return;
      const nextBubbles = playGame.bubbles.map((b) =>
        b.id === bubbleId ? { ...b, popped: true } : b
      );
      triggerAnimation('pm-trick-hop', 'happy', 550);
      spawnParticles(['🫧', '✨'], 3);

      if (nextBubbles.every((b) => b.popped)) {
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

      setPlayGame({
        ...playGame,
        catches: nextCatches,
        ballX: xPct,
        ballY: yPct,
        petOffsetX: offsetPx,
      });

      if (nextCatches >= playGame.targetCatches) {
        window.setTimeout(() => {
          finishPlaySession();
        }, 520);
      }
    },
    [finishPlaySession, playGame, spawnParticles, triggerAnimation]
  );

  const handleAnimateTrickStep = useCallback(
    (trick: TrickId) => {
      const meta = TRICK_META[trick];
      triggerAnimation(meta.cssClass, 'happy', 700);
      spawnParticles([meta.sparkle], 2);
    },
    [spawnParticles, triggerAnimation]
  );

  const handleCompleteTrickRoutine = useCallback(
    (learnedNewTrick?: TrickId, earnedRibbon?: TalentRibbonId) => {
      if (!activePet || activePet.stage === 'egg' || activePet.care.asleep) {
        return;
      }
      const nextTricks =
        learnedNewTrick && !activePet.tricks.includes(learnedNewTrick)
          ? [...activePet.tricks, learnedNewTrick]
          : activePet.tricks;
      const nextRibbons =
        earnedRibbon && !activePet.ribbons.includes(earnedRibbon)
          ? [...activePet.ribbons, earnedRibbon]
          : activePet.ribbons;

      spawnParticles(['🌟', '✨', '🏅'], 7);

      if (activePet.pawsLeft <= 0) {
        updatePet(activePet.id, (prev) => ({
          ...prev,
          tricks: nextTricks,
          ribbons: nextRibbons,
        }));
        return;
      }

      const msg = earnedRibbon
        ? `🏅 ${activePet.name} won the ${RIBBON_META[earnedRibbon].label}!`
        : learnedNewTrick
          ? `🎉 ${activePet.name} mastered "${TRICK_META[learnedNewTrick].label}"!`
          : `${activePet.name} nailed the trick performance!`;

      spendPawAndReward(
        activePet,
        'trick',
        'acrobat',
        earnedRibbon ? 18 : learnedNewTrick ? 10 : 0,
        msg,
        undefined,
        { tricks: nextTricks, ribbons: nextRibbons }
      );
    },
    [activePet, spawnParticles, spendPawAndReward, updatePet]
  );

  // Starlight Nap / Wake to Next Sanctuary Day
  const handleToggleSanctuarySleep = useCallback(() => {
    if (!activePet || activePet.stage === 'egg') return;
    setPlayGame(null);
    setShowPantry(false);
    setShowTricks(false);

    const anyAsleep = store.activePets.some(
      (p) => p.stage !== 'egg' && p.care.asleep
    );

    if (anyAsleep) {
      // Wake ALL pets into a fresh Sanctuary Morning with 3 Paws, fresh cravings, and 1 Forage!
      setStore((prev) => ({
        ...prev,
        sanctuaryDay: prev.sanctuaryDay + 1,
        foragesLeftToday: 1,
        activePets: prev.activePets.map((p) => {
          if (p.stage === 'egg') return p;
          const freshCare = {
            fed: false,
            watered: false,
            played: false,
            asleep: false,
          };
          return {
            ...p,
            pawsLeft: MAX_DAILY_PAWS,
            craving: rollNextCraving(freshCare, p.craving),
            care: freshCare,
          };
        }),
      }));
      triggerAnimation('pm-wiggle', 'happy', 850);
      spawnParticles(['☀️', '✨', '💛'], 5);
      setStatusMessage(
        `Good morning, Day ${store.sanctuaryDay + 1}! Every pet has 3 fresh Action Paws and a new meadow foraging stroll awaits!`
      );
    } else {
      // Tuck all hatched pets in under the stars
      setStore((prev) => ({
        ...prev,
        activePets: prev.activePets.map((p) =>
          p.stage === 'egg'
            ? p
            : { ...p, care: { ...p.care, asleep: true } }
        ),
      }));
      setStatusMessage(
        'Starlight settles over the meadow… Tap “Wake to Morning Sun” whenever you’re ready for a fresh day!'
      );
    }
  }, [activePet, spawnParticles, store.activePets, store.sanctuaryDay, triggerAnimation]);

  const handleFinishForage = useCallback(
    (found: Record<TreatId, number>) => {
      const count = Object.values(found).reduce((a, b) => a + b, 0);
      setStore((prev) => ({
        ...prev,
        foragesLeftToday: Math.max(0, prev.foragesLeftToday - 1),
        pantry: {
          banana: prev.pantry.banana + found.banana,
          berry: prev.pantry.berry + found.berry,
          clover: prev.pantry.clover + found.clover,
          acorn: prev.pantry.acorn + found.acorn,
        },
      }));
      setShowForage(false);
      setStatusMessage(
        `🍀 Gathered ${count} meadow treats into your Pantry Jar!`
      );
    },
    []
  );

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
  const totalPantryTreats = Object.values(store.pantry).reduce(
    (a, b) => a + b,
    0
  );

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
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                Pocket Menagerie
              </h2>
              <span className="rounded-full bg-meadow-soft px-2.5 py-0.5 text-xs font-extrabold text-meadow">
                Day {store.sanctuaryDay}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Match Cravings for 3× Bond · Forage treats · Earn Talent Ribbons
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={store.foragesLeftToday <= 0}
            onClick={() => setShowForage(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-honey/45 bg-amber-soft px-3.5 py-2 text-xs font-bold text-ink shadow-2xs transition hover:bg-amber-glow/55 disabled:opacity-45 sm:text-sm"
          >
            <Trees className="h-4 w-4 text-meadow" />
            <span>
              {store.foragesLeftToday > 0
                ? 'Forage Clover (1)'
                : `Pantry (${totalPantryTreats})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowMemoryBook(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs font-bold text-ink transition hover:border-meadow/50 hover:bg-meadow-soft/45 sm:text-sm"
          >
            <BookHeart className="h-4 w-4 text-meadow" />
            <span>Book ({store.memoryBook.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFindEgg(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-meadow px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-meadow-hover active:scale-[0.98] sm:text-sm"
          >
            <Egg className="h-4 w-4" />
            <span>Find Egg</span>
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
              onClick={() => {
                setStore((prev) => ({ ...prev, selectedPetId: pet.id }));
                setPlayGame(null);
                setShowPantry(false);
              }}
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
                keepsake={pet.keepsake}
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
                  {pet.ribbons.length > 0 && (
                    <span className="text-xs">
                      {RIBBON_META[pet.ribbons[pet.ribbons.length - 1]].emoji}
                    </span>
                  )}
                </div>
                <div className="truncate text-[11px] font-semibold text-ink-muted">
                  {pet.stage === 'egg'
                    ? 'Egg · Tap to hatch'
                    : pet.care.asleep
                      ? 'Starlight Nap 💤'
                      : `${pet.pawsLeft}/${MAX_DAILY_PAWS} Paws · ${CRAVING_META[pet.craving].emoji}`}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Meadow Stage */}
      {!activePet ? (
        <section className="flex flex-col items-center justify-center rounded-3xl border border-oak bg-gradient-to-b from-[#DCEEF4] via-[#ECF6E8] to-[#C6DEB8] px-6 py-12 text-center shadow-sm">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-card/90 text-meadow shadow-sm">
            <Egg className="h-8 w-8" />
          </div>
          <h3 className="font-serif text-3xl font-bold text-ink">
            Welcome to Your Sunlit Meadow
          </h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
            Discover up to 3 hybrid critters, forage clover treats to discover
            their secret favorites, teach Simon-Says rhythm tricks for Talent
            Ribbons, and shape their Adult Keepsakes—all with zero real-time
            decay.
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
          <section
            className={`relative overflow-hidden rounded-3xl border border-oak shadow-sm transition-colors duration-700 ${
              isAsleep
                ? 'bg-gradient-to-b from-[#23314D] via-[#344668] to-[#3B5249]'
                : 'bg-gradient-to-b from-[#D4EBF4] via-[#E9F5E3] to-[#BCD7AA]'
            }`}
          >
            {/* Sky & Hills Scenery */}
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
                  <circle cx="690" cy="64" r="24" fill="#F9E5A5" />
                  <circle cx="700" cy="58" r="20" fill="#23314D" />
                  {[
                    [92, 52],
                    [184, 38],
                    [280, 68],
                    [410, 44],
                    [532, 62],
                    [615, 36],
                  ].map(([sx, sy], i) => (
                    <circle key={i} cx={sx} cy={sy} r="2.2" fill="#FFF8DF" />
                  ))}
                  <path d="M0 245 Q220 205 430 236 T800 226 L800 360 L0 360 Z" fill="#344C42" />
                  <path d="M0 278 Q280 250 540 274 T800 264 L800 360 L0 360 Z" fill="#2B4037" />
                </>
              ) : (
                <>
                  <circle cx="704" cy="58" r="30" fill="#FDE59B" opacity="0.92" />
                  <g fill="#FFFDF8" opacity="0.85">
                    <ellipse cx="145" cy="56" rx="46" ry="16" />
                    <ellipse cx="172" cy="48" rx="30" ry="15" />
                    <ellipse cx="475" cy="70" rx="38" ry="13" />
                  </g>
                  <path d="M0 242 Q210 198 430 232 T800 220 L800 360 L0 360 Z" fill="#B2D19E" />
                  <path d="M0 274 Q260 245 530 272 T800 262 L800 360 L0 360 Z" fill="#95BC7E" />
                </>
              )}
            </svg>

            {/* Top Info Strip inside Habitat */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
              <div
                className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 backdrop-blur-sm ${
                  isAsleep
                    ? 'bg-ink/35 text-white'
                    : 'bg-card/88 text-ink shadow-2xs'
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

              {/* Daily Action Paws Meter */}
              {activePet.stage !== 'egg' && (
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold backdrop-blur-sm ${
                    isAsleep
                      ? 'bg-ink/35 text-white'
                      : 'bg-card/88 text-ink shadow-2xs'
                  }`}
                >
                  <span>Action Paws:</span>
                  <span className="flex items-center gap-1">
                    {Array.from({ length: MAX_DAILY_PAWS }, (_, i) => (
                      <span
                        key={i}
                        className={
                          i < activePet.pawsLeft ? 'opacity-100' : 'opacity-25'
                        }
                      >
                        🐾
                      </span>
                    ))}
                  </span>
                </div>
              )}
            </div>

            {/* Interactive Play & Pet Stage */}
            <div
              onClick={playGame?.kind === 'ball' ? handleTossBall : undefined}
              className={`relative z-10 flex min-h-[295px] sm:min-h-[320px] flex-col items-center justify-end px-4 pb-6 pt-4 ${
                playGame?.kind === 'ball' ? 'cursor-crosshair' : ''
              }`}
            >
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

              {/* Thought-Bubble Mood Craving */}
              {activePet.stage !== 'egg' &&
                !isAsleep &&
                !playGame &&
                activePet.pawsLeft > 0 && (
                  <div className="animate-fade-up mb-1 inline-flex items-center gap-2 rounded-full border-2 border-amber-honey/60 bg-card/95 px-4 py-1.5 text-xs font-extrabold text-ink shadow-sm">
                    <span>{CRAVING_META[activePet.craving].emoji}</span>
                    <span>{CRAVING_META[activePet.craving].label}</span>
                    <span className="rounded-full bg-amber-soft px-2 py-0.5 text-[10px] text-amber-honey">
                      3× Bond
                    </span>
                  </div>
                )}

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
                        />
                      )
                  )}
                </div>
              )}

              {playGame?.kind === 'ball' && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `${playGame.ballX}%`,
                    top: `${playGame.ballY}%`,
                  }}
                  className="pointer-events-none absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink/30 bg-gradient-to-br from-[#FDE28A] to-[#E28A3B] shadow-md transition-all duration-300"
                />
              )}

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
                  aria-label={`Interact with ${activePet.name}`}
                  className={`group relative flex items-center justify-center rounded-full focus:outline-none ${animClass}`}
                >
                  <PetIllustration
                    species={activePet.species}
                    stage={activePet.stage}
                    palette={activePet.palette}
                    pattern={activePet.pattern}
                    keepsake={activePet.keepsake}
                    eggTaps={activePet.eggTaps}
                    mood={displayMood}
                    className="h-52 w-52 transition-transform group-active:scale-95 sm:h-56 sm:w-56"
                  />
                </button>

                {propOverlay && (
                  <div
                    aria-hidden="true"
                    className="animate-gentle-pop pointer-events-none absolute bottom-4 right-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-honey/40 bg-card/95 text-2xl shadow-md"
                  >
                    {propOverlay}
                  </div>
                )}
              </div>

              <div
                role="status"
                className={`mt-1 max-w-lg rounded-2xl px-4 py-2 text-center text-xs font-semibold backdrop-blur-sm sm:text-sm ${
                  isAsleep
                    ? 'bg-ink/40 text-white'
                    : 'bg-card/88 text-ink shadow-2xs'
                }`}
              >
                {statusMessage}
              </div>
            </div>

            {/* Bottom Habitat Strip: Coat, Favorite Treat, Ribbons & Bond Bar */}
            <div className="relative z-10 border-t border-oak/70 bg-card/95 px-5 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                  <span className="rounded-full bg-linen px-2.5 py-1 text-ink-muted">
                    {PATTERN_META[activePet.pattern].label}
                  </span>
                  {activePet.stage !== 'egg' && (
                    <span className="rounded-full bg-amber-soft px-2.5 py-1 text-ink">
                      Fav Treat:{' '}
                      {activePet.discoveredFavoriteTreat
                        ? SPECIES_META[activePet.species].favoriteTreat
                        : '? (Try snacks!)'}
                    </span>
                  )}
                  {activePet.keepsake && (
                    <span className="rounded-full bg-orchid-soft px-2.5 py-1 text-orchid">
                      {KEEPSAKE_META[activePet.keepsake].label}
                    </span>
                  )}
                  {activePet.ribbons.map((r) => (
                    <span
                      key={r}
                      title={RIBBON_META[r].label}
                      className="rounded-full bg-emerald-soft px-2 py-1 text-emerald"
                    >
                      {RIBBON_META[r].emoji} {RIBBON_META[r].label}
                    </span>
                  ))}
                </div>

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

          {/* Bottom Tactile Care Bar */}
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
                onClick={() => {
                  setShowTricks(false);
                  setShowPantry((prev) => !prev);
                }}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] disabled:opacity-45 sm:text-sm ${
                  showPantry
                    ? 'border-amber-honey bg-amber-soft text-ink'
                    : 'border-oak bg-card text-ink hover:border-amber-honey'
                }`}
              >
                <Cookie className="h-5 w-5 text-amber-honey" />
                <span>Pantry ({totalPantryTreats})</span>
              </button>

              <button
                type="button"
                disabled={isAsleep || activePet.care.watered}
                onClick={handleWater}
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border border-oak bg-card px-2 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-teal-deep hover:bg-teal-soft/65 active:scale-[0.97] disabled:opacity-45 sm:text-sm"
              >
                <Droplets className="h-5 w-5 text-teal-deep" />
                <span>{activePet.care.watered ? 'Refreshed' : 'Water'}</span>
              </button>

              <button
                type="button"
                disabled={isAsleep || activePet.pawsLeft <= 0}
                onClick={handleStartPlay}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] disabled:opacity-45 sm:text-sm ${
                  playGame
                    ? 'border-meadow bg-meadow text-white'
                    : 'border-oak bg-card text-ink hover:border-meadow'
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
                  setShowPantry(false);
                  setShowTricks((prev) => !prev);
                }}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] disabled:opacity-45 sm:text-sm ${
                  showTricks
                    ? 'border-amber-honey bg-amber-soft text-ink'
                    : 'border-oak bg-card text-ink hover:border-amber-honey'
                }`}
              >
                <Award className="h-5 w-5 text-amber-honey" />
                <span>Tricks</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSanctuarySleep}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-xs font-bold shadow-2xs transition active:scale-[0.97] sm:text-sm ${
                  isAsleep
                    ? 'border-amber-honey bg-amber-honey text-white'
                    : activePet.pawsLeft === 0
                      ? 'ps-hint-pulse border-indigo-ink bg-indigo-ink text-white'
                      : 'border-oak bg-card text-ink hover:border-indigo-ink'
                }`}
              >
                {isAsleep ? (
                  <>
                    <Sun className="h-5 w-5" />
                    <span>Wake to Day {store.sanctuaryDay + 1}</span>
                  </>
                ) : (
                  <>
                    <Moon
                      className={`h-5 w-5 ${
                        activePet.pawsLeft === 0 ? 'text-amber-glow' : 'text-indigo-ink'
                      }`}
                    />
                    <span>Starlight Nap</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* 4-Treat Pantry Jar Drawer */}
          {showPantry && activePet.stage !== 'egg' && (
            <div className="animate-fade-up rounded-3xl border border-oak bg-card p-4 shadow-xs">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif text-base font-bold text-ink">
                  Meadow Pantry Jar · Pick a Snack for {activePet.name}
                </span>
                {store.foragesLeftToday > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowForage(true)}
                    className="rounded-xl bg-meadow-soft px-3 py-1 text-xs font-bold text-meadow hover:bg-meadow hover:text-white"
                  >
                    + Forage More in Clover
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TREAT_ORDER.map((tId) => {
                  const stock = store.pantry[tId] ?? 0;
                  const meta = TREAT_META[tId];
                  const isKnownFav =
                    activePet.discoveredFavoriteTreat &&
                    SPECIES_META[activePet.species].favoriteTreatId === tId;

                  return (
                    <button
                      key={tId}
                      type="button"
                      disabled={
                        stock <= 0 ||
                        activePet.care.fed ||
                        activePet.pawsLeft <= 0
                      }
                      onClick={() => handleFeedTreat(tId)}
                      className={`flex flex-col items-center rounded-2xl border p-3 text-center transition active:scale-95 disabled:opacity-45 ${
                        isKnownFav
                          ? 'border-amber-honey bg-amber-soft/75'
                          : 'border-oak bg-card-warm/70 hover:border-meadow'
                      }`}
                    >
                      <span className="text-2xl">{meta.emoji}</span>
                      <span className="mt-1 text-xs font-bold text-ink">
                        {meta.name}
                      </span>
                      <span className="mt-0.5 text-[11px] font-semibold text-ink-muted">
                        {stock} in jar {isKnownFav ? '· ★ Favorite!' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Simon-Says Rhythm Tricks & Talent Ribbons Drawer */}
          {showTricks && activePet.stage !== 'egg' && (
            <TricksDrawer
              petName={activePet.name}
              learnedTricks={activePet.tricks}
              earnedRibbons={activePet.ribbons}
              isAsleep={isAsleep}
              pawsLeft={activePet.pawsLeft}
              disabled={Boolean(playGame)}
              onAnimateStep={handleAnimateTrickStep}
              onCompleteTrickAction={handleCompleteTrickRoutine}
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

      {showForage && (
        <ForageModal
          onFinishForage={handleFinishForage}
          onClose={() => setShowForage(false)}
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
