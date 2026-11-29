export type ConnectionsPackId =
  | 'us-history'
  | 'classic-lit'
  | 'wordplay'
  | 'mixed';

export type GroupDifficulty = 'yellow' | 'green' | 'blue' | 'purple';

export type ConnectionsMode = 'relaxed' | 'classic';

export interface ConnectionsGroup {
  difficulty: GroupDifficulty;
  category: string;
  words: string[]; // 4 uppercase words
}

export interface ConnectionsBoard {
  id: string;
  pack: ConnectionsPackId;
  number: number;
  title: string;
  groups: ConnectionsGroup[]; // 4 groups ordered yellow -> green -> blue -> purple
}

export interface ActiveHintState {
  difficulty: GroupDifficulty;
  stage: 'title' | 'pair';
  highlightedWords: string[]; // empty in 'title' stage, 2 words in 'pair' stage
}

export interface BoardProgress {
  boardId: string;
  tileOrder: string[]; // remaining unsolved words in display order
  solvedDifficulties: GroupDifficulty[]; // in order solved
  mistakesMade: number;
  guessHistory: string[][]; // sorted 4-word arrays already guessed
  guessTiers: GroupDifficulty[][]; // for end-of-game cozy summary squares
  status: 'playing' | 'won' | 'revealed';
  hint: ActiveHintState | null;
  hintsUsed: number;
}

export interface ConnectionsStorageState {
  activeBoardId: string;
  mode: ConnectionsMode;
  completedIds: string[];
  inProgressByBoardId: Record<string, BoardProgress>;
}

export const CLASSIC_MAX_MISTAKES = 4;

export const PACK_ORDER: ConnectionsPackId[] = [
  'us-history',
  'classic-lit',
  'wordplay',
  'mixed',
];

export const PACK_META: Record<
  ConnectionsPackId,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  'us-history': {
    label: 'US History',
    shortLabel: 'US History',
    description: 'Founding milestones, national landmarks, Americana, and presidential lore.',
  },
  'classic-lit': {
    label: 'Classic Literature & British Culture',
    shortLabel: 'Lit & British',
    description: 'Austen, Dickens, Shakespeare, afternoon tea, cozy mysteries, and storybook worlds.',
  },
  wordplay: {
    label: 'Everyday Wordplay',
    shortLabel: 'Wordplay',
    description: 'Clever fill-in-the-blanks, homophones, palindromes, and double meanings.',
  },
  mixed: {
    label: 'Mixed Grab Bag',
    shortLabel: 'Grab Bag',
    description: 'Cozy variety boards blending travel, cooking, music, nature, and games.',
  },
};

export const TIER_META: Record<
  GroupDifficulty,
  {
    label: string;
    hintLabel: string;
    bannerBg: string;
    bannerBorder: string;
    bannerText: string;
    pillBg: string;
    dotBg: string;
  }
> = {
  yellow: {
    label: 'Straightforward',
    hintLabel: 'Yellow · Straightforward',
    bannerBg: 'bg-[#F6DF8D]',
    bannerBorder: 'border-[#DFBE52]',
    bannerText: 'text-[#2B2413]',
    pillBg: 'bg-[#E8C85B]/60 text-[#2B2413]',
    dotBg: 'bg-[#E3B93B]',
  },
  green: {
    label: 'Moderate',
    hintLabel: 'Green · Moderate',
    bannerBg: 'bg-[#B9D8A8]',
    bannerBorder: 'border-[#8CB876]',
    bannerText: 'text-[#1E2E1A]',
    pillBg: 'bg-[#9DC689]/60 text-[#1E2E1A]',
    dotBg: 'bg-[#6EA358]',
  },
  blue: {
    label: 'Tricky',
    hintLabel: 'Blue · Tricky',
    bannerBg: 'bg-[#B5CFE8]',
    bannerBorder: 'border-[#82ACD4]',
    bannerText: 'text-[#192A3D]',
    pillBg: 'bg-[#94B9DC]/60 text-[#192A3D]',
    dotBg: 'bg-[#5689BD]',
  },
  purple: {
    label: 'Wordplay',
    hintLabel: 'Purple · Clever Wordplay',
    bannerBg: 'bg-[#D3BCE2]',
    bannerBorder: 'border-[#AE8BC7]',
    bannerText: 'text-[#2A1C35]',
    pillBg: 'bg-[#BC9CD1]/60 text-[#2A1C35]',
    dotBg: 'bg-[#8E5FB0]',
  },
};
