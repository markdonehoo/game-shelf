export type EstateTraitKey = 'wit' | 'charm' | 'curiosity';

export type EstateTraits = Record<EstateTraitKey, number>;

export type EstateFlagKey =
  | 'befriendedDowager'
  | 'foundMissingLetter'
  | 'dancedMysteriousGuest'
  | 'encouragedNovelist'
  | 'walkedWithCaptain'
  | 'solvedDeedMystery';

export type EstateEndingId =
  | 'grand-romance'
  | 'estate-heir'
  | 'scandalous-novelist'
  | 'lifelong-friendship'
  | 'amateur-detective'
  | 'retreat-to-bath';

export interface StoryChoiceEffects {
  traits?: Partial<EstateTraits>;
  flags?: Partial<Record<EstateFlagKey, boolean>>;
  journal?: string;
}

export interface StoryChoice {
  label: string;
  nextId: string;
  requiresFlag?: EstateFlagKey;
  effects?: StoryChoiceEffects;
}

export interface StoryNode {
  id: string;
  act: 1 | 2 | 3 | 4;
  actTitle: string;
  chapter: string;
  location: string;
  paragraphs: string[];
  choices: StoryChoice[];
  endingId?: EstateEndingId;
}

export interface EndingDefinition {
  id: EstateEndingId;
  title: string;
  subtitle: string;
  hint: string;
  emblem: 'heart' | 'crown' | 'quill' | 'teacup' | 'magnifier' | 'book';
}

export interface FlagMeta {
  label: string;
  memory: string;
}

export interface StoryDataset {
  startNodeId: string;
  endings: EndingDefinition[];
  flagsMeta: Record<EstateFlagKey, FlagMeta>;
  nodes: Record<string, StoryNode>;
}

export interface RunSnapshot {
  nodeId: string;
  traits: EstateTraits;
  flags: Partial<Record<EstateFlagKey, boolean>>;
  journalNotes: string[];
  scenesRead: number;
}

export interface ActiveEstateRun extends RunSnapshot {
  history: RunSnapshot[];
}

export interface CountryEstateStorageState {
  currentRun: ActiveEstateRun;
  unlockedEndings: EstateEndingId[];
  runsCompleted: number;
}

export const TRAIT_META: Record<
  EstateTraitKey,
  { label: string; desc: string }
> = {
  wit: { label: 'Wit', desc: 'Sparkling repartee & playful irony' },
  charm: { label: 'Charm', desc: 'Warmth, grace & kindness' },
  curiosity: { label: 'Curiosity', desc: 'Keen observation & sleuthing' },
};

export const ACT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Friday Arrival',
  2: 'Saturday Morning',
  3: 'Saturday Ball',
  4: 'Sunday Farewell',
};
