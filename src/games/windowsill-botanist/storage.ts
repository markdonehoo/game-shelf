import type { GameCardMeta } from '../../types/game';
import { ALL_SPECIES, plantNewSeed } from './engine';
import type { BotanistStorageState, PottedPlant } from './types';

const STORAGE_KEY = 'game-shelf:windowsill-botanist:v2';

function normalizePlant(raw: Partial<PottedPlant> | null): PottedPlant | null {
  if (!raw || !raw.speciesId || !raw.variant) return null;
  return {
    id: raw.id ?? `plant-${Date.now()}`,
    speciesId: raw.speciesId,
    variant: raw.variant,
    growth: typeof raw.growth === 'number' ? raw.growth : 8,
    stage: raw.stage ?? 'seedling',
    moisture: raw.moisture ?? 'dry',
    mistedToday: Boolean(raw.mistedToday),
    turnedToday: Boolean(raw.turnedToday),
    musicToday: Boolean(raw.musicToday),
    leafTask: raw.leafTask ?? null,
    harmonyPoints: Number(raw.harmonyPoints) || 0,
    daysGrown: Number(raw.daysGrown) || 0,
    hybridSeedHarvested: Boolean(raw.hybridSeedHarvested),
    plantedAt: Number(raw.plantedAt) || Date.now(),
    careActions: Number(raw.careActions) || 0,
  };
}

function createDefaultState(): BotanistStorageState {
  return {
    sunDay: 1,
    pots: [plantNewSeed('lavender'), plantNewSeed('rose'), null, null],
    selectedPotIndex: 0,
    backdrop: 'morning-sun',
    rareSeeds: [],
    discoveredRecipes: {},
    sketchbook: [],
  };
}

export function loadBotanistState(): BotanistStorageState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem('game-shelf:windowsill-botanist:v1');
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<BotanistStorageState>;

    const pots =
      Array.isArray(parsed.pots) && parsed.pots.length === 4
        ? parsed.pots.map((p) => normalizePlant(p))
        : createDefaultState().pots;

    const validBackdrops = [
      'morning-sun',
      'gentle-rain',
      'golden-hour',
      'starry-night',
    ];
    const backdrop =
      typeof parsed.backdrop === 'string' &&
      validBackdrops.includes(parsed.backdrop)
        ? (parsed.backdrop as BotanistStorageState['backdrop'])
        : 'morning-sun';

    return {
      sunDay: Math.max(1, Number(parsed.sunDay) || 1),
      pots,
      selectedPotIndex:
        typeof parsed.selectedPotIndex === 'number'
          ? Math.max(0, Math.min(3, parsed.selectedPotIndex))
          : 0,
      backdrop,
      rareSeeds: Array.isArray(parsed.rareSeeds) ? parsed.rareSeeds : [],
      discoveredRecipes:
        parsed.discoveredRecipes && typeof parsed.discoveredRecipes === 'object'
          ? parsed.discoveredRecipes
          : {},
      sketchbook: Array.isArray(parsed.sketchbook)
        ? parsed.sketchbook.map((s) => ({
            ...s,
            stars: s.stars ?? 2,
            daysGrown: s.daysGrown ?? 3,
          }))
        : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveBotanistState(state: BotanistStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getBotanistCardMeta(): GameCardMeta | null {
  try {
    const state = loadBotanistState();
    const bloomingCount = state.pots.filter((p) => p?.stage === 'bloom').length;
    const uniqueSpecies = new Set(state.sketchbook.map((s) => s.speciesId)).size;

    if (state.sunDay <= 1 && state.sketchbook.length === 0 && bloomingCount === 0) {
      return null;
    }

    return {
      primary:
        bloomingCount > 0
          ? `Sun Day ${state.sunDay} · ${bloomingCount} in Full Bloom`
          : `Sun Day ${state.sunDay} · ${state.pots.filter(Boolean).length}/4 pots growing`,
      secondary: `${uniqueSpecies}/${ALL_SPECIES.length} species in Sketchbook${
        state.rareSeeds.length > 0 ? ` · ${state.rareSeeds.length} Hybrid Seed` : ''
      }`,
    };
  } catch {
    return null;
  }
}
