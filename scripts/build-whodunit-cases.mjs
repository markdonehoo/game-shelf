import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/tea-time-whodunit/data/cases.json'
);

// Deterministic PRNG (Mulberry32) so output is 100% reproducible
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function permutations(n) {
  const res = [];
  const arr = Array.from({ length: n }, (_, i) => i);
  function gen(k) {
    if (k === n) {
      res.push([...arr]);
      return;
    }
    for (let i = k; i < n; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      gen(k + 1);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  }
  gen(0);
  return res;
}

// ============================================================================
// Rich Cozy British Character, Location, Object, and Motive Cast Pools
// ============================================================================

const SUSPECT_POOL = [
  {
    name: 'Lady Beatrice',
    icon: '👒',
    bio: 'A sharp-eyed botanist who never attends tea without her floral sunhat.',
  },
  {
    name: 'Professor Aldridge',
    icon: '🧐',
    bio: 'A genial retired historian who pockets interesting curios absentmindedly.',
  },
  {
    name: 'Vicar Thornton',
    icon: '📖',
    bio: 'Village chess champion with an unstoppable sweet tooth for scones.',
  },
  {
    name: 'Miss Penelope',
    icon: '🎨',
    bio: 'A watercolor painter who notices every shadow and smudge in the room.',
  },
  {
    name: 'Colonel Finch',
    icon: '🎖️',
    bio: 'Boisterous collector of vintage clocks who insists on strict punctuality.',
  },
  {
    name: 'Duchess Clara',
    icon: '👑',
    bio: 'Hostess extraordinaire whose prized Persian cat often leads her astray.',
  },
  {
    name: 'Dr. Pemberton',
    icon: '🩺',
    bio: 'Country physician who swears by chamomile tea and cryptic crosswords.',
  },
  {
    name: 'Chef Barnaby',
    icon: '👨‍🍳',
    bio: 'Passionate pastry master fiercely protective of his clotted cream.',
  },
  {
    name: 'Lord Sterling',
    icon: '🎩',
    bio: 'Charming railway enthusiast who knows every train timetable by heart.',
  },
  {
    name: 'Mrs. Marigold',
    icon: '🧶',
    bio: 'Beloved village knitter who somehow hears every whisper in the parish.',
  },
  {
    name: 'Inspector Pippin',
    icon: '🔍',
    bio: 'Off-duty detective who simply cannot stop investigating even on holiday.',
  },
  {
    name: 'Clara Vance',
    icon: '🎻',
    bio: 'Concert violinist traveling with a velvet case and a mischievous smile.',
  },
  {
    name: 'Sir Reginald',
    icon: '🦉',
    bio: 'Birdwatching aristocrat who carries binoculars to every garden party.',
  },
  {
    name: 'Aunt Evelyn',
    icon: '💐',
    bio: 'Prize-winning rose gardener with a dry wit and impeccable manners.',
  },
  {
    name: 'Mr. Crumpet',
    icon: '🐈',
    bio: 'The manor’s pampered ginger tabby, treated like royalty by the staff.',
  },
  {
    name: 'Miss Rosalind',
    icon: '✍️',
    bio: 'Mystery novelist forever jotting down overheard dialogue in her notebook.',
  },
];

const LOCATION_POOLS = {
  manor: [
    { name: 'Conservatory', icon: '🌿' },
    { name: 'Library', icon: '📚' },
    { name: 'Drawing Room', icon: '🛋️' },
    { name: 'Pantry', icon: '🍯' },
    { name: 'Rose Garden', icon: '🌹' },
    { name: 'Sunroom', icon: '☀️' },
    { name: 'Gallery', icon: '🖼️' },
    { name: 'Orchard', icon: '🍎' },
    { name: 'Tea Terrace', icon: '🏡' },
    { name: 'Greenhouse', icon: '🪴' },
  ],
  train: [
    { name: 'Dining Car', icon: '🍽️' },
    { name: 'Observation Deck', icon: '🚂' },
    { name: 'First-Class Cabin', icon: '🛎️' },
    { name: 'Luggage Van', icon: '🧳' },
    { name: 'Parlour Coach', icon: '🛋️' },
    { name: 'Tea Car', icon: '🫖' },
  ],
  village: [
    { name: 'Vicarage Garden', icon: '🌼' },
    { name: 'Boathouse', icon: '🚣' },
    { name: 'Tea Pavilion', icon: '⛺' },
    { name: 'Croquet Lawn', icon: '🏏' },
    { name: 'Bakehouse', icon: '🥐' },
    { name: 'Clocktower', icon: '🕰️' },
    { name: 'Bookshop', icon: '📖' },
    { name: 'Orangery', icon: '🍊' },
  ],
};

const OBJECT_POOL = [
  { name: 'Silver Teapot', icon: '🫖' },
  { name: 'Brass Lorgnette', icon: '👓' },
  { name: 'Velvet Bookmark', icon: '🔖' },
  { name: 'Pocket Watch', icon: '⌚' },
  { name: 'Sugar Tongs', icon: '🥄' },
  { name: 'Porcelain Teacup', icon: '☕' },
  { name: 'Honey Jar', icon: '🍯' },
  { name: 'Lace Handkerchief', icon: '🤍' },
  { name: 'Croquet Mallet', icon: '🏑' },
  { name: 'Brass Key', icon: '🗝️' },
  { name: 'Catnip Mouse', icon: '🐭' },
  { name: 'Fountain Pen', icon: '✒️' },
  { name: 'Pearl Hatpin', icon: '📍' },
  { name: 'Telescope', icon: '🔭' },
  { name: 'Music Box', icon: '🎵' },
  { name: 'Tin of Shortbread', icon: '🍪' },
  { name: 'Silk Ribbon', icon: '🎀' },
  { name: 'Violin Bow', icon: '🎻' },
];

const MOTIVE_POOL = [
  {
    name: 'Secret Recipe',
    icon: '📜',
    phrase: 'wanted the Secret Recipe',
    denouementText: 'a secret recipe',
  },
  {
    name: 'Friendly Wager',
    icon: '🎲',
    phrase: 'made a Friendly Wager',
    denouementText: 'a friendly wager',
  },
  {
    name: 'Blue Ribbon',
    icon: '🏅',
    phrase: 'hoped to win the Blue Ribbon',
    denouementText: 'winning the blue ribbon',
  },
  {
    name: 'Surprise Birthday',
    icon: '🎂',
    phrase: 'was planning a Surprise Birthday',
    denouementText: 'a surprise birthday',
  },
  {
    name: 'Family Heirloom',
    icon: '💎',
    phrase: 'sought a Family Heirloom',
    denouementText: 'a family heirloom',
  },
  {
    name: 'Afternoon Nap',
    icon: '😴',
    phrase: 'craved an Afternoon Nap',
    denouementText: 'a quiet afternoon nap',
  },
  {
    name: 'Missing Letter',
    icon: '✉️',
    phrase: 'searched for a Missing Letter',
    denouementText: 'a missing letter',
  },
  {
    name: 'Second Helping',
    icon: '🍰',
    phrase: 'sneaked a Second Helping',
    denouementText: 'a second helping',
  },
  {
    name: 'Novel Research',
    icon: '📝',
    phrase: 'was doing Novel Research',
    denouementText: 'novel research',
  },
  {
    name: 'Cat’s Mischief',
    icon: '🐾',
    phrase: 'covered up Cat’s Mischief',
    denouementText: 'covering up a cat’s mischief',
  },
];

// ============================================================================
// 36 Distinct Cozy Case Definitions
// ============================================================================

const CASE_BLUEPRINTS = [
  // --- WARM TEA (12 cases, 3x3) ---
  {
    id: 'wt-01',
    difficulty: 'warm-tea',
    title: 'The Vanished Victoria Sponge',
    theme: 'manor',
    settingBlurb:
      'Rain patters gently against the windows of Bramblewood Manor as the afternoon tea trolley rolls in—minus its prized Victoria sponge! Three guests lingered near the kitchen just before the bell rang.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A telltale dusting of powdered sugar clings to the ${pinName}—whoever carried it is our cake connoisseur!`,
    denouementTemplate: (s, l, o) =>
      `${s} sheepishly emerged from the ${l} holding the ${o}—and half a slice of Victoria sponge tucked on a saucer. Everyone forgave the culprit once a second cake was brought from the pantry!`,
  },
  {
    id: 'wt-02',
    difficulty: 'warm-tea',
    title: 'The Switched Earl Grey',
    theme: 'train',
    settingBlurb:
      'Aboard the vintage Brighton Belle Express, someone replaced the conductor’s prized Earl Grey blend with peppermint tea. The steam whistle blows as three passengers exchange knowing glances.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A stray bergamot tea leaf was spotted in the ${pinName}—whoever was there made the switch!`,
    denouementTemplate: (s, l, o) =>
      `${s} confessed from the ${l} while polishing the ${o}, explaining that peppermint calms travel nerves far better. The conductor took one sip and admitted it was actually quite lovely.`,
  },
  {
    id: 'wt-03',
    difficulty: 'warm-tea',
    title: 'The Missing Silver Sugar Tongs',
    theme: 'manor',
    settingBlurb:
      'Tea is poured at Wisteria Cottage, yet the heirloom sugar tongs have vanished right off the silver tray. Only three guests stepped away while the kettle was whistling.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A tiny cube of demerara sugar sat right beside the ${pinName}—whoever held it took the tongs!`,
    denouementTemplate: (s, l, o) =>
      `${s} had tucked the tongs away in the ${l} next to the ${o} to keep the manor’s puppy from knocking them off the table. Tea resumed promptly with extra lumps all around.`,
  },
  {
    id: 'wt-04',
    difficulty: 'warm-tea',
    title: 'Barnaby’s Stolen Velvet Cushion',
    theme: 'manor',
    settingBlurb:
      'The manor’s pampered cat refuses to nap because his favorite tasseled velvet cushion has gone missing! Three tea guests were seen admiring its embroidery earlier.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A trail of ginger cat fur leads directly to the ${pinName}—whoever was there moved the cushion!`,
    denouementTemplate: (s, l, o) =>
      `${s} had borrowed the cushion in the ${l} while tending to the ${o}, completely unaware of the feline protest brewing. Barnaby promptly reclaimed his throne with a victorious purr.`,
  },
  {
    id: 'wt-05',
    difficulty: 'warm-tea',
    title: 'The Croquet Mallet Mix-Up',
    theme: 'village',
    settingBlurb:
      'At Meadowbrook’s sunny lawn party, the champion’s lucky striped croquet mallet was swapped for a garden broom! Three smiling competitors claim complete innocence.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `Fresh grass clippings were tucked beneath the ${pinName}—whoever carried it pulled the prank!`,
    denouementTemplate: (s, l, o) =>
      `${s} burst out laughing near the ${l} with the ${o} in hand, admitting the broom swap was meant to level the playing field. The match went ahead anyway—and the broom scored a hoop!`,
  },
  {
    id: 'wt-06',
    difficulty: 'warm-tea',
    title: 'The Purloined Scone Recipe',
    theme: 'village',
    settingBlurb:
      'Just before the Thistlewick Village Fete, Grandma’s handwritten buttermilk scone card vanished from the tin! Three eager bakers were spotted hovering near the judges’ table.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A smudge of flour marks the doorway of the ${pinName}—whoever was there borrowed the card!`,
    denouementTemplate: (s, l, o) =>
      `${s} returned the card from the ${l} alongside the ${o}, having only copied down the secret pinch of nutmeg. By dusk, the whole village agreed the extra batch was worth the fuss.`,
  },
  {
    id: 'wt-07',
    difficulty: 'warm-tea',
    title: 'The Phantom Bookmark',
    theme: 'manor',
    settingBlurb:
      'Someone slipped a mysterious riddle card into the manor’s prized leather-bound mystery novel—and moved the silk bookmark back three chapters! Three readers visited the shelves today.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A ribbon thread matching the bookmark caught on the ${pinName}—whoever had it left the riddle!`,
    denouementTemplate: (s, l, o) =>
      `${s} grinned from the ${l} while clutching the ${o}, confessing they couldn’t resist turning an afternoon read into a real-life whodunit. Everyone demanded a sequel next Sunday.`,
  },
  {
    id: 'wt-08',
    difficulty: 'warm-tea',
    title: 'The Disappearing Lemon Curd',
    theme: 'village',
    settingBlurb:
      'At the Pemberley Orchard picnic, the prized jar of homemade lemon curd vanished right from the wicker hamper! Three picnickers were seen strolling nearby.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A bright lemon peel was discovered at the ${pinName}—whoever visited there took the jar!`,
    denouementTemplate: (s, l, o) =>
      `${s} had spirited the curd to the ${l} along with the ${o} to chill it in the shade before serving. Generous spoonfuls on warm scones quickly settled the case.`,
  },
  {
    id: 'wt-09',
    difficulty: 'warm-tea',
    title: 'The Runaway Pocket Watch',
    theme: 'train',
    settingBlurb:
      'As the Cotswold Steam Special chugs past rolling hills, the stationmaster’s chiming pocket watch goes missing from the tea tray! Three travelers are still aboard this carriage.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A faint musical chime echoed right beside the ${pinName}—whoever held it found the watch!`,
    denouementTemplate: (s, l, o) =>
      `${s} discovered the watch had slipped beneath the ${o} in the ${l} when the train rounded a bend. It was returned right on the dot of four o’clock tea.`,
  },
  {
    id: 'wt-10',
    difficulty: 'warm-tea',
    title: 'The Misplaced Monocle',
    theme: 'village',
    settingBlurb:
      'Afternoon birdwatching at the Rosewater Orangery came to a humorous halt when the host’s golden monocle vanished mid-sentence! Three helpful guests joined the search.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A glint of polished glass flashed inside the ${pinName}—whoever was there pocketed it by mistake!`,
    denouementTemplate: (s, l, o) =>
      `${s} reached into a pocket in the ${l} right beside the ${o} and pulled out the gleaming monocle with a blush. Turns out it had been mistaken for a magnifying glass!`,
  },
  {
    id: 'wt-11',
    difficulty: 'warm-tea',
    title: 'The Secret Marmalade Swap',
    theme: 'village',
    settingBlurb:
      'At Cloverfield Vicarage, someone swapped the sharp Seville orange marmalade for sweet strawberry jam right before breakfast! Three morning risers look suspiciously cheerful.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A tiny drop of strawberry jam stuck to the ${pinName}—whoever carried it made the swap!`,
    denouementTemplate: (s, l, o) =>
      `${s} owned up in the ${l} next to the ${o}, insisting toast deserves berries on a sunny morning. Both jars ended up on the table, and nobody complained.`,
  },
  {
    id: 'wt-12',
    difficulty: 'warm-tea',
    title: 'The Nibbled Shortbread Tin',
    theme: 'village',
    settingBlurb:
      'Down by Willow Creek Boathouse, the tartan tin of Scottish shortbread was found half-empty before the rowboats even launched! Three guests lingered on the dock.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `Buttery crumbs form a neat trail into the ${pinName}—whoever was there sampled the tin!`,
    denouementTemplate: (s, l, o) =>
      `${s} sat happily in the ${l} with the ${o}, admitting the fresh river breeze made resisting buttery shortbread impossible. A fresh tin was swiftly unpacked for the voyage.`,
  },

  // --- AFTERNOON MYSTERY (12 cases, 4x4) ---
  {
    id: 'am-01',
    difficulty: 'afternoon-mystery',
    title: 'The Great Jam-First Scandal',
    theme: 'manor',
    settingBlurb:
      'A playful Devon-versus-Cornwall debate erupted at Ashford Manor—and someone flipped every single scone on the tiered stand upside down! Four guests wandered the estate before tea.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A swirl of clotted cream smudged the ${pinName}—whoever carried it flipped the scones!`,
    denouementTemplate: (s, l, o) =>
      `${s} confessed in the ${l} while holding the ${o}, declaring that jam-first is the only civilized way to dress a scone. A diplomatic compromise was reached: one of each on every plate.`,
  },
  {
    id: 'am-02',
    difficulty: 'afternoon-mystery',
    title: 'The Vanishing Porcelain Teapot',
    theme: 'train',
    settingBlurb:
      'The Highland Tea Express is gliding past misty lochs, yet its hand-painted blue-and-white teapot has vanished from the trolley! Four distinguished passengers are on the manifest.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A warm ring of steam still lingers on a table in the ${pinName}—whoever was there hid the pot!`,
    denouementTemplate: (s, l, o) =>
      `${s} had whisked the pot into the ${l} beside the ${o} so it wouldn’t rattle off the tray during the mountain climb. Hot Darjeeling was poured to cheers from the whole carriage.`,
  },
  {
    id: 'am-03',
    difficulty: 'afternoon-mystery',
    title: 'The Rose Show Ribbon Switch',
    theme: 'manor',
    settingBlurb:
      'Moments before judging at Larkspur Conservatory, the first-prize satin ribbon mysteriously moved onto the tiniest potted daisy! Four garden enthusiasts were strolling the paths.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A stray rose petal rested right beside the ${pinName}—whoever carried it moved the ribbon!`,
    denouementTemplate: (s, l, o) =>
      `${s} smiled from the ${l} holding the ${o}, admitting the humble daisy deserved its moment in the spotlight. The judges laughed and awarded it a special 'Best Spirit' rosette.`,
  },
  {
    id: 'am-04',
    difficulty: 'afternoon-mystery',
    title: 'The Whispering Clocktower Key',
    theme: 'village',
    settingBlurb:
      'Bramwell Abbey’s old chime clock stopped at ten to four—right before teatime—because its brass winding key disappeared! Four visitors explored the grounds this afternoon.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A faint smudge of clock oil appeared in the ${pinName}—whoever was there borrowed the key!`,
    denouementTemplate: (s, l, o) =>
      `${s} produced the winding key in the ${l} alongside the ${o}, hoping to stretch out a peaceful afternoon by just ten more minutes. The chimes rang out merrily once more.`,
  },
  {
    id: 'am-05',
    difficulty: 'afternoon-mystery',
    title: 'The Midnight Pantry Raid',
    theme: 'manor',
    settingBlurb:
      'Morning light at Honeysuckle Grange revealed an empty trifle bowl and four suspiciously well-rested houseguests. Everyone insists they slept soundly all night!',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A tiny dab of raspberry jelly glistens on the ${pinName}—whoever had it raided the trifle!`,
    denouementTemplate: (s, l, o) =>
      `${s} blushed in the ${l} with the ${o}, confessing that a midnight stroll somehow detoured straight through the pantry. Even the cook was flattered the trifle vanished so thoroughly.`,
  },
  {
    id: 'am-06',
    difficulty: 'afternoon-mystery',
    title: 'The Stolen Crossword Clue',
    theme: 'train',
    settingBlurb:
      'Someone neatly clipped out 14-Across from the Sunday newspaper aboard the Devon Coastal Flyer before the host could finish it! Four clever travelers are enjoying the coastal view.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A tiny paper snippet fluttered onto the floor of the ${pinName}—whoever was there snipped it!`,
    denouementTemplate: (s, l, o) =>
      `${s} unfolded the missing clue in the ${l} next to the ${o}, explaining it was a rare pun too brilliant not to save for a scrapbook. Together, the carriage solved the final square.`,
  },
  {
    id: 'am-07',
    difficulty: 'afternoon-mystery',
    title: 'The Missing Brass Telescope',
    theme: 'manor',
    settingBlurb:
      'Twilight stargazing at Starling Hill hit a snag when the antique tabletop telescope went missing from its velvet stand! Four curious guests roamed the manor before sunset.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A smudged star chart was folded right beside the ${pinName}—whoever carried it moved the scope!`,
    denouementTemplate: (s, l, o) =>
      `${s} had set the telescope up in the ${l} beside the ${o} to catch a rare glimpse of a barn owl nesting in the oak tree. Everyone queued up for a look before the stars came out.`,
  },
  {
    id: 'am-08',
    difficulty: 'afternoon-mystery',
    title: 'The Catnip Caper at Tea',
    theme: 'manor',
    settingBlurb:
      'Someone tucked a pinch of dried catnip under the parlour doily, turning all three manor cats into joyful acrobats! Four guests were seen chuckling softly beforehand.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A fragrant sprig of catnip fell in the ${pinName}—whoever was there sparked the feline fiesta!`,
    denouementTemplate: (s, l, o) =>
      `${s} giggled from the ${l} holding the ${o}, insisting the cats looked far too solemn during afternoon tea. The tea party ended with three purring kittens curled in laps.`,
  },
  {
    id: 'am-09',
    difficulty: 'afternoon-mystery',
    title: 'The Sabotaged Treacle Tart',
    theme: 'village',
    settingBlurb:
      'At the Copper Kettle Inn, someone swapped the golden syrup glaze for spicy ginger marmalade on the contest tart! Four lively guests were wandering near the hearth.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A sticky glint of ginger glaze caught on the ${pinName}—whoever carried it spiced up the tart!`,
    denouementTemplate: (s, l, o) =>
      `${s} confessed in the ${l} with the ${o}, swearing ginger and treacle is a culinary triumph. After one taste, the innkeeper immediately added it to the autumn menu!`,
  },
  {
    id: 'am-10',
    difficulty: 'afternoon-mystery',
    title: 'The Borrowed First Edition',
    theme: 'village',
    settingBlurb:
      'A beloved illustrated copy of Jane Austen’s Pride and Prejudice went missing from Alderney Bookshop’s reading nook! Four bookworms browsed the aisles before tea.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A pressed forget-me-not fell from the book’s pages in the ${pinName}—whoever was there borrowed it!`,
    denouementTemplate: (s, l, o) =>
      `${s} returned the volume from the ${l} beside the ${o}, having gotten so swept up in Mr. Darcy’s letter that teatime slipped right by. A cozy reading club was born on the spot.`,
  },
  {
    id: 'am-11',
    difficulty: 'afternoon-mystery',
    title: 'The Vanished Violet Brooch',
    theme: 'manor',
    settingBlurb:
      'During afternoon tea at Fernwood Glasshouse, Aunt Clara’s favorite enamel violet brooch vanished from her shawl! Four observant guests offered to help retrace her steps.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A tiny silver clasp pin rested beside the ${pinName}—whoever held it found the brooch!`,
    denouementTemplate: (s, l, o) =>
      `${s} spotted the brooch caught right beside the ${o} in the ${l} where the shawl had brushed past. Relieved laughter filled the glasshouse as fresh scones arrived.`,
  },
  {
    id: 'am-12',
    difficulty: 'afternoon-mystery',
    title: 'The Upside-Down Ancestor Portrait',
    theme: 'manor',
    settingBlurb:
      'Someone quietly hung the stern painting of Great-Uncle Algernon completely upside down at Foxglove Hall! Four spirited guests wandered the estate just before noon.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A dusty picture hook sat on a shelf in the ${pinName}—whoever was there turned the portrait!`,
    denouementTemplate: (s, l, o) =>
      `${s} admitted in the ${l} while holding the ${o} that Great-Uncle Algernon looked much friendlier smiling upside down. Even the butler couldn’t hide a chuckle before righting the frame.`,
  },

  // --- GRAND MANOR (12 cases, 4x4 + Motive) ---
  {
    id: 'gm-01',
    difficulty: 'grand-manor',
    title: 'The Duchess’s Missing Pearl Teacup',
    theme: 'manor',
    settingBlurb:
      'At grand Ravensbrook Castle, the heirloom mother-of-pearl teacup vanished minutes before the royal toast! Four distinguished guests each had an intriguing reason to linger.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A faint pearl-white shimmer rubbed onto the ${pinName}—whoever carried it hid the teacup!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} revealed the teacup safely wrapped in the ${l} alongside the ${o}, admitting it was all for ${m}. The Duchess raised her cup in good humor and declared the mystery splendidly solved.`,
  },
  {
    id: 'gm-02',
    difficulty: 'grand-manor',
    title: 'The Scandal on the Edinburgh Sleeper',
    theme: 'train',
    settingBlurb:
      'As the Royal Caledonian Express glides through the twilight hills, the chef’s secret shortbread ledger disappears! Four passengers in the private coach all hold clues.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A folded train ticket bookmark was dropped in the ${pinName}—whoever was there took the ledger!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} handed the ledger back from the ${l} next to the ${o}, sheepishly explaining it was motivated by ${m}. The chef laughed and promised everyone the recipe upon arrival in Edinburgh.`,
  },
  {
    id: 'gm-03',
    difficulty: 'grand-manor',
    title: 'The Prize Pumpkin Swap',
    theme: 'village',
    settingBlurb:
      'At the Windermere Autumn Fair, someone replaced the giant champion pumpkin with a cheerful painted turnip! Four townsfolk had motives as colorful as the autumn leaves.',
    pinCategory: 'motive',
    mischiefTemplate: (pinName) =>
      `An overheard whisper revealed the prankster’s motive was "${pinName}"—deduce who had that motive!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} stepped forward from the ${l} holding the ${o}, confessing the turnip switch was inspired by ${m}. The prize pumpkin was wheeled back out intact—and the painted turnip won crowd favorite!`,
  },
  {
    id: 'gm-04',
    difficulty: 'grand-manor',
    title: 'The Secret of the Music Box Key',
    theme: 'manor',
    settingBlurb:
      'At the Kensington Terrace salon, the antique Swiss music box fell silent when its golden key disappeared! Four cultured guests lingered near the mantelpiece.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A delicate musical note card was tucked beside the ${pinName}—whoever held it took the key!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} returned the key from the ${l} alongside the ${o}, explaining it was borrowed for ${m}. Moments later, a gentle waltz chimed across the candlelit room.`,
  },
  {
    id: 'gm-05',
    difficulty: 'grand-manor',
    title: 'The Heirloom Lace Tablecloth',
    theme: 'manor',
    settingBlurb:
      'Just before the garden banquet at Chiltern Manor, the famous Nottingham lace tablecloth vanished from the linen chest! Four guests each have a charming alibi to untangle.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A dainty lace tassel snagged on a chair in the ${pinName}—whoever was there moved the cloth!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} unfolded the pristine tablecloth in the ${l} next to the ${o}, admitting the detour was all for ${m}. The banquet began right on schedule under twinkling lanterns.`,
  },
  {
    id: 'gm-06',
    difficulty: 'grand-manor',
    title: 'The Vanished Diary of Lady Margaret',
    theme: 'manor',
    settingBlurb:
      'High atop the cliffs at Whitby House, an 1890s travel diary full of hidden garden maps went missing from the desk! Four inquisitive guests were exploring the house.',
    pinCategory: 'motive',
    mischiefTemplate: (pinName) =>
      `A scribbled note on the blotter hints the borrower’s motive was "${pinName}"—find who shares that motive!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} returned the diary from the ${l} beside the ${o}, thrilled to share how ${m} led them to a forgotten rose arbor on the map. Everyone headed out with teacups to see it.`,
  },
  {
    id: 'gm-07',
    difficulty: 'grand-manor',
    title: 'The Great Scone-Off Sabotage',
    theme: 'village',
    settingBlurb:
      'At the Sussex Downs Pavilion, someone swapped the baking powder for powdered sugar in the finalist’s mixing bowl! Four enthusiastic guests wandered past the ovens.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A dusting of baking powder coated the ${pinName}—whoever carried it made the playful switch!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} owned up in the ${l} while clutching the ${o}, admitting ${m} got the better of them. Luckily the flat scones tasted like caramelized shortbread and became an instant hit!`,
  },
  {
    id: 'gm-08',
    difficulty: 'grand-manor',
    title: 'The Missing Emerald Hatpin',
    theme: 'train',
    settingBlurb:
      'Aboard the Cornwall Riviera Train, a sparkling emerald hatpin vanished right as the train glided through a sunny tunnel! Four passengers shared the plush carriage.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A tiny green sparkle caught the sunlight in the ${pinName}—whoever was there scooped it up!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} presented the hatpin safely from the ${l} next to the ${o}, revealing it was kept safe because of ${m}. The afternoon cream tea continued with sea views and warm applause.`,
  },
  {
    id: 'gm-09',
    difficulty: 'grand-manor',
    title: 'The Botanical Seed Vault Caper',
    theme: 'manor',
    settingBlurb:
      'In the glass-domed Winter Garden, a packet of rare blue-lavender seeds went missing before the spring planting! Four clever guests had reasons to admire the shelves.',
    pinCategory: 'motive',
    mischiefTemplate: (pinName) =>
      `The head gardener overheard the culprit mention "${pinName}"—match that motive to unmask them!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} returned the seed packet in the ${l} alongside the ${o}, explaining how ${m} sparked their botanical curiosity. Everyone received a tiny packet of lavender to grow at home.`,
  },
  {
    id: 'gm-10',
    difficulty: 'grand-manor',
    title: 'The Switched Violin Bow',
    theme: 'village',
    settingBlurb:
      'Minutes before the Stratford chamber recital, the soloist’s Pernambuco violin bow was swapped for a conductor’s baton! Four music lovers mingled backstage.',
    pinCategory: 'object',
    mischiefTemplate: (pinName) =>
      `A smudge of violin rosin dusted the ${pinName}—whoever carried it made the swap!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} brought the bow straight back from the ${l} with the ${o}, laughing that ${m} inspired the musical jest. The recital opened to a standing ovation and warm encores.`,
  },
  {
    id: 'gm-11',
    difficulty: 'grand-manor',
    title: 'The Riddle of the Golden Tea Caddy',
    theme: 'village',
    settingBlurb:
      'At the Chatsworth Tea Pavilion, the ornate golden tea caddy was locked and its combination note hidden! Four sharp-witted guests gathered around the pavilion tables.',
    pinCategory: 'location',
    mischiefTemplate: (pinName) =>
      `A scrap of gold foil rested on the floor of the ${pinName}—whoever was there hid the note!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} unlocked the caddy from the ${l} beside the ${o}, delighted that ${m} gave everyone such a cozy puzzle to solve. Fragrant Assam tea steamed in every cup.`,
  },
  {
    id: 'gm-12',
    difficulty: 'grand-manor',
    title: 'The Midnight Marmalade Heist',
    theme: 'manor',
    settingBlurb:
      'At Bellweather Grand Hotel, the prized cellar jar of vintage Seville marmalade disappeared right before the breakfast gong! Four guests checked in for the weekend retreat.',
    pinCategory: 'motive',
    mischiefTemplate: (pinName) =>
      `A polite thank-you note left in the cellar cited "${pinName}"—pinpoint who had that motive!`,
    denouementTemplate: (s, l, o, m) =>
      `${s} cheerfully returned the jar from the ${l} beside the ${o}, revealing that ${m} was behind the sweet caper. Warm crumpets and marmalade were shared by all to celebrate!`,
  },
];

// ============================================================================
// Exhaustive CSP Solver & Minimal Deductive Clue Generator
// ============================================================================

/**
 * A state is an array of permutations:
 * - For 3 categories (S, L, O): state = [permL, permO]
 *   where suspect s has location permL[s] and object permO[s].
 * - For 4 categories (S, L, O, M): state = [permL, permO, permM]
 *   where suspect s has location permL[s], object permO[s], motive permM[s].
 */
function buildAllStates(n, hasMotive) {
  const perms = permutations(n);
  const states = [];
  if (!hasMotive) {
    for (const pL of perms) {
      for (const pO of perms) {
        states.push([pL, pO]);
      }
    }
  } else {
    for (const pL of perms) {
      for (const pO of perms) {
        for (const pM of perms) {
          states.push([pL, pO, pM]);
        }
      }
    }
  }
  return states;
}

function getSuspectFor(state, cat, val) {
  if (cat === 'suspect') return val;
  const arr = cat === 'location' ? state[0] : cat === 'object' ? state[1] : state[2];
  return arr.indexOf(val);
}

function evalPredicate(state, pred) {
  switch (pred.type) {
    case 'eq':
      return getSuspectFor(state, pred.c1, pred.v1) === getSuspectFor(state, pred.c2, pred.v2);
    case 'neq':
      return getSuspectFor(state, pred.c1, pred.v1) !== getSuspectFor(state, pred.c2, pred.v2);
    case 'either': {
      const s = getSuspectFor(state, pred.c1, pred.v1);
      return (
        s === getSuspectFor(state, pred.c2, pred.v2a) ||
        s === getSuspectFor(state, pred.c2, pred.v2b)
      );
    }
    case 'neither': {
      const s = getSuspectFor(state, pred.c1, pred.v1);
      return (
        s !== getSuspectFor(state, pred.c2, pred.v2a) &&
        s !== getSuspectFor(state, pred.c2, pred.v2b)
      );
    }
    case 'pairMatch': {
      // {c1: v1a, v1b} corresponds to {c2: v2a, v2b} in some order
      const sa1 = getSuspectFor(state, pred.c1, pred.v1a);
      const sa2 = getSuspectFor(state, pred.c1, pred.v1b);
      const sb1 = getSuspectFor(state, pred.c2, pred.v2a);
      const sb2 = getSuspectFor(state, pred.c2, pred.v2b);
      return (sa1 === sb1 && sa2 === sb2) || (sa1 === sb2 && sa2 === sb1);
    }
    case 'and':
      return evalPredicate(state, pred.left) && evalPredicate(state, pred.right);
    default:
      throw new Error(`Unknown predicate: ${pred.type}`);
  }
}

function subjectPhrase(cat, item, asSubject = true) {
  if (cat === 'suspect') return item.name;
  if (cat === 'location') {
    return asSubject ? `The guest in the ${item.name}` : `the guest in the ${item.name}`;
  }
  if (cat === 'object') {
    return asSubject ? `The guest with the ${item.name}` : `the guest with the ${item.name}`;
  }
  if (cat === 'motive') {
    return asSubject ? `The guest who ${item.phrase}` : `the guest who ${item.phrase}`;
  }
  return item.name;
}

function predicateVerbPhrase(cat, item, positive) {
  if (cat === 'location') {
    return positive ? `was in the ${item.name}` : `was not in the ${item.name}`;
  }
  if (cat === 'object') {
    return positive ? `carried the ${item.name}` : `did not carry the ${item.name}`;
  }
  if (cat === 'motive') {
    return positive ? `${item.phrase}` : `did not have “${item.name}” as a motive`;
  }
  if (cat === 'suspect') {
    return positive ? `was ${item.name}` : `was not ${item.name}`;
  }
  return '';
}

function formatAtomicClue(pred, lookup, capitalize = true) {
  const getItem = (cat, idx) => lookup[cat][idx];

  let text = '';
  if (pred.type === 'eq') {
    const i1 = getItem(pred.c1, pred.v1);
    const i2 = getItem(pred.c2, pred.v2);
    if (pred.c1 === 'object' && pred.c2 === 'location') {
      text = `the ${i1.name} was found in the ${i2.name}`;
    } else if (pred.c1 === 'location' && pred.c2 === 'object') {
      text = `the ${i2.name} was found in the ${i1.name}`;
    } else {
      text = `${subjectPhrase(pred.c1, i1, false)} ${predicateVerbPhrase(pred.c2, i2, true)}`;
    }
  } else if (pred.type === 'neq') {
    const i1 = getItem(pred.c1, pred.v1);
    const i2 = getItem(pred.c2, pred.v2);
    if (pred.c1 === 'object' && pred.c2 === 'location') {
      text = `the ${i1.name} was not in the ${i2.name}`;
    } else if (pred.c1 === 'location' && pred.c2 === 'object') {
      text = `the ${i2.name} was not in the ${i1.name}`;
    } else {
      text = `${subjectPhrase(pred.c1, i1, false)} ${predicateVerbPhrase(pred.c2, i2, false)}`;
    }
  } else if (pred.type === 'either') {
    const i1 = getItem(pred.c1, pred.v1);
    const i2a = getItem(pred.c2, pred.v2a);
    const i2b = getItem(pred.c2, pred.v2b);
    if (pred.c2 === 'location') {
      text = `${subjectPhrase(pred.c1, i1, false)} was in either the ${i2a.name} or the ${i2b.name}`;
    } else if (pred.c2 === 'object') {
      text = `${subjectPhrase(pred.c1, i1, false)} carried either the ${i2a.name} or the ${i2b.name}`;
    } else if (pred.c2 === 'motive') {
      text = `${subjectPhrase(pred.c1, i1, false)} either ${i2a.phrase} or ${i2b.phrase}`;
    } else {
      text = `${subjectPhrase(pred.c1, i1, false)} was either ${i2a.name} or ${i2b.name}`;
    }
  } else if (pred.type === 'neither') {
    const i1 = getItem(pred.c1, pred.v1);
    const i2a = getItem(pred.c2, pred.v2a);
    const i2b = getItem(pred.c2, pred.v2b);
    if (pred.c2 === 'location') {
      text = `${subjectPhrase(pred.c1, i1, false)} visited neither the ${i2a.name} nor the ${i2b.name}`;
    } else if (pred.c2 === 'object') {
      text = `${subjectPhrase(pred.c1, i1, false)} carried neither the ${i2a.name} nor the ${i2b.name}`;
    } else if (pred.c2 === 'motive') {
      text = `${subjectPhrase(pred.c1, i1, false)} had neither “${i2a.name}” nor “${i2b.name}” as a motive`;
    } else {
      text = `${subjectPhrase(pred.c1, i1, false)} was neither ${i2a.name} nor ${i2b.name}`;
    }
  } else if (pred.type === 'pairMatch') {
    const a1 = getItem(pred.c1, pred.v1a);
    const a2 = getItem(pred.c1, pred.v1b);
    const b1 = getItem(pred.c2, pred.v2a);
    const b2 = getItem(pred.c2, pred.v2b);
    if (pred.c1 === 'suspect' && pred.c2 === 'location') {
      text = `${a1.name} and ${a2.name} were in the ${b1.name} and the ${b2.name}, in some order`;
    } else if (pred.c1 === 'suspect' && pred.c2 === 'object') {
      text = `${a1.name} and ${a2.name} carried the ${b1.name} and the ${b2.name}, in some order`;
    } else if (pred.c1 === 'suspect' && pred.c2 === 'motive') {
      text = `${a1.name} and ${a2.name} had the motives “${b1.name}” and “${b2.name}”, in some order`;
    } else if (pred.c1 === 'location' && pred.c2 === 'object') {
      text = `the ${b1.name} and the ${b2.name} were found in the ${a1.name} and the ${a2.name}, in some order`;
    } else {
      text = `${subjectPhrase(pred.c1, a1, false)} and ${subjectPhrase(pred.c1, a2, false)} were ${subjectPhrase(pred.c2, b1, false)} and ${subjectPhrase(pred.c2, b2, false)}, in some order`;
    }
  } else if (pred.type === 'and') {
    const left = formatAtomicClue(pred.left, lookup, false);
    const right = formatAtomicClue(pred.right, lookup, false);
    text = `${left}, while ${right}`;
  }

  if (!capitalize) return text;
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}

function buildCandidateClues(trueState, n, hasMotive, culpritIdx, pinCategory, rand) {
  const cats = hasMotive
    ? ['suspect', 'location', 'object', 'motive']
    : ['suspect', 'location', 'object'];

  const trueVal = (cat, s) => {
    if (cat === 'suspect') return s;
    if (cat === 'location') return trueState[0][s];
    if (cat === 'object') return trueState[1][s];
    return trueState[2][s];
  };

  const candidates = [];

  // Prevent trivial giveaway: do NOT emit direct eq(suspect=culprit, pinCategory=culpritPinVal)
  const isTrivialGiveaway = (pred) => {
    if (pred.type === 'eq') {
      const a = pred.c1 === 'suspect' && pred.v1 === culpritIdx && pred.c2 === pinCategory;
      const b = pred.c2 === 'suspect' && pred.v2 === culpritIdx && pred.c1 === pinCategory;
      return a || b;
    }
    return false;
  };

  for (let i = 0; i < cats.length; i++) {
    for (let j = i + 1; j < cats.length; j++) {
      const c1 = cats[i];
      const c2 = cats[j];

      // 1. Direct positive eq clues
      for (let s = 0; s < n; s++) {
        const pred = { type: 'eq', c1, v1: trueVal(c1, s), c2, v2: trueVal(c2, s) };
        if (!isTrivialGiveaway(pred)) {
          candidates.push(pred);
        }
      }

      // 2. Direct negative neq clues
      for (let s1 = 0; s1 < n; s1++) {
        for (let s2 = 0; s2 < n; s2++) {
          if (s1 === s2) continue;
          candidates.push({ type: 'neq', c1, v1: trueVal(c1, s1), c2, v2: trueVal(c2, s2) });
        }
      }

      // 3. Either/or clues (always includes true match + one decoy)
      for (let s = 0; s < n; s++) {
        const trueV2 = trueVal(c2, s);
        for (let decoyS = 0; decoyS < n; decoyS++) {
          if (decoyS === s) continue;
          const decoyV2 = trueVal(c2, decoyS);
          const pair = rand() < 0.5 ? [trueV2, decoyV2] : [decoyV2, trueV2];
          candidates.push({ type: 'either', c1, v1: trueVal(c1, s), c2, v2a: pair[0], v2b: pair[1] });
        }
      }

      // 4. Neither/nor clues (two decoys — only on 4x4+ so 3x3 uses genuine multi-step deduction!)
      if (n >= 4) {
        for (let s = 0; s < n; s++) {
          const decoys = [];
          for (let ds = 0; ds < n; ds++) {
            if (ds !== s) decoys.push(trueVal(c2, ds));
          }
          for (let a = 0; a < decoys.length; a++) {
            for (let b = a + 1; b < decoys.length; b++) {
              candidates.push({
                type: 'neither',
                c1,
                v1: trueVal(c1, s),
                c2,
                v2a: decoys[a],
                v2b: decoys[b],
              });
            }
          }
        }
      }

      // 5. Paired matching clues for 4x4+ (only crisp readable category pairs!)
      if (n === 4 && (c1 === 'suspect' || (c1 === 'location' && c2 === 'object'))) {
        for (let s1 = 0; s1 < n; s1++) {
          for (let s2 = s1 + 1; s2 < n; s2++) {
            const v2Pair =
              rand() < 0.5
                ? [trueVal(c2, s1), trueVal(c2, s2)]
                : [trueVal(c2, s2), trueVal(c2, s1)];
            candidates.push({
              type: 'pairMatch',
              c1,
              v1a: trueVal(c1, s1),
              v1b: trueVal(c1, s2),
              c2,
              v2a: v2Pair[0],
              v2b: v2Pair[1],
            });
          }
        }
      }
    }
  }

  return candidates;
}

/**
 * Synthesizes a minimal, uniquely solvable clue set of length 4..6 using
 * greedy information-gain selection + minimality pruning + optional compound pairing
 * (for Grand Manor 4x4+Motive so it stays crisp at 5-6 readable statements!).
 */
function synthesizeClueSet(allStates, trueState, n, hasMotive, culpritIdx, pinCategory, rand) {
  const candidates = buildCandidateClues(trueState, n, hasMotive, culpritIdx, pinCategory, rand);

  // Precompute bitsets or surviving lists iteratively
  let remaining = allStates;
  const chosen = [];
  const usedSignatures = new Set();

  // Encourage a lively mix of clue types (at least one either/neither/pairMatch, not all plain eq)
  const typeCounts = { eq: 0, neq: 0, either: 0, neither: 0, pairMatch: 0 };

  let safety = 0;
  while (remaining.length > 1 && safety < 25) {
    safety++;
    let bestCand = null;
    let bestScore = -Infinity;
    let bestSurvivors = null;

    // Sample a shuffled subset if huge, or inspect all
    for (const cand of candidates) {
      const sig = JSON.stringify(cand);
      if (usedSignatures.has(sig)) continue;

      const survivors = remaining.filter((st) => evalPredicate(st, cand));
      const eliminated = remaining.length - survivors.length;
      if (eliminated <= 0) continue;

      // Prefer strong elimination while encouraging charming variety
      const ratio = eliminated / remaining.length;
      let typeBonus = 0;
      if (cand.type === 'eq') typeBonus = typeCounts.eq < (hasMotive ? 4 : 2) ? 0.08 : -0.15;
      if (cand.type === 'neither') typeBonus = typeCounts.neither < 2 ? 0.14 : -0.05;
      if (cand.type === 'either') typeBonus = typeCounts.either < 2 ? 0.12 : -0.05;
      if (cand.type === 'pairMatch') typeBonus = typeCounts.pairMatch < 2 ? 0.16 : -0.05;
      if (cand.type === 'neq') typeBonus = typeCounts.neq < 2 ? 0.06 : -0.08;

      // Prefer cross-category clues (non-suspect to non-suspect) so players use the L-grid!
      const crossBonus = cand.c1 !== 'suspect' && cand.c2 !== 'suspect' ? 0.09 : 0;

      // Slight random tie-breaker for variety across the 36 cases
      const score = ratio + typeBonus + crossBonus + rand() * 0.04;
      if (score > bestScore) {
        bestScore = score;
        bestCand = cand;
        bestSurvivors = survivors;
      }
    }

    if (!bestCand || !bestSurvivors) {
      throw new Error('Could not find eliminating clue');
    }

    chosen.push(bestCand);
    usedSignatures.add(JSON.stringify(bestCand));
    typeCounts[bestCand.type] = (typeCounts[bestCand.type] || 0) + 1;
    remaining = bestSurvivors;
  }

  // Prune any clue that became redundant after later clues were added
  const minimal = [...chosen];
  for (let i = minimal.length - 1; i >= 0; i--) {
    const without = minimal.filter((_, idx) => idx !== i);
    const matches = allStates.filter((st) => without.every((c) => evalPredicate(st, c)));
    if (matches.length === 1) {
      minimal.splice(i, 1);
    }
  }

  // For 4x4+Motive (or if > 6 atomic clues), pair pairs of short atomic clues into crisp compound sentences
  // so every case always stays neatly within 4-6 readable clues!
  const finalClues = [...minimal];
  while (finalClues.length > 6) {
    // Pick two simplest clues (prefer eq / neq) to combine naturally with ", while "
    const simpleIndices = finalClues
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.type === 'eq' || c.type === 'neq');

    let idxA, idxB;
    if (simpleIndices.length >= 2) {
      idxA = simpleIndices[0].idx;
      idxB = simpleIndices[1].idx;
    } else {
      idxA = 0;
      idxB = 1;
    }

    const first = finalClues[idxA];
    const second = finalClues[idxB];
    const combined = { type: 'and', left: first, right: second };

    // Remove higher index first, replace lower index
    const hi = Math.max(idxA, idxB);
    const lo = Math.min(idxA, idxB);
    finalClues.splice(hi, 1);
    finalClues[lo] = combined;
  }

  // Shuffle presentation order so clues aren't strictly ordered from strongest to weakest
  for (let i = finalClues.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [finalClues[i], finalClues[j]] = [finalClues[j], finalClues[i]];
  }

  return finalClues;
}

