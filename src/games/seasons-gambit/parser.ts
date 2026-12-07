import type {
  CanonicalVerb,
  Direction,
  HighlightSpan,
  ParsedCommand,
  ParserContext,
} from './types';

export const VERB_SYNONYMS: Record<string, CanonicalVerb> = {
  // look / examine
  look: 'look',
  l: 'look',
  examine: 'look',
  inspect: 'look',
  x: 'look',
  search: 'look',
  study: 'look',
  observe: 'look',
  check: 'look',
  peer: 'look',
  view: 'look',

  // movement
  go: 'go',
  walk: 'go',
  move: 'go',
  travel: 'go',
  head: 'go',
  stride: 'go',
  stroll: 'go',
  enter: 'go',
  leave: 'go',
  exit: 'go',

  // talk
  talk: 'talk',
  speak: 'talk',
  chat: 'talk',
  greet: 'talk',
  address: 'talk',
  converse: 'talk',

  // ask
  ask: 'ask',
  question: 'ask',
  inquire: 'ask',
  query: 'ask',

  // flatter (Charm)
  flatter: 'flatter',
  compliment: 'flatter',
  charm: 'flatter',
  praise: 'flatter',
  admire: 'flatter',

  // tease (Wit)
  tease: 'tease',
  banter: 'tease',
  spar: 'tease',
  jest: 'tease',
  quibble: 'tease',

  // persuade (Wit / Charm)
  persuade: 'persuade',
  convince: 'persuade',
  urge: 'persuade',
  entreat: 'persuade',
  plead: 'persuade',
  bargain: 'persuade',
  deal: 'persuade',
  negotiate: 'persuade',

  // bluff / confront / unmask (Composure / Wit)
  bluff: 'bluff',
  confront: 'bluff',
  unmask: 'bluff',
  accuse: 'bluff',
  expose: 'bluff',
  deceive: 'bluff',
  challenge: 'bluff',

  // eavesdrop (Observation)
  eavesdrop: 'eavesdrop',
  listen: 'eavesdrop',
  overhear: 'eavesdrop',
  spy: 'eavesdrop',

  // take
  take: 'take',
  get: 'take',
  grab: 'take',
  pick: 'take',
  collect: 'take',
  pocket: 'take',
  claim: 'take',

  // give / show / present
  give: 'give',
  show: 'give',
  present: 'give',
  hand: 'give',
  offer: 'give',
  deliver: 'give',
  share: 'give',

  // read / compare
  read: 'read',
  peruse: 'read',
  decipher: 'read',
  decode: 'read',
  compare: 'read',

  // write
  write: 'write',
  pen: 'write',
  compose: 'write',
  draft: 'write',
  send: 'write',

  // dance
  dance: 'dance',
  waltz: 'dance',
  promenade: 'dance',
  bow: 'dance',
  curtsy: 'dance',

  // use / unlock / open / push
  use: 'use',
  open: 'use',
  unlock: 'use',
  push: 'use',
  pull: 'use',
  play: 'use',
  ring: 'use',
  burn: 'use',

  // wait
  wait: 'wait',
  z: 'wait',
  linger: 'wait',
  rest: 'wait',
  sip: 'wait',

  // inventory
  inventory: 'inventory',
  inv: 'inventory',
  i: 'inventory',
  reticule: 'inventory',
  pockets: 'inventory',

  // help / hint
  help: 'help',
  commands: 'help',
  hint: 'help',
  clue: 'help',
  goal: 'help',
};

export const DIRECTION_SYNONYMS: Record<string, Direction> = {
  north: 'north',
  n: 'north',
  south: 'south',
  s: 'south',
  east: 'east',
  e: 'east',
  west: 'west',
  w: 'west',
  up: 'up',
  u: 'up',
  upstairs: 'up',
  down: 'down',
  d: 'down',
  downstairs: 'down',
  in: 'in',
  inside: 'in',
  out: 'out',
  outside: 'out',
};

const CONNECTORS = new Set([
  'at',
  'to',
  'with',
  'on',
  'about',
  'for',
  'in',
  'into',
  'inside',
  'from',
  'behind',
  'under',
  'beneath',
  'the',
  'a',
  'an',
  'my',
  'letter',
  'note',
]);

const STANDALONE_OK_VERBS = new Set<CanonicalVerb>([
  'look',
  'eavesdrop',
  'dance',
  'wait',
  'inventory',
  'help',
]);

const NEEDS_TARGET_VERBS = new Set<CanonicalVerb>([
  'talk',
  'ask',
  'flatter',
  'tease',
  'persuade',
  'bluff',
  'take',
  'give',
  'read',
  'write',
  'use',
]);

/**
 * Splits raw user input into exact-length preservation spans for live IDE-style
 * syntax coloring on every keystroke. Every character (including spaces and punctuation)
 * is preserved verbatim so the overlaid cursor aligns 100% pixel-for-pixel.
 */
