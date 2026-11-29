import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import dictionaryEn from 'dictionary-en';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { words: popularWords } = require('popular-english-words');
const nspell = require('nspell');

// Load real English spell-checker dictionary
const spell = nspell(dictionaryEn);

// Curated whitelist of 100% real, friendly, zero-crosswordese 3-letter English words
const CLEAN_3 = new Set(
  (
    'ACE ACT ADD AGE AGO AID AIM AIR ALE ALL AND ANT ANY APE ARC ARE ARK ARM ART ASH ASK ATE AWE AXE ' +
    'BAD BAG BAN BAR BAT BAY BED BEE BEG BET BIB BID BIG BIN BIT BOA BOG BOW BOX BOY BUD BUG BUN BUS BUT BUY ' +
    'CAB CAN CAP CAR CAT CAW COB COD COG COO COP COT COW COY CRY CUB CUE CUP CUT ' +
    'DAB DAD DAM DAY DEN DEW DID DIG DIM DIN DIP DOC DOE DOG DON DOT DRY DUB DUE DUG DUO DYE ' +
    'EAR EAT EBB EEL EGG EGO ELK ELM EMU END ERA ERR EVE EWE EYE ' +
    'FAD FAN FAR FED FEE FEW FIB FIG FIN FIR FIT FIX FLU FLY FOE FOG FOR FOX FRY FUN FUR ' +
    'GAB GAL GAP GAS GEL GEM GET GIG GIN GOT GUM GUT GUY GYM ' +
    'HAD HAM HAS HAT HAY HEM HEN HER HEW HID HIM HIP HIS HIT HOB HOE HOG HOP HOT HOW HUB HUE HUG HUM HUT ' +
    'ICE ICY ILL IMP INK INN ION IRE IRK IVY ' +
    'JAB JAM JAR JAW JAY JET JIG JOB JOG JOT JOY JUG JUT ' +
    'KEG KEY KID KIN KIT LAB LAD LAG LAP LAW LAX LAY LEA LED LEE LEG LET LID LIE LIP LIT LOB LOG LOP LOT LOW LUG ' +
    'MAD MAN MAP MAR MAT MAY MEN MET MEW MID MIX MOB MOM MOP MOW MUD MUG MUM ' +
    'NAB NAG NAP NAY NET NEW NIB NIL NIP NOD NOR NOT NOW NUB NUT ' +
    'OAF OAK OAR OAT ODD ODE OFF OFT OHM OIL OLD ONE OPT ORB ORE OUR OUT OWE OWL OWN ' +
    'PAD PAL PAN PAR PAT PAW PAY PEA PEG PEN PEP PER PET PEW PIE PIG PIN PIP PIT PLY POD POP POT PRO PRY PUB PUG PUN PUP PUT ' +
    'RAG RAM RAN RAP RAT RAW RAY RED REF RIB RID RIG RIM RIP ROB ROD ROE ROT ROW RUB RUE RUG RUM RUN RUT RYE ' +
    'SAD SAG SAP SAT SAW SAX SAY SEA SEE SET SEW SHE SHY SIP SIR SIS SIT SIX SKI SKY SLY SOB SOD SON SOW SOY SPA SPY SUB SUE SUM SUN SUP ' +
    'TAB TAD TAG TAN TAP TAR TAX TEA TEN THE THY TIC TIE TIN TIP TOE TON TOO TOP TOT TOW TOY TRY TUB TUG TWO ' +
    'URN USE VAN VAT VET VEX VIA VIE VOW WAD WAG WAN WAS WAX WAY WEB WED WEE WET WHO WHY WIG WIN WIT WOE WOK WON WOO WOW WRY ' +
    'YAK YAM YAP YEA YES YET YEW YIN YIP YOU ZAG ZAP ZEN ZIG ZIP ZOO'
  ).split(' ')
);