function pickUnique(pool, count, rand) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// ============================================================================
// Generate & Exhaustively Verify All 36 Cases
// ============================================================================

const rand = mulberry32(20261129);
const states3x3 = buildAllStates(3, false); // 36 states
const states4x4 = buildAllStates(4, false); // 576 states
const states4x4M = buildAllStates(4, true); // 13,824 states

const generatedCases = [];

for (let caseIdx = 0; caseIdx < CASE_BLUEPRINTS.length; caseIdx++) {
  const bp = CASE_BLUEPRINTS[caseIdx];
  const isWarmTea = bp.difficulty === 'warm-tea';
  const hasMotive = bp.difficulty === 'grand-manor';
  const n = isWarmTea ? 3 : 4;
  const allStates = isWarmTea ? states3x3 : hasMotive ? states4x4M : states4x4;

  const suspects = pickUnique(SUSPECT_POOL, n, rand).map((s, idx) => ({
    id: `s${idx}`,
    ...s,
  }));
  const locations = pickUnique(LOCATION_POOLS[bp.theme], n, rand).map((l, idx) => ({
    id: `l${idx}`,
    ...l,
  }));
  const objects = pickUnique(OBJECT_POOL, n, rand).map((o, idx) => ({
    id: `o${idx}`,
    ...o,
  }));
  const motives = hasMotive
    ? pickUnique(MOTIVE_POOL, n, rand).map((m, idx) => ({
        id: `m${idx}`,
        name: m.name,
        icon: m.icon,
        phrase: m.phrase,
        denouementText: m.denouementText,
      }))
    : undefined;

  // Choose a random non-identity ground-truth state for genuine variety
  const trueState = allStates[Math.floor(rand() * allStates.length)];
  const culpritIdx = Math.floor(rand() * n);

  const cluesPreds = synthesizeClueSet(
    allStates,
    trueState,
    n,
    hasMotive,
    culpritIdx,
    bp.pinCategory,
    rand
  );

  // EXHAUSTIVE VERIFICATION PASS
  const verifiedSolutions = allStates.filter((st) =>
    cluesPreds.every((pred) => evalPredicate(st, pred))
  );

  if (verifiedSolutions.length !== 1) {
    throw new Error(
      `Case ${bp.id} failed uniqueness verification: found ${verifiedSolutions.length} solutions!`
    );
  }

  const solved = verifiedSolutions[0];
  const matchesTrue =
    solved.length === trueState.length &&
    solved.every((perm, pIdx) => perm.every((v, i) => v === trueState[pIdx][i]));

  if (!matchesTrue) {
    throw new Error(`Case ${bp.id} unique solution did not match ground truth!`);
  }

  // Verify every single clue is strictly necessary (zero redundant clues!)
  for (let i = 0; i < cluesPreds.length; i++) {
    const without = cluesPreds.filter((_, idx) => idx !== i);
    const countWithout = allStates.filter((st) =>
      without.every((pred) => evalPredicate(st, pred))
    ).length;
    if (countWithout <= 1) {
      throw new Error(`Case ${bp.id} clue ${i} was unexpectedly redundant!`);
    }
  }

  const lookup = {
    suspect: suspects,
    location: locations,
    object: objects,
    motive: motives ?? [],
  };

  const formattedClues = cluesPreds.map((pred) => formatAtomicClue(pred, lookup, true));

  const culpritLoc = locations[trueState[0][culpritIdx]];
  const culpritObj = objects[trueState[1][culpritIdx]];
  const culpritMot = hasMotive ? motives[trueState[2][culpritIdx]] : null;

  const pinItem =
    bp.pinCategory === 'location'
      ? culpritLoc
      : bp.pinCategory === 'object'
        ? culpritObj
        : culpritMot;

  const mischiefClue = bp.mischiefTemplate(pinItem.name);
  const denouement = bp.denouementTemplate(
    suspects[culpritIdx].name,
    culpritLoc.name,
    culpritObj.name,
    culpritMot?.denouementText
  );

  // Build full assignments table for every suspect
  const assignments = suspects.map((s, sIdx) => ({
    suspectId: s.id,
    locationId: locations[trueState[0][sIdx]].id,
    objectId: objects[trueState[1][sIdx]].id,
    ...(hasMotive ? { motiveId: motives[trueState[2][sIdx]].id } : {}),
  }));

  generatedCases.push({
    id: bp.id,
    caseNumber: caseIdx + 1,
    title: bp.title,
    difficulty: bp.difficulty,
    settingBlurb: bp.settingBlurb,
    mischiefClue,
    suspects,
    locations,
    objects,
    ...(hasMotive
      ? { motives: motives.map(({ id, name, icon }) => ({ id, name, icon })) }
      : {}),
    clues: formattedClues,
    solution: {
      culpritId: suspects[culpritIdx].id,
      locationId: culpritLoc.id,
      objectId: culpritObj.id,
      ...(hasMotive ? { motiveId: culpritMot.id } : {}),
      assignments,
    },
    denouement,
  });
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(generatedCases, null, 2) + '\n', 'utf8');

const summary = {
  totalCases: generatedCases.length,
  byDifficulty: generatedCases.reduce((acc, c) => {
    acc[c.difficulty] = (acc[c.difficulty] || 0) + 1;
    return acc;
  }, {}),
  clueCountsByDifficulty: generatedCases.reduce((acc, c) => {
    if (!acc[c.difficulty]) acc[c.difficulty] = [];
    acc[c.difficulty].push(c.clues.length);
    return acc;
  }, {}),
};

console.log('✅ All cases generated and exhaustively verified (exact unique solution = 1 each):');
console.log(JSON.stringify(summary, null, 2));
