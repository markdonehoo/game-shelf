import {
  ESTATE_ROOMS,
  SOCIAL_BACKGROUNDS,
  STORY_ITEMS,
  STORY_NPCS,
} from './data/world';
import { STORYLINES } from './data/storylines';
import { DIRECTION_SYNONYMS, parsePlayerCommand } from './parser';
import type {
  ActiveGameSession,
  CharacterSheet,
  DiceRollOutcome,
  Direction,
  EndingUnlock,
  HeartsDesireId,
  LetterOrClue,
  NarrativeEntry,
  ParserContext,
  RollTier,
  RoomId,
  StatKey,
  StoryItemDef,
  StoryNpcDef,
  StorylineId,
} from './types';

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function roll2d6(
  stat: StatKey,
  modifier: number,
  actionLabel: string
): DiceRollOutcome {
  const die1 = Math.floor(Math.random() * 6) + 1;
  const die2 = Math.floor(Math.random() * 6) + 1;
  const total = die1 + die2 + modifier;
  const tier: RollTier =
    total >= 10 ? 'triumph' : total >= 7 ? 'mixed' : 'misstep';
  return {
    die1,
    die2,
    modifier,
    stat,
    total,
    tier,
    actionLabel,
  };
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function createNewSession(
  storylineId: StorylineId,
  character: CharacterSheet
): ActiveGameSession {
  const setup = STORYLINES[storylineId];
  const bg =
    SOCIAL_BACKGROUNDS.find((b) => b.id === character.background) ??
    SOCIAL_BACKGROUNDS[0];

  const allRooms = Object.keys(ESTATE_ROOMS) as RoomId[];
  const roomItems = {} as Record<RoomId, string[]>;
  for (const rId of allRooms) {
    roomItems[rId] = [...(setup.initialRoomItems[rId] ?? [])];
  }

  const npcLocations: Record<string, RoomId> = {
    ...setup.initialNpcLocations,
  };
  const npcTrust: Record<string, number> = {};
  for (const npcId of Object.keys(npcLocations)) {
    npcTrust[npcId] =
      character.background === 'wealthy-heiress' &&
      (npcId === 'lady-pemberton' || npcId === 'colonel-graves')
        ? 1
        : character.background === 'clever-companion' &&
            (npcId === 'mrs-finch' ||
              npcId === 'postmaster-barnaby' ||
              npcId === 'miss-penelope')
          ? 1
          : 0;
  }

  const startRoom = ESTATE_ROOMS[setup.meta.startingRoom];
  const roomSummary = describeRoomLines(
    setup.meta.startingRoom,
    roomItems,
    npcLocations
  );

  const initialEntry: NarrativeEntry = {
    id: makeId(),
    badge: setup.meta.title,
    paragraphs: [...setup.openingLog, `📍 ${startRoom.name}: ${roomSummary}`],
    tone: 'normal',
  };

  return {
    storylineId,
    character,
    currentRoom: setup.meta.startingRoom,
    turn: 1,
    reputation: bg.startingReputation,
    scandal: bg.startingScandal,
    inventory: [],
    roomItems,
    npcLocations,
    npcTrust,
    flags: {},
    collectedEntries: [setup.starterLetter],
    log: [initialEntry],
    lastRoll: null,
    completedEnding: null,
  };
}

export function getNpcsInRoom(
  session: ActiveGameSession,
  roomId: RoomId = session.currentRoom
): StoryNpcDef[] {
  return Object.entries(session.npcLocations)
    .filter(([, loc]) => loc === roomId)
    .map(([npcId]) => STORY_NPCS[npcId])
    .filter(Boolean);
}

export function getItemsInRoom(
  session: ActiveGameSession,
  roomId: RoomId = session.currentRoom
): StoryItemDef[] {
  return (session.roomItems[roomId] ?? [])
    .map((id) => STORY_ITEMS[id])
    .filter(Boolean);
}

export function describeRoomLines(
  roomId: RoomId,
  roomItems: Record<RoomId, string[]>,
  npcLocations: Record<string, RoomId>
): string {
  const room = ESTATE_ROOMS[roomId];
  const npcs = Object.entries(npcLocations)
    .filter(([, r]) => r === roomId)
    .map(([id]) => STORY_NPCS[id]?.name)
    .filter(Boolean);
  const items = (roomItems[roomId] ?? [])
    .map((id) => STORY_ITEMS[id]?.name)
    .filter(Boolean);
  const exitLabels = Object.entries(room.exits).map(
    ([dir, destId]) => `${dir} (${ESTATE_ROOMS[destId as RoomId].name.replace(/^The\s+/, '')})`
  );

  const parts = [room.description];
  if (npcs.length > 0) {
    parts.push(`Present here: ${npcs.join(', ')}.`);
  }
  if (items.length > 0) {
    parts.push(`You notice: ${items.join(', ')}.`);
  }
  parts.push(`Exits: ${exitLabels.join(' · ')}.`);
  return parts.join(' ');
}

/**
 * Builds the live ParserContext for the current room & inventory so the IDE-style
 * syntax highlighter lights up recognized NPCs, items, scenery, and valid exits!
 */
export function buildParserContext(session: ActiveGameSession): ParserContext {
  const room = ESTATE_ROOMS[session.currentRoom];
  const validDirections = Object.keys(room.exits) as Direction[];

  const phrases: string[] = [];

  // Visible NPCs in current room + all active storyline NPCs (for `write letter to ...`)
  for (const npcId of Object.keys(session.npcLocations)) {
    const npc = STORY_NPCS[npcId];
    if (npc) {
      phrases.push(npc.name.toLowerCase(), npc.shortName.toLowerCase(), ...npc.aliases);
    }
  }

  // Visible items in room + carried inventory items
  const visibleItemIds = [
    ...(session.roomItems[session.currentRoom] ?? []),
    ...session.inventory,
  ];
  for (const itemId of visibleItemIds) {
    const item = STORY_ITEMS[itemId];
    if (item) {
      phrases.push(item.name.toLowerCase(), ...item.aliases);
    }
  }

  // Room scenery keywords & adjacent room names
  phrases.push(...Object.keys(room.scenery));
  for (const destId of Object.values(room.exits)) {
    if (destId) {
      const destName = ESTATE_ROOMS[destId].name.toLowerCase().replace(/^the\s+/, '');
      phrases.push(destName);
      for (const word of destName.split(' ')) {
        if (word.length >= 4) phrases.push(word);
      }
    }
  }

  // Storyline-specific examine keywords
  phrases.push('cuffs', 'inkwell', 'clues', 'starling', 'silver starling');

  return {
    validDirections,
    recognizedPhrases: phrases,
  };
}

function addCollectedEntry(
  list: LetterOrClue[],
  entry: LetterOrClue
): LetterOrClue[] {
  if (list.some((e) => e.id === entry.id)) return list;
  return [entry, ...list];
}

function matchNpc(
  query: string,
  npcIds: string[]
): StoryNpcDef | null {
  const q = query.toLowerCase().trim();
  if (!q) return null;
  for (const id of npcIds) {
    const npc = STORY_NPCS[id];
    if (!npc) continue;
    if (
      npc.name.toLowerCase().includes(q) ||
      npc.shortName.toLowerCase().includes(q) ||
      npc.aliases.some((a) => a === q || a.includes(q) || q.includes(a))
    ) {
      return npc;
    }
  }
  return null;
}

function matchItem(
  query: string,
  itemIds: string[]
): StoryItemDef | null {
  const q = query.toLowerCase().trim();
  if (!q) return null;
  for (const id of itemIds) {
    const item = STORY_ITEMS[id];
    if (!item) continue;
    if (
      item.name.toLowerCase().includes(q) ||
      item.aliases.some((a) => a === q || a.includes(q) || q.includes(a))
    ) {
      return item;
    }
  }
  return null;
}

function buildDesireEpilogue(
  desire: HeartsDesireId,
  storylineId: StorylineId,
  name: string
): string {
  if (desire === 'true-love') {
    if (storylineId === 'lost-codicil') {
      return `Heart’s Desire — Find True Love: Over celebratory ratafia in the conservatory, Solicitor Arthur Hale lingers bashfully beside you—confessing that your wit and courage have quite stolen his heart.`;
    }
    if (storylineId === 'masquerade-match') {
      return `Heart’s Desire — Find True Love: Watching Julian and Eleanor waltz together, you catch a warm, admiring smile across the candlelight—your own dance card is booked solid for every assembly in London!`;
    }
    return `Heart’s Desire — Find True Love: Mr. Peregrine Wilde dedicates his next volume of lyric sonnets solely to "${name}, whose brilliance outshines every chandelier in Mayfair."`;
  }
  if (desire === 'family-honor') {
    return `Heart’s Desire — Protect Family Honor: Dowager Lady Pemberton raises her crystal glass at supper to toast ${name}’s impeccable poise, securing your household’s standing at the very pinnacle of the Season.`;
  }
  return `Heart’s Desire — Uncover the Truth: Not a single secret of Ashbourne Hall escaped your keen observation; guests already whisper that no mystery in England is safe when ${name} enters a drawing room.`;
}

function finalizeEnding(
  next: ActiveGameSession,
  command: string,
  endingId: string,
  title: string,
  tier: EndingUnlock['tier'],
  paragraphs: string[],
  roll?: DiceRollOutcome
): ActiveGameSession {
  const desireLine = buildDesireEpilogue(
    next.character.desire,
    next.storylineId,
    next.character.name
  );
  const fullParagraphs = [...paragraphs, desireLine];
  const unlock: EndingUnlock = {
    endingId,
    storylineId: next.storylineId,
    title,
    tier,
    epilogue: fullParagraphs.join(' '),
    unlockedAt: new Date().toLocaleDateString(),
  };

  return {
    ...next,
    lastRoll: roll ?? next.lastRoll,
    completedEnding: unlock,
    log: [
      ...next.log,
      {
        id: makeId(),
        command,
        badge: `★ Ending Unlocked: ${title}`,
        paragraphs: fullParagraphs,
        diceRoll: roll,
        tone: 'epilogue',
      },
    ],
  };
}

function getContextHint(session: ActiveGameSession): string {
  const inv = new Set(session.inventory);
  const f = session.flags;

  if (session.storylineId === 'lost-codicil') {
    if (!inv.has('oak-signet') && !f.codicilRevealed) {
      if (!f.horaceDistracted) {
        return 'Journal Hint: Cousin Horace is guarding the Oak Library (`east` from Foyer). Either `flatter Horace`, `bluff Horace`, or go to the Blue Writing Parlor (`west` from Drawing Room) and `write letter to Cousin Horace` to lure him outside! Also visit the Sunlit Conservatory and Servants’ Corridor for helpful allies.';
      }
      return 'Journal Hint: With Cousin Horace out of the Oak Library, head there and `examine botanical folio` (or `open desk`) to find the Earl’s Oak-Leaf Signet Ring!';
    }
    if (!inv.has('sealed-codicil')) {
      return 'Journal Hint: Carry the Oak-Leaf Signet Ring upstairs (`up` from Grand Foyer) to the East Portrait Gallery, then `examine portrait` and `use signet` to open the secret compartment!';
    }
    if (!f.codicilAuthenticated && !inv.has('postal-receipt')) {
      return 'Journal Hint: You hold the Sealed Crimson Codicil! For the strongest ending, stroll `south` from the Grand Foyer to Ashbourne Village Post Office and `talk to Mr. Hale` (or `give codicil to Lady Pemberton` in the Morning Drawing Room right away).';
    }
    return 'Journal Hint: Everything is ready! Go to the Morning Drawing Room (`west` from Foyer) and `give codicil to Lady Pemberton` to claim victory before Sunday dinner!';
  }

  if (session.storylineId === 'masquerade-match') {
    if (!inv.has('violet-blotter') && !inv.has('sincere-poem')) {
      return 'Journal Hint: First `take crumpled note` and `read note` in the Morning Drawing Room, then explore the Blue Writing Parlor (`west`) to `examine wastebasket`, and visit Captain Sterling in the Rose Garden (`north` from Ballroom) to `talk to Captain Sterling`!';
    }
    if (!f.eleanorKnowsTruth) {
      return 'Journal Hint: Bring either Captain Sterling’s Iron-Gall Letter or the Parma-Violet Blotting Sheet back to Miss Eleanor in the Morning Drawing Room and `give letter to Eleanor` (or `give blotter to Eleanor`)!';
    }
    if (!f.waltzPlaying && !f.bellinghamExposed) {
      return 'Journal Hint: Miss Eleanor knows the truth and awaits in the Grand Ballroom! Pick up the `moonlight waltz` from the Oak Library and `give waltz to Monsieur Laurent` in the Ballroom—or `confront Lord Bellingham` directly!';
    }
    return 'Journal Hint: In the Grand Ballroom (or Rose Garden), `dance` or `talk to Captain Sterling` / `talk to Miss Eleanor` to crown their midsummer romance!';
  }

  // whispered-scandal
  const clueCount =
    (inv.has('tatler-broadsheet') ? 1 : 0) +
    (inv.has('handwriting-sample') ? 1 : 0) +
    (inv.has('lavender-sachet') ? 1 : 0) +
    (inv.has('printer-slug') ? 1 : 0) +
    (f.overheardConservatory ? 1 : 0);

  if (clueCount < 3) {
    return 'Journal Hint: Gather at least 3 Starling clues! 1) `take broadsheet` in the Grand Foyer; 2) `eavesdrop` in the Sunlit Conservatory; 3) `examine secretaire` in the Blue Writing Parlor; 4) check the Servants’ Corridor (`down`) or `talk to Barnaby` at the Village Post Office (`south`).';
  }
  return 'Journal Hint: You have uncovered Miss Penelope Pryce’s secret press! Visit her in the Blue Writing Parlor (`west` from Drawing Room) and choose how to resolve the scandal: `persuade Penelope` for a gentle pact, `bluff Penelope` / `unmask Penelope` for public acclaim, or `write letter to Penelope` to co-author a satirical novel!';
}

/**
 * Executes a single typed or tapped command against the active Regency session,
 * returning the updated immutable session state.
 */
export function executeCommand(
  session: ActiveGameSession,
  rawCommand: string
): ActiveGameSession {
  const trimmed = rawCommand.trim();
  if (!trimmed) return session;

  if (session.completedEnding) {
    return {
      ...session,
      log: [
        ...session.log,
        {
          id: makeId(),
          command: trimmed,
          paragraphs: [
            'This chapter at Ashbourne Hall has reached its curtain call! Use the buttons above to start another storyline or create a new character.',
          ],
        },
      ],
    };
  }

  const ctx = buildParserContext(session);
  const parsed = parsePlayerCommand(trimmed, ctx);

  const next: ActiveGameSession = {
    ...session,
    turn: session.turn + 1,
    roomItems: { ...session.roomItems },
    npcLocations: { ...session.npcLocations },
    npcTrust: { ...session.npcTrust },
    flags: { ...session.flags },
    inventory: [...session.inventory],
    collectedEntries: [...session.collectedEntries],
  };

  const appendLog = (
    paragraphs: string[],
    opts?: {
      roll?: DiceRollOutcome;
      badge?: string;
      tone?: NarrativeEntry['tone'];
    }
  ): ActiveGameSession => ({
    ...next,
    lastRoll: opts?.roll ?? next.lastRoll,
    log: [
      ...next.log,
      {
        id: makeId(),
        command: trimmed,
        paragraphs,
        diceRoll: opts?.roll,
        badge: opts?.badge,
        tone: opts?.tone ?? 'normal',
      },
    ],
  });

  const room = ESTATE_ROOMS[next.currentRoom];
  const roomNpcIds = Object.entries(next.npcLocations)
    .filter(([, r]) => r === next.currentRoom)
    .map(([id]) => id);
  const allNpcIds = Object.keys(next.npcLocations);
  const hereItemIds = next.roomItems[next.currentRoom] ?? [];

  // =========================================================================
  // 1. HELP / HINT / INVENTORY / WAIT
  // =========================================================================
  if (parsed.verb === 'help') {
    return appendLog(
      [
        'Commands at Your Disposal: Try `look`, `examine [object/person]`, `go [north/south/east/west/up/down]`, `talk to [person]`, `flatter [person]`, `persuade [person]`, `bluff [person]`, `eavesdrop`, `take [item]`, `read [item]`, `give [item] to [person]`, `write letter to [person]`, or `dance`.',
        getContextHint(next),
      ],
      { badge: 'Lady’s & Gentleman’s Pocket Guide' }
    );
  }

  if (parsed.verb === 'inventory') {
    const names = next.inventory.map((id) => STORY_ITEMS[id]?.name ?? id);
    return appendLog([
      names.length > 0
        ? `In your reticule & coat pockets, you carry: ${names.join(', ')}.`
        : 'Your pockets carry only a silk handkerchief and an invitation card.',
      `Current Standing: Reputation ${next.reputation}/10 · Scandal ${next.scandal}/5.`,
    ]);
  }

  if (parsed.verb === 'wait') {
    return appendLog([
      'You pause gracefully by the wainscoting as silver teaspoons clink in the distance and grandfather clocks tick through Ashbourne Hall.',
    ]);
  }

  // =========================================================================
  // 2. MOVEMENT (`go north`, `north`, `walk to library`)
  // =========================================================================
  if (parsed.verb === 'go') {
    let destRoomId: RoomId | undefined;
    if (parsed.direction && room.exits[parsed.direction]) {
      destRoomId = room.exits[parsed.direction];
    } else if (parsed.targetText) {
      const dir = DIRECTION_SYNONYMS[parsed.targetText];
      if (dir && room.exits[dir]) {
        destRoomId = room.exits[dir];
      } else {
        // Match adjacent room by name keyword!
        for (const candidateId of Object.values(room.exits)) {
          if (
            candidateId &&
            ESTATE_ROOMS[candidateId].name
              .toLowerCase()
              .includes(parsed.targetText)
          ) {
            destRoomId = candidateId;
            break;
          }
        }
      }
    }

    if (!destRoomId) {
      const available = Object.keys(room.exits).join(', ');
      return appendLog([
        `No doorway leads that way from ${room.name}. Available exits here: ${available}.`,
      ]);
    }

    next.currentRoom = destRoomId;
    const destDef = ESTATE_ROOMS[destRoomId];
    return appendLog(
      [describeRoomLines(destRoomId, next.roomItems, next.npcLocations)],
      { badge: destDef.name }
    );
  }

  // =========================================================================
  // 3. LOOK / EXAMINE / SEARCH
  // =========================================================================
  if (parsed.verb === 'look') {
    const t = parsed.targetText;
    if (!t || t === 'room' || t === 'around' || t === 'here') {
      return appendLog(
        [describeRoomLines(next.currentRoom, next.roomItems, next.npcLocations)],
        { badge: room.name }
      );
    }

    // Storyline 1 Puzzle: Examining folio or desk in Oak Library
    if (
      next.storylineId === 'lost-codicil' &&
      next.currentRoom === 'oak-library' &&
      (t.includes('folio') || t.includes('book') || t.includes('desk') || t.includes('drawer'))
    ) {
      if (!next.flags.horaceDistracted && next.npcLocations['cousin-horace'] === 'oak-library') {
        return appendLog([
          'As you reach toward the Earl’s desk and *Quercus Britannica*, Cousin Horace clears his throat loudly and taps his boot.',
          '“Ahem! Pray do not disturb my late cousin’s bindings!” (Tip: Try `flatter Cousin Horace`, `bluff Cousin Horace`, or visit the Blue Writing Parlor to `write letter to Cousin Horace`!)',
        ]);
      }
      if (!next.flags.signetFound) {
        next.flags.signetFound = true;
        next.inventory.push('oak-signet');
        next.collectedEntries = addCollectedEntry(next.collectedEntries, {
          id: 'clue-folio-motto',
          title: 'Cipher in the Hollowed Folio',
          kind: 'clue',
          source: 'Oak Library',
          body: '“Only my oak-leaf signet opens the gilt frame where I stand watch in the East Portrait Gallery.”',
        });
        return appendLog(
          [
            'With Cousin Horace out of the way, you open the hollowed botanical folio *Quercus Britannica*!',
            'Nestled inside a velvet cutout gleams the Seventh Earl’s **Oak-Leaf Signet Ring**—which you slip safely into your pocket—above a penciled note: *"Only my oak-leaf signet opens the frame where I stand watch upstairs."*',
          ],
          { badge: 'Discovery: Oak-Leaf Signet Ring', tone: 'triumph' }
        );
      }
    }

    // Storyline 1 Puzzle: Examining portrait in Portrait Gallery
    if (
      next.storylineId === 'lost-codicil' &&
      next.currentRoom === 'portrait-gallery' &&
      (t.includes('portrait') || t.includes('painting') || t.includes('frame') || t.includes('earl'))
    ) {
      if (next.inventory.includes('oak-signet') && !next.flags.codicilRevealed) {
        return appendLog([
          'The Seventh Earl’s painted hand points directly toward a tiny oak-leaf recess carved into the gilt frame! You are carrying the **Oak-Leaf Signet Ring**—type `use signet` (or `unlock portrait`) to press it into the catch!',
        ]);
      }
    }

    // Storyline 2 Puzzle: Examining wastebasket / secretaire in Writing Parlor
    if (
      next.storylineId === 'masquerade-match' &&
      next.currentRoom === 'writing-parlor' &&
      (t.includes('wastebasket') || t.includes('basket') || t.includes('secretaire') || t.includes('desk') || t.includes('ink'))
    ) {
      if (!next.flags.blotterFound) {
        next.flags.blotterFound = true;
        next.inventory.push('violet-blotter');
        next.collectedEntries = addCollectedEntry(next.collectedEntries, {
          id: 'clue-violet-blotter',
          title: 'Parma-Violet Forgery Proof',
          kind: 'clue',
          source: 'Blue Writing Parlor',
          body: 'A discarded blotting sheet shows Lord Bellingham practicing Captain Sterling’s initials ("J.S.") in flamboyant Parma-violet ink right beside his own crest!',
        });
        return appendLog(
          [
            'Peering into the woven wastebasket beside the secretaire, you uncover a freshly stained **Parma-Violet Blotting Sheet**!',
            'Held to the lamp, its mirror impression proves beyond doubt that **Lord Bellingham** forged the cruel "J.S." note to break Miss Eleanor’s heart! You pocket the blotter.',
          ],
          { badge: 'Clue Collected: Violet Blotting Sheet', tone: 'triumph' }
        );
      }
    }

    // Storyline 3 Puzzle: Examining secretaire in Writing Parlor
    if (
      next.storylineId === 'whispered-scandal' &&
      next.currentRoom === 'writing-parlor' &&
      (t.includes('secretaire') || t.includes('desk') || t.includes('stationery') || t.includes('blotter'))
    ) {
      if (!next.flags.sampleFound) {
        next.flags.sampleFound = true;
        next.inventory.push('handwriting-sample');
        next.collectedEntries = addCollectedEntry(next.collectedEntries, {
          id: 'clue-starling-draft',
          title: 'The Silver Starling’s Margin Draft',
          kind: 'clue',
          source: 'Blue Writing Parlor',
          body: 'Penned in Miss Penelope Pryce’s neat upright calligraphy and scented with lavender: "Rule 1 of The Silver Starling: Punch upward at arrogant bullies; never wound the kindhearted."',
        });
        return appendLog(
          [
            'Tucked beneath the corner of the satinwood secretaire blotter, you discover a lavender-scented **Starling Satire Draft**!',
            'Its neat, upright calligraphy matches the quiet companion sitting right across the room—Miss Penelope Pryce! You discreetly pocket the draft.',
          ],
          { badge: 'Clue Collected: Starling Satire Draft', tone: 'triumph' }
        );
      }
    }

    // Storyline 3: Examining Mr. Wilde's cuffs
    if (
      next.storylineId === 'whispered-scandal' &&
      next.currentRoom === 'portrait-gallery' &&
      (t.includes('cuff') || t.includes('wilde') || t.includes('poet'))
    ) {
      next.collectedEntries = addCollectedEntry(next.collectedEntries, {
        id: 'clue-wilde-cuffs',
        title: 'Printer’s Ink on Velvet Cuffs',
        kind: 'clue',
        source: 'East Portrait Gallery',
        body: 'Mr. Peregrine Wilde’s cuffs bear black lead-press smudges—the mark of someone carrying proof sheets to the Village Post Office!',
      });
      return appendLog([
        'Your keen eyes catch smudges of black printer’s ink along Mr. Peregrine Wilde’s lace cuffs! He notices your glance with a sheepish grin: “Merely helping a very clever lady deliver her verses to Postmaster Barnaby, I assure you.”',
      ]);
    }

    // Check visible NPCs in room
    const npc = matchNpc(t, roomNpcIds);
    if (npc) {
      const obsBonus =
        next.character.stats.observation >= 2
          ? ' Your trained eye also notices how attentively they watch every doorway.'
          : '';
      return appendLog([
        `${npc.name} (${npc.role}): ${npc.portraitNote}${obsBonus}`,
      ]);
    }

    // Check items in room or inventory
    const item = matchItem(t, [...hereItemIds, ...next.inventory]);
    if (item) {
      const extra = item.readText ? ` Written text: ${item.readText}` : '';
      return appendLog([`${item.name}: ${item.description}${extra}`]);
    }

    // Check room scenery
    for (const [key, desc] of Object.entries(room.scenery)) {
      if (t.includes(key) || key.includes(t)) {
        return appendLog([desc]);
      }
    }

    return appendLog([
      `You observe nothing unusual about "${t}" beyond the refined elegance of ${room.name}.`,
    ]);
  }

  // =========================================================================
  // 4. TAKE ITEM
  // =========================================================================
  if (parsed.verb === 'take') {
    if (!parsed.targetText) {
      return appendLog(['What would you like to take?']);
    }
    const alreadyHeld = matchItem(parsed.targetText, next.inventory);
    if (alreadyHeld) {
      return appendLog([`You already have the ${alreadyHeld.name} in your possession.`]);
    }
    const item = matchItem(parsed.targetText, hereItemIds);
    if (!item) {
      return appendLog([
        `You don't see "${parsed.targetText}" resting openly here to take.`,
      ]);
    }
    if (!item.portable) {
      return appendLog([
        `The ${item.name} is far too heavy to slip into your reticule—try \`examine ${item.aliases[0]}\` instead!`,
      ]);
    }

    next.roomItems[next.currentRoom] = hereItemIds.filter((id) => id !== item.id);
    next.inventory.push(item.id);

    if (item.readText) {
      next.collectedEntries = addCollectedEntry(next.collectedEntries, {
        id: `item-${item.id}`,
        title: item.name,
        kind: item.visualKind === 'broadsheet' ? 'rumor' : 'letter',
        source: room.name,
        body: item.readText,
      });
    }

    return appendLog(
      [
        `You gracefully pocket the **${item.name}**.${
          item.readText ? ` (${item.readText})` : ''
        }`,
      ],
      { badge: `Taken: ${item.name}` }
    );
  }

  // =========================================================================
  // 5. READ / COMPARE ITEM
  // =========================================================================
  if (parsed.verb === 'read') {
    if (
      next.storylineId === 'whispered-scandal' &&
      (parsed.targetText.includes('clue') ||
        parsed.targetText.includes('sample') ||
        parsed.targetText.includes('slug') ||
        parsed.targetText.includes('broadsheet'))
    ) {
      const hasTwo =
        [
          next.inventory.includes('tatler-broadsheet'),
          next.inventory.includes('handwriting-sample'),
          next.inventory.includes('lavender-sachet'),
          next.inventory.includes('printer-slug'),
          Boolean(next.flags.overheardConservatory),
        ].filter(Boolean).length >= 2;

      if (hasTwo) {
        next.flags.deducedStarling = true;
        return appendLog(
          [
            'Comparing the nicked lowercase "g", the lavender scent, and the neat calligraphy side-by-side, the mystery clicks together unmistakably:',
            '**Miss Penelope Pryce** is *The Silver Starling* (with Mr. Wilde smuggling her proof packets to the Village Post)! Visit her in the Blue Writing Parlor to `persuade`, `unmask`, or `write letter` to her!',
          ],
          { badge: 'Deduction Complete!', tone: 'triumph' }
        );
      }
    }

    const item = matchItem(parsed.targetText, [...next.inventory, ...hereItemIds]);
    if (!item) {
      return appendLog([
        'Choose a letter, broadsheet, folio, or note in the room or your pockets to read.',
      ]);
    }
    return appendLog([
      item.readText
        ? `Reading **${item.name}**: ${item.readText}`
        : `${item.name}: ${item.description}`,
    ]);
  }

  // =========================================================================
  // 6. USE / UNLOCK / OPEN
  // =========================================================================
  if (parsed.verb === 'use') {
    const t = parsed.targetText;
    // Storyline 1: Unlocking the Earl's portrait with the Oak-Leaf Signet Ring
    if (
      next.storylineId === 'lost-codicil' &&
      next.currentRoom === 'portrait-gallery' &&
      (t.includes('signet') || t.includes('ring') || t.includes('portrait') || t.includes('frame') || t.includes('painting'))
    ) {
      if (!next.inventory.includes('oak-signet')) {
        return appendLog([
          'The hinged gilt frame has a small oak-leaf recess, but you lack the matching signet ring to release its catch!',
        ]);
      }
      if (!next.flags.codicilRevealed) {
        next.flags.codicilRevealed = true;
        next.inventory.push('sealed-codicil');
        next.collectedEntries = addCollectedEntry(next.collectedEntries, {
          id: 'letter-codicil-found',
          title: 'The Seventh Earl’s Crimson Codicil',
          kind: 'letter',
          source: 'Hidden behind the Seventh Earl’s Portrait',
          body: STORY_ITEMS['sealed-codicil'].readText ?? '',
        });
        return appendLog(
          [
            'With a satisfying brass click, the **Oak-Leaf Signet Ring** turns inside the carved frame! The portrait of the Seventh Earl swings outward two inches, revealing a velvet niche containing the **Sealed Crimson Codicil**!',
            'You secure the codicil in your coat. Now present it (`give codicil to Lady Pemberton` in the Morning Drawing Room, or have `Mr. Hale` authenticate it first at the Village Post Office)!',
          ],
          { badge: 'Found: Sealed Crimson Codicil!', tone: 'triumph' }
        );
      }
    }

    // Ringing foyer bell
    if (next.currentRoom === 'grand-foyer' && t.includes('bell')) {
      return appendLog([
        'You tug the velvet bell-cord; a distant silver chime echoes merrily down in the Servants’ Corridor.',
      ]);
    }

    // Playing harpsichord
    if (next.currentRoom === 'drawing-room' && t.includes('harpsichord')) {
      return appendLog([
        'You play a bright Mozart arpeggio upon the mother-of-pearl keys, earning appreciative nods across the parlor.',
      ]);
    }

    return appendLog([
      'Try a more specific social or investigative command—such as `examine`, `give [item] to [person]`, or `talk to [person]`.',
    ]);
  }

  // =========================================================================
  // 7. EAVESDROP (2d6 + Observation)
  // =========================================================================
  if (parsed.verb === 'eavesdrop') {
    const npcsHere = getNpcsInRoom(next);
    if (npcsHere.length === 0 && next.currentRoom !== 'sunlit-conservatory') {
      return appendLog([
        'Only the ticking clock and rustling curtains answer—there is no one here to eavesdrop upon.',
      ]);
    }

    const bonus =
      next.character.background === 'clever-companion' ? 1 : 0;
    const roll = roll2d6(
      'observation',
      next.character.stats.observation + bonus,
      'Discreet Eavesdropping'
    );

    if (roll.tier === 'misstep') {
      next.scandal = clamp(next.scandal + 1, 0, 5);
      return appendLog(
        [
          'A floorboard creaks betrayingly beneath your slipper! Eyes turn toward the potted fern, raising eyebrows (+1 Scandal), though you recover with a polite remark about the weather.',
        ],
        { roll, tone: 'misstep' }
      );
    }

    if (roll.tier === 'mixed') {
      next.scandal = clamp(next.scandal + 1, 0, 5);
    }

    // Storyline-specific juicy secrets!
    if (
      next.storylineId === 'whispered-scandal' &&
      next.currentRoom === 'sunlit-conservatory'
    ) {
      next.flags.overheardConservatory = true;
      next.collectedEntries = addCollectedEntry(next.collectedEntries, {
        id: 'rumor-conservatory-starling',
        title: 'Overheard by the Conservatory Fountain',
        kind: 'rumor',
        source: 'Lady Camilla Thorne',
        body: '“My dear, I am flattered everyone thinks I am The Silver Starling—but I saw shy Miss Penelope Pryce pass a packet of nicked lead type to Mr. Wilde bound for Barnaby’s Village Post Office!”',
      });
      return appendLog(
        [
          'Concealed behind a fragrant Seville orange tree, you catch Lady Camilla’s hushed confession by the fountain:',
          '“Everyone suspects me of writing *The Tatler*, yet I saw quiet **Miss Penelope Pryce** slip an ink-stained packet to Mr. Wilde bound for **Postmaster Barnaby** in the village!”',
          roll.tier === 'mixed'
            ? '(A passing footman notices you leaning behind the fronds—+1 Scandal, though the secret is yours!)'
            : '(You slip away completely unseen!)',
        ],
        { roll, badge: 'Secret Overheard!', tone: roll.tier }
      );
    }

    if (
      next.storylineId === 'lost-codicil' &&
      next.currentRoom === 'oak-library'
    ) {
      return appendLog(
        [
          'Listening from behind a tall globe, you hear Cousin Horace mutter to himself: “Thank heavens nobody has checked that green *Botanical Folio* on the desk—or spoken to that meddlesome solicitor Hale down in the village!”',
          roll.tier === 'mixed' ? '(Horace squints suspiciously toward your alcove: +1 Scandal.)' : '',
        ].filter(Boolean),
        { roll, tone: roll.tier }
      );
    }

    if (
      next.storylineId === 'masquerade-match' &&
      next.currentRoom === 'grand-ballroom'
    ) {
      return appendLog(
        [
          'Near the refreshment punchbowl, you overhear Lord Bellingham chuckle: “Thank goodness I tossed my Parma-violet blotting sheet into the Blue Writing Parlor wastebasket—Eleanor truly believes Sterling snubbed her!”',
          roll.tier === 'mixed' ? '(Dowager Lady Pemberton raises a brow at your lingering near the punchbowl: +1 Scandal.)' : '',
        ].filter(Boolean),
        { roll, tone: roll.tier }
      );
    }

    return appendLog(
      [
        `Lingering casually out of sight, you glean a helpful tidbit from ${npcsHere[0]?.name ?? 'passing servants'}: ${getContextHint(next).replace('Journal Hint: ', '')}`,
      ],
      { roll, tone: roll.tier }
    );
  }

  // =========================================================================
  // 8. WRITE LETTER TO [NPC]
  // =========================================================================
  if (parsed.verb === 'write') {
    const targetNpc = matchNpc(parsed.targetText, allNpcIds);
    if (!targetNpc) {
      return appendLog([
        'To whom shall you address your letter? Try naming one of the guests at Ashbourne Hall (for example, `write letter to Cousin Horace` or `write letter to Miss Eleanor`).',
      ]);
    }

    const inParlorBonus = next.currentRoom === 'writing-parlor' ? 1 : 0;
    const authorBonus = next.character.background === 'witty-author' ? 1 : 0;
    const roll = roll2d6(
      'wit',
      next.character.stats.wit + inParlorBonus + authorBonus,
      `Composing Letter to ${targetNpc.shortName}`
    );

    // Storyline 1: Luring Cousin Horace out of the Oak Library!
    if (
      next.storylineId === 'lost-codicil' &&
      targetNpc.id === 'cousin-horace'
    ) {
      next.flags.horaceDistracted = true;
      next.npcLocations['cousin-horace'] = 'rose-garden';
      if (roll.tier === 'mixed' || roll.tier === 'misstep') {
        next.scandal = clamp(next.scandal + 1, 0, 5);
      }
      return appendLog(
        [
          'Dipping a crisp goose quill into crimson ink, you pen an irresistible note informing Cousin Horace that a portrait painter awaits him in the Rose Garden to sketch "the future master of Ashbourne."',
          'Moments later, a footman delivers it—and Horace struts out toward the Rose Garden, leaving the **Oak Library** completely unguarded!',
          roll.tier !== 'triumph'
            ? '(A sharp-eyed maid recognizes your playful flourish on the envelope: +1 Scandal, but the ruse works splendidly!)'
            : '',
        ].filter(Boolean),
        { roll, badge: 'Oak Library Cleared!', tone: roll.tier === 'misstep' ? 'mixed' : roll.tier }
      );
    }

    // Storyline 1: Summoning Mr. Hale to the Drawing Room
    if (next.storylineId === 'lost-codicil' && targetNpc.id === 'mr-hale') {
      next.npcLocations['mr-hale'] = 'drawing-room';
      if (!next.inventory.includes('postal-receipt')) {
        next.inventory.push('postal-receipt');
      }
      next.flags.codicilAuthenticated = true;
      return appendLog(
        [
          'Your persuasive note reaches Solicitor Arthur Hale at the Village Post Office! Within minutes he hurries up to the Morning Drawing Room carrying the **Stamped Witness Receipt**, ready to back your discovery.',
        ],
        { roll, badge: 'Mr. Hale Summoned!', tone: 'triumph' }
      );
    }

    // Storyline 2: Writing to Eleanor or Julian to arrange reunion
    if (
      next.storylineId === 'masquerade-match' &&
      (targetNpc.id === 'miss-eleanor' || targetNpc.id === 'captain-sterling')
    ) {
      next.flags.eleanorKnowsTruth = true;
      next.npcLocations['miss-eleanor'] = 'rose-garden';
      next.npcLocations['captain-sterling'] = 'rose-garden';
      return appendLog(
        [
          `You compose a warm, eloquent note explaining Lord Bellingham’s violet-ink forgery and urging ${targetNpc.shortName} toward the lantern-lit **Rose Garden** gazebo!`,
          'Go to the Rose Garden (`north` from the Grand Ballroom) and speak with them—or arrange their waltz in the Ballroom—to seal the match!',
        ],
        { roll, badge: 'Rendezvous Arranged!', tone: 'triumph' }
      );
    }

    // Storyline 3: Proposing a Co-Authorship Deal to Miss Penelope!
    if (
      next.storylineId === 'whispered-scandal' &&
      targetNpc.id === 'miss-penelope'
    ) {
      const clueCount =
        [
          next.inventory.includes('tatler-broadsheet'),
          next.inventory.includes('handwriting-sample'),
          next.inventory.includes('lavender-sachet'),
          next.inventory.includes('printer-slug'),
          Boolean(next.flags.overheardConservatory),
        ].filter(Boolean).length;

      if (clueCount >= 2) {
        return finalizeEnding(
          next,
          trimmed,
          'scandal-coauthors',
          'Co-Authors of the Season',
          'Daring Intrigue',
          [
            'Slipping a sealed note signed *"An Admirer of The Silver Starling"* onto Miss Penelope Pryce’s blotter, you reveal that you have deduced her identity—and propose turning her biting broadsheets into an anonymous three-volume satirical novel!',
            'Penelope’s eyes light up behind her spectacles. She immediately burns the draft mentioning your household, shakes your hand in secret partnership, and by winter your joint novel *Manners & Masks* is the talk of every bookshop in Bath and London!',
          ],
          roll
        );
      }
    }

    return appendLog(
      [
        `You dispatch a gracious note to ${targetNpc.name}, who sends back warm compliments (+1 Trust).`,
      ],
      { roll, tone: roll.tier }
    );
  }

  // =========================================================================
  // 9. DANCE (`dance`, `dance with Captain Sterling`)
  // =========================================================================
  if (parsed.verb === 'dance') {
    const stat: StatKey =
      next.character.background === 'poised-debutante' ? 'composure' : 'charm';
    const roll = roll2d6(
      stat,
      next.character.stats[stat],
      'Ballroom Cotillion & Waltz'
    );

    if (
      next.storylineId === 'masquerade-match' &&
      next.flags.eleanorKnowsTruth &&
      (next.currentRoom === 'grand-ballroom' || next.currentRoom === 'rose-garden')
    ) {
      if (next.flags.waltzPlaying && next.flags.bellinghamExposed) {
        return finalizeEnding(
          next,
          trimmed,
          'match-moonlight-waltz',
          'The Moonlight Waltz',
          'Radiant Triumph',
          [
            'As Monsieur Laurent’s quartet swells into the *Ashbourne Moonlight Waltz*, you lead Captain Julian Sterling across the beeswaxed floor and place Miss Eleanor Vance’s gloved hand in his!',
            'With Lord Bellingham’s violet-ink forgery thoroughly exposed before Dowager Lady Pemberton, the shy sweethearts sweep into the center of the chandelier light to thunderous applause—and announce their betrothal before midnight!',
          ],
          roll
        );
      }
      return finalizeEnding(
        next,
        trimmed,
        'match-spotlight',
        'Stealing the Season’s Spotlight',
        'Daring Intrigue',
        [
          'With an audacious turn across the parquet, you draw Eleanor and Captain Sterling together into the country dance right under Lord Bellingham’s bewildered nose!',
          'Laughter and music drown out Bellingham’s protests as Julian finally confesses his devotion—and Ashbourne Hall hails you as the boldest matchmaker of the county!',
        ],
        roll
      );
    }

    if (roll.tier === 'triumph') {
      next.reputation = clamp(next.reputation + 1, 0, 10);
      return appendLog(
        [
          'Your effortless turns and lively conversation captivate the floor! Dowager matrons nod approvingly behind their silk fans (+1 Reputation).',
        ],
        { roll, tone: 'triumph' }
      );
    }
    if (roll.tier === 'mixed') {
      return appendLog(
        [
          'You execute a spirited country turn—stepping ever so lightly near a hem, yet recovering with a laugh that charms your partner.',
        ],
        { roll, tone: 'mixed' }
      );
    }
    return appendLog(
      [
        'You confuse a left allemande with a promenade! A few good-natured chuckles ripple past, though a gracious curtsy restores your poise.',
      ],
      { roll, tone: 'misstep' }
    );
  }

  // =========================================================================
  // 10. GIVE / SHOW / PRESENT ITEM TO NPC
  // =========================================================================
  if (parsed.verb === 'give') {
    const item = matchItem(
      parsed.targetText,
      [...next.inventory, ...hereItemIds]
    );
    const npc = parsed.secondaryTargetText
      ? matchNpc(parsed.secondaryTargetText, roomNpcIds)
      : getNpcsInRoom(next)[0] ?? null;

    if (!item) {
      return appendLog([
        'Which item from your pockets would you like to present or give?',
      ]);
    }
    if (!npc) {
      return appendLog([
        `Whom would you like to show or give the ${item.name} to? Make sure you are in the same room with them.`,
      ]);
    }

    // Storyline 1: Giving Earl's Spectacles to Mrs. Finch
    if (item.id === 'earl-spectacles' && npc.id === 'mrs-finch') {
      next.inventory = next.inventory.filter((id) => id !== 'earl-spectacles');
      next.npcTrust['mrs-finch'] = (next.npcTrust['mrs-finch'] ?? 0) + 2;
      next.reputation = clamp(next.reputation + 1, 0, 10);
      next.collectedEntries = addCollectedEntry(next.collectedEntries, {
        id: 'clue-mrs-finch-secret',
        title: 'Mrs. Finch’s Secret of the Portrait',
        kind: 'clue',
        source: 'Head Housekeeper Martha Finch',
        body: '“His Lordship hid his gold oak-leaf signet inside the green Botanical Folio in the Library—and that ring unlocks the hinged frame of his portrait in the East Gallery upstairs!”',
      });
      return appendLog(
        [
          'Mrs. Finch presses a hand to her heart as you return the late Earl’s tortoiseshell spectacles (+1 Reputation).',
          '“Bless you, my dear! Listen closely: His Lordship hid his **Oak-Leaf Signet Ring** inside the green *Botanical Folio* in the Oak Library—and that ring opens a secret hinge on his grand portrait upstairs in the **East Portrait Gallery**!”',
        ],
        { badge: 'Housekeeper’s Secret Unlocked!', tone: 'triumph' }
      );
    }

    // Storyline 1: Showing codicil to Mr. Hale
    if (item.id === 'sealed-codicil' && npc.id === 'mr-hale') {
      next.flags.codicilAuthenticated = true;
      if (!next.inventory.includes('postal-receipt')) {
        next.inventory.push('postal-receipt');
      }
      return appendLog(
        [
          'Solicitor Arthur Hale adjusts his pince-nez, inspects the crimson wax seal, and beams! “Unmistakably the Seventh Earl’s hand! Take my **Stamped Witness Receipt** and present the codicil to **Lady Pemberton** in the Morning Drawing Room at once!”',
        ],
        { badge: 'Codicil Authenticated!', tone: 'triumph' }
      );
    }

    // Storyline 1 ENDING: Presenting the Sealed Codicil to Lady Pemberton!
    if (item.id === 'sealed-codicil' && npc.id === 'lady-pemberton') {
      const authenticated =
        next.flags.codicilAuthenticated ||
        next.inventory.includes('postal-receipt');

      if (authenticated && next.scandal <= 2) {
        return finalizeEnding(
          next,
          trimmed,
          'codicil-rightful-legacy',
          'The Rightful Legacy Restored',
          'Radiant Triumph',
          [
            'With serene grace, you lay both the **Sealed Crimson Codicil** and Solicitor Hale’s **Stamped Witness Receipt** upon Dowager Lady Pemberton’s silver tea tray.',
            'Lady Pemberton reads every line, fixes a magisterial gaze upon a spluttering Cousin Horace, and raps her fan decisively: “The Seventh Earl’s will is indisputable! Miss Clara Finch shall keep the Sunlit Conservatory and Dower Trust—and Horace may enjoy reading forty volumes of parliamentary debates on his carriage ride back to town!”',
          ]
        );
      }

      if (next.scandal >= 3) {
        return finalizeEnding(
          next,
          trimmed,
          'codicil-scandalous-coup',
          'A Scandalous Coup at Dinner',
          'Daring Intrigue',
          [
            'Amid breathless whispers of your bold escapades around the estate, you flourish the **Sealed Crimson Codicil** right before the assembled tea table!',
            'Though Cousin Horace protests your unorthodox detective work, he cannot deny the Earl’s unbroken crimson wax crest. Lady Pemberton chuckles behind her teacup: “Audaciously done—yet undeniably true! The Conservatory belongs to Miss Clara!”',
          ]
        );
      }

      return finalizeEnding(
        next,
        trimmed,
        'codicil-quiet-settlement',
        'The Dowager’s Binding Decree',
        'Clever Compromise',
        [
          'You present the **Sealed Crimson Codicil** into Dowager Lady Pemberton’s gloved hands. Even without the village postal ledger at hand, the Seventh Earl’s unmistakable signature carries the day!',
          'Lady Pemberton brokers a brisk family settlement before the dinner gong sounds: Miss Clara’s beloved Conservatory is saved forever, and Cousin Horace departs humbled and empty-handed.',
        ]
      );
    }

    // Storyline 2: Showing proof/letter to Eleanor
    if (
      next.storylineId === 'masquerade-match' &&
      npc.id === 'miss-eleanor' &&
      (item.id === 'sincere-poem' || item.id === 'violet-blotter')
    ) {
      next.flags.eleanorKnowsTruth = true;
      next.npcLocations['miss-eleanor'] = 'grand-ballroom';
      next.npcLocations['captain-sterling'] = 'grand-ballroom';
      return appendLog(
        [
          `Miss Eleanor gasps softly as she studies the **${item.name}**—realizing at once that Captain Sterling never wrote that cold violet-ink note!`,
          'Color rushes back to her cheeks: “Lord Bellingham forged it! Meet us in the **Grand Ballroom**—if Monsieur Laurent plays our *Moonlight Waltz* (from the Oak Library) and Bellingham is put in his place, tonight will be unforgettable!”',
        ],
        { badge: 'Rift Healed!', tone: 'triumph' }
      );
    }

    // Storyline 2: Giving Violet Blotter to Lady Pemberton / Lord Bellingham
    if (
      next.storylineId === 'masquerade-match' &&
      item.id === 'violet-blotter' &&
      (npc.id === 'lady-pemberton' || npc.id === 'lord-bellingham')
    ) {
      next.flags.bellinghamExposed = true;
      next.reputation = clamp(next.reputation + 1, 0, 10);
      return appendLog(
        [
          'Presented with the Parma-violet blotting sheet bearing his own monogram alongside practiced "J.S." initials, Lord Bellingham turns pale as chalk!',
          'Dowager Lady Pemberton icily orders his carriage brought round at once (+1 Reputation). Now unite Eleanor and Captain Sterling in the Ballroom (`dance` or `talk to Captain Sterling`)!',
        ],
        { badge: 'Lord Bellingham Exposed!', tone: 'triumph' }
      );
    }

    // Storyline 2: Giving Moonlight Waltz to Monsieur Laurent
    if (
      next.storylineId === 'masquerade-match' &&
      item.id === 'moonlight-waltz' &&
      npc.id === 'monsieur-laurent'
    ) {
      next.inventory = next.inventory.filter((id) => id !== 'moonlight-waltz');
      next.flags.waltzPlaying = true;
      return appendLog(
        [
          'Monsieur Laurent kisses his fingertips in delight! “Magnifique! *The Ashbourne Moonlight Waltz!*” He taps his baton, and warm, soaring violin strains fill the Grand Ballroom!',
          next.flags.eleanorKnowsTruth
            ? 'Eleanor and Captain Sterling stand poised at the edge of the floor—type `dance` or `talk to Captain Sterling` to launch their grand reunion!'
            : 'Now make sure Miss Eleanor learns the truth about the forged note!',
        ],
        { badge: 'Moonlight Waltz Playing!', tone: 'triumph' }
      );
    }

    // Storyline 3: Presenting evidence to Colonel Graves or Lady Camilla
    if (
      next.storylineId === 'whispered-scandal' &&
      (npc.id === 'colonel-graves' || npc.id === 'lady-camilla') &&
      (item.id === 'handwriting-sample' ||
        item.id === 'printer-slug' ||
        item.id === 'lavender-sachet')
    ) {
      const clueCount =
        [
          next.inventory.includes('tatler-broadsheet'),
          next.inventory.includes('handwriting-sample'),
          next.inventory.includes('lavender-sachet'),
          next.inventory.includes('printer-slug'),
          Boolean(next.flags.overheardConservatory),
        ].filter(Boolean).length;

      if (clueCount >= 3) {
        return finalizeEnding(
          next,
          trimmed,
          'scandal-public-unmasking',
          'Unmasked Before the Assembly',
          'Radiant Triumph',
          [
            `Laying out the **${item.name}** alongside your gathered clues before ${npc.name}, you prove beyond a shadow of doubt that overlooked companion **Miss Penelope Pryce** (aided by poet Peregrine Wilde) printed *The Ashbourne Tatler*!`,
            'To everyone’s surprise, Lady Camilla applauds Penelope’s razor-sharp prose—offering her a respectable London column on the spot, provided Ashbourne Hall’s private secrets remain off the press forever!',
          ]
        );
      }
    }

    return appendLog([
      `You show the **${item.name}** to ${npc.name}, who examines it with polite curiosity.`,
    ]);
  }

  // =========================================================================
  // 11. SOCIAL CONVERSATION & DICE MANEUVERS (`talk`, `ask`, `flatter`, `tease`, `persuade`, `bluff`)
  // =========================================================================
  if (
    parsed.verb === 'talk' ||
    parsed.verb === 'ask' ||
    parsed.verb === 'flatter' ||
    parsed.verb === 'tease' ||
    parsed.verb === 'persuade' ||
    parsed.verb === 'bluff'
  ) {
    const npc = parsed.targetText
      ? matchNpc(parsed.targetText, roomNpcIds)
      : getNpcsInRoom(next)[0] ?? null;

    if (!npc) {
      const distant = parsed.targetText
        ? matchNpc(parsed.targetText, allNpcIds)
        : null;
      if (distant) {
        const where = ESTATE_ROOMS[next.npcLocations[distant.id]].name;
        return appendLog([
          `${distant.name} isn't in this room right now (last seen in ${where})—though you could \`write letter to ${distant.shortName}\`!`,
        ]);
      }
      return appendLog([
        'Whom would you like to address here? Check the room illustration above for guests present.',
      ]);
    }

    // --- GENTLE CONVERSATION (`talk` / `ask`, no dice risk) ---
    if (parsed.verb === 'talk' || parsed.verb === 'ask') {
      if (npc.id === 'miss-clara') {
        return appendLog([
          'Miss Clara Finch clasps your hands gratefully among the white orchids: “My guardian loved word-puzzles. He left his **Tortoiseshell Spectacles** right here if you wish to `take spectacles` down to **Mrs. Finch** in the Servants’ Corridor—and he kept a hollowed green *Botanical Folio* on his desk in the Oak Library!”',
        ]);
      }
      if (npc.id === 'mrs-finch') {
        if (next.character.background === 'clever-companion') {
          next.collectedEntries = addCollectedEntry(next.collectedEntries, {
            id: 'clue-mrs-finch-companion',
            title: 'Mrs. Finch’s Confidence',
            kind: 'clue',
            source: 'Clever Companion Perk',
            body: 'The Earl hid his Oak-Leaf Signet inside the Library’s Botanical Folio, and it unlocks the hinged portrait frame in the East Gallery upstairs!',
          });
          return appendLog([
            'Recognizing a fellow observant companion, Mrs. Finch lowers her voice warmly: “I’ll tell you straight, my dear—His Lordship hid his **Oak-Leaf Signet Ring** inside the *Botanical Folio* in the Oak Library, and it opens a secret catch on his portrait upstairs in the **East Portrait Gallery**!”',
          ]);
        }
        if (next.storylineId === 'whispered-scandal') {
          return appendLog([
            'Mrs. Finch nods toward an **Embroidered Starling Sachet** resting on the linen table: “Only one young lady upstairs stitches silver starlings onto her lavender sachets—quiet Miss Penelope Pryce in the Blue Writing Parlor!”',
          ]);
        }
        return appendLog([
          'Mrs. Finch sighs fondly over her copper kettle: “I still miss seeing His Lordship’s **Tortoiseshell Spectacles**—he left them in the Sunlit Conservatory. Bring them safe to me, or `persuade` me you’re on Miss Clara’s side, and I’ll share what I know about the East Gallery!”',
        ]);
      }
      if (npc.id === 'cousin-horace') {
        return appendLog([
          'Cousin Horace puffs out his waistcoat: “Magnificent timber on these shelves, eh? Unless you have come to `flatter` my exquisite taste—or summon me elsewhere—I intend to stand guard right beside this desk until dinner!”',
        ]);
      }
      if (npc.id === 'mr-hale') {
        if (!next.inventory.includes('postal-receipt')) {
          next.inventory.push('postal-receipt');
        }
        next.flags.codicilAuthenticated = true;
        return appendLog(
          [
            'Solicitor Arthur Hale tips his hat with relief: “Thank goodness a sensible ally has inquired! I witnessed the Seventh Earl register a **Crimson Codicil** last Tuesday. Take this **Stamped Witness Receipt**—find the codicil in the manor and `give codicil to Lady Pemberton`!”',
          ],
          { badge: 'Received: Stamped Witness Receipt!' }
        );
      }
      if (npc.id === 'lady-pemberton') {
        if (next.storylineId === 'lost-codicil') {
          return appendLog([
            'Dowager Lady Pemberton sips her Earl Grey: “Horace is an insufferable bore, my dear, yet custom binds my hands unless someone places a signed **Codicil** right upon this tea table before dinner.”',
          ]);
        }
        return appendLog([
          'Dowager Lady Pemberton taps her ivory fan: “A proper ball requires two things: sweet music from Monsieur Laurent, and young people brave enough to speak their true hearts.”',
        ]);
      }
      if (npc.id === 'miss-eleanor') {
        if (next.flags.eleanorKnowsTruth) {
          if (next.currentRoom === 'rose-garden') {
            return finalizeEnding(
              next,
              trimmed,
              'match-garden-engagement',
              'A Secret Garden Engagement',
              'Clever Compromise',
              [
                'Beneath the lantern-lit limestone gazebo in the Rose Garden, Miss Eleanor Vance and Captain Julian Sterling clasp hands away from the prying gossip of the ballroom!',
                'With Bellingham’s violet-ink scheme shattered by your care, Julian places his mother’s pearl ring upon Eleanor’s finger under the midsummer stars—thanking you forever as their truest friend.',
              ]
            );
          }
          return appendLog([
            'Miss Eleanor beams with excitement: “Julian and I are ready! Have Monsieur Laurent play the *Moonlight Waltz* (from the Oak Library) or lead us into a `dance`!”',
          ]);
        }
        return appendLog([
          'Miss Eleanor dabs her eyes quietly: “Look at that crumpled **violet-ink note** beside my saucer (`take crumpled note`)... Why would Captain Sterling write so coldly, when he has never owned violet ink in his life?”',
        ]);
      }
      if (npc.id === 'captain-sterling') {
        if (next.flags.eleanorKnowsTruth) {
          if (next.currentRoom === 'rose-garden') {
            return finalizeEnding(
              next,
              trimmed,
              'match-garden-engagement',
              'A Secret Garden Engagement',
              'Clever Compromise',
              [
                'Beneath the blooming damask roses, Captain Julian Sterling sweeps Miss Eleanor’s hand to his lips at last!',
                'Free from Lord Bellingham’s scheming, the shy naval hero speaks every word of his devotion under the silver moonlight—naming you guest of honor at their autumn wedding.',
              ]
            );
          }
          return finalizeEnding(
            next,
            trimmed,
            'match-moonlight-waltz',
            'The Moonlight Waltz',
            'Radiant Triumph',
            [
              'With Eleanor smiling at his side in the Grand Ballroom, Captain Sterling bows deeply to you before sweeping her onto the parquet floor!',
              'Even Dowager Lady Pemberton dabs a happy tear as the couple’s engagement becomes the triumph of the Midsummer Season.',
            ]
          );
        }
        if (!next.inventory.includes('sincere-poem')) {
          next.inventory.push('sincere-poem');
          return appendLog(
            [
              'Captain Sterling exhales with heartfelt relief when you ask gently: “I snubbed Miss Eleanor? Heaven forbid! I write only in plain black iron-gall ink!”',
              'He presses **Captain Sterling’s Iron-Gall Letter** into your hand: “Pray `give letter to Eleanor`—and check the **Blue Writing Parlor** (`west` of the Drawing Room), for I smelled Lord Bellingham’s Parma-violet ink in there earlier!”',
            ],
            { badge: "Received: Captain Sterling's Letter" }
          );
        }
        return appendLog([
          'Captain Sterling looks toward the ballroom windows hopefully: “Deliver my iron-gall letter to Eleanor, and uncover Bellingham’s forgery in the Writing Parlor!”',
        ]);
      }
      if (npc.id === 'lord-bellingham') {
        return appendLog([
          'Lord Bellingham adjusts his cravat—releasing a distinct whiff of French Parma violets! “A pity gallant sailors are so fickle, wouldn’t you say? Soon Miss Vance will welcome a more... fashionable suitor.” (Try `confront Bellingham` once you find proof in the Blue Writing Parlor!)',
        ]);
      }
      if (npc.id === 'monsieur-laurent') {
        return appendLog([
          'Monsieur Laurent sighs over his violin stand: “Ah, my quartet lacks a truly romantic centrepiece! I left the **Ashbourne Moonlight Waltz Score** in the **Oak Library**—if someone brings it (`give waltz to Laurent`), the whole ballroom will swoon!”',
        ]);
      }
      if (npc.id === 'colonel-graves') {
        return appendLog([
          'Colonel Graves bristles: “*The Ashbourne Tatler* dared call my war stories ‘soporific’! Bring me proof of who prints this broadsheet, or `flatter` an old soldier’s nerves before I summon the constable!”',
        ]);
      }
      if (npc.id === 'lady-camilla') {
        return appendLog([
          'Lady Camilla laughs behind her fan: “Everyone assumes I write *The Tatler* because I enjoy a good epigram—try `eavesdrop`ping around here or speaking with Mr. Wilde upstairs if you want the real ink-stained culprit!”',
        ]);
      }
      if (npc.id === 'mr-wilde') {
        return appendLog([
          'Mr. Peregrine Wilde winks over a volume of verse (try `examine cuffs`!): “A poet never betrays his muse—though Postmaster Barnaby down in the village keeps very poor secrets about pocket printing-type!”',
        ]);
      }
      if (npc.id === 'postmaster-barnaby') {
        if (
          next.character.background === 'clever-companion' &&
          !next.inventory.includes('printer-slug')
        ) {
          next.inventory.push('printer-slug');
          return appendLog(
            [
              'Postmaster Barnaby beams at a fellow trusted villager: “You’ve an honest face! Someone ordered pocket printing-type initialed *P.P. & P.W.*—and left behind this **Nicked Lead \'g\' Type-Slug** matching *The Tatler*!”',
            ],
            { badge: "Clue Received: Nicked 'g' Type-Slug!" }
          );
        }
        return appendLog([
          'Postmaster Barnaby taps a small parcel behind his brass scale: “Official postal confidentiality, hem-hem! Though if you `persuade Barnaby` or `flatter Barnaby`, I might show you who ordered a pocket printing-press slug with a nicked letter *g*!”',
        ]);
      }
      if (npc.id === 'miss-penelope') {
        return appendLog([
          'Miss Penelope Pryce looks up calmly from the satinwood secretaire, faint lavender drifting from her cuffs: “People rarely notice the companion in the corner—until their vanities appear in print. Gather your clues if you wish to `persuade Penelope`, `unmask Penelope`, or `write letter to Penelope`.”',
        ]);
      }
      return appendLog([
        `${npc.name} inclines their head graciously and exchanges pleasantries about the country air.`,
      ]);
    }

    // --- RISKY DICE SOCIAL MANEUVERS (`flatter`, `tease`, `persuade`, `bluff`) ---
    const statMap: Record<'flatter' | 'tease' | 'persuade' | 'bluff', StatKey> = {
      flatter: 'charm',
      tease: 'wit',
      persuade: 'wit',
      bluff: 'composure',
    };
    const stat = statMap[parsed.verb];
    const roll = roll2d6(
      stat,
      next.character.stats[stat],
      `${parsed.verb[0].toUpperCase()}${parsed.verb.slice(1)}ing ${npc.shortName}`
    );

    if (roll.tier === 'triumph') {
      next.reputation = clamp(next.reputation + 1, 0, 10);
      next.npcTrust[npc.id] = (next.npcTrust[npc.id] ?? 0) + 2;
    } else if (roll.tier === 'mixed') {
      next.scandal = clamp(next.scandal + 1, 0, 5);
      next.npcTrust[npc.id] = (next.npcTrust[npc.id] ?? 0) + 1;
    } else {
      if (next.character.background !== 'poised-debutante') {
        next.scandal = clamp(next.scandal + 1, 0, 5);
      }
    }

    // Specific NPC social maneuver payoffs!
    if (npc.id === 'cousin-horace' && roll.tier !== 'misstep') {
      next.flags.horaceDistracted = true;
      next.npcLocations['cousin-horace'] = 'drawing-room';
      return appendLog(
        [
          parsed.verb === 'bluff'
            ? 'With icy composure, you inform Cousin Horace that Lady Pemberton is admiring a rival cousin in the Drawing Room! Alarmed, Horace hurries west out of the Library at once!'
            : 'Puffed up like a prize peacock by your praise, Cousin Horace marches off to the Morning Drawing Room mirrors to practice his dinner speech—leaving the **Oak Library** completely clear for you to `examine botanical folio`!',
          roll.tier === 'mixed'
            ? '(A passing footman suppresses a grin at your transparent ploy: +1 Scandal.)'
            : '',
        ].filter(Boolean),
        { roll, badge: 'Horace Outmaneuvered!', tone: roll.tier }
      );
    }

    if (npc.id === 'mrs-finch' && roll.tier !== 'misstep') {
      next.collectedEntries = addCollectedEntry(next.collectedEntries, {
        id: 'clue-mrs-finch-persuaded',
        title: 'Mrs. Finch’s Secret of the Portrait',
        kind: 'clue',
        source: 'Head Housekeeper Martha Finch',
        body: 'The Earl’s Oak-Leaf Signet inside the Library’s Botanical Folio opens the hinged portrait frame in the East Gallery upstairs!',
      });
      return appendLog(
        [
          'Won over by your sincere warmth, Mrs. Finch confides: “Check the green *Botanical Folio* in the Oak Library for His Lordship’s **Oak-Leaf Signet Ring**—it unlocks his hinged portrait upstairs in the **East Portrait Gallery**!”',
        ],
        { roll, tone: roll.tier }
      );
    }

    if (
      npc.id === 'lord-bellingham' &&
      (parsed.verb === 'bluff' || parsed.verb === 'tease') &&
      (roll.tier !== 'misstep' || next.inventory.includes('violet-blotter'))
    ) {
      next.flags.bellinghamExposed = true;
      return appendLog(
        [
          'You loudly compliment Lord Bellingham on his "unmistakable French Parma-violet ink—the very shade used on forged naval notes!"',
          'Under the sudden gaze of half the ballroom, Bellingham stammers crimson and retreats toward the cloakroom in defeat!',
        ],
        { roll, badge: 'Bellingham Routed!', tone: 'triumph' }
      );
    }

    if (
      npc.id === 'postmaster-barnaby' &&
      roll.tier !== 'misstep' &&
      !next.inventory.includes('printer-slug')
    ) {
      next.inventory.push('printer-slug');
      next.collectedEntries = addCollectedEntry(next.collectedEntries, {
        id: 'clue-barnaby-slug',
        title: 'The Nicked Lead "g" Type-Slug',
        kind: 'clue',
        source: 'Ashbourne Village Post Office',
        body: 'Registered to "P.P. & P.W."—Miss Penelope Pryce and Mr. Peregrine Wilde!',
      });
      return appendLog(
        [
          'Charmed completely, Postmaster Barnaby slides a **Nicked Lead \'g\' Type-Slug** across the pine counter: “Ordered from London by *P.P. & P.W.*—that’s quiet **Miss Penelope Pryce** and **Mr. Wilde**!”',
        ],
        { roll, badge: "Received: Nicked 'g' Type-Slug!", tone: roll.tier }
      );
    }

    // Storyline 3 Endings when confronting or persuading Miss Penelope Pryce!
    if (npc.id === 'miss-penelope') {
      const clueCount =
        [
          next.inventory.includes('tatler-broadsheet'),
          next.inventory.includes('handwriting-sample'),
          next.inventory.includes('lavender-sachet'),
          next.inventory.includes('printer-slug'),
          Boolean(next.flags.overheardConservatory),
        ].filter(Boolean).length;

      if (clueCount >= 2 && roll.tier !== 'misstep') {
        if (parsed.verb === 'bluff') {
          return finalizeEnding(
            next,
            trimmed,
            'scandal-public-unmasking',
            'Unmasked Before the Assembly',
            'Radiant Triumph',
            [
              'Presenting your chain of lavender, calligraphy, and nicked lead-type clues with unshakeable poise, you unmask **Miss Penelope Pryce** as *The Silver Starling* before the evening coach departs!',
              'Penelope surrenders the final unpublished broadsheet with a wry curtsy of respect, your household’s honor shines spotless, and Dowager society hails you as the sharpest mind in the shire!',
            ],
            roll
          );
        }
        if (parsed.verb === 'persuade' || parsed.verb === 'flatter') {
          return finalizeEnding(
            next,
            trimmed,
            'scandal-gentle-pact',
            'The Starling’s Quiet Pact',
            'Clever Compromise',
            [
              'Speaking quietly beside the satinwood secretaire, you show Miss Penelope that you know her secret—yet choose kindness and discretion over public humiliation.',
              'Deeply moved, Penelope consigns the final gossip plate to the fireplace embers, swearing lifelong loyalty to your family and gifting you a silver starling wax seal of friendship.',
            ],
            roll
          );
        }
      }
    }

    // Generic social dice response
    if (roll.tier === 'triumph') {
      return appendLog(
        [
          `Your sparkling address delights ${npc.name}! (+1 Reputation, +2 Trust.) They share an encouraging nod toward your investigation.`,
        ],
        { roll, tone: 'triumph' }
      );
    }
    if (roll.tier === 'mixed') {
      return appendLog(
        [
          `${npc.name} warms to your boldness (+1 Trust), though a nearby gossip overhears the exchange behind her fan (+1 Scandal).`,
        ],
        { roll, tone: 'mixed' }
      );
    }
    return appendLog(
      [
        `Your remark lands slightly off-key, prompting a polite cough from ${npc.name}. Never fear—try gathering a tangible clue or approaching from another social angle!`,
      ],
      { roll, tone: 'misstep' }
    );
  }

  return appendLog([
    `Even in polite Regency company, "${trimmed}" puzzled the footman! Try verbs like \`look\`, \`examine\`, \`go north\`, \`talk to\`, \`flatter\`, \`persuade\`, \`eavesdrop\`, \`take\`, \`give\`, \`write letter to\`, or type \`help\`.`,
  ]);
}