// Top 22,000 common English words filtered strictly through real English dictionary (dictionary-en)
const COMMON_LIST = popularWords.getMostPopular(22000);
const BAN = new Set([
  'SEX', 'ASS', 'GOD', 'DIE', 'WAR', 'GUN', 'KILL', 'DEAD', 'HELL', 'DAMN',
  'DRUG', 'CRAP', 'PISS', 'FUCK', 'SHIT', 'NUDE', 'PORN', 'RAPE', 'NAZI',
  'SUCK', 'BUTT', 'COKE', 'METH', 'WEED', 'SLUT', 'WHORE', 'DICK', 'COCK',
  'AIDS', 'HIV', 'EXEC', 'TECH', 'INFO', 'HTTP', 'HTML', 'WIKI', 'CORP',
  'FAT', 'BOOB', 'ARSE', 'PIMP', 'BONG', 'DOPE', 'TITS', 'ANAL', 'ANUS',
  'LUST', 'RUDE', 'HATE', 'UGLY', 'NUDE', 'BARE', 'SEXY',
  'CENTRES', 'COLOURS', 'FLAVOUR', 'LABOUR', 'FAVOUR', 'HUMOUR',
]);

// Also include curated US History & Classic Lit/British Culture theme words
const EXTRA_THEME_WORDS = [
  'ALAMO', 'ADAMS', 'GRANT', 'UNION', 'EAGLE', 'TRAIL', 'TEXAS', 'MAINE',
  'STATE', 'CIVIL', 'NORTH', 'SOUTH', 'LIBERTY', 'PIONEER', 'CAPITOL',
  'HARVARD', 'LINCOLN', 'PATRIOT', 'FREEDOM', 'YANKEES', 'PILGRIM',
  'SCONE', 'MANOR', 'CROWN', 'TEACUP', 'AUSTEN', 'FROST', 'ABBEY',
  'DICKENS', 'LIBRARY', 'COTTAGE', 'TEAPOT', 'PARLOUR', 'MYSTERY',
  'NOVEL', 'POEMS', 'VERSE', 'STORY', 'FABLE', 'SONNET', 'TUDOR', 'THAMES',
  'ROYAL', 'DUKE', 'LORD', 'LADY', 'EARL', 'SHIRE', 'WALES', 'LONDON',
  'QUILT', 'HONEY', 'APPLE', 'CEDAR', 'MAPLE', 'ACORN', 'BERRY', 'CREAM',
  'LEMON', 'PEACH', 'PLUM', 'BREAD', 'TOAST', 'COCOA', 'CIDER', 'LATTE',
  'ORCHARD', 'LANTERN', 'COMPASS', 'JOURNAL', 'HARVEST', 'MEADOWS',
  'GARDENS', 'MORNING', 'RAINBOW', 'SUNRISE', 'BLANKET', 'HAMMOCK',
  'PICNICS', 'STROLLS', 'COOKIES', 'MUFFINS', 'BISCUIT', 'CHEDDAR',
];

const EXTRA_SET = new Set(EXTRA_THEME_WORDS);
const byLen = new Map();
function addWord(w) {
  const u = w.toUpperCase();
  if (!/^[A-Z]{3,7}$/.test(u)) return;
  if (BAN.has(u)) return;
  if (u.length === 3) {
    if (!CLEAN_3.has(u)) return;
  } else if (!EXTRA_SET.has(u)) {
    // Must be a genuine lowercase English dictionary word (eliminates acronyms, random surnames, typos)
    if (!spell.correct(u.toLowerCase())) return;
  }
  if (!byLen.has(u.length)) byLen.set(u.length, new Set());
  byLen.get(u.length).add(u);
}

for (const w of COMMON_LIST) addWord(w);
for (const w of EXTRA_THEME_WORDS) addWord(w);

const dictByLen = new Map();
for (const [len, set] of byLen.entries()) {
  dictByLen.set(len, [...set]);
}

// Clean 180°-symmetric 5x5 and 7x7 crossword masks (every slot length >= 3, 100% connected)
const MASKS_5 = [
  ['#....', '#....', '.....', '....#', '....#'],
  ['....#', '....#', '.....', '#....', '#....'],
  ['#...#', '.....', '.....', '.....', '#...#'],
  ['##...', '.....', '.....', '.....', '...##'],
  ['...##', '.....', '.....', '.....', '##...'],
];