export function tokenizeForHighlight(
  rawInput: string,
  context: ParserContext
): HighlightSpan[] {
  if (!rawInput) return [];

  // Build sorted multi-word & single-word phrase list (longest first)
  const phrases = Array.from(
    new Set(
      context.recognizedPhrases
        .map((p) => p.toLowerCase().trim())
        .filter((p) => p.length > 0)
    )
  ).sort((a, b) => b.length - a.length);

  // Split into alternating word and non-word chunks
  const rawChunks: Array<{ text: string; isWord: boolean }> = [];
  const regex = /([A-Za-z'.-]+|[^A-Za-z'.-]+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(rawInput)) !== null) {
    const text = match[0];
    rawChunks.push({
      text,
      isWord: /^[A-Za-z]/.test(text),
    });
  }

  const spans: HighlightSpan[] = [];
  let seenFirstWord = false;
  let i = 0;

  while (i < rawChunks.length) {
    const chunk = rawChunks[i];
    if (!chunk.isWord) {
      spans.push({ text: chunk.text, kind: 'whitespace' });
      i++;
      continue;
    }

    const lowerWord = chunk.text.toLowerCase().replace(/^['.-]+|['.-]+$/g, '');

    // First word: check if it's a recognized Verb or standalone Direction
    if (!seenFirstWord) {
      seenFirstWord = true;
      if (VERB_SYNONYMS[lowerWord]) {
        spans.push({ text: chunk.text, kind: 'verb' });
        i++;
        continue;
      }
      if (DIRECTION_SYNONYMS[lowerWord]) {
        const dir = DIRECTION_SYNONYMS[lowerWord];
        spans.push({
          text: chunk.text,
          kind: context.validDirections.includes(dir) ? 'direction' : 'unknown',
        });
        i++;
        continue;
      }
    }

    // Check if a multi-word entity phrase starts at chunk i (e.g., "Lady Pemberton", "sealed letter")
    let matchedPhraseEnd = -1;
    let combinedText = '';
    for (const phrase of phrases) {
      // Try greedily matching consecutive word+space chunks
      let cursor = i;
      let builtNorm = '';
      let builtRaw = '';
      while (cursor < rawChunks.length && builtNorm.length < phrase.length) {
        const c = rawChunks[cursor];
        if (c.isWord) {
          builtNorm += c.text.toLowerCase();
          builtRaw += c.text;
        } else if (/^\s+$/.test(c.text) && builtNorm.length > 0) {
          builtNorm += ' ';
          builtRaw += c.text;
        } else {
          break;
        }
        if (builtNorm === phrase) {
          matchedPhraseEnd = cursor;
          combinedText = builtRaw;
          break;
        }
        cursor++;
      }
      if (matchedPhraseEnd !== -1) break;
    }

    if (matchedPhraseEnd !== -1) {
      spans.push({ text: combinedText, kind: 'entity' });
      i = matchedPhraseEnd + 1;
      continue;
    }

    // Single-word direction after `go` / `walk` / `look`
    if (DIRECTION_SYNONYMS[lowerWord]) {
      const dir = DIRECTION_SYNONYMS[lowerWord];
      spans.push({
        text: chunk.text,
        kind: context.validDirections.includes(dir) ? 'direction' : 'unknown',
      });
      i++;
      continue;
    }

    // Connector / preposition / "letter" keyword
    if (CONNECTORS.has(lowerWord)) {
      spans.push({ text: chunk.text, kind: 'connector' });
      i++;
      continue;
    }

    spans.push({ text: chunk.text, kind: 'unknown' });
    i++;
  }

  return spans;
}

function stripLeadingArticles(s: string): string {
  return s
    .trim()
    .replace(/^(at|to|with|on|about|in|inside|into|from|for|up)\s+/i, '')
    .replace(/^(the|a|an|my)\s+/i, '')
    .trim();
}

/**
 * Parses natural Regency adventure commands such as:
 * - "look at family portrait"
 * - "talk to Lady Pemberton"
 * - "flatter Cousin Horace"
 * - "write letter to Mr. Hale"
 * - "give sealed codicil to Lady Pemberton"
 * - "go north" or simply "north" / "n"
 */
