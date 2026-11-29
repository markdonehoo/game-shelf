export type ChronoMode = 'relaxed' | 'classic';

export type HistoryEraId =
  | 'all'
  | 'colonial-founding'
  | 'westward-industrial'
  | 'early-modern'
  | 'postwar-space'
  | 'modern-era';

export type SpecificEraId = Exclude<HistoryEraId, 'all'>;

export type EventCategory =
  | 'Politics'
  | 'Invention'
  | 'Pop Culture'
  | 'National Parks'
  | 'Literature'
  | 'Everyday Life'
  | 'Science & Space'
  | 'Landmark';

export interface HistoryEvent {
  id: string;
  title: string;
  year: number;
  era: SpecificEraId;
  category: EventCategory;
  funFact: string;
}

export type PlacedStatus = 'starter' | 'correct' | 'snapped';

export interface PlacedEvent extends HistoryEvent {
  placedStatus: PlacedStatus;
  placedBy?: string;
}

export interface PlacementOutcome {
  event: HistoryEvent;
  chosenIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  placedBy?: string;
  explanation: string;
}

export interface ChronoStats {
  bestClassicTimeline: number;
  bestClassicStreak: number;
  bestRelaxedTimeline: number;
  totalEventsPlaced: number;
  totalCorrect: number;
  runsCompleted: number;
}

export interface ChronoPersistedState {
  mode: ChronoMode;
  era: HistoryEraId;
  coopEnabled: boolean;
  players: string[];
  stats: ChronoStats;
}