const MASKS_7 = [
  ['#...###', '....###', '....###', '.......', '###....', '###....', '###...#'],
  ['###...#', '###....', '###....', '.......', '....###', '....###', '#...###'],
  ['....###', '....###', '....###', '.......', '###....', '###....', '###....'],
  ['###....', '###....', '###....', '.......', '....###', '....###', '....###'],
];

function extractSlots(mask) {
  const H = mask.length;
  const W = mask[0].length;
  const slots = [];
  // Across
  for (let r = 0; r < H; r++) {
    let c = 0;
    while (c < W) {
      if (mask[r][c] === '#') { c++; continue; }
      const start = c;
      while (c < W && mask[r][c] !== '#') c++;
      if (c - start >= 3) {
        const cells = [];
        for (let k = start; k < c; k++) cells.push([r, k]);
        slots.push({ dir: 'A', r, c: start, len: c - start, cells });
      }
    }
  }
  // Down
  for (let c = 0; c < W; c++) {
    let r = 0;
    while (r < H) {
      if (mask[r][c] === '#') { r++; continue; }
      const start = r;
      while (r < H && mask[r][c] !== '#') r++;
      if (r - start >= 3) {
        const cells = [];
        for (let k = start; k < r; k++) cells.push([k, c]);
        slots.push({ dir: 'D', r: start, c, len: r - start, cells });
      }
    }
  }
  return slots;
}

// Also allow trying row 1, 2, or 3 for 5x5 seeds and row 2 or 4 for 7x7 seeds
function solveGrid(mask, seedRowWord, seedIdx = 2, maxSteps = 40000, salt = 0) {
  const slots = extractSlots(mask);
  const grid = mask.map((row) => row.split('').map((ch) => (ch === '#' ? '#' : '')));

  // Place seed word in the specified Across OR Down slot matching its length
  const [seedDir, seedLine] = Array.isArray(seedIdx) ? seedIdx : ['A', seedIdx];
  const targetSlot = slots.find(
    (s) =>
      s.dir === seedDir &&
      (seedDir === 'A' ? s.r === seedLine : s.c === seedLine) &&
      s.len === seedRowWord.length
  );
  if (!targetSlot) return null;

  for (let i = 0; i < seedRowWord.length; i++) {
    const [r, c] = targetSlot.cells[i];
    grid[r][c] = seedRowWord[i];
  }

  const usedWords = new Set([seedRowWord]);
  const filledSlots = new Set([slots.indexOf(targetSlot)]);
  let steps = 0;

  function candidatesFor(slot) {
    const list = dictByLen.get(slot.len) || [];
    const out = [];
    outer: for (let i = 0; i < list.length; i++) {
      const w = list[i];
      if (usedWords.has(w)) continue;
      for (let k = 0; k < slot.len; k++) {
        const [r, c] = slot.cells[k];
        const ch = grid[r][c];
        if (ch && ch !== w[k]) continue outer;
      }
      out.push(w);
    }
    return out;
  }

  function backtrack() {
    if (++steps > maxSteps) return false;
    if (filledSlots.size === slots.length) return true;

    let bestIdx = -1;
    let bestCands = null;
    for (let i = 0; i < slots.length; i++) {
      if (filledSlots.has(i)) continue;
      const cands = candidatesFor(slots[i]);
      if (cands.length === 0) return false;
      if (!bestCands || cands.length < bestCands.length) {
        bestCands = cands;
        bestIdx = i;
        if (cands.length === 1) break;
      }
    }

    const slot = slots[bestIdx];
    // Deterministic offset by salt so different puzzles get diverse everyday words
    const len = bestCands.length;
    const startOffset = len > 1 ? (salt * 7 + bestIdx * 13) % Math.min(len, 60) : 0;
    const tries = Math.min(len, 120);

    for (let t = 0; t < tries; t++) {
      const w = bestCands[(startOffset + t) % len];
      const saved = [];
      for (let k = 0; k < slot.len; k++) {
        const [r, c] = slot.cells[k];
        saved.push(grid[r][c]);
        grid[r][c] = w[k];
      }
      usedWords.add(w);
      filledSlots.add(bestIdx);

      if (backtrack()) return true;

      filledSlots.delete(bestIdx);
      usedWords.delete(w);
      for (let k = 0; k < slot.len; k++) {
        const [r, c] = slot.cells[k];
        grid[r][c] = saved[k];
      }
    }
    return false;
  }

  if (!backtrack()) return null;
  return grid.map((row) => row.join(''));
}

