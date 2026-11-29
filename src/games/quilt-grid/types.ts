export type QuiltThemeId = 'garden' | 'kitchen' | 'quilts' | 'americana';

export type QuiltSize = 5 | 8 | 10;

export type CellMark = 0 | 1 | 2; // 0 = empty, 1 = filled, 2 = marked X

export type QuiltTool = 'fill' | 'cross';

export interface QuiltPuzzle {
  id: string;
  theme: QuiltThemeId;
  number: number;
  title: string;
  caption: string;
  size: QuiltSize;
  palette: Record<string, string>;
  colorGrid: string[]; // size strings of length size ('.' = empty, letter = color key)
  rowClues: number[][];
  colClues: number[][];
  lineSolvable: boolean;
}

export interface QuiltBoardProgress {
  puzzleId: string;
  cells: CellMark[]; // length size * size
  isCompleted: boolean;
  hintsUsed: number;
}

export interface QuiltStorageState {
  activePuzzleId: string;
  completedIds: string[];
  inProgressById: Record<string, QuiltBoardProgress>;
  autoCrossLines: boolean;
}

export interface QuiltHintResult {
  row: number;
  col: number;
  action: 'fill' | 'cross' | 'fix';
  message: string;
}

export const THEME_ORDER: QuiltThemeId[] = [
  'garden',
  'kitchen',
  'quilts',
  'americana',
];

export const THEME_META: Record<
  QuiltThemeId,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  garden: {
    label: 'Garden & Flowers',
    shortLabel: 'Garden',
    description: 'Blooming tulips, sunlit daisies, honeybees, and backyard birdhouses.',
  },
  kitchen: {
    label: 'Tea & Kitchen',
    shortLabel: 'Tea & Kitchen',
    description: 'Steaming teacups, copper kettles, berry pies, and morning treats.',
  },
  quilts: {
    label: 'Vintage Quilts',
    shortLabel: 'Vintage Quilts',
    description: 'Heirloom pinwheels, log cabins, Ohio stars, and cathedral windows.',
  },
  americana: {
    label: 'US Landmarks',
    shortLabel: 'US Landmarks',
    description: 'Liberty Bell, Cape lighthouses, red barns, and iconic American sights.',
  },
};

export const SIZE_META: Record<
  QuiltSize,
  { label: string; badge: string }
> = {
  5: { label: 'Quick Stitch', badge: '5×5' },
  8: { label: 'Afternoon Patch', badge: '8×8' },
  10: { label: 'Grand Quilt', badge: '10×10' },
};
