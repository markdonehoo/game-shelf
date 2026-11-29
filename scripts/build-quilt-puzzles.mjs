#!/usr/bin/env node
/**
 * Builds and strictly uniqueness-verifies 36 cozy Nonogram / Picross quilt squares:
 *  - 12 x 5x5 (Quick Stitch)
 *  - 12 x 8x8 (Afternoon Patch)
 *  - 12 x 10x10 (Grand Quilt)
 * Across 4 themes: Garden & Flowers, Tea & Kitchen, Vintage Quilts, US Landmarks.
 * Writes verified puzzles to src/games/quilt-grid/data/puzzles.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/quilt-grid/data/puzzles.json'
);

// Extract Nonogram clue runs from a boolean array
function computeLineClues(bits) {
  const runs = [];
  let run = 0;
  for (const b of bits) {
    if (b) run++;
    else if (run > 0) {
      runs.push(run);
      run = 0;
    }
  }
  if (run > 0) runs.push(run);
  return runs.length > 0 ? runs : [0];
}

// Generate all valid bit-row masks of length `n` matching `clues`
function generateLineOptions(n, clues) {
  if (clues.length === 1 && clues[0] === 0) return [0];
  const results = [];
  const k = clues.length;

  // Minimum space needed from index i onward
  const minSuffix = new Array(k + 1).fill(0);
  for (let i = k - 1; i >= 0; i--) {
    minSuffix[i] = clues[i] + (i < k - 1 ? 1 + minSuffix[i + 1] : 0);
  }

  function place(idx, start, mask) {
    if (idx === k) {
      results.push(mask);
      return;
    }
    const len = clues[idx];
    const maxStart = n - minSuffix[idx];
    for (let s = start; s <= maxStart; s++) {
      let nextMask = mask;
      for (let b = 0; b < len; b++) {
        nextMask |= 1 << (s + b);
      }
      place(idx + 1, s + len + 1, nextMask);
    }
  }

  place(0, 0, 0);
  return results;
}

/**
 * Exact Nonogram uniqueness counter (stops at `limit`, e.g., 2).
 * Uses iterative line-constraint propagation + MRV backtracking.
 * Also reports whether pure line logic solves it cleanly.
 */
function analyzeNonogram(size, rowClues, colClues, limit = 2) {
  const allRowOpts = rowClues.map((c) => generateLineOptions(size, c));
  const allColOpts = colClues.map((c) => generateLineOptions(size, c));

  // Represent board as two arrays of bitmasks per row:
  // mustOne[r] = bits known to be filled, mustZero[r] = bits known to be empty
  function propagate(rowOpts, colOpts) {
    const rOpts = rowOpts.map((arr) => arr);
    const cOpts = colOpts.map((arr) => arr);
    let changed = true;

    while (changed) {
      changed = false;

      // Determine forced cells from rows
      for (let r = 0; r < size; r++) {
        const opts = rOpts[r];
        if (opts.length === 0) return null;
        let forcedOne = (1 << size) - 1;
        let forcedZero = (1 << size) - 1;
        for (const m of opts) {
          forcedOne &= m;
          forcedZero &= ~m;
        }
        // Filter columns using forced row bits
        for (let c = 0; c < size; c++) {
          const isOne = (forcedOne >> c) & 1;
          const isZero = (forcedZero >> c) & 1;
          if (isOne || isZero) {
            const bit = 1 << r;
            const prev = cOpts[c];
            const filtered = prev.filter((cm) =>
              isOne ? (cm & bit) !== 0 : (cm & bit) === 0
            );
            if (filtered.length === 0) return null;
            if (filtered.length !== prev.length) {
              cOpts[c] = filtered;
              changed = true;
            }
          }
        }
      }

      // Determine forced cells from columns
      for (let c = 0; c < size; c++) {
        const opts = cOpts[c];
        if (opts.length === 0) return null;
        let forcedOne = (1 << size) - 1;
        let forcedZero = (1 << size) - 1;
        for (const m of opts) {
          forcedOne &= m;
          forcedZero &= ~m;
        }
        for (let r = 0; r < size; r++) {
          const isOne = (forcedOne >> r) & 1;
          const isZero = (forcedZero >> r) & 1;
          if (isOne || isZero) {
            const bit = 1 << c;
            const prev = rOpts[r];
            const filtered = prev.filter((rm) =>
              isOne ? (rm & bit) !== 0 : (rm & bit) === 0
            );
            if (filtered.length === 0) return null;
            if (filtered.length !== prev.length) {
              rOpts[r] = filtered;
              changed = true;
            }
          }
        }
      }
    }

    return { rOpts, cOpts };
  }

  const initial = propagate(allRowOpts, allColOpts);
  if (!initial) return { solutions: 0, lineSolvable: false, diffs: [] };

  const lineSolvable = initial.rOpts.every((o) => o.length === 1);
  const foundSolutions = [];

  function search(rOpts, cOpts) {
    if (foundSolutions.length >= limit) return;
    // Find row with minimum options > 1
    let bestRow = -1;
    let bestLen = Infinity;
    for (let r = 0; r < size; r++) {
      const len = rOpts[r].length;
      if (len > 1 && len < bestLen) {
        bestLen = len;
        bestRow = r;
      }
    }
    if (bestRow === -1) {
      foundSolutions.push(rOpts.map((o) => o[0]));
      return;
    }

    for (const candidate of rOpts[bestRow]) {
      const nextR = [...rOpts];
      nextR[bestRow] = [candidate];
      const res = propagate(nextR, cOpts);
      if (res) {
        search(res.rOpts, res.cOpts);
        if (foundSolutions.length >= limit) return;
      }
    }
  }

  search(initial.rOpts, initial.cOpts);

  const diffs = [];
  if (foundSolutions.length >= 2) {
    for (let r = 0; r < size; r++) {
      const xor = foundSolutions[0][r] ^ foundSolutions[1][r];
      for (let c = 0; c < size; c++) {
        if ((xor >> c) & 1) diffs.push(`(${r},${c})`);
      }
    }
  }

  return {
    solutions: foundSolutions.length,
    lineSolvable,
    diffs,
  };
}

