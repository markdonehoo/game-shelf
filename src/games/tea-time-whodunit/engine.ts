import rawCases from './data/cases.json';
import type {
  CategoryKey,
  CellMark,
  GridMarks,
  SimpleEntity,
  WhodunitCase,
  WhodunitDifficulty,
} from './types';

export const WHODUNIT_CASES: readonly WhodunitCase[] =
  rawCases as WhodunitCase[];

export interface DifficultyMeta {
  id: WhodunitDifficulty;
  label: string;
  gridLabel: string;
  subtitle: string;
  description: string;
  count: number;
}

export const DIFFICULTY_TIERS: readonly DifficultyMeta[] = [
  {
    id: 'warm-tea',
    label: 'Warm Tea',
    gridLabel: '3×3 Grid',
    subtitle: 'Quick 3-Minute Mysteries',
    description: '3 Suspects, 3 Locations, and 3 Objects — breezy, cozy deduction.',
    count: WHODUNIT_CASES.filter((c) => c.difficulty === 'warm-tea').length,
  },
  {
    id: 'afternoon-mystery',
    label: 'Afternoon Mystery',
    gridLabel: '4×4 Grid',
    subtitle: 'Classic Manor Whodunits',
    description: '4 Suspects, 4 Locations, and 4 Objects for a proper cuppa.',
    count: WHODUNIT_CASES.filter((c) => c.difficulty === 'afternoon-mystery').length,
  },
  {
    id: 'grand-manor',
    label: 'Grand Manor',
    gridLabel: '4×4 + Motive',
    subtitle: 'Master Sleuth Editions',
    description: '4 Suspects, 4 Locations, 4 Objects, and 4 Motives to untangle.',
    count: WHODUNIT_CASES.filter((c) => c.difficulty === 'grand-manor').length,
  },
];

export const CATEGORY_ORDER: readonly CategoryKey[] = [
  'suspect',
  'location',
  'object',
  'motive',
];

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  suspect: 'Suspects',
  location: 'Locations',
  object: 'Objects',
  motive: 'Motives',
};

export function getCaseById(id: string): WhodunitCase | undefined {
  return WHODUNIT_CASES.find((c) => c.id === id);
}

export function getCasesByDifficulty(
  difficulty: WhodunitDifficulty
): WhodunitCase[] {
  return WHODUNIT_CASES.filter((c) => c.difficulty === difficulty);
}

export function getCategoryItems(
  mystery: WhodunitCase,
  cat: CategoryKey
): SimpleEntity[] {
  switch (cat) {
    case 'suspect':
      return mystery.suspects;
    case 'location':
      return mystery.locations;
    case 'object':
      return mystery.objects;
    case 'motive':
      return mystery.motives ?? [];
  }
}

/**
 * Produces a canonical cell key regardless of (catA, catB) argument order.
 */
export function makeCellKey(
  catA: CategoryKey,
  idA: string,
  catB: CategoryKey,
  idB: string
): string {
  const rankA = CATEGORY_ORDER.indexOf(catA);
  const rankB = CATEGORY_ORDER.indexOf(catB);
  if (rankA <= rankB) {
    return `${catA}:${idA}|${catB}:${idB}`;
  }
  return `${catB}:${idB}|${catA}:${idA}`;
}

export function parseCellKey(
  key: string
): { catA: CategoryKey; idA: string; catB: CategoryKey; idB: string } | null {
  const [left, right] = key.split('|');
  if (!left || !right) return null;
  const [catA, idA] = left.split(':') as [CategoryKey, string];
  const [catB, idB] = right.split(':') as [CategoryKey, string];
  if (!catA || !idA || !catB || !idB) return null;
  return { catA, idA, catB, idB };
}

/**
 * Cycles a cell mark: empty -> 'no' (✗) -> 'yes' (✓) -> empty.
 * When cycling into 'yes' with autoCross enabled, automatically marks empty
 * siblings in the same subgrid row and column as 'no'.
 */
export function cycleCellMark(
  mystery: WhodunitCase,
  marks: GridMarks,
  rowCat: CategoryKey,
  rowId: string,
  colCat: CategoryKey,
  colId: string,
  autoCross: boolean
): GridMarks {
  const key = makeCellKey(rowCat, rowId, colCat, colId);
  const current = marks[key];
  const nextMarks: GridMarks = { ...marks };

  let nextVal: CellMark | undefined;
  if (!current) {
    nextVal = 'no';
  } else if (current === 'no') {
    nextVal = 'yes';
  } else {
    nextVal = undefined;
  }

  if (!nextVal) {
    delete nextMarks[key];
    return nextMarks;
  }

  nextMarks[key] = nextVal;

  if (nextVal === 'yes' && autoCross) {
    const rowItems = getCategoryItems(mystery, rowCat);
    const colItems = getCategoryItems(mystery, colCat);

    // Cross out other columns in this row (within this subgrid)
    for (const c of colItems) {
      if (c.id === colId) continue;
      const k = makeCellKey(rowCat, rowId, colCat, c.id);
      if (!nextMarks[k]) {
        nextMarks[k] = 'no';
      }
    }

    // Cross out other rows in this column (within this subgrid)
    for (const r of rowItems) {
      if (r.id === rowId) continue;
      const k = makeCellKey(rowCat, r.id, colCat, colId);
      if (!nextMarks[k]) {
        nextMarks[k] = 'no';
      }
    }
  }

  return nextMarks;
}

