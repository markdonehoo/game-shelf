#!/usr/bin/env node
/**
 * Builds and strictly validates the offline world JSON for "The Corner Bookshop":
 *  - 16 quirky village regulars (each with a 3-visit storyline = 48 prompts!)
 *  - 36 cozy books across 6 genres
 *  - 4 tea pairings
 *  - 8 permanent visual shop upgrades
 * Writes verified data to src/games/corner-bookshop/data/world.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/corner-bookshop/data/world.json'
);

const TEAS = [
  {
    id: 'earl-grey',
    name: 'Earl Grey',
    note: 'Bright bergamot & brisk black tea',
    color: '#B87A3D',
  },
  {
    id: 'chamomile',
    name: 'Chamomile',
    note: 'Gentle honeyed blossoms for calm afternoons',
    color: '#E5B94C',
  },
  {
    id: 'peppermint',
    name: 'Peppermint',
    note: 'Crisp garden mint to refresh a busy mind',
    color: '#4F8A68',
  },
  {
    id: 'spiced-chai',
    name: 'Spiced Chai',
    note: 'Warm cinnamon, cardamom & ginger',
    color: '#A85638',
  },
];

const UPGRADES = [
  {
    id: 'flower-vase',
    name: 'Fresh Flower Vase',
    cost: 18,
    description: 'A stoneware pitcher brimming with sunflowers and meadow lavender on the counter.',
  },
  {
    id: 'tea-kettle',
    name: 'Hanging Tea Kettle',
    cost: 24,
    description: 'A gleaming copper kettle steaming softly over the tea nook.',
  },
  {
    id: 'fairy-lights',
    name: 'String Fairy Lights',
    cost: 30,
    description: 'Warm golden fairy bulbs draped gently across the upper bookshelves.',
  },
  {
    id: 'window-cushions',
    name: 'Window Seat Cushions',
    cost: 36,
    description: 'Plush patchwork pillows and a knitted throw tucked into the bay window.',
  },
  {
    id: 'vintage-globe',
    name: 'Vintage Globe',
    cost: 42,
    description: 'A brass-ringed antique world globe beside the oak reading table.',
  },
  {
    id: 'oak-ladder',
    name: 'Tall Oak Ladder',
    cost: 48,
    description: 'A classic rolling library ladder gliding along the highest shelves.',
  },
  {
    id: 'shop-cat',
    name: 'Sleeping Shop Cat',
    cost: 55,
    description: 'A plump ginger marmalade cat named Marmalade napping happily on the counter.',
  },
  {
    id: 'fireplace',
    name: 'Crackling Fireplace',
    cost: 65,
    description: 'A warm brick hearth casting dancing amber firelight across the whole shop.',
  },
];

const BOOKS = [
  // Wit & Regency (6)
  { id: 'b-wit-1', title: 'Tea & Subtle Scandal', author: 'Lydia Bramwell', genre: 'wit', blurb: 'Sparkling parlor banter over a weekend in Somerset.', spine: '#7D3244' },
  { id: 'b-wit-2', title: 'The Polite Art of Eavesdropping', author: 'Clara Finch', genre: 'wit', blurb: 'Sharp, affectionate essays on village gossip and etiquette.', spine: '#9A4A5B' },
  { id: 'b-wit-3', title: 'Letters from the Pump Room', author: 'E. M. Sterling', genre: 'wit', blurb: 'A hilarious correspondence between two opinionated sisters in Bath.', spine: '#6D3B56' },
  { id: 'b-wit-4', title: 'A Suitable Match for a Spaniel', author: 'Arthur Blythe', genre: 'wit', blurb: 'A comedy of manners in which the family dog outsmarts everyone.', spine: '#8A4B6E' },
  { id: 'b-wit-5', title: 'Curtains at Drury Lane', author: 'Vivian Mercer', genre: 'wit', blurb: 'Witty backstage memoirs from a golden age of comedy.', spine: '#A6465C' },
  { id: 'b-wit-6', title: 'The Duke’s Misplaced Spectacles', author: 'Harriet Thorne', genre: 'wit', blurb: 'Delightful Regency misunderstandings resolved by afternoon tea.', spine: '#743D52' },

  // Cozy Mystery (6)
  { id: 'b-mys-1', title: 'The Clocktower Key', author: 'Agatha Penhallow', genre: 'mystery', blurb: 'A clever locked-parlor puzzle solved by an observant retired vicar.', spine: '#243B55' },
  { id: 'b-mys-2', title: 'Whispers in the Reading Room', author: 'Miles Aldridge', genre: 'mystery', blurb: 'An uncataloged margin note leads to a century-old heirloom.', spine: '#3B5B8A' },
  { id: 'b-mys-3', title: 'The Teacup Cipher', author: 'Nora Vane', genre: 'mystery', blurb: 'A gentle country-house mystery full of secret drawers and red herrings.', spine: '#2E4970' },
  { id: 'b-mys-4', title: 'Footprints on the Conservatory Glass', author: 'H. G. Whitaker', genre: 'mystery', blurb: 'No gloom—just crisp logic and a thoroughly satisfying reveal.', spine: '#3E4A7B' },
  { id: 'b-mys-5', title: 'The Missing Brass Compass', author: 'Evelyn Lark', genre: 'mystery', blurb: 'A seaside antique shop harbors a map hidden inside a desk.', spine: '#2B536E' },
  { id: 'b-mys-6', title: 'Midnight on the Brighton Express', author: 'Giles Holloway', genre: 'mystery', blurb: 'Six eccentric train passengers and one vanished emerald brooch.', spine: '#364A63' },

  // Sea & Travel Adventure (6)
  { id: 'b-adv-1', title: 'Lanterns of the North Coast', author: 'Capt. Owen Hale', genre: 'adventure', blurb: 'Salt-sprayed tales of lighthouse keepers and brave merchant schooners.', spine: '#1E6B69' },
  { id: 'b-adv-2', title: 'Seven Days Across the Iron Road', author: 'W. H. Prescott', genre: 'adventure', blurb: 'An exhilarating illustrated chronicle of crossing the Rockies by rail.', spine: '#2B7A78' },
  { id: 'b-adv-3', title: 'Postcards from Lisbon Harbor', author: 'Beatrice Vance', genre: 'adventure', blurb: 'Sun-drenched travel diaries from Atlantic ports and cliffside cafés.', spine: '#26636C' },
  { id: 'b-adv-4', title: 'Ballooning Over the Loire', author: 'Henrietta Bell', genre: 'adventure', blurb: 'A buoyant true-spirited adventure floating above storybook châteaux.', spine: '#3A7D8C' },
  { id: 'b-adv-5', title: 'The Mapmaker’s Satchel', author: 'T. R. Lindholm', genre: 'adventure', blurb: 'Tales of charting forgotten mountain passes and sunlit fjords.', spine: '#1F594A' },
  { id: 'b-adv-6', title: 'Sails at First Light', author: 'Jonas Fairweather', genre: 'adventure', blurb: 'Breezy nautical yarns filled with starlight and steady horizons.', spine: '#2C6E75' },

  // Garden & Nature (6)
  { id: 'b-nat-1', title: 'A Year in the Walled Rose Garden', author: 'Flora Ashworth', genre: 'nature', blurb: 'Month-by-month notes on heirloom blooms, bees, and stone paths.', spine: '#4F7A42' },
  { id: 'b-nat-2', title: 'Pressed Wildflowers of the Meadow', author: 'Pippa Greene', genre: 'nature', blurb: 'Illustrated botanical sketches gathered along quiet country lanes.', spine: '#5F8C50' },
  { id: 'b-nat-3', title: 'Birds of the Cider Orchard', author: 'Dr. Samuel Wren', genre: 'nature', blurb: 'Warm, observant chapters on robins, wrens, and autumn migrations.', spine: '#2E6B53' },
  { id: 'b-nat-4', title: 'The Beekeeper’s Almanac', author: 'Martha Clover', genre: 'nature', blurb: 'Gentle wisdom on lavender borders, honey harvests, and patience.', spine: '#6A8B47' },
  { id: 'b-nat-5', title: 'Beneath the Chestnut Canopy', author: 'Rowan Fields', genre: 'nature', blurb: 'Peaceful woodland walks through all four English seasons.', spine: '#3E6B48' },
  { id: 'b-nat-6', title: 'Stars Over the Meadow', author: 'Gideon Mercer', genre: 'nature', blurb: 'A friendly field guide to constellations visible from a porch chair.', spine: '#3B665A' },

  // Warm Baking & Comfort (6)
  { id: 'b-com-1', title: 'Scones, Jam & Rainy Afternoons', author: 'Mrs. Clara Crumble', genre: 'comfort', blurb: 'Foolproof parlor baking recipes paired with cozy kitchen stories.', spine: '#C87636' },
  { id: 'b-com-2', title: 'The Hearthside Quilt Book', author: 'Mabel Appleton', genre: 'comfort', blurb: 'Heirloom quilt patterns woven with fond family memories.', spine: '#B65A3A' },
  { id: 'b-com-3', title: 'Slow Sundays at Clover Cottage', author: 'Eleanor Oat', genre: 'comfort', blurb: 'Gentle vignettes of baking bread, mending linen, and warm tea.', spine: '#D98A1C' },
  { id: 'b-com-4', title: 'The Village Baker’s Notebook', author: 'Thomas Brioche', genre: 'comfort', blurb: 'Encouraging kitchen tips for golden crusts and joyful mornings.', spine: '#A86232' },
  { id: 'b-com-5', title: 'Cinnamon & Copper Kettles', author: 'Hannah Sweet', genre: 'comfort', blurb: 'A celebration of spice tins, orchard pies, and neighborly hospitality.', spine: '#B94A3E' },
  { id: 'b-com-6', title: 'Joinery & Warm Wood', author: 'Samuel Oak', genre: 'comfort', blurb: 'A comforting guide to hand-planed bookshelves and cozy cottages.', spine: '#8C5A32' },

  // Poetry & Reflection (6)
  { id: 'b-poe-1', title: 'Sonnets for a Quiet Window', author: 'Julian Ashford', genre: 'poetry', blurb: 'Tender lyrics celebrating rain on glass, lamplight, and friendship.', spine: '#7A4B8A' },
  { id: 'b-poe-2', title: 'The Cellist’s Evening Book', author: 'Clara Nocturne', genre: 'poetry', blurb: 'Musical reflections on harmony, stillness, and candlelit recitals.', spine: '#5F467A' },
  { id: 'b-poe-3', title: 'Pocket Verses for Travelers', author: 'W. B. Linden', genre: 'poetry', blurb: 'Short, luminous poems meant to be tucked into a coat pocket.', spine: '#6A5288' },
  { id: 'b-poe-4', title: 'Autumn Leaves & Lantern Glow', author: 'Evelyn Frost', genre: 'poetry', blurb: 'Contemplative verses capturing crisp October mornings.', spine: '#855A8E' },
  { id: 'b-poe-5', title: 'Letters to a Quiet Sea', author: 'M. E. Harbor', genre: 'poetry', blurb: 'Soothing coastal meditations for unhurried twilight reading.', spine: '#546482' },
  { id: 'b-poe-6', title: 'Of Time & Pocket Watches', author: 'A. S. Bell', genre: 'poetry', blurb: 'Thoughtful essays on slowing down and savoring ordinary hours.', spine: '#6B5A75' },
];

function customer(id, name, role, avatarColor, initials, favoriteTea, visits) {
  return { id, name, role, avatarColor, initials, favoriteTea, visits };
}

const CUSTOMERS = [
  customer(
    'barnaby',
    'Capt. Barnaby Oakes',
    'Retired Sea Captain',
    '#1E6B69',
    'BO',
    'earl-grey',
    [
      {
        prompt: 'Ahoy, shopkeeper! My landlocked parlor feels far too still today—do you have something bursting with salt air, harbors, and tall sails?',
        preferredGenre: 'adventure',
        secondaryGenre: 'poetry',
        milestone: 'Swapped sea yarns over fresh Earl Grey',
        greatReply: 'Splendid! I can practically smell the Atlantic breeze between these pages!',
        goodReply: 'A fine, thoughtful pick—this will sit nicely beside my brass barometer.',
        mildReply: 'Not quite what I sailed in for, haha, yet a captain never turns down a new horizon!',
      },
      {
        prompt: 'I’m jotting down memories from my old merchant ship, and I’d love a thoughtful book of coastal meditations to help me find the right words.',
        preferredGenre: 'poetry',
        secondaryGenre: 'adventure',
        milestone: 'Began penning his coastal memoirs',
        greatReply: 'By the stars, these lines sing like wind in the rigging! Thank you kindly.',
        goodReply: 'Just the steady breeze my writing desk needed this afternoon.',
        mildReply: 'Unexpected! Still, it might spark a funny chapter for my memoirs.',
      },
      {
        prompt: 'Next week I’m sailing up to visit my old lighthouse crew—what’s an unforgettable maritime yarn I can read aloud by the lantern?',
        preferredGenre: 'adventure',
        secondaryGenre: 'mystery',
        milestone: 'Read aloud to his old lighthouse crew',
        greatReply: 'Oh, the crew will cheer till the seagulls scatter! Best bookshop on the coast.',
        goodReply: 'They’ll thoroughly enjoy puzzling through this by the stove!',
        mildReply: 'A gentle surprise for the lighthouse—they’ll appreciate the novelty!',
      },
    ]
  ),
  customer(
    'clara-c',
    'Clara Crumble',
    'Village Baker',
    '#C87636',
    'CC',
    'spiced-chai',
    [
      {
        prompt: 'Oh dear, the county bake-off is Saturday and my nerves are fluttering like pie crust! Could you recommend something warm and comforting for the kitchen?',
        preferredGenre: 'comfort',
        secondaryGenre: 'nature',
        milestone: 'Calmed her pre-bake-off jitters',
        greatReply: 'Oh, this feels like a warm hug straight from the oven! My shoulders just dropped an inch.',
        goodReply: 'How soothing—this will be lovely to flip through while the dough rises.',
        mildReply: 'Oh, how intriguing! A little distraction from flour and timers can’t hurt.',
      },
      {
        prompt: 'Good news—my blackberry scones won a blue ribbon! Now I want something witty and sparkling to read on my first afternoon off in ages.',
        preferredGenre: 'wit',
        secondaryGenre: 'comfort',
        milestone: 'Won a blue ribbon for blackberry scones',
        greatReply: 'Haha, I laughed on the very first page! I’ll bring you a warm scone tomorrow!',
        goodReply: 'What a cozy treat for a well-earned afternoon in the armchair.',
        mildReply: 'Different from my usual, yet it looks charming—thank you!',
      },
      {
        prompt: 'I’m opening a little Saturday pastry window next door, and I’d adore a heartfelt baking or cottage-craft book to keep on display!',
        preferredGenre: 'comfort',
        secondaryGenre: 'wit',
        milestone: 'Opened her Saturday pastry window',
        greatReply: 'It’s perfection! Every customer who smells cinnamon will ask where I found this.',
        goodReply: 'Such lively charm—it will brighten the whole window sill!',
        mildReply: 'A fun surprise for the shelf—neighbors will certainly ask about it!',
      },
    ]
  ),
  customer(
    'eleanor',
    'Eleanor Finch',
    'Mystery-Loving Librarian',
    '#243B55',
    'EF',
    'earl-grey',
    [
      {
        prompt: 'I have cataloged every book in the county library, yet I’m craving a crisp, clever whodunit I haven’t cracked by chapter three!',
        preferredGenre: 'mystery',
        secondaryGenre: 'wit',
        milestone: 'Found an unguessable parlor mystery',
        greatReply: 'Ooh, a locked parlor and an uncataloged clue! My evening is officially booked.',
        goodReply: 'Razor-sharp dialogue—even without a culprit, this will delight me.',
        mildReply: 'A pleasant detour from sleuthing! Even librarians need a palette cleanser.',
      },
      {
        prompt: 'Our Thursday candlelit reading circle wants a lively comedy of manners with razor-sharp banter—any gems tucked on your shelves?',
        preferredGenre: 'wit',
        secondaryGenre: 'mystery',
        milestone: 'Hosted the Thursday candlelit book club',
        greatReply: 'Magnificent! Everyone in the reading circle will be quoting this all week.',
        goodReply: 'Oh, they’ll love debating the clues in this one too!',
        mildReply: 'A gentle curveball for the circle—that always makes for cheerful discussion.',
      },
      {
        prompt: 'Rain is tapping on the library skylight, and I’d love one more classic country-house puzzle to curl up with tonight.',
        preferredGenre: 'mystery',
        secondaryGenre: 'comfort',
        milestone: 'Became your shop’s honorary mystery curator',
        greatReply: 'Pure gold! You have an uncanny knack for knowing exactly what’s missing from my nightstand.',
        goodReply: 'So wonderfully cozy for a rainy skylight evening.',
        mildReply: 'Thank you kindly—I always trust a curious bookshop keeper’s pick!',
      },
    ]
  ),
  customer(
    'julian',
    'Julian Moss',
    'Budding Village Poet',
    '#7A4B8A',
    'JM',
    'chamomile',
    [
      {
        prompt: 'Hello… I’m trying to write a few autumn verses, though my pen feels shy today. Might you have some luminous, quiet poetry?',
        preferredGenre: 'poetry',
        secondaryGenre: 'nature',
        milestone: 'Found courage for his autumn notebook',
        greatReply: 'Oh! Just reading the back cover makes my head hum with fresh rhymes.',
        goodReply: 'Such vivid descriptions of the woods—this will surely wake my pen.',
        mildReply: 'Not what I expected, though inspiration loves hiding in unexpected corners!',
      },
      {
        prompt: 'I took a long walk past the cider orchard this morning and want to learn the real names of the birds and wildflowers for my next poem.',
        preferredGenre: 'nature',
        secondaryGenre: 'poetry',
        milestone: 'Wrote a sonnet about the cider orchard',
        greatReply: 'Look at those botanical sketches! Every meadow petal has a poem inside it.',
        goodReply: 'Such tender imagery—I’ll treasure this on my walks.',
        mildReply: 'A cheerful change of pace—thank you for thinking of me!',
      },
      {
        prompt: 'I finally bound twelve of my poems into a little chapbook! Today I’m celebrating with something tender and reflective.',
        preferredGenre: 'poetry',
        secondaryGenre: 'comfort',
        milestone: 'Published his first pocket chapbook',
        greatReply: 'You’ve been my favorite cheerleader since day one—this book is a true gem.',
        goodReply: 'Warm and heartfelt—the perfect companion for a celebration.',
        mildReply: 'How fun! Sometimes a poet ought to read wildly outside his lane.',
      },
    ]
  ),
  customer(
    'beatrice',
    'Mrs. Beatrice Hawthorne',
    'Spirited Gardener',
    '#7D3244',
    'BH',
    'earl-grey',
    [
      {
        prompt: 'My sister is visiting from Bath this weekend, and I need something delightfully witty to read aloud in the garden!',
        preferredGenre: 'wit',
        secondaryGenre: 'nature',
        milestone: 'Delighted her visiting sister with garden wit',
        greatReply: 'Ha! My sister will laugh so hard she’ll spill her lemon curd. Splendid choice!',
        goodReply: 'Lovely—we’ll enjoy this right beside the rose pergola.',
        mildReply: 'Well, it isn’t Bath gossip, my dear, yet I’m sure it has its own quiet charms.',
      },
      {
        prompt: 'My heirloom apricot roses are being stubborn this season. Have you a proper, lovingly written garden book?',
        preferredGenre: 'nature',
        secondaryGenre: 'comfort',
        milestone: 'Revived her heirloom apricot roses',
        greatReply: 'Now THAT is a gardener who knows her soil! Thank you, my dear.',
        goodReply: 'Cozy and sensible—just how I like my afternoons.',
        mildReply: 'Not a single pruning tip in sight, haha, though I shall read it anyway!',
      },
      {
        prompt: 'I’ve been asked to judge the village flower show, and afterward I’ll deserve a clever parlor mystery to unwind!',
        preferredGenre: 'mystery',
        secondaryGenre: 'wit',
        milestone: 'Judged the village flower show in style',
        greatReply: 'Delicious! Nothing relaxes me after ribbon-judging like a tidy little puzzle.',
        goodReply: 'Crisp banter—always welcome in my drawing room.',
        mildReply: 'Unexpectedly charming! You keep me on my toes, shopkeeper.',
      },
    ]
  ),
  customer(
    'arthur',
    'Arthur Pennywhistle',
    'Village Clockmaker',
    '#8E622B',
    'AP',
    'peppermint',
    [
      {
        prompt: 'Tick-tock all morning fixing the town hall chimes! I’d love a calm, reflective book about slowing down and savoring quiet hours.',
        preferredGenre: 'poetry',
        secondaryGenre: 'comfort',
        milestone: 'Repaired the town hall chimes',
        greatReply: 'Ah… like winding down a pocket watch at dusk. You understood immediately!',
        goodReply: 'Warm and unhurried—just what my tired eyes needed.',
        mildReply: 'A lively tick to my tock! I’ll happily give it a whirl tonight.',
      },
      {
        prompt: 'I’m fascinated by clever mechanisms and hidden compartments—do you carry a crisp puzzle mystery?',
        preferredGenre: 'mystery',
        secondaryGenre: 'adventure',
        milestone: 'Cracked a tricky mystery with clockwork logic',
        greatReply: 'Every clue fits like brass gears! What a marvelous recommendation.',
        goodReply: 'Full of ingenious detail—I’ll enjoy every chapter.',
        mildReply: 'Not quite clockwork, yet always lovely to browse your shelves!',
      },
      {
        prompt: 'My niece is visiting to learn how to mend grandfather clocks, and we’d love a cozy craft or cottage story to share after supper.',
        preferredGenre: 'comfort',
        secondaryGenre: 'nature',
        milestone: 'Began mentoring his niece at the workbench',
        greatReply: 'She’s going to adore this! Thank you for making our shop visits so special.',
        goodReply: 'Gentle and inviting—a wonderful evening read together.',
        mildReply: 'A fun surprise for her—she loves trying new stories!',
      },
    ]
  ),
  customer(
    'pippa',
    'Pippa Meadowbrook',
    'Traveling Botanist',
    '#4F7A42',
    'PM',
    'peppermint',
    [
      {
        prompt: 'My boots are still dusty from the hedgerows! I’m looking for a lovingly illustrated book about wildflowers, bees, or meadow walks.',
        preferredGenre: 'nature',
        secondaryGenre: 'adventure',
        milestone: 'Pressed clover specimens at the tea counter',
        greatReply: 'Oh, look at these field notes! I’ll tuck my pressed clover right inside the cover.',
        goodReply: 'Makes me want to pack my satchel and hike at dawn!',
        mildReply: 'A cozy indoor detour—my muddy boots can rest a little longer.',
      },
      {
        prompt: 'I’m planning a summer journey across the mountains—have you an exhilarating travel chronicle to fuel my wanderlust?',
        preferredGenre: 'adventure',
        secondaryGenre: 'nature',
        milestone: 'Planned her alpine botanical expedition',
        greatReply: 'Yes!! I can practically hear the mountain passes calling already.',
        goodReply: 'So peaceful and grounded in the outdoors—lovely!',
        mildReply: 'Unexpected, yet wonderful for rainy evenings in a mountain inn.',
      },
      {
        prompt: 'I’ve returned with three sketchbooks of alpine blooms! Tonight I just want a serene, cozy book beside a warm lamp.',
        preferredGenre: 'comfort',
        secondaryGenre: 'poetry',
        milestone: 'Shared her alpine sketches in your shop',
        greatReply: 'Pure bliss after weeks on the trail. There’s no place like this little bookshop.',
        goodReply: 'Quiet and luminous—exactly the exhale I hoped for.',
        mildReply: 'How cheerful! I’ll read it with my feet up tonight.',
      },
    ]
  ),
  customer(
    'alistair',
    'Prof. Alistair Sterling',
    'Retired Historian',
    '#3E4A7B',
    'AS',
    'earl-grey',
    [
      {
        prompt: 'I spent all morning translating dry 1780s tax ledgers. Save me with something sparkling, witty, and delightfully human!',
        preferredGenre: 'wit',
        secondaryGenre: 'mystery',
        milestone: 'Escaped a pile of 1780s tax ledgers',
        greatReply: 'Aha! Now THIS is history with a heartbeat and a grin. Bravo!',
        goodReply: 'Cleverly plotted—far livelier than old parish ledgers!',
        mildReply: 'Not my usual fare, yet a historian stays curious about everything.',
      },
      {
        prompt: 'I’m lecturing next week on great rail journeys and maritime trade—do you have an evocative travel adventure?',
        preferredGenre: 'adventure',
        secondaryGenre: 'wit',
        milestone: 'Wowed the village hall with his travel lecture',
        greatReply: 'Superb! I shall quote a passage at the lecture and credit your fine shop.',
        goodReply: 'Charming anecdotes—my audience will chuckle warmly.',
        mildReply: 'An unexpected gem—I’ll save it for Sunday afternoon.',
      },
      {
        prompt: 'I’ve decided to write a warm, affectionate little history of our own village—can you suggest something reflective and poetic?',
        preferredGenre: 'poetry',
        secondaryGenre: 'comfort',
        milestone: 'Began writing the village’s own story',
        greatReply: 'Exactly the graceful tone I want for my opening chapter. Much obliged!',
        goodReply: 'Warm and neighborly—just like our village.',
        mildReply: 'A lively diversion! Good for keeping a writer’s mind nimble.',
      },
    ]
  ),
  customer(
    'mabel',
    'Mabel Stitch',
    'Heirloom Quilter',
    '#A63D40',
    'MS',
    'chamomile',
    [
      {
        prompt: 'I’m piecing a calico wedding quilt all evening—have you a comforting, heartwarming book to keep beside my sewing basket?',
        preferredGenre: 'comfort',
        secondaryGenre: 'nature',
        milestone: 'Stitched a wedding quilt beside your book pick',
        greatReply: 'Oh, it’s as cozy as fresh flannel! I can’t wait to read a chapter between seams.',
        goodReply: 'Such pretty floral descriptions—they’re giving me fabric ideas!',
        mildReply: 'Well isn’t that lively! A splash of surprise keeps the stitching brisk.',
      },
      {
        prompt: 'My porch quilting circle loves guessing who-did-it while we sew! Do you have a gentle, bloodless country mystery?',
        preferredGenre: 'mystery',
        secondaryGenre: 'wit',
        milestone: 'Started a mystery-reading quilting bee',
        greatReply: 'Every stitch will fly while we guess the culprit! Thank you, sweetheart.',
        goodReply: 'Oh, the ladies will giggle over this banter all afternoon!',
        mildReply: 'A sweet change of pace for the porch circle!',
      },
      {
        prompt: 'The quilt is finished and gifted! Now I’d love a peaceful nature book to inspire my next spring flower pattern.',
        preferredGenre: 'nature',
        secondaryGenre: 'comfort',
        milestone: 'Designed a “Corner Bookshop” quilt square',
        greatReply: 'Look at those colors! I’m going to stitch a tiny bookshop square just for you.',
        goodReply: 'Warm and lovely—just what my tired fingers deserve.',
        mildReply: 'Always a treat visiting your corner, whatever treasures I carry home!',
      },
    ]
  ),
  customer(
    'oliver',
    'Oliver Brambles',
    'Village Postman',
    '#3B5B8A',
    'OB',
    'spiced-chai',
    [
      {
        prompt: 'Twenty miles of muddy lanes today, yet every letter made it dry! I’m dreaming of far-off trains, balloons, and open skies.',
        preferredGenre: 'adventure',
        secondaryGenre: 'comfort',
        milestone: 'Daydreamed of faraway post routes',
        greatReply: 'Whoa, this feels like a first-class ticket to everywhere! Thanks, friend!',
        goodReply: 'Just the warm fireside pick-me-up after a brisk route.',
        mildReply: 'Haha, I deliver all sorts of parcels—glad to read a surprise too!',
      },
      {
        prompt: 'I swear someone in the village keeps mailing anonymous riddles on lavender envelopes—got a fun mystery to sharpen my wits?',
        preferredGenre: 'mystery',
        secondaryGenre: 'wit',
        milestone: 'Solved the lavender-envelope riddle',
        greatReply: 'Aha! Between this book and my mailbag, no riddle stands a chance!',
        goodReply: 'Sharp and playful—makes me chuckle already!',
        mildReply: 'A gentle read for after I hang up my satchel. Thank you!',
      },
      {
        prompt: 'Next Friday marks twenty years delivering mail in our village! I’d love a cozy, neighborly book to celebrate.',
        preferredGenre: 'comfort',
        secondaryGenre: 'poetry',
        milestone: 'Celebrated 20 years on the village route',
        greatReply: 'It feels just like walking down our own lane at sunset. Thank you kindly!',
        goodReply: 'Heartfelt and luminous—a lovely keepsake for my twentieth year.',
        mildReply: 'Cheers! This shop is always my favorite stop on the whole route.',
      },
    ]
  ),
  customer(
    'hannah',
    'Dr. Hannah Mercer',
    'Country Physician',
    '#2E6B53',
    'HM',
    'chamomile',
    [
      {
        prompt: 'A quiet afternoon at last after delivering twin calves and patching three scraped knees! I’d love something genuinely funny and light.',
        preferredGenre: 'wit',
        secondaryGenre: 'comfort',
        milestone: 'Unwound with laughter after a busy week',
        greatReply: 'Just what the doctor ordered! Laughter truly is the finest tonic.',
        goodReply: 'So gentle and restorative—thank you for taking care of me.',
        mildReply: 'A pleasant change of scenery for my evening armchair!',
      },
      {
        prompt: 'I’m taking a rare weekend beside the sea next month—could you pick a soothing book of poems or quiet coastal reflections?',
        preferredGenre: 'poetry',
        secondaryGenre: 'nature',
        milestone: 'Packed for a peaceful seaside rest',
        greatReply: 'I can already hear the tide turning softly. This goes straight into my travel bag.',
        goodReply: 'Breathes fresh air onto every page—wonderful!',
        mildReply: 'How cheerful—I’ll tuck it beside my sunhat anyway!',
      },
      {
        prompt: 'I’m planting an herb garden behind the clinic! Have you a warm botanical or orchard guide I can read over tea?',
        preferredGenre: 'nature',
        secondaryGenre: 'comfort',
        milestone: 'Planted a chamomile garden behind her clinic',
        greatReply: 'Wonderful! Soon I’ll be bringing you fresh chamomile blossoms right from the yard.',
        goodReply: 'Cozy and encouraging—exactly my pace.',
        mildReply: 'Always a delight popping in here between house calls!',
      },
    ]
  ),
  customer(
    'theo',
    'Theo Nightingale',
    'Cellist & Music Teacher',
    '#6D3B56',
    'TN',
    'chamomile',
    [
      {
        prompt: 'My young violin students practiced scales with heroic enthusiasm today! I need something lyrical and poetic to soothe my ears.',
        preferredGenre: 'poetry',
        secondaryGenre: 'wit',
        milestone: 'Recovered gracefully from beginner scales',
        greatReply: 'Ah, pure music in written form! My spirit feels freshly tuned.',
        goodReply: 'Lighthearted and charming—brings a smile right back.',
        mildReply: 'A spirited new tempo! Thank you warmly.',
      },
      {
        prompt: 'Before our autumn village recital, I’d love a sparkling Regency comedy with ballrooms and pianofortes!',
        preferredGenre: 'wit',
        secondaryGenre: 'comfort',
        milestone: 'Led the autumn village chamber recital',
        greatReply: 'Bravo! I can practically hear the country reels dancing off the page.',
        goodReply: 'Warm as candlelit rosin—thank you!',
        mildReply: 'An unexpected encore—I’ll happily read it after rehearsal.',
      },
      {
        prompt: 'I’m composing a quiet woodland lullaby and would love a gentle book about trees, birdsong, and twilight.',
        preferredGenre: 'nature',
        secondaryGenre: 'poetry',
        milestone: 'Composed a lullaby dedicated to the bookshop',
        greatReply: 'Listen to that imagery—the melody is already humming in my head!',
        goodReply: 'Luminous and tender. I’ll play it for you once it’s finished!',
        mildReply: 'A charming surprise—music borrows inspiration from everywhere.',
      },
    ]
  ),
  customer(
    'rosie',
    'Rosie Copperkettle',
    'Antiques Restorer',
    '#B65A3A',
    'RC',
    'spiced-chai',
    [
      {
        prompt: 'You won’t believe what I found inside an old mahogany writing desk—a hidden latch! Now I’m in the mood for a clever heirloom mystery.',
        preferredGenre: 'mystery',
        secondaryGenre: 'adventure',
        milestone: 'Uncovered a secret desk compartment',
        greatReply: 'Yes! Hidden drawers and forgotten letters—my absolute favorite!',
        goodReply: 'Full of old maps and curiosity—right up my alley!',
        mildReply: 'Not a secret latch in sight, yet it looks delightfully well-crafted!',
      },
      {
        prompt: 'I’m restoring a brass Victorian compass and globe—do you have a grand tale of voyages and mapmakers?',
        preferredGenre: 'adventure',
        secondaryGenre: 'mystery',
        milestone: 'Restored a gleaming Victorian compass',
        greatReply: 'Oh, this makes my workbench feel like a ship’s cabin! Splendid pick.',
        goodReply: 'Intriguing and atmospheric—thank you!',
        mildReply: 'A warm surprise for my tea break!',
      },
      {
        prompt: 'After polishing wood all week, I’d adore a cozy book about cottages, craftsmanship, and warm kitchens.',
        preferredGenre: 'comfort',
        secondaryGenre: 'wit',
        milestone: 'Refinished the reading table at the village inn',
        greatReply: 'Smells like cedarwood and cinnamon already! You truly know your regulars.',
        goodReply: 'Witty and bright—a joyful way to finish the week.',
        mildReply: 'Always a cozy pleasure browsing your shelves!',
      },
    ]
  ),
  customer(
    'sammy',
    'Sammy Willow',
    'Apprentice Carpenter',
    '#8C5A32',
    'SW',
    'spiced-chai',
    [
      {
        prompt: 'Morning! I just built my first cedar bookshelf for my cottage and realized it’s completely empty—got a cozy book on joinery or homey craft?',
        preferredGenre: 'comfort',
        secondaryGenre: 'nature',
        milestone: 'Filled his very first hand-built bookshelf',
        greatReply: 'Whoa, this is awesome! Going right in the center of the top shelf!',
        goodReply: 'Love learning about timber and woodland trees—great pick!',
        mildReply: 'Ha, a shelf ought to have variety anyway—thank you!',
      },
      {
        prompt: 'I’ve never left the valley yet, so I’d love a big, breezy adventure story about trains or sailing ships!',
        preferredGenre: 'adventure',
        secondaryGenre: 'mystery',
        milestone: 'Caught the travel bug from a tall-ship tale',
        greatReply: 'Now THAT is a page-turner! I’ll be up past midnight reading this.',
        goodReply: 'Ooh, a good puzzle keeps things exciting too!',
        mildReply: 'A calm surprise—I’ll read it out on the porch tonight.',
      },
      {
        prompt: 'I carved a little oak book-sign for your front door as a thank-you! Today I’m curious about the trees and birds in our own woods.',
        preferredGenre: 'nature',
        secondaryGenre: 'comfort',
        milestone: 'Carved a hand-lettered oak sign for your shop',
        greatReply: 'Next time I plane an oak plank, I’ll picture the whole forest! Thanks, boss!',
        goodReply: 'Warm and homey—just like this shop.',
        mildReply: 'Always happy to read whatever you hand me!',
      },
    ]
  ),
  customer(
    'vivian',
    'Lady Vivian Plum',
    'Former Stage Actress',
    '#6D3B56',
    'VP',
    'earl-grey',
    [
      {
        prompt: 'Darling, the village needs more sparkle! Hand me your wittiest, most deliciously theatrical comedy of manners!',
        preferredGenre: 'wit',
        secondaryGenre: 'poetry',
        milestone: 'Brought theatrical sparkle to the tea nook',
        greatReply: 'Magnificent! I shall read every line with dramatic flourish—brava!',
        goodReply: 'Oh, how lyrical! A lovely soliloquy for my drawing room.',
        mildReply: 'Subtle, darling—not a single velvet curtain, yet charming all the same!',
      },
      {
        prompt: 'I’m directing our charity parlor mystery play next month—do you have a clever whodunit to inspire my staging?',
        preferredGenre: 'mystery',
        secondaryGenre: 'wit',
        milestone: 'Directed the sold-out village charity play',
        greatReply: 'A gasp in Act Two and a twist before tea—pure theatrical perfection!',
        goodReply: 'Such snappy dialogue! I may borrow the cadence.',
        mildReply: 'An unexpected intermission! Thank you, dear.',
      },
      {
        prompt: 'Opening night was a triumph, and now even a diva craves a cozy, comforting book and a soft blanket.',
        preferredGenre: 'comfort',
        secondaryGenre: 'poetry',
        milestone: 'Took a standing ovation & a cozy rest',
        greatReply: 'Heavenly! You know how to spoil an old actress, sweetheart.',
        goodReply: 'Tender and graceful—just the hush after applause.',
        mildReply: 'Delightfully unexpected—just how I like life!',
      },
    ]
  ),
  customer(
    'gideon',
    'Gideon Frost',
    'Village Stargazer',
    '#3B5B8A',
    'GF',
    'peppermint',
    [
      {
        prompt: 'Clear skies promised tonight! Do you have a peaceful guide to the stars, night skies, or the quiet natural world?',
        preferredGenre: 'nature',
        secondaryGenre: 'poetry',
        milestone: 'Spotted the Autumn Triangle together',
        greatReply: 'Remarkable! I’ll carry this right up to my brass telescope tonight.',
        goodReply: 'Such starry, serene verses—wonderful under lamplight.',
        mildReply: 'Grounded back on earth—still, a cozy read for cloudy nights!',
      },
      {
        prompt: 'Clouds rolled in over the observatory, so I’m in the mood for a reflective book of poetry or gentle philosophy.',
        preferredGenre: 'poetry',
        secondaryGenre: 'comfort',
        milestone: 'Shared twilight verses during a cloudy evening',
        greatReply: 'Quiet magic on every page. Thank you for brightening a cloudy sky.',
        goodReply: 'Warm and steady—just like a good lantern.',
        mildReply: 'A cheerful surprise for an astronomer’s desk!',
      },
      {
        prompt: 'I’m inviting the whole village up to my telescope deck next week! Give me an inspiring story of explorers guided by the stars.',
        preferredGenre: 'adventure',
        secondaryGenre: 'nature',
        milestone: 'Hosted Village Stargazing Night',
        greatReply: 'Every great voyage starts by looking up! See you on the telescope deck!',
        goodReply: 'Full of wonder for the sky and earth alike—thank you!',
        mildReply: 'Always a warm visit here—see you under the stars!',
      },
    ]
  ),
];

// Validation pass
const validGenres = new Set(['wit', 'mystery', 'adventure', 'nature', 'comfort', 'poetry']);
const validTeas = new Set(TEAS.map((t) => t.id));

if (CUSTOMERS.length < 15) {
  throw new Error('Expected at least 15 village regulars');
}
for (const b of BOOKS) {
  if (!validGenres.has(b.genre)) throw new Error(`Invalid book genre: ${b.genre}`);
}
for (const c of CUSTOMERS) {
  if (!validTeas.has(c.favoriteTea)) throw new Error(`Invalid favoriteTea for ${c.id}`);
  if (c.visits.length !== 3) throw new Error(`${c.id} should have 3 storyline visits`);
  for (const v of c.visits) {
    if (!validGenres.has(v.preferredGenre) || !validGenres.has(v.secondaryGenre)) {
      throw new Error(`Invalid genre in ${c.id}`);
    }
  }
}

const payload = {
  teas: TEAS,
  upgrades: UPGRADES,
  books: BOOKS,
  customers: CUSTOMERS,
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(
  `Verified & wrote Corner Bookshop world: ${CUSTOMERS.length} regulars (${CUSTOMERS.length * 3} visit stories), ${BOOKS.length} books, ${TEAS.length} teas, ${UPGRADES.length} upgrades -> ${OUT_PATH}`
);