// Helper to define a puzzle from colored ASCII art ('.' = empty, letters = palette colors)
function quilt(theme, title, caption, palette, rows) {
  return { theme, title, caption, palette, rows };
}

const RAW_PUZZLES = [
  // =========================================================================
  // THEME 1: GARDEN & FLOWERS (3x5, 3x8, 3x10)
  // =========================================================================
  quilt(
    'garden',
    'Tulip Bud',
    'A bright spring tulip stitched in warm crimson and meadow green.',
    { r: '#C85046', g: '#4F7A42', y: '#E5AE3C' },
    [
      'r.r.r',
      'rrrrr',
      '.ryr.',
      '..g..',
      '.ggg.',
    ]
  ),
  quilt(
    'garden',
    'Clover Leaf',
    'A lucky four-petal clover square from a sunny porch quilt.',
    { g: '#4F7A42', l: '#82AD6C', s: '#2E5936' },
    [
      '.g.g.',
      'gglgg',
      '.lsl.',
      'gg.gg',
      '..s..',
    ]
  ),
  quilt(
    'garden',
    'Honeybee',
    'A busy little bee humming over the lavender border.',
    { w: '#A8D1E6', y: '#EAB949', k: '#3A322A' },
    [
      '.w.w.',
      '.www.',
      'kykyk',
      'kykyk',
      '.kkk.',
    ]
  ),
  quilt(
    'garden',
    'Sunlit Daisy',
    'Crisp white petals radiating around a golden honey center.',
    { w: '#FFFDF8', y: '#E8B23A', g: '#4F7A42', b: '#87B5C9' },
    [
      '...ww...',
      '.w.ww.w.',
      'wwyyyyww',
      '.wyyyyw.',
      '.w.ww.w.',
      '...gg...',
      '.g.gg.g.',
      '..gggg..',
    ]
  ),
  quilt(
    'garden',
    'Watering Can',
    'A vintage tin watering can ready for the morning roses.',
    { t: '#3D7E7A', l: '#7DB5B0', s: '#D98A1C', w: '#8CC4DE' },
    [
      '...ttt..',
      '..t...t.',
      'w.ttttt.',
      'wwtlllt.',
      '.wtlllt.',
      '..ttttt.',
      '..ttttt.',
      '..sssss.',
    ]
  ),
  quilt(
    'garden',
    'Garden Butterfly',
    'A fluttering monarch motif bordered in warm cream.',
    { o: '#D97B38', y: '#F2C14E', k: '#3A322A', p: '#B56357' },
    [
      '.k....k.',
      'oo.kk.oo',
      'oyokkyyo',
      'oookkooo',
      '.ppkkpp.',
      '.p.kk.p.',
      'pp.kk.pp',
      '...kk...',
    ]
  ),
  quilt(
    'garden',
    'Blooming Rose',
    'A classic heirloom rose square stitched in berry and sage.',
    { r: '#BA4E5A', p: '#E397A0', g: '#4F7A42', d: '#355B2D' },
    [
      '...rrrr...',
      '..rppppr..',
      '.rprrrprr.',
      '.rprpprpr.',
      '..rrpprr..',
      '...rrrr...',
      '.gg.dd.gg.',
      'ggggddgggg',
      '.gg.dd.gg.',
      '....dd....',
    ]
  ),
  quilt(
    'garden',
    'Potted Sunflower',
    'Golden sunflower petals cheering up a terracotta windowsill pot.',
    { y: '#EAB93E', c: '#6B442A', g: '#4F7A42', t: '#B65A3A' },
    [
      '...yyyy...',
      '..yyccyy..',
      '.yyccccyy.',
      '.yyccccyy.',
      '..yyccyy..',
      '...yyyy...',
      '.gg.gg.gg.',
      '..tttttt..',
      '..tttttt..',
      '...tttt...',
    ]
  ),
  quilt(
    'garden',
    'Meadow Birdhouse',
    'A painted wooden birdhouse tucked beneath the apple tree.',
    { r: '#B65A3A', w: '#EAD7B7', t: '#4E7D78', k: '#3A322A', g: '#4F7A42' },
    [
      '....rr....',
      '...rrrr...',
      '..rrrrrr..',
      '.rrrrrrrr.',
      '..wwkkww..',
      '..wwkkww..',
      '..wwwwww..',
      '..tttttt..',
      '....gg....',
      '..gggggg..',
    ]
  ),

  // =========================================================================
  // THEME 2: TEA & KITCHEN (3x5, 3x8, 3x10)
  // =========================================================================
  quilt(
    'kitchen',
    'Teacup',
    'A steaming cup of afternoon Earl Grey on a warm saucer.',
    { b: '#3B6E8C', s: '#C9D9E2', c: '#D98A1C' },
    [
      '.s.s.',
      'bbbb.',
      'bbbbb',
      'bbbb.',
      'ccccc',
    ]
  ),
  quilt(
    'kitchen',
    'Strawberry',
    'A sweet summer berry picked fresh for jam.',
    { g: '#4F7A42', r: '#C85046', y: '#F4CE6A' },
    [
      '.ggg.',
      'rrrrr',
      'ryryr',
      '.rrr.',
      '..r..',
    ]
  ),
  quilt(
    'kitchen',
    'Slice of Pie',
    'A golden-crust slice of cherry pie fresh from the oven.',
    { c: '#D69F52', r: '#B94A3E', w: '#FFF5E1' },
    [
      '...c.',
      '..ccc',
      '.wrrr',
      'crrrr',
      'ccccc',
    ]
  ),
  quilt(
    'kitchen',
    'Cozy Teapot',
    'A plump blue-and-cream teapot wearing its finest sheen.',
    { b: '#3B6E8C', l: '#8AB4CC', g: '#D98A1C' },
    [
      '...gg...',
      '..bbbb..',
      'b.bllb.b',
      'bbblbbbb',
      '.bbbbbb.',
      '..bbbb..',
      '..bbbb..',
      '.gggggg.',
    ]
  ),
  quilt(
    'kitchen',
    'Warm Muffin',
    'A freshly baked blueberry muffin with a domed cinnamon top.',
    { c: '#C6854B', b: '#435888', p: '#D9A773', w: '#F5E4C8' },
    [
      '..cccc..',
      '.ccbbcc.',
      'cccbcccc',
      'cccccccc',
      '.pwpwpw.',
      '.pwpwpw.',
      '..pppp..',
      '..pppp..',
    ]
  ),
  quilt(
    'kitchen',
    'Orchard Apple',
    'A crisp autumn apple with a glossy highlight and green leaf.',
    { g: '#4F7A42', s: '#7A5033', r: '#C44B41', w: '#F5CFC7' },
    [
      '....sgg.',
      '...ss...',
      '.rrrrrr.',
      'rrwrrrrr',
      'rrwrrrrr',
      'rrrrrrrr',
      '.rrrrrr.',
      '..rrrr..',
    ]
  ),
  quilt(
    'kitchen',
    'Whistling Kettle',
    'A copper stovetop kettle singing softly for tea time.',
    { k: '#3A322A', c: '#C46D3B', l: '#E5A370', s: '#B8CBD6' },
    [
      '...kkkk...',
      '..k....k..',
      '.k.ssss.k.',
      '..cccccc..',
      'c.ccllcc.c',
      'ccccllcccc',
      '.cccccccc.',
      '.cccccccc.',
      '..cccccc..',
      '.kkkkkkkk.',
    ]
  ),
  quilt(
    'kitchen',
    'Layer Cake',
    'A celebratory tiered berry sponge cake with a glowing candle.',
    { y: '#F4BE52', r: '#C85046', w: '#FFF8EB', p: '#E6A4A8', b: '#8C5A32' },
    [
      '....yy....',
      '....rr....',
      '..wwwwww..',
      '..wppppw..',
      '.wwwwwwww.',
      '.wrrrrrrw.',
      '.wwwwwwww.',
      '.wppppppw.',
      '.wwwwwwww.',
      'bbbbbbbbbb',
    ]
  ),
  quilt(
    'kitchen',
    'Coffee Carafe',
    'A morning glass coffee pot keeping a fresh brew warm.',
    { k: '#3A322A', g: '#98B8C8', c: '#6B4226', a: '#D98A1C' },
    [
      '...kkkk...',
      '..kkkkkk..',
      '..gggggg..',
      '.g.gggg.k.',
      '.g.cccc.k.',
      '.gcccccck.',
      '..cccccc..',
      '..cccccc..',
      '..aaaaaa..',
      '.kkkkkkkk.',
    ]
  ),

  // =========================================================================
  // THEME 3: VINTAGE QUILTS (3x5, 3x8, 3x10)
  // =========================================================================
  quilt(
    'quilts',
    'Pinwheel',
    'A classic spinning pinwheel patch in indigo and buttercup.',
    { b: '#3B5B8A', y: '#E8B647', r: '#C45348' },
    [
      'bb.y.',
      'bbyy.',
      '..r..',
      '.yybb',
      '.y.bb',
    ]
  ),
  quilt(
    'quilts',
    'Heart Patch',
    'A hand-appliquéd crimson heart square for the center row.',
    { r: '#C85046', p: '#E89B94' },
    [
      '.r.r.',
      'rrprr',
      'rrrrr',
      '.rrr.',
      '..r..',
    ]
  ),
  quilt(
    'quilts',
    'Diamond Star',
    'A crisp four-point star diamond stitched in teal and gold.',
    { t: '#1E6B69', y: '#EAB949', c: '#C85046' },
    [
      '..t..',
      '.tyt.',
      'tycyt',
      '.tyt.',
      '..t..',
    ]
  ),
  quilt(
    'quilts',
    'Log Cabin',
    'Traditional hearth-centered log cabin strips in warm calico.',
    { r: '#C44D42', b: '#3B5B8A', y: '#E4B14C', g: '#4F7A42' },
    [
      'bbbbbbbb',
      'b......y',
      'b.gggg.y',
      'b.grrg.y',
      'b.grrg.y',
      'b.gggg.y',
      'b......y',
      'yyyyyyyy',
    ]
  ),
  quilt(
    'quilts',
    'Bowtie Block',
    'A charming heirloom bowtie square in plum and warm gold.',
    { p: '#6D3B56', y: '#E8B647', t: '#3D7E7A' },
    [
      'pp....tt',
      'ppp..ttt',
      'pppyyttt',
      '..pyyt..',
      '..tyyp..',
      'tttyyppp',
      'ttt..ppp',
      'tt....pp',
    ]
  ),
  quilt(
    'quilts',
    'Evening Star',
    'An eight-point prairie star stitched in navy and honey.',
    { n: '#243B55', y: '#EAB949', r: '#C85046' },
    [
      '...nn...',
      '.y.nn.y.',
      '..ynny..',
      'nnnrnnnn',
      'nnnnrnnn',
      '..ynny..',
      '.y.nn.y.',
      '...nn...',
    ]
  ),
  quilt(
    'quilts',
    'Ohio Star',
    'A treasured Midwestern quilt block in indigo, crimson, and cream.',
    { n: '#2C4975', r: '#C44D42', y: '#EAB949', t: '#2E6B53' },
    [
      '....nn....',
      '...nnnn...',
      '.rrnnnnrr.',
      '.rryyyyrr.',
      'nnnyttynnn',
      'nnnyttynnn',
      '.rryyyyrr.',
      '.rrnnnnrr.',
      '...nnnn...',
      '....nn....',
    ]
  ),
  quilt(
    'quilts',
    'Heirloom Heart',
    'A framed folk-art heart block surrounded by corner stitches.',
    { r: '#C44D42', p: '#E69B95', g: '#2E6B53', y: '#EAB949' },
    [
      'gg......gg',
      'g..rr.rr..',
      '..rrprprr.',
      '.rrrppprrr',
      '.rrrrrrrrr',
      '..rrrrrrr.',
      '...rrrrr..',
      '....rrr...',
      'g....r...g',
      'gg..yyy.gg',
    ]
  ),
  quilt(
    'quilts',
    'Cathedral Window',
    'Layered jewel-tone arches inspired by classic cathedral quilts.',
    { t: '#1E6B69', p: '#6D3B56', y: '#EAB949', r: '#C85046' },
    [
      '...tttt...',
      '..t.yy.t..',
      '.t.yyyy.t.',
      't.yyppyy.t',
      't.yprrpy.t',
      't.yprrpy.t',
      't.yyppyy.t',
      '.t.yyyy.t.',
      '..t.yy.t..',
      '...tttt...',
    ]
  ),

  // =========================================================================
  // THEME 4: US LANDMARKS & AMERICANA (3x5, 3x8, 3x10)
  // =========================================================================
  quilt(
    'americana',
    'Pine Tree',
    'A tall evergreen from Maine and the Pacific Northwest.',
    { g: '#2E6B53', l: '#699B6B', b: '#7C543A' },
    [
      '..g..',
      '.glg.',
      'gglgg',
      'ggggg',
      '..b..',
    ]
  ),
  quilt(
    'americana',
    'Old Glory',
    'A miniature folk-art flag waving on a bright summer day.',
    { n: '#243B55', r: '#C85046', w: '#F5EFE2', k: '#7C543A' },
    [
      'knrrr',
      'knwww',
      'krrrr',
      'k....',
      'k....',
    ]
  ),
  quilt(
    'americana',
    'Campfire',
    'A warm National Park campfire crackling under the pines.',
    { y: '#F4BE52', o: '#D97236', r: '#B94A3E', b: '#6E492F' },
    [
      '..y..',
      '.yoy.',
      '.oro.',
      'b.r.b',
      'bbbbb',
    ]
  ),
  quilt(
    'americana',
    'Liberty Bell',
    'Philadelphia\'s storied bronze bell hanging from its timber yoke.',
    { w: '#7C543A', b: '#B68443', l: '#DFB26A', k: '#3A322A' },
    [
      '.wwwwww.',
      '...bb...',
      '..bbbb..',
      '..bbkb..',
      '.bbbkb..',
      '.bbllbb.',
      'bbbbbbbb',
      '...kk...',
    ]
  ),
  quilt(
    'americana',
    'Cape Lighthouse',
    'A striped New England beacon guiding ships safely home.',
    { y: '#F4BE52', r: '#C85046', w: '#F7F3EB', b: '#3B6E8C' },
    [
      '...yy...',
      '..yyyy..',
      '...rr...',
      '..wwww..',
      '..rrrr..',
      '.wwwwww.',
      '.rrrrrr.',
      'bbbbbbbb',
    ]
  ),
  quilt(
    'americana',
    'Red Barn',
    'A classic countryside red barn with white trim and hayloft.',
    { r: '#B94A3E', w: '#FFFDF8', k: '#5A3A28', g: '#4F7A42' },
    [
      '...rr...',
      '..rrrr..',
      '.rrrrrr.',
      'rrwwwwwr',
      'rrwkkwwr',
      'rrwkkwwr',
      'rrrrrrrr',
      'gggggggg',
    ]
  ),
  quilt(
    'americana',
    'Washington Monument',
    'The marble obelisk rising proudly above the Reflecting Pool.',
    { s: '#D9D3C7', w: '#FFFDF8', g: '#4F7A42', b: '#4C82A8' },
    [
      '....ww....',
      '...wwww...',
      '...wssw...',
      '...wssw...',
      '...wssw...',
      '...wssw...',
      '..wwssww..',
      'ggwwsswwgg',
      '.bbbbbbbb.',
      'bbbbbbbbbb',
    ]
  ),
  quilt(
    'americana',
    'Golden Gate',
    'San Francisco\'s international-orange towers spanning the bay.',
    { r: '#C85046', o: '#DE7458', b: '#3B6E8C', s: '#7DB5CC' },
    [
      '..r....r..',
      '..r....r..',
      '.rrr..rrr.',
      '..r....r..',
      'r.rr..rr.r',
      'rrrrrrrrrr',
      '..r....r..',
      '..r....r..',
      'bbbsbbsbbb',
      'bbbbbbbbbb',
    ]
  ),
  quilt(
    'americana',
    'Capitol Dome',
    'The neoclassical dome overlooking Washington\'s National Mall.',
    { s: '#D6CFC2', w: '#FFFDF8', n: '#3B5B8A', g: '#4F7A42' },
    [
      '....ss....',
      '...wwww...',
      '..wwssww..',
      '..wwwwww..',
      '.wwnnnnww.',
      '.wwwwwwww.',
      'wwwwwwwwww',
      'w.w.ww.w.w',
      'wwwwwwwwww',
      'gggggggggg',
    ]
  ),
];