export function parsePlayerCommand(
  rawInput: string,
  context: ParserContext
): ParsedCommand {
  const cleaned = rawInput.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return {
      raw: rawInput,
      verb: null,
      direction: null,
      targetText: '',
      secondaryTargetText: '',
      isReady: false,
      needsTarget: false,
    };
  }

  const words = cleaned.toLowerCase().split(' ');
  const first = words[0];

  // 1. Bare direction ("north", "n", "out")
  if (words.length === 1 && DIRECTION_SYNONYMS[first]) {
    const dir = DIRECTION_SYNONYMS[first];
    return {
      raw: rawInput,
      verb: 'go',
      direction: dir,
      targetText: dir,
      secondaryTargetText: '',
      isReady: context.validDirections.includes(dir),
      needsTarget: false,
    };
  }

  // Handle two-word phrasal verbs like "pick up letter"
  let verb: CanonicalVerb | null = VERB_SYNONYMS[first] ?? null;
  let restWords = words.slice(1);
  if (first === 'pick' && restWords[0] === 'up') {
    verb = 'take';
    restWords = restWords.slice(1);
  }

  if (!verb) {
    // Allow clicking/typing a room name or direction after implicit go
    return {
      raw: rawInput,
      verb: null,
      direction: null,
      targetText: cleaned.toLowerCase(),
      secondaryTargetText: '',
      isReady: false,
      needsTarget: false,
    };
  }

  const restJoined = restWords.join(' ');

  // Movement command: "go north", "walk to garden"
  if (verb === 'go') {
    const stripped = stripLeadingArticles(restJoined);
    const dir = DIRECTION_SYNONYMS[stripped] ?? null;
    const matchesPhrase = context.recognizedPhrases.some(
      (p) => p.toLowerCase() === stripped
    );
    return {
      raw: rawInput,
      verb: 'go',
      direction: dir,
      targetText: stripped,
      secondaryTargetText: '',
      isReady:
        (dir !== null && context.validDirections.includes(dir)) || matchesPhrase,
      needsTarget: stripped.length === 0,
    };
  }

  // "write letter to Cousin Horace" or "write to Eleanor"
  if (verb === 'write') {
    const withoutLetter = restJoined
      .replace(/^(a\s+)?(letter|note|billet|message)\s+(to\s+)?/i, '')
      .replace(/^to\s+/i, '');
    const target = stripLeadingArticles(withoutLetter);
    const hasRecognized = context.recognizedPhrases.some((p) =>
      target.includes(p.toLowerCase()) || p.toLowerCase().includes(target)
    );
    return {
      raw: rawInput,
      verb: 'write',
      direction: null,
      targetText: target,
      secondaryTargetText: '',
      isReady: target.length >= 2 && hasRecognized,
      needsTarget: target.length === 0,
    };
  }

  // "give X to Y" / "show X to Y" / "ask Y about X"
  if (verb === 'give' && /\s+to\s+/i.test(restJoined)) {
    const [itemPart, npcPart] = restJoined.split(/\s+to\s+/i);
    const itemTarget = stripLeadingArticles(itemPart ?? '');
    const npcTarget = stripLeadingArticles(npcPart ?? '');
    const itemOk =
      itemTarget.length >= 2 &&
      context.recognizedPhrases.some((p) => p.toLowerCase().includes(itemTarget) || itemTarget.includes(p.toLowerCase()));
    const npcOk =
      npcTarget.length >= 2 &&
      context.recognizedPhrases.some((p) => p.toLowerCase().includes(npcTarget) || npcTarget.includes(p.toLowerCase()));
    return {
      raw: rawInput,
      verb: 'give',
      direction: null,
      targetText: itemTarget,
      secondaryTargetText: npcTarget,
      isReady: itemOk && npcOk,
      needsTarget: !itemTarget || !npcTarget,
    };
  }

  if (verb === 'ask' && /\s+about\s+/i.test(restJoined)) {
    const [npcPart, topicPart] = restJoined.split(/\s+about\s+/i);
    const npcTarget = stripLeadingArticles(npcPart ?? '');
    const topicTarget = stripLeadingArticles(topicPart ?? '');
    const npcOk =
      npcTarget.length >= 2 &&
      context.recognizedPhrases.some((p) => p.toLowerCase().includes(npcTarget) || npcTarget.includes(p.toLowerCase()));
    return {
      raw: rawInput,
      verb: 'ask',
      direction: null,
      targetText: npcTarget,
      secondaryTargetText: topicTarget,
      isReady: npcOk,
      needsTarget: !npcTarget,
    };
  }

  const target = stripLeadingArticles(restJoined);

  if (!target) {
    return {
      raw: rawInput,
      verb,
      direction: null,
      targetText: '',
      secondaryTargetText: '',
      isReady: STANDALONE_OK_VERBS.has(verb),
      needsTarget: NEEDS_TARGET_VERBS.has(verb),
    };
  }

  const matchesRecognized = context.recognizedPhrases.some((p) => {
    const pl = p.toLowerCase();
    return pl === target || pl.includes(target) || target.includes(pl);
  });

  return {
    raw: rawInput,
    verb,
    direction: null,
    targetText: target,
    secondaryTargetText: '',
    isReady: matchesRecognized || STANDALONE_OK_VERBS.has(verb),
    needsTarget: false,
  };
}
