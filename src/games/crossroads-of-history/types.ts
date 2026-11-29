export interface HistoryNote {
  title: string;
  fact: string;
}

export interface NodeJournalDelta {
  people?: string[];
  places?: string[];
}

export interface CrossroadsChoice {
  label: string;
  nextId: string;
}

export interface CrossroadsNode {
  id: string;
  dateline: string;
  title: string;
  location: string;
  paragraphs: string[];
  historyNote?: HistoryNote;
  journal?: NodeJournalDelta;
  choices: CrossroadsChoice[];
  endingId?: string;
}

export interface ScenarioEnding {
  id: string;
  title: string;
  subtitle: string;
}

export interface HistoryScenario {
  id: string;
  year: string;
  title: string;
  eraLabel: string;
  summary: string;
  emblem: 'quill' | 'train' | 'ferris';
  startNodeId: string;
  endings: ScenarioEnding[];
  nodes: Record<string, CrossroadsNode>;
}

export interface ScenarioRunSnapshot {
  nodeId: string;
  peopleMet: string[];
  placesVisited: string[];
  unlockedNotes: HistoryNote[];
  stepCount: number;
}

export interface ScenarioRun extends ScenarioRunSnapshot {
  scenarioId: string;
  history: ScenarioRunSnapshot[];
}

export interface CrossroadsStorageState {
  activeScenarioId: string | null;
  runsByScenarioId: Record<string, ScenarioRun>;
  unlockedEndingsByScenario: Record<string, string[]>;
}