const PUZZLE_SPECS = [
  // 12 US History (8 x 5x5 Quick Cup, 4 x 7x7 Afternoon)
  { id: 'us-01', theme: 'us-history', size: 5, title: 'Founding Letters', seed: 'ADAMS', maskIdx: 0 },
  { id: 'us-02', theme: 'us-history', size: 5, title: 'Soaring Emblem', seed: 'EAGLE', maskIdx: 1 },
  { id: 'us-03', theme: 'us-history', size: 5, title: 'United States', seed: 'UNION', maskIdx: 2 },
  { id: 'us-04', theme: 'us-history', size: 5, title: 'Westward Ho', seed: 'TRAIL', maskIdx: 3 },
  { id: 'us-05', theme: 'us-history', size: 5, title: 'Lone Star', seed: 'TEXAS', maskIdx: 0 },
  { id: 'us-06', theme: 'us-history', size: 5, title: 'Pine Tree Coast', seed: 'MAINE', maskIdx: 1 },
  { id: 'us-07', theme: 'us-history', size: 5, title: 'San Antonio Fort', seed: 'ALAMO', maskIdx: 2 },
  { id: 'us-08', theme: 'us-history', size: 5, title: 'Eighteenth President', seed: 'GRANT', maskIdx: 3 },
  { id: 'us-09', theme: 'us-history', size: 7, title: 'Bell of Philadelphia', seed: 'LIBERTY', maskIdx: 0 },
  { id: 'us-10', theme: 'us-history', size: 7, title: 'Revolutionary Spirit', seed: 'PATRIOT', maskIdx: 1 },
  { id: 'us-11', theme: 'us-history', size: 7, title: 'Dome on the Hill', seed: 'CAPITOL', maskIdx: 2 },
  { id: 'us-12', theme: 'us-history', size: 7, title: 'American Ideal', seed: 'FREEDOM', maskIdx: 3 },

  // 12 Classic Literature & British Culture (8 x 5x5, 4 x 7x7)
  { id: 'lit-01', theme: 'classic-lit', size: 5, title: 'Afternoon Pastry', seed: 'SCONE', maskIdx: 0 },
  { id: 'lit-02', theme: 'classic-lit', size: 5, title: 'Country Estate', seed: 'MANOR', maskIdx: 1 },
  { id: 'lit-03', theme: 'classic-lit', size: 5, title: 'Royal Jewels', seed: 'CROWN', maskIdx: 2 },
  { id: 'lit-04', theme: 'classic-lit', size: 5, title: 'Page Turner', seed: 'NOVEL', maskIdx: 3 },
  { id: 'lit-05', theme: 'classic-lit', size: 5, title: 'New England Poet', seed: 'FROST', maskIdx: 0 },
  { id: 'lit-06', theme: 'classic-lit', size: 5, title: 'Historic Cloisters', seed: 'ABBEY', maskIdx: 1 },
  { id: 'lit-07', theme: 'classic-lit', size: 5, title: 'Poetic Lines', seed: 'VERSE', maskIdx: 2 },
  { id: 'lit-08', theme: 'classic-lit', size: 5, title: 'Moral Tale', seed: 'FABLE', maskIdx: 3 },
  { id: 'lit-09', theme: 'classic-lit', size: 7, title: 'Victorian Novelist', seed: 'DICKENS', maskIdx: 0 },
  { id: 'lit-10', theme: 'classic-lit', size: 7, title: 'Quiet Stacks', seed: 'LIBRARY', maskIdx: 1 },
  { id: 'lit-11', theme: 'classic-lit', size: 7, title: 'Thatched Roof', seed: 'COTTAGE', maskIdx: 2 },
  { id: 'lit-12', theme: 'classic-lit', size: 7, title: 'Just One More Page', seed: 'CHAPTER', maskIdx: 3 },

  // 12 Everyday Wordplay (8 x 5x5, 4 x 7x7)
  { id: 'ev-01', theme: 'everyday', size: 5, title: 'Golden Nectar', seed: 'HONEY', maskIdx: 0 },
  { id: 'ev-02', theme: 'everyday', size: 5, title: 'Orchard Crunch', seed: 'APPLE', maskIdx: 1 },
  { id: 'ev-03', theme: 'everyday', size: 5, title: 'Autumn Syrup', seed: 'MAPLE', maskIdx: 2 },
  { id: 'ev-04', theme: 'everyday', size: 5, title: 'Warm Bread', seed: 'BREAD', maskIdx: 0 },
  { id: 'ev-05', theme: 'everyday', size: 5, title: 'Breakfast Slice', seed: 'TOAST', maskIdx: 1 },
  { id: 'ev-06', theme: 'everyday', size: 5, title: 'Citrus Zest', seed: 'LEMON', maskIdx: 2 },
  { id: 'ev-07', theme: 'everyday', size: 5, title: 'Coastal Breeze', seed: 'OCEAN', maskIdx: 3 },
  { id: 'ev-08', theme: 'everyday', size: 5, title: 'Morning Cream', seed: 'CREAM', maskIdx: 4 },
  { id: 'ev-09', theme: 'everyday', size: 7, title: 'Apple Picking', seed: 'ORCHARD', maskIdx: 0 },
  { id: 'ev-10', theme: 'everyday', size: 7, title: 'Porch Glow', seed: 'LANTERN', maskIdx: 1 },
  { id: 'ev-11', theme: 'everyday', size: 7, title: 'True North', seed: 'COMPASS', maskIdx: 2 },
  { id: 'ev-12', theme: 'everyday', size: 7, title: 'Morning Sky', seed: 'SUNRISE', maskIdx: 0 },
];

