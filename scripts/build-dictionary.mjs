import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dictionaryEn from 'dictionary-en';
import nspell from 'nspell';
import { words as popularWordsApi } from 'popular-english-words';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'src', 'games', 'word-hive', 'data');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Curated blocklist of profanity, slurs, vulgarities, crude slang, abbreviations,
// and non-word tokens that should never appear in a cozy family-friendly word game.
const BLOCKLIST = new Set([
  'anal', 'anus', 'arse', 'arsehole', 'arses', 'asshole', 'assholes', 'bastard', 'bastards',
  'bitch', 'bitched', 'bitches', 'bitching', 'bitchy', 'blowjob', 'blowjobs', 'bollock',
  'bollocks', 'boner', 'boners', 'boob', 'boobie', 'boobies', 'boobs', 'bullshit', 'buttplug',
  'clit', 'clitoris', 'cock', 'cocks', 'cocksucker', 'coon', 'coons', 'crap', 'crapped',
  'crappy', 'craps', 'cunt', 'cunts', 'damn', 'damned', 'damning', 'dick', 'dickhead',
  'dicks', 'dildo', 'dildos', 'dyke', 'dykes', 'ejaculate', 'ejaculation', 'erection',
  'faggot', 'faggots', 'fags', 'fanny', 'fart', 'farted', 'farting', 'farts', 'fellate',
  'fellatio', 'fetish', 'fuck', 'fucked', 'fucker', 'fuckers', 'fucking', 'fucks', 'fudgepacker',
  'genital', 'genitalia', 'genitals', 'goddamn', 'goddamned', 'gook', 'gooks', 'grope',
  'handjob', 'hardon', 'hellhole', 'homo', 'homos', 'hooker', 'hookers', 'horny', 'incest',
  'jackass', 'jackoff', 'jerkoff', 'jizz', 'kike', 'kikes', 'labia', 'lustful', 'masturbate',
  'masturbation', 'milf', 'molester', 'molest', 'moron', 'morons', 'motherfucker', 'nazi',
  'nazis', 'nigger', 'niggers', 'nigga', 'niggas', 'nipple', 'nipples', 'nude', 'nudes',
  'orgasm', 'orgasms', 'orgy', 'orgies', 'paki', 'panties', 'pedophile', 'penis', 'penises',
  'pervert', 'piss', 'pissed', 'pisser', 'pisses', 'pissing', 'pimp', 'pimps', 'poop',
  'porn', 'porno', 'pornography', 'prick', 'pricks', 'prostitute', 'pubes', 'pubic', 'pussy',
  'pussies', 'queer', 'rape', 'raped', 'raper', 'rapes', 'raping', 'rapist', 'rectal',
  'rectum', 'retard', 'retarded', 'retards', 'rimjob', 'scrotum', 'semen', 'sexed', 'sexes',
  'sexist', 'sexual', 'sexy', 'shag', 'shagged', 'shagging', 'shit', 'shits', 'shitted',
  'shitter', 'shitting', 'shitty', 'skank', 'slut', 'sluts', 'slutty', 'smegma', 'snatch',
  'sodomize', 'sodomy', 'spastic', 'sperm', 'spic', 'spics', 'stripper', 'sucker', 'sucks',
  'suicide', 'suicidal', 'swastika', 'taint', 'testicle', 'testicles', 'tits', 'titties',
  'titty', 'turd', 'turds', 'twat', 'twats', 'urinate', 'urine', 'vagina', 'vaginal',
  'vaginas', 'vibrator', 'vulva', 'wank', 'wanker', 'wanking', 'wetback', 'whore', 'whores',
  'whoring', 'wigger',
  // Common web / tech / non-word abbreviations or weird tokens
  'http', 'https', 'html', 'xhtml', 'xmls', 'json', 'jpeg', 'mpeg', 'gzip', 'sudo', 'grep',
  'chmod', 'chown', 'wget', 'curl', 'argv', 'argc', 'bool', 'uint', 'char', 'enum', 'struct',
  'impl', 'async', 'await', 'const', 'func', 'proc', 'intl', 'mgmt', 'dept', 'govt', 'misc',
  'abbr', 'acad', 'acct', 'addr', 'admin', 'admins', 'aero', 'affil', 'agri', 'alco', 'alex',
  'alga', 'algo', 'amer', 'ammo', 'anat', 'anon', 'anth', 'anti', 'apts', 'arch', 'args',
  'assn', 'assoc', 'asst', 'astr', 'atty', 'auth', 'auto', 'autos', 'avgs', 'bldg', 'blvd',
  'bros', 'calc', 'caps', 'cert', 'chem', 'chpt', 'circ', 'clin', 'cmdr', 'cmds', 'coll',
  'colt', 'comm', 'comp', 'conf', 'cong', 'conn', 'cons', 'cont', 'conv', 'coop', 'corp',
  'corr', 'crim', 'ctrl', 'curr', 'demo', 'demos', 'dept', 'depts', 'desc', 'dest', 'devs',
  'diag', 'dict', 'diff', 'diffs', 'dirs', 'disc', 'dist', 'divs', 'docs', 'econ', 'edit',
  'educ', 'elec', 'elem', 'empl', 'ency', 'engl', 'engr', 'envi', 'envs', 'eqpt', 'equiv',
  'espn', 'estd', 'eval', 'exam', 'exams', 'excl', 'exec', 'execs', 'expt', 'exts', 'fabs',
  'faqs', 'feat', 'feds', 'figs', 'font', 'freq', 'fyi', 'gals', 'geog', 'geol', 'geom',
  'grad', 'grads', 'gram', 'hdTV', 'hdtv', 'hist', 'hosp', 'hrly', 'hwys', 'ibid', 'icon',
  'ieee', 'illus', 'incl', 'incr', 'info', 'init', 'inns', 'inst', 'intl', 'intro', 'intros',
  'isbn', 'issn', 'iter', 'jour', 'juni', 'kbps', 'kcal', 'kHz', 'khz', 'kilo', 'labs',
  'lang', 'langs', 'libs', 'limo', 'lims', 'ling', 'lite', 'lits', 'loco', 'logs', 'ltds',
  'magz', 'math', 'maxs', 'mbps', 'mech', 'meds', 'memo', 'memos', 'meth', 'mgmt', 'mgrs',
  'mHz', 'mhz', 'mics', 'mils', 'mins', 'misc', 'mkts', 'mmhg', 'mods', 'mono', 'mons',
  'morg', 'mort', 'moto', 'mrkt', 'msgs', 'mtgs', 'muni', 'musc', 'narc', 'natl', 'nato',
  'navs', 'neg', 'negs', 'nerd', 'netw', 'norm', 'nums', 'obj', 'objs', 'obsv', 'oecd',
  'offs', 'opec', 'opts', 'orgs', 'orig', 'orth', 'osha', 'para', 'pars', 'path', 'pdfs',
  'peds', 'perf', 'perm', 'pers', 'phar', 'phil', 'phot', 'phys', 'pics', 'pkgs', 'pkts',
  'pkwy', 'plbg', 'plcy', 'pols', 'poly', 'pops', 'port', 'poss', 'ppms', 'prac', 'pref',
  'prep', 'pres', 'prev', 'prim', 'prob', 'proc', 'prod', 'prof', 'profs', 'prog', 'progs',
  'proj', 'prom', 'prop', 'pros', 'prov', 'psyc', 'ptsd', 'pubs', 'quad', 'qual', 'quan',
  'ques', 'quot', 'rads', 'recd', 'recs', 'refs', 'regs', 'rels', 'reps', 'reqs', 'resp',
  'rest', 'revs', 'rmks', 'roms', 'rpms', 'rtes', 'sats', 'scis', 'secs', 'sect', 'segs',
  'semi', 'sens', 'seqs', 'serv', 'sess', 'sgts', 'sims', 'soc', 'socs', 'solr', 'spec',
  'specs', 'srvc', 'stat', 'stats', 'stds', 'steno', 'stns', 'subs', 'succ', 'suff', 'summ',
  'supt', 'surg', 'surv', 'svcs', 'syms', 'sync', 'sys', 'tabs', 'tech', 'techs', 'tele',
  'temp', 'temps', 'term', 'terr', 'text', 'theo', 'ther', 'thru', 'tixs', 'tmrw', 'todo',
  'trademarks', 'trad', 'tran', 'trav', 'trig', 'trkg', 'trls', 'trns', 'tues', 'twit',
  'typos', 'univ', 'unlim', 'urls', 'usda', 'usps', 'ussr', 'util', 'vals', 'vars', 'vegs',
  'vers', 'vert', 'vets', 'vids', 'vips', 'vols', 'vows', 'wats', 'weds', 'wkly', 'wnds',
  'wpm', 'wtvr', 'wwws', 'xmas', 'xref', 'yall', 'yolo', 'zips',
  // Roman numerals
  'iiii', 'viii', 'xiii', 'xvii', 'xviii', 'xxii', 'xxiv', 'xxvi', 'xxvii', 'xxviii',
  'xxxv', 'xxxx', 'xliv', 'xlvi', 'xlix', 'lvii', 'lxii', 'lxiv', 'lxvi', 'lxxv', 'lxxx',
  'xciv', 'xcix', 'cxii', 'cxiv', 'cxvi', 'cxxv', 'cxxx', 'clii', 'cliv', 'clvi', 'clxv',
  'ccii', 'cciv', 'ccvi', 'ccxv', 'ccxx', 'cccl', 'cdii', 'cdiv', 'cdvi', 'cdxv', 'dcii',
  'dciv', 'dcvi', 'dcxv', 'dccc', 'mcii', 'mciv', 'mcvi', 'mcxv', 'mccv', 'mdii', 'mdiv',
  'mdvi', 'mdxv', 'mdcc', 'mmii', 'mmiv', 'mmvi', 'mmxv', 'mmxx',
]);

