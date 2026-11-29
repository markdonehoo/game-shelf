#!/usr/bin/env node
/**
 * Builds and strictly validates the 48-scene branching Regency story tree
 * for "The Country Estate" (4 Acts + 6 distinct, satisfying endings).
 * Verifies:
 *  - Zero broken nextId links
 *  - Zero orphan scenes (every scene reachable from 'start')
 *  - Strictly acyclic forward story progression
 *  - All 6 endings genuinely reachable through real player choices
 * Writes verified story JSON to src/games/country-estate/data/story.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/country-estate/data/story.json'
);

const ENDINGS = [
  {
    id: 'grand-romance',
    title: 'A Grand Romance',
    subtitle: 'Hearts Won on the Stone Bridge',
    hint: 'Follow matters of the heart in the gardens and beneath the ballroom chandeliers.',
    emblem: 'heart',
  },
  {
    id: 'estate-heir',
    title: 'The Beloved Estate Heir',
    subtitle: 'Keeper of Pemberton Hall',
    hint: 'Win the Dowager’s admiration with warmth, fairness, and genuine care for the estate.',
    emblem: 'crown',
  },
  {
    id: 'scandalous-novelist',
    title: 'The Scandalous Novelist',
    subtitle: 'The Talk of Every London Parlor',
    hint: 'Trade witty observations with Miss Clara Finch and embrace your literary spark.',
    emblem: 'quill',
  },
  {
    id: 'lifelong-friendship',
    title: 'A Lifelong Friendship',
    subtitle: 'Teacups, Letters & Summer Retreats',
    hint: 'Cultivate kindred spirits over afternoon tea, parlor wit, and quiet loyalty.',
    emblem: 'teacup',
  },
  {
    id: 'amateur-detective',
    title: 'The Amateur Detective',
    subtitle: 'Sharpest Sleuth in the Shire',
    hint: 'Follow your curiosity, find the missing letter, and unravel the Whitmore deed.',
    emblem: 'magnifier',
  },
  {
    id: 'retreat-to-bath',
    title: 'A Quiet Retreat to Bath',
    subtitle: 'Sunlit Rooms on the Royal Crescent',
    hint: 'Savor graceful independence, good books, and a calm, unhurried farewell.',
    emblem: 'book',
  },
];

const FLAGS_META = {
  befriendedDowager: {
    label: 'Befriended the Dowager',
    memory: 'Earned a rare, genuine smile from Dowager Lady Beatrice Whitmore.',
  },
  foundMissingLetter: {
    label: 'Found the Missing Letter',
    memory: 'Discovered a wax-sealed letter from 1798 hidden inside Pemberton Hall.',
  },
  dancedMysteriousGuest: {
    label: 'Danced with the Mysterious Guest',
    memory: 'Shared an unforgettable turn across the ballroom with Mr. Julian Sterling.',
  },
  encouragedNovelist: {
    label: 'Confidante to Miss Finch',
    memory: 'Traded sketches of society’s absurdities with aspiring novelist Clara Finch.',
  },
  walkedWithCaptain: {
    label: 'Rose Walk with Captain Vance',
    memory: 'Strolled through the dewy rose garden beside gallant Captain Henry Vance.',
  },
  solvedDeedMystery: {
    label: 'Uncovered the Whitmore Deed',
    memory: 'Pieced together the true history of the estate’s long-lost conservatory deed.',
  },
};

const NODES = {
  // =========================================================================
  // ACT I: FRIDAY ARRIVAL (12 scenes)
  // =========================================================================
  start: {
    id: 'start',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'The Chestnut Avenue',
    location: 'Carriage Approach, Pemberton Hall',
    paragraphs: [
      'Golden October light slants through twin rows of ancient chestnuts as your hired post-chaise crunches along the gravel drive of Pemberton Hall. Ahead rises the honey-colored stone manor, its tall Georgian windows gleaming like lanterns against the Derbyshire hills.',
      'Your invitation—penned in Dowager Lady Beatrice Whitmore’s unmistakable slanted hand—promised “a brisk weekend of good claret, tolerable music, and altogether too many opinions.” You smooth your gloves as the carriage slows beside the portico.',
    ],
    choices: [
      {
        label: 'Lean out to admire the estate’s architecture and hidden conservatory glass',
        nextId: 'fri_conservatory_glance',
        effects: { traits: { curiosity: 1 } },
      },
      {
        label: 'Rehearse a crisp, playful compliment for Lady Beatrice’s notorious wit',
        nextId: 'fri_wit_rehearsal',
        effects: { traits: { wit: 1 } },
      },
      {
        label: 'Step down with an easy smile and thank the coachman warmly for the brisk ride',
        nextId: 'fri_warm_arrival',
        effects: { traits: { charm: 1 } },
      },
    ],
  },

  fri_conservatory_glance: {
    id: 'fri_conservatory_glance',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'The Glass Wing',
    location: 'Pemberton Portico',
    paragraphs: [
      'As you step onto the limestone terrace, your eye catches the arched glass roof of the eastern conservatory—and a gentleman in a travel-worn dark coat hurrying down its side steps with a leather satchel tucked tightly beneath his arm.',
      'Before you can wonder who arrives by the garden path rather than the front drive, the oak doors swing wide. Mrs. Holloway, the estate’s silver-haired housekeeper, greets you with a brisk curtsey and ushers you into the grand hall.',
    ],
    choices: [
      {
        label: 'Casually ask Mrs. Holloway about the gentleman near the glasshouse',
        nextId: 'fri_hall_greeting',
        effects: {
          traits: { curiosity: 1 },
          journal: 'Spotted a mysterious gentleman slipping past the eastern conservatory.',
        },
      },
      {
        label: 'Keep the sighting to yourself and enter the drawing room poised',
        nextId: 'fri_hall_greeting',
        effects: { traits: { wit: 1 } },
      },
    ],
  },

  fri_wit_rehearsal: {
    id: 'fri_wit_rehearsal',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'The Grand Stair',
    location: 'Entrance Hall',
    paragraphs: [
      'The entrance hall smells faintly of beeswax, cedarwood, and autumn roses. A portrait of a stern Tudor ancestor glares down beside a decidedly more cheerful painting of a spaniel sitting on a velvet cushion.',
      '“Ah, you noticed Sir Barnaby,” murmurs a bright-eyed young lady near the stairs, snapping a tiny pocket notebook shut. “I am Clara Finch. Everyone assumes the stern gentleman is the ancestor—actually, Lady Beatrice prefers the spaniel.”',
    ],
    choices: [
      {
        label: '“A woman of impeccable taste—spaniels rarely lecture at dinner.”',
        nextId: 'fri_hall_greeting',
        effects: {
          traits: { wit: 1 },
          flags: { encouragedNovelist: true },
          journal: 'Shared a quick laugh with Clara Finch beneath the hall portraits.',
        },
      },
      {
        label: '“Is that a notebook I spotted? Are we all characters in the making?”',
        nextId: 'fri_hall_greeting',
        effects: {
          traits: { curiosity: 1, charm: 1 },
          flags: { encouragedNovelist: true },
        },
      },
    ],
  },

  fri_warm_arrival: {
    id: 'fri_warm_arrival',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'A Gracious Welcome',
    location: 'Pemberton Portico',
    paragraphs: [
      'The coachman beams at your kindness, tipping his hat as a footman lifts down your trunk. Standing just inside the sunlit vestibule is a tall officer in a crisp navy waistcoat, holding the door with effortless gallantry.',
      '“Captain Henry Vance, at your service,” he says with a warm, crinkled-eye grin. “Fresh from the sea air and already half-afraid of Lady Beatrice’s whist table. Shall we brave the drawing room together?”',
    ],
    choices: [
      {
        label: 'Accept his arm with delight and ask what brought him from the coast',
        nextId: 'fri_hall_greeting',
        effects: {
          traits: { charm: 1 },
          journal: 'Arrived alongside the genial Captain Henry Vance.',
        },
      },
      {
        label: 'Tease him gently that naval officers ought not to fear a deck of cards',
        nextId: 'fri_hall_greeting',
        effects: {
          traits: { wit: 1, charm: 1 },
          journal: 'Teased Captain Vance about braving Lady Beatrice’s whist table.',
        },
      },
    ],
  },

  fri_hall_greeting: {
    id: 'fri_hall_greeting',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'Tea with the Dowager',
    location: 'The Amber Drawing Room',
    paragraphs: [
      'Dowager Lady Beatrice Whitmore presides over the tea urn like a benevolent empress. Her sharp hazel eyes miss nothing—not the dust on a traveler’s hem, nor the faint blush on her nephew Lord Alistair’s cheeks as he juggles three saucers at once.',
      '“At last, a guest who arrives before the scones lose heart,” Lady Beatrice declares, tapping the empty seat beside her settee. “Tell me plainly, my dear—what brings a person of sense to Derbyshire in October: the scenery, the company, or the hope of a mild scandal?”',
    ],
    choices: [
      {
        label: '“All three, Lady Beatrice—though I hear your scones outshine them all.”',
        nextId: 'fri_dowager_pleased',
        effects: {
          traits: { wit: 1, charm: 1 },
          flags: { befriendedDowager: true },
        },
      },
      {
        label: '“Honest warmth and a house full of stories—Pemberton Hall has both.”',
        nextId: 'fri_dowager_pleased',
        effects: {
          traits: { charm: 1 },
          flags: { befriendedDowager: true },
        },
      },
      {
        label: '“Mostly curiosity—your library and conservatory are whispered of in Bath.”',
        nextId: 'fri_room_choice',
        effects: { traits: { curiosity: 1 } },
      },
    ],
  },

  fri_dowager_pleased: {
    id: 'fri_dowager_pleased',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'A Rare Approving Smile',
    location: 'The Amber Drawing Room',
    paragraphs: [
      'Lady Beatrice’s stern mouth twitches into a genuine, delighted smile. “Hear that, Alistair? Someone who knows how to converse without reciting the barometer readings.” She passes you the finest porcelain cup on the tray.',
      'In a lower voice, meant only for you, she adds, “Keep your eyes open this weekend, my dear. A quiet house grows rusty, and mine has been altogether too full of polite secrets lately.”',
    ],
    choices: [
      {
        label: 'Retire upstairs to unpack and choose your guest suite',
        nextId: 'fri_room_choice',
      },
    ],
  },

  fri_room_choice: {
    id: 'fri_room_choice',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'Unpacking Before Dinner',
    location: 'The Upper Gallery',
    paragraphs: [
      'Mrs. Holloway leads you along the sunlit upper gallery. Two charming guest rooms stand ready: the Bluebell Chamber overlooking the rose garden and lake, or the Cedar Room right beside the gallery stairs leading down to the old library.',
      'As you pause at the threshold, you hear a faint rustle of paper from the library landing below—and soft piano chords drifting up from the parlor.',
    ],
    choices: [
      {
        label: 'Take the Cedar Room and peek over the gallery rail toward the library',
        nextId: 'fri_library_peek',
        effects: { traits: { curiosity: 1 } },
      },
      {
        label: 'Take the Bluebell Chamber and head straight down to the parlor music',
        nextId: 'fri_parlor_music',
        effects: { traits: { charm: 1 } },
      },
    ],
  },

  fri_library_peek: {
    id: 'fri_library_peek',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'The Unannounced Guest',
    location: 'Library Mezzanine',
    paragraphs: [
      'From the carved oak balustrade you glimpse the gentleman in the dark coat—Mr. Julian Sterling, an acquaintance of Lord Alistair’s from London. He stands beside the tall walnut shelves, turning a yellowed estate map carefully in his hands.',
      'Sensing eyes upon him, he looks up. Instead of annoyance, a wry, disarming smile crosses his face. “I promise I am not stealing the silver,” he calls softly. “Merely looking for a chapter Pemberton Hall seems to have mislaid.”',
    ],
    choices: [
      {
        label: 'Descend and trade clever banter about mislaid chapters',
        nextId: 'fri_dinner_table',
        effects: {
          traits: { wit: 1, curiosity: 1 },
          journal: 'Caught Mr. Julian Sterling examining an old estate map in the library.',
        },
      },
      {
        label: 'Offer a warm nod and promise to hear the story over dinner',
        nextId: 'fri_dinner_table',
        effects: {
          traits: { charm: 1 },
          journal: 'Met the intriguing Mr. Julian Sterling in the quiet library.',
        },
      },
    ],
  },

  fri_parlor_music: {
    id: 'fri_parlor_music',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'Chords at Dusk',
    location: 'The Music Room',
    paragraphs: [
      'Golden twilight spills across the pianoforte where Clara Finch is picking out a lively country reel while Captain Vance turns the sheet music with comical concentration—consistently half a bar too early.',
      '“Thank heavens, rescue!” laughs Clara as you enter. “Captain Vance believes Mozart was meant to be played at a full naval gallop.”',
    ],
    choices: [
      {
        label: 'Offer to turn the pages properly while trading cheerful stories',
        nextId: 'fri_dinner_table',
        effects: {
          traits: { charm: 1 },
          journal: 'Spent a merry twilight at the pianoforte with Clara and Captain Vance.',
        },
      },
      {
        label: 'Sit beside Clara to play a playful duet and outpace the Captain',
        nextId: 'fri_dinner_table',
        effects: {
          traits: { wit: 1 },
          flags: { encouragedNovelist: true },
          journal: 'Played a spirited duet with Clara Finch before dinner.',
        },
      },
    ],
  },

  fri_dinner_table: {
    id: 'fri_dinner_table',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'Candlelight & Conversation',
    location: 'The Long Dining Room',
    paragraphs: [
      'Dinner glows beneath twin silver candelabras. Between roasted pheasant and spiced pears, conversation sparkles down the mahogany table. Lord Alistair speaks fondly of restoring the estate’s old orchard, while Lady Beatrice observes every guest over the rim of her claret glass.',
      'Beside you, Mr. Sterling stays politely reserved until Clara playfully asks what makes a country weekend truly memorable.',
    ],
    choices: [
      {
        label: '“A sharp debate at dinner and a secret nobody expects to be solved.”',
        nextId: 'fri_evening_parlor',
        effects: { traits: { curiosity: 1, wit: 1 } },
      },
      {
        label: '“Good company, generous laughter, and not a single dull silence.”',
        nextId: 'fri_evening_parlor',
        effects: { traits: { charm: 1 } },
      },
      {
        label: '“Watching how terribly clever people pretend not to notice each other.”',
        nextId: 'fri_evening_parlor',
        effects: { traits: { wit: 1 } },
      },
    ],
  },

  fri_evening_parlor: {
    id: 'fri_evening_parlor',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'After-Dinner Diversions',
    location: 'The Hearth Parlor',
    paragraphs: [
      'After supper, embers crackle warmly in the marble grate. Three lively circles form across the parlor: Lady Beatrice is shuffling crisp gilt-edged cards for whist, Clara is sketching caricatures near the window seat, and Mr. Sterling has stepped toward the bookcase with a furrowed brow.',
    ],
    choices: [
      {
        label: 'Join Lady Beatrice’s whist table with Captain Vance as your partner',
        nextId: 'fri_whist_night',
        effects: {
          traits: { charm: 1 },
          flags: { befriendedDowager: true },
        },
      },
      {
        label: 'Sit beside Clara on the window seat to trade observations on the guests',
        nextId: 'fri_clara_night',
        effects: {
          traits: { wit: 1 },
          flags: { encouragedNovelist: true },
        },
      },
      {
        label: 'Stroll casually over to Mr. Sterling by the tall mahogany bookcase',
        nextId: 'fri_sterling_night',
        effects: { traits: { curiosity: 1 } },
      },
    ],
  },

  fri_whist_night: {
    id: 'fri_whist_night',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'Trumps & Laughter',
    location: 'The Card Table',
    paragraphs: [
      'Captain Vance plays whist with boundless optimism and questionable math, yet somehow your calm lead wins the rubber by a single diamond. Lady Beatrice taps her fan in amused defeat.',
      '“Well played indeed,” she remarks, eyes twinkling. “Tomorrow morning, join me in the breakfast parlor before the others rise—I value a guest who keeps a cool head.” You retire upstairs feeling warmly at home.',
    ],
    choices: [
      { label: 'Sleep soundly and wake to Saturday morning', nextId: 'sat_morning_breakfast' },
    ],
  },

  fri_clara_night: {
    id: 'fri_clara_night',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'A Pocket Notebook',
    location: 'The Window Seat',
    paragraphs: [
      'Clara opens her little leather notebook just an inch—filled with sparkling dialogue and gentle satire of Bath’s pump rooms. “I am writing a novel,” she whispers, eyes shining. “Only—my aunt thinks young ladies should stick to watercolor turnips. Your remarks tonight were gold!”',
      'You promise to keep her secret and trade notes tomorrow in the village bookshop. The firelight softens as the house settles for the night.',
    ],
    choices: [
      { label: 'Sleep soundly and wake to Saturday morning', nextId: 'sat_morning_breakfast' },
    ],
  },

  fri_sterling_night: {
    id: 'fri_sterling_night',
    act: 1,
    actTitle: 'Act I · Friday Arrival',
    chapter: 'A Whisper of 1798',
    location: 'The Parlor Bookcase',
    paragraphs: [
      'Mr. Sterling lowers his voice as you join him beside a row of leather-bound county histories. “My late grandfather helped design Pemberton’s glass conservatory,” he admits quietly. “Before he passed, he spoke of a missing letter proving the eastern meadow belongs to the estate’s trust—not a greedy neighbor eyeing it.”',
      '“If you have an eye for odd corners,” he adds with a guarded half-smile, “the old library holds more than dusty sermons.”',
    ],
    choices: [
      {
        label: 'Sleep soundly and wake to Saturday morning',
        nextId: 'sat_morning_breakfast',
        effects: {
          journal: 'Learned that Mr. Sterling is searching for a 1798 letter about the eastern meadow.',
        },
      },
    ],
  },

  // =========================================================================
  // ACT II: SATURDAY MORNING STROLL & PARLOR (12 scenes)
  // =========================================================================
  sat_morning_breakfast: {
    id: 'sat_morning_breakfast',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Crisp Morning Light',
    location: 'The Breakfast Parlor',
    paragraphs: [
      'Saturday dawns clear and sparkling, mist curling like ribbons over Pemberton Lake. The breakfast sideboard offers warm brioche, blackberry preserves, and silver pots of Darjeeling.',
      'Four delightful plans unfold across the morning table: the gardens are heavy with dew, the old library stands hushed and inviting, the Dowager awaits a companion for her morning walk, and Clara is tying her bonnet for a jaunt to the village bookshop.',
    ],
    choices: [
      {
        label: 'Stroll the Rose Walk & Orangery with Captain Henry Vance',
        nextId: 'sat_rose_walk',
        effects: {
          traits: { charm: 1 },
          flags: { walkedWithCaptain: true },
        },
      },
      {
        label: 'Explore the Old Library & hidden shelves with Mr. Julian Sterling',
        nextId: 'sat_old_library',
        effects: { traits: { curiosity: 1 } },
      },
      {
        label: 'Walk to the village bookshop and tea shop with Miss Clara Finch',
        nextId: 'sat_village_bookshop',
        effects: {
          traits: { wit: 1 },
          flags: { encouragedNovelist: true },
        },
      },
      {
        label: 'Take a brisk terrace promenade with Dowager Lady Beatrice',
        nextId: 'sat_dowager_walk',
        effects: {
          traits: { charm: 1 },
          flags: { befriendedDowager: true },
        },
      },
    ],
  },

  sat_rose_walk: {
    id: 'sat_rose_walk',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Dew on the Petals',
    location: 'The Walled Rose Garden',
    paragraphs: [
      'Autumn roses—apricot, cream, and deep claret—spill over the brick arches as you walk beside Captain Vance. Without the bustle of the parlor, his warmth feels effortless and sincere.',
      '“At sea, one dreams of quiet mornings exactly like this,” he says softly, pausing by the stone sundial. “And of finding someone who makes even a rainy Tuesday feel like a holiday.” Glinting beneath the sundial’s base, you also spot the brass corner of a tiny tin dispatch box!',
    ],
    choices: [
      {
        label: 'Smile warmly at his words and linger together by the lake bridge',
        nextId: 'sat_bridge_moment',
        effects: { traits: { charm: 1 } },
      },
      {
        label: 'Kneel beside the sundial together to inspect the hidden tin box',
        nextId: 'sat_find_letter',
        effects: { traits: { curiosity: 1 } },
      },
    ],
  },

  sat_bridge_moment: {
    id: 'sat_bridge_moment',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'The Stone Bridge',
    location: 'Pemberton Lake',
    paragraphs: [
      'Swans glide across the glassy pond below the stone bridge. Captain Vance tells you stories of Lisbon harbors, stubborn midshipmen, and his dream of buying a sunlit cottage with a walled orchard.',
      'When he asks if you will save him the first country dance at tonight’s ball, his earnest grin makes the crisp morning air feel positively summery.',
    ],
    choices: [
      {
        label: 'Promise him the dance with a bright, unguarded smile',
        nextId: 'sat_afternoon_tea',
        effects: {
          traits: { charm: 1 },
          journal: 'Promised Captain Vance a dance beneath tonight’s ballroom lanterns.',
        },
      },
      {
        label: 'Reply playfully that he must first prove he can keep time with the orchestra',
        nextId: 'sat_afternoon_tea',
        effects: {
          traits: { wit: 1, charm: 1 },
          journal: 'Shared lively banter with Captain Vance on the stone bridge.',
        },
      },
    ],
  },

  sat_old_library: {
    id: 'sat_old_library',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Dust Motes & Folios',
    location: 'The Old Library',
    paragraphs: [
      'Tall windows flood the oak-paneled library with slanted autumn sun. Mr. Sterling stands atop a rolling wooden ladder, handing down a leather portfolio of conservatory blueprints dated 1798.',
      '“Look at the architect’s margin note,” he says, descending to stand beside you at the reading table. “He wrote: ‘The true deed rests where the winter roses never fade.’ Now what on earth does that mean?”',
    ],
    choices: [
      {
        label: '“A painted rose—check behind the floral folio or conservatory portrait!”',
        nextId: 'sat_find_letter',
        effects: { traits: { curiosity: 1, wit: 1 } },
      },
      {
        label: 'Search the botanical atlas on the brass lectern together',
        nextId: 'sat_find_letter',
        effects: { traits: { curiosity: 1 } },
      },
    ],
  },

  sat_find_letter: {
    id: 'sat_find_letter',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'The Wax-Sealed Secret',
    location: 'Conservatory Alcove',
    paragraphs: [
      'Your hunch pays off magnificently! Tucked safely inside a hollowed botanical binding—dry and intact after thirty years—lies a folded cream parchment bearing the Whitmore wax seal.',
      'Inside is a clear, affectionate letter from the late Lord Whitmore confirming that the eastern meadow and glasshouse were gifted permanently to the estate’s charitable orchard trust, along with a small map marking the vault ledger in the parlor!',
    ],
    choices: [
      {
        label: 'Tuck the letter safely into your reticule to compare with the parlor ledger',
        nextId: 'sat_afternoon_tea',
        effects: {
          traits: { curiosity: 1 },
          flags: { foundMissingLetter: true },
        },
      },
      {
        label: 'Share the triumph with a clever remark about never underestimating a reader',
        nextId: 'sat_afternoon_tea',
        effects: {
          traits: { wit: 1, curiosity: 1 },
          flags: { foundMissingLetter: true },
        },
      },
    ],
  },

  sat_village_bookshop: {
    id: 'sat_village_bookshop',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Ink & Cinnamon Buns',
    location: 'High Street, Whitmore Village',
    paragraphs: [
      'The village bookshop jingles warmly as you push open the painted green door. Clara immediately darts toward the circulating library shelf, eyes gleaming as she whispers plot ideas for her Regency comedy of manners.',
      '“Every great novel needs a heroine who sees straight through pomposity,” Clara says over two warm cinnamon buns. “Honestly, half my best lines since yesterday came straight from you! What if we outlined the final chapters together?”',
    ],
    choices: [
      {
        label: 'Enthusiastically co-plot a sparkling climax set at a Derbyshire country ball',
        nextId: 'sat_bookshop_spark',
        effects: {
          traits: { wit: 2 },
          flags: { encouragedNovelist: true },
        },
      },
      {
        label: 'Browse a charming travel guide to Bath’s sunlit Royal Crescent while cheering her on',
        nextId: 'sat_bookshop_bath',
        effects: { traits: { charm: 1, curiosity: 1 } },
      },
    ],
  },

  sat_bookshop_spark: {
    id: 'sat_bookshop_spark',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Two Minds in Mischief',
    location: 'Village Tea Counter',
    paragraphs: [
      'By the time you finish your tea, Clara’s pocket notebook has gained three hilarious chapters—including a pomaded duke defeated by a spaniel and a heroine who solves a family mystery before dessert.',
      '“Wait until London reads this,” Clara laughs, linking her arm with yours for the walk back up the hill. “We shall be the most delightfully scandalous literary duo in England!”',
    ],
    choices: [
      {
        label: 'Return to Pemberton Hall in time for afternoon tea',
        nextId: 'sat_afternoon_tea',
        effects: {
          journal: 'Co-plotted a sparkling satirical novel with Clara Finch in the village.',
        },
      },
    ],
  },

  sat_bookshop_bath: {
    id: 'sat_bookshop_bath',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Postcards from Bath',
    location: 'Village Bookshop',
    paragraphs: [
      'You linger over an engraved folio of Bath’s pale honey terraces, quiet bookshops, and tranquil pump-room mornings. The bookseller slips a ribbon bookmark inside for you, remarking that there is no finer luxury than choosing one’s own quiet pace.',
      'Clara grins warmly. “Whether you conquer society or take sunlit rooms overlooking Bath, promise we shall write every single week.”',
    ],
    choices: [
      {
        label: 'Return to Pemberton Hall in time for afternoon tea',
        nextId: 'sat_afternoon_tea',
        effects: {
          journal: 'Daydreamed of peaceful book-lined rooms on the Royal Crescent in Bath.',
        },
      },
    ],
  },

  sat_dowager_walk: {
    id: 'sat_dowager_walk',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'Confidences on the Terrace',
    location: 'South Terrace',
    paragraphs: [
      'Lady Beatrice walks briskly with her ivory-topped cane, pointing out the beech trees planted in her youth. “Alistair is a dear boy,” she confides, “yet his heart is in London’s parliamentary committees, not these stone walls and tenant cottages.”',
      'She stops and turns her keen gaze upon you. “Pemberton Hall needs someone who treasures both its books and its people. Tell me—if an estate like this were entrusted to your care, what would you change first?”',
    ],
    choices: [
      {
        label: '“Open the library to village scholars and restore the orchard for all.”',
        nextId: 'sat_dowager_impressed',
        effects: { traits: { charm: 1, curiosity: 1 } },
      },
      {
        label: '“Keep the spaniel portrait in pride of place—and double the scone budget.”',
        nextId: 'sat_dowager_impressed',
        effects: { traits: { wit: 1, charm: 1 } },
      },
    ],
  },

  sat_dowager_impressed: {
    id: 'sat_dowager_impressed',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'A Thoughtful Silence',
    location: 'South Terrace',
    paragraphs: [
      'Lady Beatrice gives a brisk, satisfied nod that speaks louder than a hundred compliments. “Sensible, kind, and not a trace of false modesty. Come—the clouds are gathering for a brief shower, and Mrs. Holloway will have set out the lemon curd.”',
      'As you step inside, Mrs. Holloway quietly hands you an envelope she found behind the conservatory clock—an old folded letter dated 1798!',
    ],
    choices: [
      {
        label: 'Thank Mrs. Holloway and keep the mysterious letter safe for tea',
        nextId: 'sat_afternoon_tea',
        effects: {
          flags: { foundMissingLetter: true },
          journal: 'Lady Beatrice spoke warmly of Pemberton Hall’s future—and Mrs. Holloway passed along a 1798 letter.',
        },
      },
      {
        label: 'Set it gently aside on the hall table and enjoy Lady Beatrice’s company',
        nextId: 'sat_afternoon_tea',
        effects: {
          traits: { charm: 1 },
          journal: 'Shared a deeply candid terrace walk with Dowager Lady Beatrice.',
        },
      },
    ],
  },

  sat_afternoon_tea: {
    id: 'sat_afternoon_tea',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'The Parlor Before the Ball',
    location: 'The Sunlit Conservatory',
    paragraphs: [
      'Afternoon tea is served beneath the glass arches of the conservatory, where potted orange trees scent the air. Footmen carry fresh beeswax tapers toward the ballroom in preparation for tonight’s grand assembly.',
      'Lord Alistair mentions with mild dismay that a pompous neighbor, Squire Hargreaves, intends to press his claim to the eastern meadow during tonight’s supper—unless the old 1798 deed turns up.',
    ],
    choices: [
      {
        label: 'Quietly examine the conservatory ledger and cross-check the 1798 clue',
        nextId: 'sat_deed_solved',
        requiresFlag: 'foundMissingLetter',
        effects: {
          traits: { curiosity: 2 },
          flags: { solvedDeedMystery: true },
        },
      },
      {
        label: 'Rally Clara and Captain Vance to plan a cheerful, unforgettable ball',
        nextId: 'sat_dressing_choice',
        effects: { traits: { charm: 1, wit: 1 } },
      },
      {
        label: 'Slip away to the quiet library for an hour of peaceful reading before dressing',
        nextId: 'sat_quiet_interlude',
        effects: { traits: { curiosity: 1 } },
      },
    ],
  },

  sat_deed_solved: {
    id: 'sat_deed_solved',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'The Missing Piece Fits',
    location: 'Conservatory Ledger Desk',
    paragraphs: [
      'Comparing the 1798 letter against the estate’s brass-clasped ledger, everything clicks into sharp focus! Not only does the meadow belong cleanly to Pemberton Hall—Mr. Julian Sterling’s grandfather was the witness who safeguarded the deed.',
      'Mr. Sterling lets out a soft laugh of pure admiration when you show him your deduction. “You solved in one afternoon what London solicitors puzzled over for ten years. Tonight’s ball just became far more interesting.”',
    ],
    choices: [
      {
        label: 'Prepare for the evening in the sunlit dressing room',
        nextId: 'sat_dressing_choice',
        effects: {
          journal: 'Solved the mystery of the 1798 Whitmore deed before the evening ball!',
        },
      },
    ],
  },

  sat_quiet_interlude: {
    id: 'sat_quiet_interlude',
    act: 2,
    actTitle: 'Act II · Saturday Stroll & Parlor',
    chapter: 'A Quiet Hour',
    location: 'The Bluebell Window Seat',
    paragraphs: [
      'Raindrops tap softly against the tall windowpanes as you curl up with a slim volume of essays and a fresh pot of chamomile. For an unhurried hour, the bustle of the manor fades to a comforting hum.',
      'Refreshed and unhurried, you ring for warm water and prepare for the evening’s festivities.',
    ],
    choices: [
      { label: 'Prepare for the evening in the dressing room', nextId: 'sat_dressing_choice' },
    ],
  },

  sat_dressing_choice: {
    id: 'sat_dressing_choice',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'Silk, Ribbons & Candlelight',
    location: 'The Upper Gallery',
    paragraphs: [
      'Twilight settles over Pemberton Hall as footmen light the wall sconces along the grand stair. From the ballroom below rises the joyful tuning of violins and the murmur of arriving carriages.',
      'Before descending to make your entrance, one small detail sets the tone for your evening.',
    ],
    choices: [
      {
        label: 'Pin a fresh sprig of conservatory jasmine at your collar for charm',
        nextId: 'sat_gallery_entrance',
        effects: { traits: { charm: 1 } },
      },
      {
        label: 'Pause by the portrait gallery to compare notes with Clara first',
        nextId: 'sat_clara_entrance',
        effects: { traits: { wit: 1 } },
      },
      {
        label: 'Slip a folded parchment note and silver pencil into your evening reticule',
        nextId: 'sat_ball_prep',
        effects: { traits: { curiosity: 1 } },
      },
    ],
  },

  sat_gallery_entrance: {
    id: 'sat_gallery_entrance',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'The Fragrance of Jasmine',
    location: 'The Grand Staircase',
    paragraphs: [
      'The gentle scent of conservatory jasmine trails behind you as you descend the sweeping oak staircase. Below, Mrs. Holloway beams proudly from the doorway, and Captain Vance straightens his cuffs the instant he spots you.',
      'Even Sir Barnaby the painted spaniel seems to look down with approval as the ballroom doors swing open.',
    ],
    choices: [
      { label: 'Step into the candlelit ballroom', nextId: 'sat_ball_prep' },
    ],
  },

  sat_clara_entrance: {
    id: 'sat_clara_entrance',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'A Whisper on the Landing',
    location: 'The Portrait Gallery',
    paragraphs: [
      'Clara peeks over the carved balustrade, suppressing a giggle. “Squire Hargreaves has worn a cravat so tall he cannot turn his chin to look at the punch bowl,” she whispers. “Tonight is going to be magnificent!”',
      'Linking arms for courage and mischief alike, you sweep down the stairs together into the glittering throng.',
    ],
    choices: [
      { label: 'Step into the candlelit ballroom', nextId: 'sat_ball_prep' },
    ],
  },

  // =========================================================================
  // ACT III: SATURDAY EVENING BALL (12 scenes)
  // =========================================================================
  sat_ball_prep: {
    id: 'sat_ball_prep',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'A Thousand Beeswax Candles',
    location: 'The Grand Ballroom',
    paragraphs: [
      'By eight o’clock, Pemberton Hall’s ballroom shimmers like a jewelry box. Three crystal chandeliers pour warm light over polished oak floors, violins tune in the minstrels’ gallery, and neighbors from every surrounding parish arrive in silk and velvet.',
      'At the foot of the grand stair, three paths of evening adventure beckon at once.',
    ],
    choices: [
      {
        label: 'Accept Mr. Julian Sterling’s bowed hand for the opening quadrille',
        nextId: 'sat_dance_sterling',
        effects: {
          traits: { curiosity: 1, charm: 1 },
          flags: { dancedMysteriousGuest: true },
        },
      },
      {
        label: 'Take the floor with Captain Henry Vance for a lively country dance',
        nextId: 'sat_dance_captain',
        effects: {
          traits: { charm: 2 },
          flags: { walkedWithCaptain: true },
        },
      },
      {
        label: 'Hold court near the punch bowl with Clara and Lady Beatrice',
        nextId: 'sat_parlor_wit_ball',
        effects: {
          traits: { wit: 2 },
          flags: { befriendedDowager: true },
        },
      },
    ],
  },

  sat_dance_sterling: {
    id: 'sat_dance_sterling',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'The Quadrille',
    location: 'Center of the Ballroom',
    paragraphs: [
      'For a gentleman who claimed to prefer dusty libraries, Mr. Sterling dances with surprising grace. As the violins weave through the figures of the quadrille, the guarded reserve melts from his eyes.',
      '“I came to Derbyshire expecting a tedious family errand,” he murmurs as you meet in the center turn. “I did not expect to meet the cleverest partner in three counties.”',
    ],
    choices: [
      {
        label: 'Step onto the moonlit terrace together when the music concludes',
        nextId: 'sat_moonlit_terrace',
        effects: { traits: { charm: 1 } },
      },
      {
        label: 'Steer him toward Squire Hargreaves to settle the meadow question with style',
        nextId: 'sat_squire_confrontation',
        effects: { traits: { wit: 1, curiosity: 1 } },
      },
    ],
  },

  sat_dance_captain: {
    id: 'sat_dance_captain',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'Spinning Beneath Chandeliers',
    location: 'Center of the Ballroom',
    paragraphs: [
      'Captain Vance keeps time with infectious joy—so much so that even the stiffest county squires cannot help smiling as you whirl down the line. When the final chord rings out, you are both breathless and laughing.',
      '“Fresh air before the supper march?” he asks, gesturing toward the tall French doors opening onto the lantern-lit garden terrace.',
    ],
    choices: [
      {
        label: 'Slip out onto the moonlit terrace beside the rose arches',
        nextId: 'sat_moonlit_terrace',
        effects: { traits: { charm: 1 } },
      },
      {
        label: 'Stay inside to witness Squire Hargreaves’s grand supper speech',
        nextId: 'sat_squire_confrontation',
        effects: { traits: { wit: 1 } },
      },
    ],
  },

  sat_parlor_wit_ball: {
    id: 'sat_parlor_wit_ball',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'The Witty Bench',
    location: 'Beside the Chandeliers',
    paragraphs: [
      'Perched beside Lady Beatrice and Clara, you enjoy the finest entertainment in Derbyshire: dry commentary on every towering feather plume and over-rehearsed bow in the room. Lady Beatrice laughs so heartily she nearly drops her lorgnette.',
      '“Look there,” Clara whispers, nudging your sleeve. “Squire Hargreaves is clearing his throat near Lord Alistair. Shall we rescue the evening?”',
    ],
    choices: [
      {
        label: 'Glide gracefully forward to turn the Squire’s speech on its head',
        nextId: 'sat_squire_confrontation',
        effects: { traits: { wit: 1, curiosity: 1 } },
      },
      {
        label: 'Stay by Lady Beatrice’s side and savor a quiet glass of elderflower punch',
        nextId: 'sat_dowager_toast',
        effects: {
          traits: { charm: 1 },
          flags: { befriendedDowager: true },
        },
      },
    ],
  },

  sat_moonlit_terrace: {
    id: 'sat_moonlit_terrace',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'Lanterns & Stars',
    location: 'The Moonlit Terrace',
    paragraphs: [
      'Paper lanterns sway gently along the balustrade, casting warm pools of amber over the damp flagstones. Inside, the orchestra strikes up a tender waltz; out here, only crickets and distant laughter break the velvet quiet.',
      'Whether it is Captain Vance’s earnest warmth or Mr. Sterling’s quiet, devoted gaze, you feel the rare, unmistakable stillness of a moment that might gently change the shape of a whole life.',
    ],
    choices: [
      {
        label: 'Let your heart speak warmly—and agree to meet on the stone bridge at dawn',
        nextId: 'sat_midnight_supper',
        effects: {
          traits: { charm: 2 },
          journal: 'Shared a luminous, heart-stirring conversation beneath the terrace lanterns.',
        },
      },
      {
        label: 'Smile fondly and toast to a weekend of glorious, unexpected friendships',
        nextId: 'sat_midnight_supper',
        effects: {
          traits: { wit: 1, charm: 1 },
          journal: 'Toasted under the stars to kindred spirits and bright tomorrows.',
        },
      },
    ],
  },

  sat_squire_confrontation: {
    id: 'sat_squire_confrontation',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'A Parlor Triumph',
    location: 'The Supper Gallery',
    paragraphs: [
      'Just as blustering Squire Hargreaves raises his glass to announce his “inevitable stewardship” of Pemberton’s eastern meadow, you step neatly into the candlelight.',
      'With calm poise—and the unmistakable authority of someone who has done their homework—you dismantle his claim with a few deft, well-placed facts. A ripple of delighted applause sweeps the room as the Squire mutters about checking his carriage horses.',
    ],
    choices: [
      {
        label: 'Present the 1798 Whitmore deed cleanly to Lady Beatrice and Lord Alistair',
        nextId: 'sat_midnight_supper',
        requiresFlag: 'solvedDeedMystery',
        effects: {
          traits: { curiosity: 2, charm: 1 },
          journal: 'Unveiled the 1798 Whitmore deed before the entire ballroom to thunderous cheers!',
        },
      },
      {
        label: 'Accept the room’s laughter with a witty curtsy and return to the supper tables',
        nextId: 'sat_midnight_supper',
        effects: {
          traits: { wit: 1, charm: 1 },
          journal: 'Outwitted Squire Hargreaves with effortless Regency grace before supper.',
        },
      },
    ],
  },

  sat_dowager_toast: {
    id: 'sat_dowager_toast',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'Elderflower & Wisdom',
    location: 'The Ballroom Alcove',
    paragraphs: [
      'Lady Beatrice watches the dancers with serene satisfaction, tapping her fingers lightly in time with the cellos. “People forget,” she says softly, “that the finest houses are not built of stone—they are built of the friends who return to them.”',
      'Clara raises her glass of elderflower cordial between the two of you. “To Pemberton Hall—and to a weekend worthy of three volumes!”',
    ],
    choices: [
      {
        label: 'Join the midnight supper toast',
        nextId: 'sat_midnight_supper',
        effects: {
          traits: { charm: 1 },
          journal: 'Shared an intimate toast with Lady Beatrice and Clara in the ballroom alcove.',
        },
      },
    ],
  },

  sat_midnight_supper: {
    id: 'sat_midnight_supper',
    act: 3,
    actTitle: 'Act III · Saturday Evening Ball',
    chapter: 'The Midnight Toast',
    location: 'The Grand Dining Hall',
    paragraphs: [
      'At midnight, supper is laid out in joyful abundance: iced syllabub, buttered rolls, spiced cider, and tiny sugar-dusted cakes. The orchestra plays one last gentle country air as candle flames dip low.',
      'Looking around the candlelit table—at Lady Beatrice’s proud gaze, Clara’s twinkling grin, Captain Vance’s warm smile, and Mr. Sterling’s quiet admiration—you realize tomorrow morning’s farewell will hold a choice all its own.',
    ],
    choices: [
      {
        label: 'Retire with a full heart and wake to Sunday morning',
        nextId: 'sun_morning_awakening',
      },
    ],
  },

  // =========================================================================
  // ACT IV: SUNDAY FAREWELL & 6 DISTINCT ENDINGS (10 scenes)
  // =========================================================================
  sun_morning_awakening: {
    id: 'sun_morning_awakening',
    act: 4,
    actTitle: 'Act IV · Sunday Farewell',
    chapter: 'Church Bells & Morning Mist',
    location: 'Pemberton Hall Terrace',
    paragraphs: [
      'Sunday morning arrives in a wash of pale gold, distant parish bells chiming softly across the valley. Trunks stand neatly packed in the entrance hall, and Mrs. Holloway presses a ribbon-tied parcel of lemon shortbread into every traveler’s hand.',
      'Before the carriages roll up the chestnut avenue, you have one last unhurried hour to decide how this unforgettable Derbyshire weekend will shape the chapter ahead.',
    ],
    choices: [
      {
        label: 'Walk down to the stone bridge where someone is waiting with a hopeful heart',
        nextId: 'sun_path_romance',
      },
      {
        label: 'Meet Dowager Lady Beatrice in the sunlit conservatory as she requested',
        nextId: 'sun_path_estate_or_friend',
      },
      {
        label: 'Join Clara and Mr. Sterling in the library for one last sparkling conversation',
        nextId: 'sun_path_wit_or_sleuth',
      },
      {
        label: 'Board the southern post-chaise with your favorite book, bound for tranquil Bath',
        nextId: 'ending_retreat_to_bath',
      },
    ],
  },

  sun_path_romance: {
    id: 'sun_path_romance',
    act: 4,
    actTitle: 'Act IV · Sunday Farewell',
    chapter: 'Upon the Stone Bridge',
    location: 'Pemberton Lake',
    paragraphs: [
      'Frost sparkles lightly on the grass beside the lake. Waiting on the stone bridge—holding a single late-blooming apricot rose—stands the companion who captured your heart beneath the chandeliers last night.',
      '“I know one weekend is terribly brisk by polite standards,” they say with a tender, unmistakable smile. “Yet every conversation with you felt like coming home. May I call upon you—and ask whether our next chapter might be written together?”',
    ],
    choices: [
      {
        label: 'Take the apricot rose and say yes with all your heart',
        nextId: 'ending_grand_romance',
      },
      {
        label: 'Smile warmly and propose a season of letters first—beginning from Bath',
        nextId: 'ending_retreat_to_bath',
      },
    ],
  },

  sun_path_estate_or_friend: {
    id: 'sun_path_estate_or_friend',
    act: 4,
    actTitle: 'Act IV · Sunday Farewell',
    chapter: 'Beneath the Orange Trees',
    location: 'The Sunlit Conservatory',
    paragraphs: [
      'Lady Beatrice sits beside the blooming orange trees, two steaming cups of Darjeeling already poured. “You have brought more life and good sense into these rooms in forty-eight hours than I have seen in five winters,” she says softly.',
      'She taps a velvet-ribboned key resting beside the teapot. “Pemberton Hall needs a true steward—someone who loves its quiet gardens and sharper wits alike. Or, if a grand manor feels too large a hat, simply promise me your faithful friendship and a standing invitation every summer.”',
    ],
    choices: [
      {
        label: 'Accept the ribboned key and embrace your new role as heir of Pemberton Hall',
        nextId: 'ending_estate_heir',
      },
      {
        label: 'Clasp her hands warmly and choose a treasured, unburdened lifelong friendship',
        nextId: 'ending_lifelong_friendship',
      },
    ],
  },

  sun_path_wit_or_sleuth: {
    id: 'sun_path_wit_or_sleuth',
    act: 4,
    actTitle: 'Act IV · Sunday Farewell',
    chapter: 'Quills & Clues',
    location: 'The Old Library',
    paragraphs: [
      'Sunbeams stripe the Persian carpet of the old library. Clara beams over her brimming leather notebook, while Mr. Sterling lays the crisp, restored 1798 estate map beside a magnifying glass.',
      '“You have a rare gift,” Clara says eagerly. “Half the parlor wants to publish our satire in London—and the other half wants you to solve every missing heirloom from Derbyshire to Bath! Which banner shall you raise first?”',
    ],
    choices: [
      {
        label: 'Pick up the quill with Clara and unleash your witty novel upon London society',
        nextId: 'ending_scandalous_novelist',
      },
      {
        label: 'Pick up the magnifying glass and follow your knack for parlor mysteries',
        nextId: 'ending_amateur_detective',
      },
      {
        label: 'Laugh warmly and toast simply to the dearest circle of friends in England',
        nextId: 'ending_lifelong_friendship',
      },
    ],
  },

  // ---------- 6 DISTINCT, SATISFYING ENDINGS ----------
  ending_grand_romance: {
    id: 'ending_grand_romance',
    act: 4,
    actTitle: 'Epilogue',
    chapter: 'A Grand Romance',
    location: 'Pemberton Lake',
    endingId: 'grand-romance',
    paragraphs: [
      'The parish bells seem to ring a little brighter as your hands clasp above the quiet water. Back at the terrace, Lady Beatrice watches through her opera glass with a triumphant “I knew it!” while Clara furiously scribbles the happiest final chapter imaginable.',
      'By spring, the rose arches of Pemberton Hall bloom for a sunlit wedding breakfast—complete with lemon shortbread, lively country reels, and a partnership filled with laughter, wit, and devotion for all the years to come.',
    ],
    choices: [],
  },

  ending_estate_heir: {
    id: 'ending_estate_heir',
    act: 4,
    actTitle: 'Epilogue',
    chapter: 'The Beloved Estate Heir',
    location: 'Pemberton Hall',
    endingId: 'estate-heir',
    paragraphs: [
      'With Lord Alistair’s heartfelt blessing and Lady Beatrice’s delighted mentorship, you take up stewardship of Pemberton Hall. Within a year, the old orchard blossoms anew, the grand library welcomes curious minds from the village, and the conservatory glows year-round.',
      'Every autumn, you host your own lively October weekends—where spaniel portraits hold pride of place, the scones are always warm, and every guest leaves a little happier than they arrived.',
    ],
    choices: [],
  },

  ending_scandalous_novelist: {
    id: 'ending_scandalous_novelist',
    act: 4,
    actTitle: 'Epilogue',
    chapter: 'The Scandalous Novelist',
    location: 'London & Bath Bookshops',
    endingId: 'scandalous-novelist',
    paragraphs: [
      'Six months later, a slender three-volume novel titled “A Weekend in Derbyshire”—published “By a Lady of Considerable Observation”—sells out three printings in a single fortnight. Every parlor from Mayfair to Bath buzzes with guesses about who penned its deliciously sharp banter.',
      'At Pemberton Hall, Lady Beatrice reads Chapter Four aloud beside the fire, chuckling knowingly—while you and Clara quietly sip Earl Grey and outline the sequel.',
    ],
    choices: [],
  },

  ending_lifelong_friendship: {
    id: 'ending_lifelong_friendship',
    act: 4,
    actTitle: 'Epilogue',
    chapter: 'A Lifelong Friendship',
    location: 'The Amber Drawing Room',
    endingId: 'lifelong-friendship',
    paragraphs: [
      'Some weekends pass like brief melodies; this one becomes a lifelong chorus. Every Tuesday brings fat, ink-splattered letters from Clara, crisp estate updates from Lady Beatrice, and cheerful postcards from Captain Vance’s travels.',
      'Every October, your little circle reunites around Pemberton’s crackling hearth for whist, music, and unhurried tea—proving that the grandest fortune in any era is a room full of kindred spirits.',
    ],
    choices: [],
  },

  ending_amateur_detective: {
    id: 'ending_amateur_detective',
    act: 4,
    actTitle: 'Epilogue',
    chapter: 'The Amateur Detective',
    location: 'Across the Shires',
    endingId: 'amateur-detective',
    paragraphs: [
      'Word travels swiftly across English drawing rooms when someone outsmarts a blustering squire with a thirty-year-old wax seal. Before winter sets in, discreet invitations begin arriving from dukes, vicars, and dowagers alike—each enclosing a tiny, puzzling riddle.',
      'With Mr. Sterling’s archive of old maps and your own keen eye, you become the shire’s most beloved parlor sleuth—restoring lost heirlooms and untangling family mysteries over countless cups of tea.',
    ],
    choices: [],
  },

  ending_retreat_to_bath: {
    id: 'ending_retreat_to_bath',
    act: 4,
    actTitle: 'Epilogue',
    chapter: 'A Quiet Retreat to Bath',
    location: 'The Royal Crescent, Bath',
    endingId: 'retreat-to-bath',
    paragraphs: [
      'With a sunlit sitting room overlooking the sweeping golden curve of Bath’s Royal Crescent, your days unfold at the most enviable pace in England: morning walks past the bookshops, afternoon promenades, and evenings beside a warm fire with a stack of borrowed novels.',
      'Friends from Pemberton Hall visit often—bringing news, laughter, and tins of Mrs. Holloway’s shortbread—leaving you serene, independent, and thoroughly delighted with a life entirely your own.',
    ],
    choices: [],
  },
};

// =========================================================================
// STRICT STORY GRAPH VALIDATION
// =========================================================================
const nodeIds = Object.keys(NODES);
const endingIds = new Set(ENDINGS.map((e) => e.id));

// 1. Check every choice target & flag reference exists
for (const node of Object.values(NODES)) {
  if (node.endingId && !endingIds.has(node.endingId)) {
    throw new Error(`Node ${node.id} references unknown ending ${node.endingId}`);
  }
  if (!node.endingId && (!node.choices || node.choices.length === 0)) {
    throw new Error(`Non-ending node ${node.id} has no choices`);
  }
  for (const ch of node.choices ?? []) {
    if (!NODES[ch.nextId]) {
      throw new Error(`Broken link in ${node.id} -> ${ch.nextId}`);
    }
    if (ch.requiresFlag && !FLAGS_META[ch.requiresFlag]) {
      throw new Error(`Unknown requiresFlag "${ch.requiresFlag}" in ${node.id}`);
    }
    if (ch.effects?.flags) {
      for (const f of Object.keys(ch.effects.flags)) {
        if (!FLAGS_META[f]) {
          throw new Error(`Unknown effect flag "${f}" in ${node.id}`);
        }
      }
    }
  }
}

// 2. Check DAG (no cycles)
const visiting = new Set();
const visitedDag = new Set();
function checkCycle(id) {
  if (visiting.has(id)) throw new Error(`Cycle detected involving ${id}`);
  if (visitedDag.has(id)) return;
  visiting.add(id);
  for (const ch of NODES[id].choices ?? []) {
    checkCycle(ch.nextId);
  }
  visiting.delete(id);
  visitedDag.add(id);
}
checkCycle('start');

// 3. Full state-aware BFS reachability (verifies every node & all 6 endings are genuinely reachable!)
const reachableNodes = new Set();
const reachableEndings = new Set();
const seenStates = new Set();
const queue = [{ id: 'start', flags: {} }];

while (queue.length > 0) {
  const { id, flags } = queue.shift();
  const stateKey = `${id}|${Object.keys(flags).sort().join(',')}`;
  if (seenStates.has(stateKey)) continue;
  seenStates.add(stateKey);

  reachableNodes.add(id);
  const node = NODES[id];
  if (node.endingId) {
    reachableEndings.add(node.endingId);
    continue;
  }

  for (const ch of node.choices) {
    if (ch.requiresFlag && !flags[ch.requiresFlag]) continue;
    const nextFlags = { ...flags, ...(ch.effects?.flags ?? {}) };
    queue.push({ id: ch.nextId, flags: nextFlags });
  }
}

const orphans = nodeIds.filter((id) => !reachableNodes.has(id));
if (orphans.length > 0) {
  throw new Error(`Orphan/unreachable scenes: ${orphans.join(', ')}`);
}

const unreachableEndings = ENDINGS.map((e) => e.id).filter(
  (id) => !reachableEndings.has(id)
);
if (unreachableEndings.length > 0) {
  throw new Error(`Unreachable endings: ${unreachableEndings.join(', ')}`);
}

// Wait: let's check scene count! Prompt asked for "45+ interconnected scenes".
console.log(`Total scenes: ${nodeIds.length}`);
console.log(`Reachable scenes: ${reachableNodes.size}/${nodeIds.length}`);
console.log(`Reachable endings: ${reachableEndings.size}/${ENDINGS.length}`);

const payload = {
  startNodeId: 'start',
  endings: ENDINGS,
  flagsMeta: FLAGS_META,
  nodes: NODES,
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`Wrote verified story tree to ${OUT_PATH}`);
