export type StoryGenre =
  | 'Historical'
  | 'Family Comedy'
  | 'Mystery'
  | 'Whimsical'
  | 'Travel'
  | 'Cozy Adventure';

export interface StoryPrompt {
  id: string;
  title: string;
  genre: StoryGenre;
  openingLine: string;
}

export type TurnCountOption = 6 | 8 | 10;

export interface StoryLine {
  id: string;
  text: string;
  author: string;
  isOpening?: boolean;
}

export type StoryPhase = 'setup' | 'curtain' | 'writing' | 'unfolding';

export interface ActiveStorySession {
  id: string;
  title: string;
  genre?: StoryGenre;
  totalTurns: TurnCountOption;
  players: string[];
  lines: StoryLine[]; // lines[0] is the opening line; player turns add lines[1..totalTurns]
  currentTurn: number; // 1..totalTurns while in progress
  savedStoryId: string | null; // set once saved to Storybook
  createdAt: number;
}

export interface SavedStory {
  id: string;
  title: string;
  genre?: StoryGenre;
  players: string[];
  lines: StoryLine[];
  savedAt: number;
  dateLabel: string;
}

export interface FoldingStoryPersistedState {
  defaultTurns: TurnCountOption;
  defaultPlayers: string[];
  inProgress: ActiveStorySession | null;
  savedStories: SavedStory[];
}