// Words we want to keep even if short-listed above (real everyday English words!)
const ALWAYS_KEEP_IF_VALID = new Set([
  'auto', 'autos', 'caps', 'colt', 'coop', 'demo', 'demos', 'disc', 'edit', 'exam', 'exams',
  'feat', 'font', 'grad', 'grads', 'gram', 'icon', 'inns', 'intro', 'kilo', 'labs', 'limo',
  'lite', 'logs', 'math', 'memo', 'memos', 'mono', 'nerd', 'norm', 'para', 'path', 'perm',
  'pics', 'poly', 'pops', 'port', 'prep', 'prim', 'prod', 'prof', 'prom', 'prop', 'pros',
  'pubs', 'quad', 'rest', 'semi', 'spec', 'stat', 'subs', 'sync', 'tabs', 'temp', 'temps',
  'term', 'text', 'todo', 'trad', 'trig', 'vets', 'vows', 'zips',
]);

for (const w of ALWAYS_KEEP_IF_VALID) {
  BLOCKLIST.delete(w);
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function uniqueLetterMask(word) {
  let mask = 0;
  for (let i = 0; i < word.length; i++) {
    mask |= 1 << (word.charCodeAt(i) - 97);
  }
  return mask;
}

function popcount(n) {
  let c = 0;
  let v = n;
  while (v) {
    v &= v - 1;
    c++;
  }
  return c;
}

function maskToLetters(mask) {
  const letters = [];
  for (let i = 0; i < 26; i++) {
    if (mask & (1 << i)) {
      letters.push(String.fromCharCode(97 + i));
    }
  }
  return letters;
}

function main() {
  console.log('Loading Hunspell US English dictionary...');
  const spell = nspell(dictionaryEn);

  console.log('Loading frequency-ranked English word list...');
  const allPopular = popularWordsApi.getMostPopular(45000);

  // Build clean common-word dictionary
  const wordRankMap = new Map();
  const cleanWords = [];

  for (let rank = 0; rank < allPopular.length; rank++) {
    const raw = allPopular[rank];
    if (typeof raw !== 'string') continue;
    const w = raw.toLowerCase();
    if (w.length < 4 || w.length > 15) continue;
    if (!/^[a-z]+$/.test(w)) continue;
    if (BLOCKLIST.has(w)) continue;

    // Must be recognized as a genuine lowercase US English word by Hunspell
    // (automatically eliminates proper nouns like "london", "monday", typos, brand names)
    if (!spell.correct(w)) continue;

    // Require at least one vowel or 'y'
    if (!/[aeiouy]/.test(w)) continue;

    // Exclude words with 3+ identical consecutive letters (rare/non-standard)
    if (/(.)\1\1/.test(w)) continue;

    if (!wordRankMap.has(w)) {
      wordRankMap.set(w, rank);
      cleanWords.push(w);
    }
  }

  cleanWords.sort();
  console.log(`Curated clean dictionary size: ${cleanWords.length} words`);

  // Precompute masks for all clean words
  // Only words with <= 7 unique letters can ever appear in a 7-letter honeycomb
  const maskBuckets = new Map(); // mask -> array of words
  const pangramMasks = new Map(); // 7-bit mask -> array of pangram words

  for (const w of cleanWords) {
    const m = uniqueLetterMask(w);
    const bits = popcount(m);
    if (bits <= 7) {
      let bucket = maskBuckets.get(m);
      if (!bucket) {
        bucket = [];
        maskBuckets.set(m, bucket);
      }
      bucket.push(w);
    }
    if (bits === 7) {
      let pList = pangramMasks.get(m);
      if (!pList) {
        pList = [];
        pangramMasks.set(m, pList);
      }
      pList.push(w);
    }
  }

  console.log(`Candidate 7-letter pangram masks: ${pangramMasks.size}`);

  // Evaluate candidate 7-letter puzzles:
  // - Exclude letter 's' (1 << 18) for classic Spelling Bee quality (no tedious plural bloat)
  // - Require 1 to 3 vowels (a,e,i,o,u)
  // - Require at least one VERY common pangram (rank < 15000) so players recognize it!
  // - Total valid words in [22, 46] (squarely inside the requested 20–50 range)
  const S_BIT = 1 << ('s'.charCodeAt(0) - 97);
  const candidates = [];

  for (const [mask, pangrams] of pangramMasks.entries()) {
    if (mask & S_BIT) continue;

    const letters = maskToLetters(mask);
    const vowelCount = letters.filter((ch) => VOWELS.has(ch)).length;
    if (vowelCount < 1 || vowelCount > 3) continue;

    // Check if there is at least one familiar pangram
    const bestPangramRank = Math.min(...pangrams.map((p) => wordRankMap.get(p) ?? 99999));
    if (bestPangramRank > 14000) continue;

    // Enumerate all non-empty submasks of this 7-letter mask (only 127 submasks!)
    const allSubmaskWords = [];
    for (let sub = mask; sub > 0; sub = (sub - 1) & mask) {
      const bucket = maskBuckets.get(sub);
      if (bucket) {
        for (const w of bucket) {
          allSubmaskWords.push(w);
        }
      }
    }

    if (allSubmaskWords.length < 22) continue;

    // Try each of the 7 letters as the required center letter; pick the best center for this mask
    let bestForMask = null;
    for (const center of letters) {
      const validWords = allSubmaskWords.filter((w) => w.includes(center));
      const count = validWords.length;
      if (count < 22 || count > 46) continue;

      // Score puzzle quality:
      // Prefer word count close to ~32, familiar pangrams, good mix of word lengths
      const avgRank =
        validWords.reduce((sum, w) => sum + (wordRankMap.get(w) ?? 20000), 0) / count;
      const countPenalty = Math.abs(count - 32) * 200;
      const qualityScore = avgRank + bestPangramRank * 0.4 + countPenalty;

      if (!bestForMask || qualityScore < bestForMask.qualityScore) {
        const outer = letters.filter((l) => l !== center);
        bestForMask = {
          center,
          outer,
          wordCount: count,
          pangramCount: pangrams.length,
          bestPangram: pangrams.reduce((a, b) =>
            (wordRankMap.get(a) ?? 99999) < (wordRankMap.get(b) ?? 99999) ? a : b
          ),
          qualityScore,
        };
      }
    }

    if (bestForMask) {
      candidates.push(bestForMask);
    }
  }

  candidates.sort((a, b) => a.qualityScore - b.qualityScore);
  console.log(`Qualified 7-letter puzzles (22–46 words, familiar pangram, no 's'): ${candidates.length}`);

  // Take the top 450 highest-quality puzzles, then deterministically interleave/shuffle
  // so Daily Puzzles vary smoothly in center letter & theme from day to day!
  const topPool = candidates.slice(0, 450);

  // Deterministic Mulberry32 shuffle
  let seed = 20261129;
  function rand() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  for (let i = topPool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [topPool[i], topPool[j]] = [topPool[j], topPool[i]];
  }

  // Format compact puzzle tuples: "cabcdef" (first char = center, next 6 = outer)
  const compactPuzzles = topPool.map((p) => `${p.center}${p.outer.join('')}`);

  // Write dictionary.json (all clean 4+ letter common words)
  const dictPath = path.join(OUT_DIR, 'dictionary.json');
  fs.writeFileSync(dictPath, JSON.stringify(cleanWords), 'utf8');

  // Write puzzles.json (verified 450 high-quality 7-letter hives)
  const puzzlesPath = path.join(OUT_DIR, 'puzzles.json');
  fs.writeFileSync(puzzlesPath, JSON.stringify(compactPuzzles), 'utf8');

  const dictSizeKB = (fs.statSync(dictPath).size / 1024).toFixed(1);
  const puzzlesSizeKB = (fs.statSync(puzzlesPath).size / 1024).toFixed(1);
  console.log(`Wrote ${dictPath} (${dictSizeKB} KB, ${cleanWords.length} words)`);
  console.log(`Wrote ${puzzlesPath} (${puzzlesSizeKB} KB, ${compactPuzzles.length} puzzles)`);

  console.log('\nSample 12 curated puzzles:');
  for (let i = 0; i < Math.min(12, topPool.length); i++) {
    const p = topPool[i];
    console.log(
      `  #${i + 1}: [${p.center.toUpperCase()}] + ${p.outer.join('').toUpperCase()} — ${p.wordCount} words, ${p.pangramCount} pangram(s) (e.g. "${p.bestPangram}")`
    );
  }
}

main();