// Validate and test uniqueness of every single puzzle
let failed = 0;
const compiled = [];
const themeCounters = { garden: 0, kitchen: 0, quilts: 0, americana: 0 };

for (const raw of RAW_PUZZLES) {
  const size = raw.rows.length;
  if (![5, 8, 10].includes(size)) {
    throw new Error(`${raw.title}: invalid size ${size}`);
  }
  for (const row of raw.rows) {
    if (row.length !== size) {
      throw new Error(`${raw.title}: row length mismatch (${row.length} vs ${size})`);
    }
    for (const ch of row) {
      if (ch !== '.' && !raw.palette[ch]) {
        throw new Error(`${raw.title}: unknown palette key "${ch}"`);
      }
    }
  }

  const boolGrid = raw.rows.map((r) => r.split('').map((c) => c !== '.'));
  const rowClues = boolGrid.map((r) => computeLineClues(r));
  const colClues = Array.from({ length: size }, (_, c) =>
    computeLineClues(boolGrid.map((r) => r[c]))
  );

  const check = analyzeNonogram(size, rowClues, colClues, 2);
  if (check.solutions !== 1) {
    console.error(
      `[AMBIGUOUS] ${raw.theme} / ${raw.title} (${size}x${size}): ${check.solutions} solutions — differing cells: ${check.diffs.join(', ')}`
    );
    failed++;
    continue;
  }

  themeCounters[raw.theme]++;
  const num = themeCounters[raw.theme];
  compiled.push({
    id: `${raw.theme}-${String(num).padStart(2, '0')}`,
    theme: raw.theme,
    number: num,
    title: raw.title,
    caption: raw.caption,
    size,
    palette: raw.palette,
    colorGrid: raw.rows,
    rowClues,
    colClues,
    lineSolvable: check.lineSolvable,
  });
}

if (failed > 0) {
  console.error(`\n${failed} puzzle(s) failed uniqueness check!`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(compiled, null, 2) + '\n', 'utf8');
const lineSolvedCount = compiled.filter((p) => p.lineSolvable).length;
console.log(
  `Verified & wrote ${compiled.length} strictly unique Nonogram puzzles (${lineSolvedCount}/${compiled.length} pure line-solvable) to ${OUT_PATH}`
);
console.log('By theme:', themeCounters);