const solvedPuzzles = [];
const allWordsUsed = new Set();

const failed = [];
for (let pIdx = 0; pIdx < PUZZLE_SPECS.length; pIdx++) {
  const spec = PUZZLE_SPECS[pIdx];
  const masks = spec.size === 5 ? MASKS_5 : MASKS_7;
  const seedTargets =
    spec.size === 5
      ? [['A', 2], ['D', 2], ['A', 1], ['A', 3]]
      : [['A', 3], ['D', 3]];
  let rows = null;
  outerTry: for (let mTry = 0; mTry < masks.length; mTry++) {
    const mask = masks[(spec.maskIdx + mTry) % masks.length];
    for (const st of seedTargets) {
      rows = solveGrid(mask, spec.seed, st, 25000, pIdx + 1);
      if (rows) break outerTry;
    }
  }
  if (!rows) {
    failed.push(`${spec.id}:${spec.seed}`);
    continue;
  }
  const slots = extractSlots(rows);
  for (const s of slots) {
    const w = s.cells.map(([r, c]) => rows[r][c]).join('');
    allWordsUsed.add(w);
  }
  solvedPuzzles.push({ ...spec, rows });
}

if (failed.length > 0) {
  console.error('❌ Failed:', failed);
  process.exit(1);
}

const outRaw = path.resolve(__dirname, 'solved-grids-temp.json');
fs.writeFileSync(outRaw, JSON.stringify({ solvedPuzzles, words: [...allWordsUsed].sort() }, null, 2));
console.log(`✅ Solved all ${solvedPuzzles.length} puzzles! Unique words used: ${allWordsUsed.size}`);
