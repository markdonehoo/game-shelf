import nounsJson from './data/nouns.json';
import type {
  ActiveTripRound,
  EvaluationOutcome,
  PackingRule,
  RuleCategoryFilter,
  TaggedNoun,
} from './types';

export const TAGGED_NOUNS: TaggedNoun[] = nounsJson as TaggedNoun[];

const NOUN_MAP = new Map<string, TaggedNoun>();
for (const entry of TAGGED_NOUNS) {
  NOUN_MAP.set(entry.word, entry);
}

const IRREGULAR_NOUN_ALIASES: Record<string, string> = {
  mice: 'mouse',
  geese: 'goose',
  wolves: 'wolf',
  knives: 'knife',
  leaves: 'leaf',
  scarves: 'scarf',
  loaves: 'bread',
  shelves: 'shelf',
  calves: 'cow',
  kitties: 'kitten',
  kitty: 'kitten',
  puppies: 'puppy',
  bunnies: 'bunny',
  berries: 'strawberry',
  veggies: 'broccoli',
  specs: 'spectacles',
  shades: 'sunglasses',
  sunnies: 'sunglasses',
  phone: 'telephone',
  cellphone: 'telephone',
  fridge: 'fridge',
  refrigerator: 'fridge',
  auto: 'automobile',
  yoyo: 'yoyo',
  tshirt: 'shirt',
  teeshirt: 'shirt',
  mitt: 'ovenmitt',
  mitts: 'mittens',
  pjs: 'pajamas',
  cuppa: 'tea',
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const RARE_LETTERS = new Set(['k', 'w', 'q', 'x', 'z']);

interface InternalPackingRule extends PackingRule {
  testSpelling?: (word: string) => boolean;
  testQuality?: (noun: TaggedNoun) => boolean;
}

function hasColor(noun: TaggedNoun, target: string): boolean {
  return (
    noun.color === target || Boolean(noun.altColors?.includes(target))
  );
}

const INTERNAL_RULES: InternalPackingRule[] = [
  // =========================================================================
  // 12 ALGORITHMIC / SPELLING RULES (Work on ANY typed word!)
  // =========================================================================
  {
    id: 'double-letters',
    title: 'The Green Glass Door',
    ruleStatement: 'Words spelled with double letters side-by-side (like book or coffee)',
    kind: 'spelling',
    categoryHint: 'Pay attention to how each word is spelled, not what the object is!',
    extraHint: 'Look closely for twins—two identical letters standing right next to each other.',
    examples: ['coffee', 'slippers', 'balloon', 'apple', 'umbrella', 'kettle', 'compass', 'mittens'],
    contrastExample: 'jacket',
    testSpelling: (w) => /([a-z])\1/.test(w),
  },
  {
    id: 'same-first-last',
    title: 'Matching Bookends',
    ruleStatement: 'Words that start and end with the exact same letter',
    kind: 'spelling',
    categoryHint: 'Pay attention to the letters of the word, not its meaning!',
    extraHint: 'Compare the very first letter of each allowed word with its very last letter.',
    examples: ['kayak', 'window', 'tent', 'toast', 'tart', 'velvet', 'bulb', 'lollipop'],
    contrastExample: 'lantern',
    testSpelling: (w) => w.length >= 2 && w[0] === w[w.length - 1],
  },
  {
    id: 'no-letter-e',
    title: 'The E-Free Trunk',
    ruleStatement: "Words that do NOT contain the letter 'E' anywhere",
    kind: 'spelling',
    categoryHint: 'Look at the spelling of every item—something very common is missing!',
    extraHint: 'Check the most common vowel in English: none of the packed items use it.',
    examples: ['scarf', 'compass', 'pillow', 'banjo', 'lamp', 'quilt', 'apron', 'watch'],
    contrastExample: 'sweater',
    testSpelling: (w) => !w.includes('e'),
  },
  {
    id: 'five-letters',
    title: 'High-Five Packing',
    ruleStatement: 'Words that are spelled with exactly 5 letters',
    kind: 'spelling',
    categoryHint: 'Focus on the word itself rather than what the object does!',
    extraHint: 'Count the letters in every item inside the suitcase.',
    examples: ['quilt', 'train', 'apple', 'watch', 'lemon', 'scarf', 'globe', 'bread'],
    contrastExample: 'camera',
    testSpelling: (w) => w.length === 5,
  },
  {
    id: 'starts-with-vowel',
    title: 'Vowel Vanguard',
    ruleStatement: 'Words that begin with a vowel (A, E, I, O, or U)',
    kind: 'spelling',
    categoryHint: 'Pay attention to the spelling of each word, not its meaning!',
    extraHint: 'Look at the very first letter of every item in your suitcase.',
    examples: ['umbrella', 'orange', 'atlas', 'apron', 'acorn', 'earrings', 'orchid', 'olive'],
    contrastExample: 'suitcase',
    testSpelling: (w) => VOWELS.has(w[0]),
  },
  {
    id: 'three-plus-vowels',
    title: 'Vowel Abundance',
    ruleStatement: 'Words that contain 3 or more vowels (A, E, I, O, U)',
    kind: 'spelling',
    categoryHint: 'This rule is all about the letters inside the word!',
    extraHint: 'Count how many vowels (A, E, I, O, U) appear in each packed item.',
    examples: ['camera', 'ukulele', 'avocado', 'suitcase', 'binoculars', 'notebook', 'radio', 'telescope'],
    contrastExample: 'scarf',
    testSpelling: (w) => {
      let count = 0;
      for (const ch of w) if (VOWELS.has(ch)) count++;
      return count >= 3;
    },
  },
  {
    id: 'alphabetical-order',
    title: 'A-to-Z Parade',
    ruleStatement: 'Words whose letters appear in A-to-Z alphabetical order',
    kind: 'spelling',
    categoryHint: 'Study the sequence of letters in each word, not the object itself!',
    extraHint: 'Read each packed word left-to-right while reciting the alphabet from A to Z.',
    examples: ['almost', 'forty', 'chips', 'knot', 'belt', 'ghost', 'loop', 'chimp'],
    contrastExample: 'bread',
    testSpelling: (w) => {
      for (let i = 1; i < w.length; i++) {
        if (w[i] < w[i - 1]) return false;
      }
      return w.length >= 3;
    },
  },
  {
    id: 'double-vowels',
    title: 'Side-by-Side Vowels',
    ruleStatement: 'Words containing two vowels right next to each other (like boat or bread)',
    kind: 'spelling',
    categoryHint: 'Pay attention to the spelling pattern inside each word!',
    extraHint: 'Look for vowel teams—any two vowels (A, E, I, O, U) sitting side-by-side.',
    examples: ['teapot', 'bread', 'boat', 'journal', 'sweater', 'coin', 'raincoat', 'peach'],
    contrastExample: 'lamp',
    testSpelling: (w) => /[aeiou]{2}/.test(w),
  },
  {
    id: 'ends-with-s',
    title: 'Plural & S-Endings',
    ruleStatement: "Words that end with the letter 'S'",
    kind: 'spelling',
    categoryHint: 'Focus on the letters of the word rather than what it is made of!',
    extraHint: 'Look at the final letter of every item in the suitcase.',
    examples: ['compass', 'sunglasses', 'boots', 'mittens', 'binoculars', 'atlas', 'thermos', 'scissors'],
    contrastExample: 'hat',
    testSpelling: (w) => w.endsWith('s'),
  },
  {
    id: 'rare-letter',
    title: 'Scrabble Treasures',
    ruleStatement: 'Words containing at least one rare letter: K, W, Q, X, or Z',
    kind: 'spelling',
    categoryHint: 'Pay attention to the letters used to spell each item!',
    extraHint: 'Every packed word includes an uncommon high-point Scrabble letter (K, W, Q, X, or Z).',
    examples: ['quilt', 'watch', 'kayak', 'kazoo', 'kettle', 'wallet', 'saxophone', 'puzzle'],
    contrastExample: 'lantern',
    testSpelling: (w) => {
      for (const ch of w) if (RARE_LETTERS.has(ch)) return true;
      return false;
    },
  },
  {
    id: 'ends-with-vowel',
    title: 'Open Vowel Endings',
    ruleStatement: 'Words that end with a vowel (A, E, I, O, or U)',
    kind: 'spelling',
    categoryHint: 'Look at how the word is spelled rather than what it does!',
    extraHint: 'Check the very last letter of every item packed in your trunk.',
    examples: ['camera', 'banjo', 'coffee', 'umbrella', 'ukulele', 'candle', 'whistle', 'kazoo'],
    contrastExample: 'ticket',
    testSpelling: (w) => VOWELS.has(w[w.length - 1]),
  },
  {
    id: 'alternating-vc',
    title: 'Checkerboard Spelling',
    ruleStatement: 'Words that strictly alternate between consonants and vowels (like lemon or camera)',
    kind: 'spelling',
    categoryHint: 'Study the rhythm of vowels and consonants in each word!',
    extraHint: 'No two vowels and no two consonants ever touch in these words.',
    examples: ['camera', 'lemon', 'tulip', 'banana', 'cabin', 'medal', 'melon', 'olive'],
    contrastExample: ' blanket'.trim(),
    testSpelling: (w) => {
      if (w.length < 3) return false;
      for (let i = 1; i < w.length; i++) {
        if (VOWELS.has(w[i]) === VOWELS.has(w[i - 1])) return false;
      }
      return true;
    },
  },

  // =========================================================================
  // 15 TAGGED SEMANTIC / QUALITATIVE RULES (850+ Everyday Nouns Dictionary)
  // =========================================================================
  {
    id: 'only-green',
    title: 'Emerald Luggage',
    ruleStatement: 'Only things that are green',
    kind: 'qualities',
    categoryHint: 'Ignore the spelling—picture what each real-world object looks like!',
    extraHint: 'Think about the color shared by frogs, ferns, limes, and emeralds.',
    examples: ['frog', 'fern', 'avocado', 'emerald', 'broccoli', 'cactus', 'clover', 'pickle'],
    contrastExample: 'strawberry',
    testQuality: (n) => hasColor(n, 'green'),
  },
  {
    id: 'only-red',
    title: 'Crimson Trunk',
    ruleStatement: 'Only things that are red',
    kind: 'qualities',
    categoryHint: 'Ignore the spelling—picture each object vividly in your mind!',
    extraHint: 'Focus on the bright color of strawberries, ladybugs, and firetrucks.',
    examples: ['strawberry', 'ladybug', 'ruby', 'cherry', 'cardinal', 'tomato', 'firetruck', 'poppy'],
    contrastExample: 'blueberry',
    testQuality: (n) => hasColor(n, 'red'),
  },
  {
    id: 'only-yellow',
    title: 'Sunshine & Gold',
    ruleStatement: 'Only things that are yellow or golden',
    kind: 'qualities',
    categoryHint: 'Ignore the spelling—picture the visual appearance of each item!',
    extraHint: 'Think of the sunny hue shared by lemons, sunflowers, honey, and brass bells.',
    examples: ['lemon', 'sunflower', 'banana', 'honey', 'canary', 'daffodil', 'corn', 'butter'],
    contrastExample: 'plum',
    testQuality: (n) => hasColor(n, 'yellow') || hasColor(n, 'gold'),
  },
  {
    id: 'only-white',
    title: 'Snow & Linen',
    ruleStatement: 'Only things that are white',
    kind: 'qualities',
    categoryHint: 'Ignore the spelling—think about what these objects look like!',
    extraHint: 'Picture the crisp, pale color of clouds, pearls, marshmallows, and swans.',
    examples: ['marshmallow', 'pearl', 'cloud', 'swan', 'snowflake', 'daisy', 'milk', 'pillow'],
    contrastExample: 'carrot',
    testQuality: (n) => hasColor(n, 'white'),
  },
  {
    id: 'only-blue',
    title: 'Sapphire Suitcase',
    ruleStatement: 'Only things that are blue',
    kind: 'qualities',
    categoryHint: 'Ignore the spelling—picture the color of each item!',
    extraHint: 'Think of skies, sapphires, blueberries, and denim jeans.',
    examples: ['blueberry', 'sapphire', 'bluejay', 'jeans', 'bluebell', 'whale', 'hydrangea', 'passport'],
    contrastExample: 'lemon',
    testQuality: (n) => hasColor(n, 'blue'),
  },
  {
    id: 'only-edible',
    title: 'Picnic Hamper',
    ruleStatement: 'Only things you can eat or drink',
    kind: 'qualities',
    categoryHint: 'Focus on what you actually do with each object in real life!',
    extraHint: 'You would pack all of these for a hungry traveler’s picnic.',
    examples: ['croissant', 'apple', 'cheese', 'lemonade', 'waffle', 'strawberry', 'chocolate', 'pretzel'],
    contrastExample: 'compass',
    testQuality: (n) => n.edible,
  },
  {
    id: 'only-living',
    title: 'Naturalist’s Ark',
    ruleStatement: 'Only living things (animals, birds, plants, trees, and flowers)',
    kind: 'qualities',
    categoryHint: 'Think about the real-world nature of each item, not its letters!',
    extraHint: 'Every allowed item grows, blooms, flies, swims, or breathes.',
    examples: ['kitten', 'sunflower', 'otter', 'fern', 'butterfly', 'robin', 'oak', 'hedgehog'],
    contrastExample: 'teapot',
    testQuality: (n) => n.living,
  },
  {
    id: 'only-liquid',
    title: 'Bottles & Flasks',
    ruleStatement: 'Only liquids and pourable things',
    kind: 'qualities',
    categoryHint: 'Think about the physical state and texture of each item!',
    extraHint: 'Every allowed item splashes, flows, or needs a cup, bottle, or jar.',
    examples: ['coffee', 'honey', 'lemonade', 'rain', 'syrup', 'milk', 'tea', 'perfume'],
    contrastExample: 'pretzel',
    testQuality: (n) => n.liquid,
  },
  {
    id: 'only-metal',
    title: 'Brass & Ironworks',
    ruleStatement: 'Only things made of metal',
    kind: 'qualities',
    categoryHint: 'Think about the material each object is crafted from!',
    extraHint: 'Every item in the suitcase is forged from brass, silver, gold, steel, or iron.',
    examples: ['compass', 'spoon', 'kettle', 'key', 'trumpet', 'scissors', 'coin', 'thimble'],
    contrastExample: 'pillow',
    testQuality: (n) => n.metal,
  },
  {
    id: 'only-soft',
    title: 'Cozy & Plush',
    ruleStatement: 'Only things that are soft, fluffy, or cozy to the touch',
    kind: 'qualities',
    categoryHint: 'Imagine reaching out and touching every item in the suitcase!',
    extraHint: 'Nothing hard or sharp is allowed—only plush, cushioned, or gentle things.',
    examples: ['pillow', 'sweater', 'kitten', 'marshmallow', 'moss', 'quilt', 'scarf', 'cloud'],
    contrastExample: 'hammer',
    testQuality: (n) => n.soft,
  },
  {
    id: 'only-wearable',
    title: 'Wardrobe Trunk',
    ruleStatement: 'Only things you can wear (clothing, shoes, hats, and jewelry)',
    kind: 'qualities',
    categoryHint: 'Think about how a traveler uses each object!',
    extraHint: 'Every packed item goes on your head, hands, feet, or outfit.',
    examples: ['scarf', 'boots', 'cardigan', 'locket', 'mittens', 'watch', 'beret', 'sunglasses'],
    contrastExample: 'kettle',
    testQuality: (n) => n.wearable,
  },
  {
    id: 'only-pocket',
    title: 'Coat-Pocket Treasures',
    ruleStatement: 'Only small things that easily fit inside a coat pocket',
    kind: 'qualities',
    categoryHint: 'Think about the physical size of every object in real life!',
    extraHint: 'You could slip any of these tiny items right into your jacket pocket.',
    examples: ['key', 'acorn', 'coin', 'thimble', 'compass', 'marble', 'stamp', 'strawberry'],
    contrastExample: 'bicycle',
    testQuality: (n) => n.fitsInPocket,
  },
  {
    id: 'only-wheels',
    title: 'Rolling Along',
    ruleStatement: 'Only things that roll on wheels',
    kind: 'qualities',
    categoryHint: 'Picture how each allowed object moves!',
    extraHint: 'Every single item in the trunk has tires, casters, or train wheels.',
    examples: ['bicycle', 'train', 'wagon', 'scooter', 'skateboard', 'trolley', 'tractor', 'stroller'],
    contrastExample: 'canoe',
    testQuality: (n) => n.hasWheels,
  },
  {
    id: 'only-kitchen',
    title: 'The Baker’s Pantry',
    ruleStatement: 'Only things commonly found in a kitchen',
    kind: 'qualities',
    categoryHint: 'Think about which room of the house these objects belong in!',
    extraHint: 'You would spot all of these while cooking breakfast or brewing tea.',
    examples: ['kettle', 'whisk', 'apron', 'teacup', 'skillet', 'cinnamon', 'waffle', 'spoon'],
    contrastExample: 'pinecone',
    testQuality: (n) => n.foundInKitchen,
  },
  {
    id: 'only-nature',
    title: 'Woodland & Meadow',
    ruleStatement: 'Only things found outdoors in nature',
    kind: 'qualities',
    categoryHint: 'Think about where you would encounter these things on a walk!',
    extraHint: 'Look outside to forests, beaches, meadows, and streams rather than shops.',
    examples: ['pinecone', 'seashell', 'fern', 'pebble', 'fox', 'acorn', 'wildflower', 'feather'],
    contrastExample: 'toaster',
    testQuality: (n) => n.foundInNature,
  },
];

export const PACKING_RULES: readonly PackingRule[] = INTERNAL_RULES;

export function getRuleById(ruleId: string): PackingRule {
  return INTERNAL_RULES.find((r) => r.id === ruleId) ?? INTERNAL_RULES[0];
}

export function getRulesForFilter(filter: RuleCategoryFilter): PackingRule[] {
  if (filter === 'spelling') {
    return INTERNAL_RULES.filter((r) => r.kind === 'spelling');
  }
  if (filter === 'qualities') {
    return INTERNAL_RULES.filter((r) => r.kind === 'qualities');
  }
  return [...INTERNAL_RULES];
}

/**
 * Strips leading articles/possessives ("a ", "an ", "the ", "my ", "some ")
 * and normalizes whitespace and punctuation.
 */
export function normalizePlayerPhrase(raw: string): {
  displayWord: string;
  alphaCompact: string;
  hasSpaces: boolean;
} {
  let cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/^['"“”‘’]+|['"“”‘’!.?,;:]+$/g, '')
    .replace(/\s+/g, ' ');

  const prefixes = [
    'a pair of ',
    'pair of ',
    'a cup of ',
    'cup of ',
    'a glass of ',
    'glass of ',
    'a jar of ',
    'jar of ',
    'a bowl of ',
    'bowl of ',
    'a piece of ',
    'piece of ',
    'an ',
    'a ',
    'the ',
    'my ',
    'some ',
  ];

  for (const prefix of prefixes) {
    if (cleaned.startsWith(prefix) && cleaned.length > prefix.length + 1) {
      cleaned = cleaned.slice(prefix.length).trim();
      break;
    }
  }

  const hasSpaces = /\s/.test(cleaned);
  const alphaCompact = cleaned.replace(/[^a-z]/g, '');
  return {
    displayWord: cleaned,
    alphaCompact,
    hasSpaces,
  };
}

/**
 * Resolves an everyday English noun (including plurals, hyphens, and common spaces
 * like "pocket watch" or "strawberries") against our 1,056-word tagged dictionary.
 */
export function lookupTaggedNoun(rawPhrase: string): TaggedNoun | null {
  const { displayWord, alphaCompact } = normalizePlayerPhrase(rawPhrase);
  if (!alphaCompact) return null;

  const candidates: string[] = [alphaCompact];

  if (IRREGULAR_NOUN_ALIASES[alphaCompact]) {
    candidates.push(IRREGULAR_NOUN_ALIASES[alphaCompact]);
  }

  // If user typed "green apple" or "hot coffee", don't silently strip color adjectives!
  // Only join genuine compound nouns (already handled by alphaCompact, e.g. "pocket watch" -> "pocketwatch").
  if (!displayWord.includes(' ')) {
    if (alphaCompact.endsWith('ies') && alphaCompact.length > 4) {
      candidates.push(`${alphaCompact.slice(0, -3)}y`);
    }
    if (alphaCompact.endsWith('ves') && alphaCompact.length > 4) {
      candidates.push(`${alphaCompact.slice(0, -3)}f`);
      candidates.push(`${alphaCompact.slice(0, -3)}fe`);
    }
    if (alphaCompact.endsWith('oes') && alphaCompact.length > 4) {
      candidates.push(alphaCompact.slice(0, -2));
    }
    if (
      (alphaCompact.endsWith('ches') ||
        alphaCompact.endsWith('shes') ||
        alphaCompact.endsWith('xes') ||
        alphaCompact.endsWith('sses') ||
        alphaCompact.endsWith('zes')) &&
      alphaCompact.length > 4
    ) {
      candidates.push(alphaCompact.slice(0, -2));
    }
    if (alphaCompact.endsWith('s') && !alphaCompact.endsWith('ss') && alphaCompact.length > 3) {
      candidates.push(alphaCompact.slice(0, -1));
    }
  }

  for (const cand of candidates) {
    const hit = NOUN_MAP.get(cand);
    if (hit) return hit;
  }

  return null;
}

/**
 * Evaluates whether a word/object satisfies a specific rule without duplicate checking
 * (also used to generate smart counterexamples when a player eliminates a wrong rule!).
 */
export function doesItemSatisfyRule(ruleId: string, word: string): boolean | null {
  const internal = INTERNAL_RULES.find((r) => r.id === ruleId);
  if (!internal) return null;

  const { alphaCompact } = normalizePlayerPhrase(word);
  if (!alphaCompact) return null;

  if (internal.kind === 'spelling' && internal.testSpelling) {
    return internal.testSpelling(alphaCompact);
  }
  if (internal.kind === 'qualities' && internal.testQuality) {
    const noun = lookupTaggedNoun(word);
    if (!noun) return null;
    return internal.testQuality(noun);
  }
  return null;
}

/**
 * Evaluates a player's typed item during an active trip round.
 */
export function evaluatePlayerItem(
  rawInput: string,
  round: ActiveTripRound
): EvaluationOutcome {
  const internal =
    INTERNAL_RULES.find((r) => r.id === round.ruleId) ?? INTERNAL_RULES[0];
  const { displayWord, alphaCompact, hasSpaces } =
    normalizePlayerPhrase(rawInput);

  if (alphaCompact.length < 2) {
    return {
      status: 'invalid',
      normalizedWord: displayWord,
      message: 'Type an everyday word (at least 2 letters) to test what can be packed!',
    };
  }

  if (internal.kind === 'spelling') {
    if (hasSpaces) {
      return {
        status: 'invalid',
        normalizedWord: displayWord,
        message: 'Try testing one single word at a time (like "apple" or "lantern")!',
      };
    }

    if (round.allowedItems.includes(alphaCompact)) {
      return {
        status: 'duplicate',
        normalizedWord: alphaCompact,
        alreadyAllowed: true,
        message: `"${alphaCompact}" is already packed in your suitcase!`,
      };
    }
    if (round.rejectedItems.includes(alphaCompact)) {
      return {
        status: 'duplicate',
        normalizedWord: alphaCompact,
        alreadyAllowed: false,
        message: `You already tested "${alphaCompact}"—it's in Left at Home.`,
      };
    }

    const passes = internal.testSpelling ? internal.testSpelling(alphaCompact) : false;
    return passes
      ? {
          status: 'allowed',
          normalizedWord: alphaCompact,
          message: `Yes! Pack "${alphaCompact}" in the trunk.`,
        }
      : {
          status: 'rejected',
          normalizedWord: alphaCompact,
          message: `No, leave "${alphaCompact}" at home.`,
        };
  }

  // Qualitative / Semantic Rule
  const noun = lookupTaggedNoun(rawInput);
  if (!noun) {
    return {
      status: 'unknown',
      normalizedWord: displayWord,
      message:
        "I'm not sure about that item—try a more common everyday object!",
    };
  }

  const canonical = noun.word;
  if (round.allowedItems.includes(canonical)) {
    return {
      status: 'duplicate',
      normalizedWord: canonical,
      alreadyAllowed: true,
      message: `"${canonical}" is already packed in your suitcase!`,
    };
  }
  if (round.rejectedItems.includes(canonical)) {
    return {
      status: 'duplicate',
      normalizedWord: canonical,
      alreadyAllowed: false,
      message: `You already tested "${canonical}"—it's in Left at Home.`,
    };
  }

  const passes = internal.testQuality ? internal.testQuality(noun) : false;
  return passes
    ? {
        status: 'allowed',
        normalizedWord: canonical,
        message: `Yes! Pack "${canonical}" in the trunk.`,
      }
    : {
        status: 'rejected',
        normalizedWord: canonical,
        message: `No, leave "${canonical}" at home.`,
      };
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks 4 clever distractor rules + the 1 true rule (5 total choices) for the
 * "I Know the Rule!" drawer.
 */
function buildChoiceRuleIds(
  targetRule: PackingRule,
  filter: RuleCategoryFilter
): string[] {
  const sameKind = INTERNAL_RULES.filter(
    (r) => r.id !== targetRule.id && r.kind === targetRule.kind
  );
  const otherKind = INTERNAL_RULES.filter(
    (r) => r.id !== targetRule.id && r.kind !== targetRule.kind
  );

  let distractors: PackingRule[];
  if (filter === 'mix') {
    // 2 from same kind + 2 from opposite kind makes Surprise Mix deliciously intriguing!
    distractors = [
      ...shuffleArray(sameKind).slice(0, 2),
      ...shuffleArray(otherKind).slice(0, 2),
    ];
  } else {
    distractors = shuffleArray(sameKind).slice(0, 4);
  }

  return shuffleArray([targetRule.id, ...distractors.map((d) => d.id)]);
}

/**
 * Starts a fresh trip round with 2 free "Allowed" examples pre-packed in the suitcase,
 * preferring unsolved rules within the selected filter first!
 */
export function createNewTripRound(
  filter: RuleCategoryFilter,
  solvedRuleIds: readonly string[],
  excludeRuleId?: string
): ActiveTripRound {
  const pool = getRulesForFilter(filter);
  const solvedSet = new Set(solvedRuleIds);

  const unsolved = pool.filter(
    (r) => !solvedSet.has(r.id) && r.id !== excludeRuleId
  );
  const candidates =
    unsolved.length > 0
      ? unsolved
      : pool.filter((r) => r.id !== excludeRuleId);
  const effectivePool = candidates.length > 0 ? candidates : pool;

  const picked =
    effectivePool[Math.floor(Math.random() * effectivePool.length)];
  const shuffledExamples = shuffleArray(picked.examples);
  const initialTwo = shuffledExamples.slice(0, 2);

  return {
    ruleId: picked.id,
    choiceRuleIds: buildChoiceRuleIds(picked, filter),
    eliminatedRuleIds: [],
    allowedItems: initialTwo,
    rejectedItems: [],
    hintsUsed: 0,
    categoryHintRevealed: false,
    extraHintRevealed: false,
    solved: false,
  };
}

/**
 * Starts a specific rule directly (e.g. when replaying a favorite rule from the Traveler's Rulebook).
 */
export function createRoundForSpecificRule(
  ruleId: string,
  filter: RuleCategoryFilter
): ActiveTripRound {
  const picked = getRuleById(ruleId);
  const shuffledExamples = shuffleArray(picked.examples);
  return {
    ruleId: picked.id,
    choiceRuleIds: buildChoiceRuleIds(picked, filter),
    eliminatedRuleIds: [],
    allowedItems: shuffledExamples.slice(0, 2),
    rejectedItems: [],
    hintsUsed: 0,
    categoryHintRevealed: false,
    extraHintRevealed: false,
    solved: false,
  };
}

/**
 * Applies a Gentle Hint:
 * - Reveals the Rule Category hint on first press
 * - Adds 1 fresh "Allowed" example to the suitcase whenever one is available
 * - Reveals the deeper pattern hint if 2+ hints are used
 */
export function applyGentleHint(round: ActiveTripRound): {
  nextRound: ActiveTripRound;
  toastMessage: string;
} {
  const rule = getRuleById(round.ruleId);
  const unusedExample = rule.examples.find(
    (ex) => !round.allowedItems.includes(ex)
  );

  const nextAllowed = unusedExample
    ? [...round.allowedItems, unusedExample]
    : round.allowedItems;

  const revealCategory = !round.categoryHintRevealed;
  const revealExtra =
    round.categoryHintRevealed && !round.extraHintRevealed && round.hintsUsed >= 1;

  let toastMessage: string;
  if (revealCategory && unusedExample) {
    toastMessage = `Hint unlocked + "${unusedExample}" added to your suitcase!`;
  } else if (revealExtra && unusedExample) {
    toastMessage = `Clue deepened + "${unusedExample}" packed in your suitcase!`;
  } else if (unusedExample) {
    toastMessage = `Added "${unusedExample}" to your suitcase!`;
  } else if (
    !round.rejectedItems.includes(rule.contrastExample)
  ) {
    return {
      nextRound: {
        ...round,
        rejectedItems: [...round.rejectedItems, rule.contrastExample],
        hintsUsed: round.hintsUsed + 1,
        categoryHintRevealed: true,
        extraHintRevealed: true,
      },
      toastMessage: `Contrast clue: "${rule.contrastExample}" must be Left at Home!`,
    };
  } else {
    toastMessage = 'All hint clues for this trip are revealed—tap "I Know the Rule!" to deduce it!';
  }

  return {
    nextRound: {
      ...round,
      allowedItems: nextAllowed,
      hintsUsed: round.hintsUsed + 1,
      categoryHintRevealed: true,
      extraHintRevealed: round.extraHintRevealed || revealExtra,
    },
    toastMessage,
  };
}

/**
 * Generates an insightful explanation when a player guesses a wrong distractor rule,
 * citing one of their own packed/rejected items if it contradicts that distractor!
 */
export function explainWrongRuleGuess(
  guessedRuleId: string,
  round: ActiveTripRound
): string {
  for (const packed of round.allowedItems) {
    const fitsGuessed = doesItemSatisfyRule(guessedRuleId, packed);
    if (fitsGuessed === false) {
      return `Not quite—remember that "${packed}" is packed in your suitcase, which breaks that rule!`;
    }
  }
  for (const leftBehind of round.rejectedItems) {
    const fitsGuessed = doesItemSatisfyRule(guessedRuleId, leftBehind);
    if (fitsGuessed === true) {
      return `Not quite—"${leftBehind}" was left at home even though it would fit that rule!`;
    }
  }
  return 'Not quite that rule! That option has been crossed off—test another item or try a remaining rule.';
}
