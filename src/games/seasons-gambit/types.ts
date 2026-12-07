export type SocialBackgroundId =
  | 'wealthy-heiress'
  | 'clever-companion'
  | 'witty-author'
  | 'poised-debutante';

export type HeartsDesireId = 'true-love' | 'family-honor' | 'uncover-truth';

export type StatKey = 'wit' | 'charm' | 'composure' | 'observation';

export type PlayerStats = Record<StatKey, number>;

export interface SocialBackgroundDef {
  id: SocialBackgroundId;
  title: string;
  subtitle: string;
  startingReputation: number;
  startingScandal: number;
  stats: PlayerStats;
  perkSummary: string;
}

export interface HeartsDesireDef {
  id: HeartsDesireId;
  title: string;
  description: string;
}

export interface CharacterSheet {
  name: string;
  background: SocialBackgroundId;
  desire: HeartsDesireId;
  stats: PlayerStats;
}

export type StorylineId =
  | 'lost-codicil'
  | 'masquerade-match'
  | 'whispered-scandal';

export type RoomId =
  | 'grand-foyer'
  | 'drawing-room'
  | 'oak-library'
  | 'sunlit-conservatory'
  | 'rose-garden'
  | 'grand-ballroom'
  | 'servants-corridor'
  | 'writing-parlor'
  | 'portrait-gallery'
  | 'village-post';

export type Direction =
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'up'
  | 'down'
  | 'in'
  | 'out';

export interface RoomDef {
  id: RoomId;
  name: string;
  subtitle: string;
  description: string;
  exits: Partial<Record<Direction, RoomId>>;
  /** Scenery nouns players might examine in this room (e.g. "chandelier", "harpsichord") */
  scenery: Record<string, string>;
}

export type ItemVisualKind =
  | 'letter'
  | 'book'
  | 'key'
  | 'seal'
  | 'spectacles'
  | 'music'
  | 'ink'
  | 'broadsheet'
  | 'receipt'
  | 'slug';

export interface StoryItemDef {
  id: string;
  name: string;
  aliases: string[];
  portable: boolean;
  visualKind: ItemVisualKind;
  description: string;
  readText?: string;
}

export type NpcAccessory =
  | 'fan'
  | 'tophat'
  | 'spectacles'
  | 'epaulettes'
  | 'keys'
  | 'quill';

export interface StoryNpcDef {
  id: string;
  name: string;
  shortName: string;
  role: string;
  aliases: string[];
  silhouetteColor: string;
  accessory: NpcAccessory;
  portraitNote: string;
}

export interface StorylineMetadata {
  id: StorylineId;
  title: string;
  subtitle: string;
  durationLabel: string;
  premise: string;
  startingRoom: RoomId;
}

export type RollTier = 'triumph' | 'mixed' | 'misstep';

export interface DiceRollOutcome {
  die1: number;
  die2: number;
  modifier: number;
  stat: StatKey;
  total: number;
  tier: RollTier;
  actionLabel: string;
}

export interface NarrativeEntry {
  id: string;
  command?: string;
  paragraphs: string[];
  diceRoll?: DiceRollOutcome;
  badge?: string;
  tone?: 'normal' | 'triumph' | 'mixed' | 'misstep' | 'epilogue';
}

export interface LetterOrClue {
  id: string;
  title: string;
  kind: 'letter' | 'clue' | 'rumor';
  source?: string;
  body: string;
}

export interface EndingUnlock {
  endingId: string;
  storylineId: StorylineId;
  title: string;
  tier: 'Radiant Triumph' | 'Clever Compromise' | 'Daring Intrigue';
  epilogue: string;
  unlockedAt: string;
}

export interface ActiveGameSession {
  storylineId: StorylineId;
  character: CharacterSheet;
  currentRoom: RoomId;
  turn: number;
  reputation: number;
  scandal: number;
  inventory: string[];
  roomItems: Record<RoomId, string[]>;
  npcLocations: Record<string, RoomId>;
  npcTrust: Record<string, number>;
  flags: Record<string, boolean>;
  collectedEntries: LetterOrClue[];
  log: NarrativeEntry[];
  lastRoll: DiceRollOutcome | null;
  completedEnding: EndingUnlock | null;
}

export interface ManualSaveSlot {
  slotIndex: 0 | 1 | 2;
  label: string;
  savedAt: string;
  session: ActiveGameSession;
}

export interface SeasonsGambitStorageState {
  activeSession: ActiveGameSession | null;
  saveSlots: [ManualSaveSlot | null, ManualSaveSlot | null, ManualSaveSlot | null];
  unlockedEndings: EndingUnlock[];
}

export type CanonicalVerb =
  | 'look'
  | 'go'
  | 'talk'
  | 'ask'
  | 'flatter'
  | 'tease'
  | 'persuade'
  | 'bluff'
  | 'eavesdrop'
  | 'take'
  | 'give'
  | 'read'
  | 'write'
  | 'dance'
  | 'use'
  | 'wait'
  | 'inventory'
  | 'help';

export type TokenHighlightKind =
  | 'verb'
  | 'entity'
  | 'direction'
  | 'connector'
  | 'unknown'
  | 'whitespace';

export interface HighlightSpan {
  text: string;
  kind: TokenHighlightKind;
}

export interface ParserContext {
  validDirections: Direction[];
  /** Multi-word or single-word lowercased phrases representing visible NPCs, items, inventory, and room scenery */
  recognizedPhrases: string[];
}

export interface ParsedCommand {
  raw: string;
  verb: CanonicalVerb | null;
  direction: Direction | null;
  targetText: string;
  secondaryTargetText: string;
  isReady: boolean;
  needsTarget: boolean;
}