/**
 * Evaluates whether a specific (catA:idA, catB:idB) pair is true in the case solution.
 */
export function isTruePair(
  mystery: WhodunitCase,
  catA: CategoryKey,
  idA: string,
  catB: CategoryKey,
  idB: string
): boolean {
  const getField = (
    a: WhodunitCase['solution']['assignments'][number],
    cat: CategoryKey
  ): string | undefined => {
    if (cat === 'suspect') return a.suspectId;
    if (cat === 'location') return a.locationId;
    if (cat === 'object') return a.objectId;
    return a.motiveId;
  };

  return mystery.solution.assignments.some(
    (row) => getField(row, catA) === idA && getField(row, catB) === idB
  );
}

/**
 * Checks all player grid marks and returns keys of any marks that contradict the true solution.
 */
export function findGridMistakes(
  mystery: WhodunitCase,
  marks: GridMarks
): string[] {
  const mistakes: string[] = [];
  for (const [key, mark] of Object.entries(marks)) {
    const parsed = parseCellKey(key);
    if (!parsed) continue;
    const actual = isTruePair(
      mystery,
      parsed.catA,
      parsed.idA,
      parsed.catB,
      parsed.idB
    );
    if ((mark === 'yes' && !actual) || (mark === 'no' && actual)) {
      mistakes.push(key);
    }
  }
  return mistakes;
}

export interface DetectiveNudge {
  rowCat: CategoryKey;
  rowId: string;
  colCat: CategoryKey;
  colId: string;
  cellKey: string;
  message: string;
}

/**
 * Produces one gentle true deduction that hasn't yet been marked ✓ on the grid.
 */
export function getNextDetectiveNudge(
  mystery: WhodunitCase,
  marks: GridMarks
): DetectiveNudge | null {
  const byId = (cat: CategoryKey, id: string) =>
    getCategoryItems(mystery, cat).find((item) => item.id === id);

  const pairsToCheck: Array<{
    c1: CategoryKey;
    c2: CategoryKey;
    get1: (a: WhodunitCase['solution']['assignments'][number]) => string | undefined;
    get2: (a: WhodunitCase['solution']['assignments'][number]) => string | undefined;
    format: (n1: string, n2: string) => string;
  }> = [
    {
      c1: 'suspect',
      c2: 'location',
      get1: (a) => a.suspectId,
      get2: (a) => a.locationId,
      format: (s, l) => `${s} was definitely in the ${l}.`,
    },
    {
      c1: 'suspect',
      c2: 'object',
      get1: (a) => a.suspectId,
      get2: (a) => a.objectId,
      format: (s, o) => `${s} definitely carried the ${o}.`,
    },
    {
      c1: 'object',
      c2: 'location',
      get1: (a) => a.objectId,
      get2: (a) => a.locationId,
      format: (o, l) => `The ${o} was definitely in the ${l}.`,
    },
  ];

  if (mystery.motives && mystery.motives.length > 0) {
    pairsToCheck.push({
      c1: 'suspect',
      c2: 'motive',
      get1: (a) => a.suspectId,
      get2: (a) => a.motiveId,
      format: (s, m) => `${s}’s true motive was “${m}”.`,
    });
  }

  for (const spec of pairsToCheck) {
    for (const row of mystery.solution.assignments) {
      const id1 = spec.get1(row);
      const id2 = spec.get2(row);
      if (!id1 || !id2) continue;
      const cellKey = makeCellKey(spec.c1, id1, spec.c2, id2);
      if (marks[cellKey] !== 'yes') {
        const item1 = byId(spec.c1, id1);
        const item2 = byId(spec.c2, id2);
        if (!item1 || !item2) continue;
        return {
          rowCat: spec.c1,
          rowId: id1,
          colCat: spec.c2,
          colId: id2,
          cellKey,
          message: spec.format(item1.name, item2.name),
        };
      }
    }
  }

  return null;
}

/**
 * Returns the next unsolved case (optionally preferring the current difficulty tier).
 */
export function getNextUnsolvedCase(
  solvedIds: readonly string[],
  preferredDifficulty?: WhodunitDifficulty,
  excludeId?: string
): WhodunitCase | null {
  const solvedSet = new Set(solvedIds);

  if (preferredDifficulty) {
    const inTier = WHODUNIT_CASES.find(
      (c) =>
        c.difficulty === preferredDifficulty &&
        !solvedSet.has(c.id) &&
        c.id !== excludeId
    );
    if (inTier) return inTier;
  }

  const anyUnsolved = WHODUNIT_CASES.find(
    (c) => !solvedSet.has(c.id) && c.id !== excludeId
  );
  if (anyUnsolved) return anyUnsolved;

  return null;
}
