export type PostmarkMode = 'relaxed' | 'classic';

export type RoundKind = 'state' | 'park' | 'historic';

export type RoundPoolFilter = 'all' | 'states-only' | 'landmarks-only';

export type UsRegion = 'Northeast' | 'Midwest' | 'South' | 'West';

export interface UsStateGeometry {
  code: string;
  name: string;
  region: UsRegion;
  lat: number;
  lon: number;
  cx: number;
  cy: number;
  d: string;
}

export interface PostmarkClueEntry {
  id: string;
  stateCode: string;
  stateName: string;
  subject: string;
  kind: RoundKind;
  clues: [string, string, string];
  funFact: string;
}

export interface CompassHint {
  guessedCode: string;
  guessedName: string;
  direction:
    | 'North'
    | 'Northeast'
    | 'East'
    | 'Southeast'
    | 'South'
    | 'Southwest'
    | 'West'
    | 'Northwest';
  bearingDeg: number; // 0 = up/North, clockwise
  message: string;
}

export interface PassportStamp {
  stateCode: string;
  stateName: string;
  stampedDate: string; // e.g. "NOV 29, 2026"
  stampedAt: number;
  timesSolved: number;
}

export interface PostmarkStats {
  classicCurrentStreak: number;
  classicBestStreak: number;
  totalRoundsSolved: number;
  firstTrySolves: number;
}

export interface PostmarkPersistedState {
  mode: PostmarkMode;
  poolFilter: RoundPoolFilter;
  passport: Record<string, PassportStamp>; // keyed by 2-letter stateCode
  completedEntryIds: string[];
  stats: PostmarkStats;
}
