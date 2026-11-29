export type WhodunitDifficulty =
  | 'warm-tea'
  | 'afternoon-mystery'
  | 'grand-manor';

export type CategoryKey = 'suspect' | 'location' | 'object' | 'motive';

export interface SuspectItem {
  id: string;
  name: string;
  icon: string;
  bio: string;
}

export interface SimpleEntity {
  id: string;
  name: string;
  icon: string;
}

export interface SuspectAssignment {
  suspectId: string;
  locationId: string;
  objectId: string;
  motiveId?: string;
}

export interface CaseSolution {
  culpritId: string;
  locationId: string;
  objectId: string;
  motiveId?: string;
  assignments: SuspectAssignment[];
}

export interface WhodunitCase {
  id: string;
  caseNumber: number;
  title: string;
  difficulty: WhodunitDifficulty;
  settingBlurb: string;
  mischiefClue: string;
  suspects: SuspectItem[];
  locations: SimpleEntity[];
  objects: SimpleEntity[];
  motives?: SimpleEntity[];
  clues: string[];
  solution: CaseSolution;
  denouement: string;
}

export type CellMark = 'no' | 'yes';

export type GridMarks = Record<string, CellMark>;

export interface AccusationDraft {
  culpritId: string;
  locationId: string;
  objectId: string;
  motiveId: string;
}

export interface SavedCaseProgress {
  marks: GridMarks;
  checkedClues: number[];
  hintsUsed: number;
  updatedAt: number;
}

export interface WhodunitPersistedState {
  solvedCaseIds: string[];
  activeCaseId: string | null;
  autoCross: boolean;
  progressByCase: Record<string, SavedCaseProgress>;
}
