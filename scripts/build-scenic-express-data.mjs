#!/usr/bin/env node
/**
 * Builds and validates offline data for Game 19: "The Scenic Express":
 *  - 3 scenic routes x 9 station stops = 27 stops & collectible tickets
 *  - 8 sightings per route = 24 wildlife & landmark sightings
 *  - 4 menu treats per route = 12 dining car treats
 *  - 14 passenger vignettes per route = 42 warm 2-choice encounters!
 * Writes verified JSON to src/games/scenic-express/data/routes.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/scenic-express/data/routes.json'
);

const ROUTES = [
  // =========================================================================
  // ROUTE 1: THE NEW ENGLAND AUTUMN LINE
  // =========================================================================
  {
    id: 'new-england',
    name: 'The New England Autumn Line',
    shortName: 'New England Line',
    region: 'Massachusetts · New Hampshire · Maine',
    tagline: 'Covered bridges, scarlet maple valleys, and salt-breeze lighthouses.',
    ticketColor: '#B65A3A',
    ticketAccent: '#F8EAE3',
    menu: [
      { id: 'ne-cider', name: 'Hot Mulled Cider', note: 'Simmered with cinnamon sticks & orchard cloves' },
      { id: 'ne-scone', name: 'Maple Pecan Scone', note: 'Glazed with pure Vermont amber syrup' },
      { id: 'ne-chowder', name: 'Cup of Corn Chowder', note: 'Creamy, peppery & served with oyster crackers' },
      { id: 'ne-tea', name: 'Cranberry Spice Tea', note: 'Tart Cape Cod berries & warm orange peel' },
    ],
    sightings: [
      { id: 'ne-s1', name: 'Red Fox in the Bracken', kind: 'wildlife', spotNote: 'A russet fox trotting beside a mossy stone wall.' },
      { id: 'ne-s2', name: 'Red Covered Bridge', kind: 'landmark', spotNote: 'A 19th-century lattice-truss bridge spanning a rushing creek.' },
      { id: 'ne-s3', name: 'Sugar Maple Canopy', kind: 'landmark', spotNote: 'Hillsides blazing in crimson, tangerine, and honey gold.' },
      { id: 'ne-s4', name: 'White-Tailed Deer', kind: 'wildlife', spotNote: 'Two does pausing calmly in a misty apple orchard.' },
      { id: 'ne-s5', name: 'Village White Steeple', kind: 'landmark', spotNote: 'A crisp clapboard bell tower rising above the town green.' },
      { id: 'ne-s6', name: 'Old Cider Waterwheel', kind: 'landmark', spotNote: 'A wooden millwheel turning steadily beside foaming rapids.' },
      { id: 'ne-s7', name: 'Bald Eagle Overhead', kind: 'wildlife', spotNote: 'Soaring effortlessly on crisp mountain thermals.' },
      { id: 'ne-s8', name: 'Granite Headland Lighthouse', kind: 'landmark', spotNote: 'A whitewashed beacon standing watch above Atlantic surf.' },
    ],
    stops: [
      { id: 'ne-01', code: 'BOS', name: 'Boston South Station', mile: 0, postcard: 'Polished brass gates gleam beneath the grand clock as conductors call “All aboard!” and the scent of roasted chestnuts drifts across Atlantic Avenue.' },
      { id: 'ne-02', code: 'CON', name: 'Concord Millpond', mile: 22, postcard: 'Quiet wooden rowboats rest along leaf-strewn banks where Thoreau and Alcott once strolled beneath golden elms.' },
      { id: 'ne-03', code: 'WDS', name: 'Woodstock Covered Bridge', mile: 96, postcard: 'Pumpkins line whitewashed porch steps, and the train rumbles slowly beside a scarlet covered bridge reflected in glassy river water.' },
      { id: 'ne-04', code: 'WMN', name: 'White Mountain Notch', mile: 148, postcard: 'Sheer granite cliffs frame a ribbon of iron track while crisp pine-scented air swirls past the observation rail.' },
      { id: 'ne-05', code: 'FRN', name: 'Franconia Ridge', mile: 172, postcard: 'Cloud shadows race across sweeping slopes of birch and flame-red maple stretching all the way to the horizon.' },
      { id: 'ne-06', code: 'WIN', name: 'Lake Winnipesaukee', mile: 214, postcard: 'Three hundred wooded islands dot the sapphire lake as a vintage mail steamer sounds a friendly whistle.' },
      { id: 'ne-07', code: 'CMD', name: 'Camden Harbor', mile: 278, postcard: 'Two-masted schooners rock gently at anchor where forested hills tumble right down to the Mainetide.' },
      { id: 'ne-08', code: 'PTL', name: 'Portland Head Light', mile: 318, postcard: 'White surf sprays against ancient dark ledges beneath Maine’s oldest lighthouse, gleaming crisp against the sky.' },
      { id: 'ne-09', code: 'BAR', name: 'Bar Harbor Depot', mile: 382, postcard: 'Salt air mingles with spruce needles at the end of the line, where pink granite shores greet the open Atlantic.' },
    ],
  },

  // =========================================================================
  // ROUTE 2: THE SCOTTISH HIGHLANDS EXPRESS
  // =========================================================================
  {
    id: 'scottish-highlands',
    name: 'The Scottish Highlands Express',
    shortName: 'Highlands Express',
    region: 'Edinburgh · Cairngorms · West Highland Coast',
    tagline: 'Misty lochs, sweeping stone viaducts, and purple heather moors.',
    ticketColor: '#4F638C',
    ticketAccent: '#EBF0F8',
    menu: [
      { id: 'sh-shortbread', name: 'Warm Butter Shortbread', note: 'Crisp, crumbly fingers dusted with caster sugar' },
      { id: 'sh-tea', name: 'Highland Breakfast Tea', note: 'Malted brisk black tea served in tartan porcelain' },
      { id: 'sh-bannock', name: 'Toasted Oat Bannock', note: 'Served warm with heather blossom honey' },
      { id: 'sh-cranachan', name: 'Berry & Cream Cup', note: 'Raspberries folded with toasted oats & sweet cream' },
    ],
    sightings: [
      { id: 'sh-s1', name: 'Shaggy Highland Coo', kind: 'wildlife', spotNote: 'A ginger-fringed Highland cow munching heather peacefully.' },
      { id: 'sh-s2', name: '21-Arch Stone Viaduct', kind: 'landmark', spotNote: 'Curving gracefully a hundred feet above the emerald glen.' },
      { id: 'sh-s3', name: 'Red Stag on the Ridge', kind: 'wildlife', spotNote: 'Antlers silhouetted nobly against drifting silver mist.' },
      { id: 'sh-s4', name: 'Lochside Ruined Keep', kind: 'landmark', spotNote: 'Ivy-draped medieval stone walls mirrored in still dark water.' },
      { id: 'sh-s5', name: 'Golden Eagle', kind: 'wildlife', spotNote: 'Gliding silently above the crags of Ben Nevis.' },
      { id: 'sh-s6', name: 'Purple Heather Moor', kind: 'landmark', spotNote: 'Velvet carpets of violet heather stretching between peat streams.' },
      { id: 'sh-s7', name: 'Blackface Hill Sheep', kind: 'wildlife', spotNote: 'Woolly ewes dotting the green braes like fallen clouds.' },
      { id: 'sh-s8', name: 'Hebridean Fishing Boat', kind: 'landmark', spotNote: 'A bright blue hull bobbing toward the silver islands.' },
    ],
    stops: [
      { id: 'sh-01', code: 'EDB', name: 'Edinburgh Waverley', mile: 0, postcard: 'Beneath the glass station canopy, bagpipes echo faintly from the Castle Rock above Princes Street Gardens.' },
      { id: 'sh-02', code: 'STL', name: 'Stirling Castle Crag', mile: 36, postcard: 'Golden sandstone ramparts crown a volcanic crag overlooking winding silver bends of the River Forth.' },
      { id: 'sh-03', code: 'PIT', name: 'Pitlochry Glen', mile: 78, postcard: 'Victorian stone cottages nestle beneath wooded hills of golden larch and rushing salmon falls.' },
      { id: 'sh-04', code: 'CRG', name: 'Cairngorm Pines', mile: 112, postcard: 'Ancient twisted Scots pines stand dusted in high-altitude mist beside sparkling amber burns.' },
      { id: 'sh-05', code: 'AVM', name: 'Aviemore Moor', mile: 128, postcard: 'Broad heather moors open wide to the sky, scented with peat smoke drifting from a lone shepherd’s bothy.' },
      { id: 'sh-06', code: 'INV', name: 'Inverness Firth', mile: 162, postcard: 'Seagulls wheel above the River Ness as sleek dolphins surface briefly in the glittering firth.' },
      { id: 'sh-07', code: 'GLF', name: 'Glenfinnan Viaduct', mile: 218, postcard: 'The train curves majestically across twenty-one towering arches, framing Loch Shiel like a living oil painting.' },
      { id: 'sh-08', code: 'LCB', name: 'Lochaber Shore', mile: 236, postcard: 'Whitewashed crofts dot emerald inlets where rowboats rest on silver sand beaches.' },
      { id: 'sh-09', code: 'MLG', name: 'Mallaig Harbour', mile: 254, postcard: 'At the western edge of the tracks, misty silhouettes of the Isle of Skye rise across the Sound of Sleat.' },
    ],
  },

  // =========================================================================
  // ROUTE 3: THE PACIFIC COAST STARLIGHT
  // =========================================================================
  {
    id: 'pacific-coast',
    name: 'The Pacific Coast Starlight',
    shortName: 'Pacific Starlight',
    region: 'Southern California · Big Sur · Northern Redwoods',
    tagline: 'Sunlit ocean cliffs, sea otter coves, and cathedral redwood groves.',
    ticketColor: '#1E6B69',
    ticketAccent: '#E0F1F0',
    menu: [
      { id: 'pc-toast', name: 'Sourdough & Fig Jam', note: 'Crisp San Francisco sourdough with sweet black mission figs' },
      { id: 'pc-tart', name: 'Meyer Lemon Tartlet', note: 'Bright coastal citrus in a buttery shortcrust shell' },
      { id: 'pc-coffee', name: 'Big Sur Roast Coffee', note: 'Velvety dark roast with a hint of toasted almond' },
      { id: 'pc-herbal', name: 'Chamomile & Citrus Cooler', note: 'Sun-steeped blossoms with a sprig of fresh mint' },
    ],
    sightings: [
      { id: 'pc-s1', name: 'Sea Otter Floating on Kelp', kind: 'wildlife', spotNote: 'Floating happily on its back in a sheltered turquoise cove.' },
      { id: 'pc-s2', name: 'Coastal Arch Bridge', kind: 'landmark', spotNote: 'A soaring concrete arch spanning a deep sea canyon.' },
      { id: 'pc-s3', name: 'Migrating Gray Whale Spout', kind: 'wildlife', spotNote: 'A silver plume of mist rising along the blue horizon!' },
      { id: 'pc-s4', name: 'Cathedral Redwood Grove', kind: 'landmark', spotNote: 'Sunbeams slanting through two-thousand-year-old trunks.' },
      { id: 'pc-s5', name: 'Line of Brown Pelicans', kind: 'wildlife', spotNote: 'Skimming inches above curling whitecap waves in formation.' },
      { id: 'pc-s6', name: 'Point Sur Cliffside Light', kind: 'landmark', spotNote: 'Perched atop a dramatic volcanic rock dome in the surf.' },
      { id: 'pc-s7', name: 'Monarch Butterfly Cluster', kind: 'wildlife', spotNote: 'Thousands of orange wings resting in eucalyptus branches.' },
      { id: 'pc-s8', name: 'Golden Gate Spires in Fog', kind: 'landmark', spotNote: 'International-orange towers peeking above cottony bay mist.' },
    ],
    stops: [
      { id: 'pc-01', code: 'SAN', name: 'San Diego Santa Fe Depot', mile: 0, postcard: 'Spanish-revival tile domes sparkle under palms and bougainvillea as the silver streamliner hums to life.' },
      { id: 'pc-02', code: 'SJC', name: 'San Juan Capistrano', mile: 58, postcard: 'Warm adobe arches and courtyard bells greet the train right beside the platform’s blooming pepper trees.' },
      { id: 'pc-03', code: 'SBA', name: 'Santa Barbara Pier', mile: 196, postcard: 'Sailboats tack across a dazzling channel framed by terracotta rooftops and the Santa Ynez Mountains.' },
      { id: 'pc-04', code: 'SLO', name: 'San Luis Obispo Valley', mile: 288, postcard: 'The train climbs the famous Horseshoe Curve above sun-drenched vineyards and golden live-oak hills.' },
      { id: 'pc-05', code: 'BSR', name: 'Big Sur Headlands', mile: 364, postcard: 'Emerald cliffs plunge dramatic hundreds of feet into jade-and-cobalt swells fringed with white foam.' },
      { id: 'pc-06', code: 'MRY', name: 'Monterey Bay Cove', mile: 402, postcard: 'Cypress trees lean sculpted by ocean wind above tidepools alive with harbor seals and otters.' },
      { id: 'pc-07', code: 'SCZ', name: 'Santa Cruz Redwoods', mile: 446, postcard: 'Cool fern-scented shade wraps the coaches as ancient redwoods tower high above the skylights.' },
      { id: 'pc-08', code: 'SFO', name: 'San Francisco Bay Shore', mile: 512, postcard: 'Ferry boats crisscross the sparkling bay while pastel hillside houses climb into ribbons of sea fog.' },
      { id: 'pc-09', code: 'MUR', name: 'Muir Woods Overlook', mile: 534, postcard: 'At journey’s end, late-afternoon golden rays filter through coastal redwoods overlooking the tranquil Pacific.' },
    ],
  },
];

function v(id, routeId, passenger, role, quote, optA, replyA, optB, replyB) {
  return {
    id,
    routeId,
    passenger,
    role,
    quote,
    choices: [
      { label: optA, reply: replyA },
      { label: optB, reply: replyB },
    ],
  };
}

// 42 Warm, Witty Passenger Vignettes (14 per route!)
const VIGNETTES = [
  // --- New England (14) ---
  v('v-ne-01', 'new-england', 'Mrs. Judith Pease', 'Watercolorist', 'I carry six shades of crimson paint every October, and the maples outside still invent a seventh!', 'Ask to peek at her sketchbook', 'She turns the linen pad toward you—revealing a luminous wash of the covered bridge you passed ten minutes ago!', 'Ask which town has the finest foliage', '“Right around Franconia,” she whispers conspiratorially, “especially with a warm scone in hand.”'),
  v('v-ne-02', 'new-england', 'Capt. Elihu Briggs', 'Retired Lobsterman', 'First time on a train in twenty years! Strange sitting in a parlor that moves without rocking sideways.', 'Ask if he misses the Maine harbor', '“Every dawn,” he chuckles warmly, “though I don’t miss hauling traps in a November drizzle!”', 'Recommend looking out from the Observation Deck', 'His eyes light up: “Now there’s a proper wheelhouse view—much obliged!”'),
  v('v-ne-03', 'new-england', 'Hannah Alcott', 'Antiquarian Bookseller', 'I’m delivering a crate of 1880s poetry volumes to a little shop in Camden. Trains were practically invented for reading!', 'Ask what she’s reading for fun today', 'She holds up a dog-eared mystery: “A locked lighthouse whodunit—I’m two chapters from the reveal!”', 'Agree that train rhythm beats any armchair', '“Exactly! No chores can catch you at forty miles an hour.”'),
  v('v-ne-04', 'new-england', 'Prof. Miles Endicott', 'Maple Syrup Judge', 'Yes, maple syrup judging is a genuine calling—clarity, density, and whether it tastes like an October morning!', 'Ask the secret to great pancakes', '“Warm the plates first, use real butter, and never rush the griddle,” he declares solemnly.', 'Ask his favorite grade of syrup', '“Dark Robust for baking, Golden Delicate over vanilla ice cream—trust me on that!”'),
  v('v-ne-05', 'new-england', 'Toby & Barnaby', 'Traveler & Schnauzer', 'Barnaby has his own stamped pet ticket in his collar pouch—he’s been counting squirrels since Concord.', 'Offer Barnaby a friendly ear scratch', 'Barnaby’s bearded tail thumps happily against the carpet while Toby beams.', 'Ask where they’re headed for the weekend', '“Bar Harbor! Barnaby intends to bark politely at every wave in Frenchman Bay.”'),
  v('v-ne-06', 'new-england', 'Sister Margaret', 'Quilt Historian', 'Every valley up here stitched its own star pattern—you can trace family migrations just by looking at hope chests.', 'Ask her favorite New England pattern', '“The Pine Tree block—simple triangles, yet no two quilters ever choose the same greens.”', 'Tell her how soothing hand-stitching sounds', '“It is! Three stitches and a sip of tea cure almost any modern hurry.”'),
  v('v-ne-07', 'new-england', 'conductor Sam', 'Senior Conductor (On Break)', 'Thirty-two autumns punching tickets on this line, and I still slow my walk past Winnipesaukee just to look.', 'Ask about his favorite memory on the train', '“Once an entire glee club sang ‘Moonlight Bay’ while we waited on a siding—nobody minded being ten minutes late!”', 'Compliment the gleaming brasswork in the coach', 'He taps his cap proudly: “Old trains reward a little elbow grease.”'),
  v('v-ne-08', 'new-england', 'Nora Chen', 'Botanical Illustrator', 'Look at this pressed ginkgo and sugar-maple leaf I picked up by the depot—pure spun gold!', 'Ask how she keeps pressed leaves bright', '“Beeswax and heavy dictionary pages!” she grins. “The bigger the words, the flatter the leaf.”', 'Share your love of autumn colors', '“Isn’t it magic? Like the trees saved up sunshine all summer just to spend it at once.”'),
  v('v-ne-09', 'new-england', 'Gideon Hawthorne', 'Clock Restorer', 'I wind twelve pocket watches every morning just so they keep company—listen, they hum like crickets.', 'Listen to the gentle brass chorus', 'Sure enough, a soft, soothing silver rhythm ticks from his tweed vest pocket!', 'Ask which station clock is most accurate', '“Boston South Station, to the half-second—though up in Maine, tide clocks matter more!”'),
  v('v-ne-10', 'new-england', 'Beatrice Lowell', 'Crossword Constructor', 'I’m trying to fit “LIGHTHOUSE” intersecting “CINNAMON” on a Sunday grid before we reach Portland!', 'Suggest “cranberry” or “schooner” nearby', '“Ooh, SCHOONER gives me the S and H I needed!” She scribbles happily in pencil.', 'Wish her luck with the tricky corners', '“Thank you! Nothing unknots a crossword corner like a window seat.”'),
  v('v-ne-11', 'new-england', 'Caleb Frost', 'Orchardist', 'Brought a basket of Honeycrisps and Northern Spies from our hilltop trees—help yourself to one!', 'Accept a crisp crimson apple with thanks', 'It snaps with sweet autumn juice—“Best eaten while watching a river go by,” Caleb smiles.', 'Ask what makes Northern Spies special', '“Heirloom tartness! Makes a pie so good your neighbors suddenly remember to visit.”'),
  v('v-ne-12', 'new-england', 'Lillian Vance', 'Retired Librarian', 'Every year my college roommate and I meet halfway by train—forty-four autumns and counting!', 'Toast to forty-four years of friendship', 'She clinks her teacup gently against yours: “Here’s to never running out of stories!”', 'Ask what they plan to do first', '“Order chowder, talk till midnight, and laugh at our old hats in photographs.”'),
  v('v-ne-13', 'new-england', 'Owen & Claire', 'Fiddle & Mandolin Duo', 'We’re playing a barn contra dance up in New Hampshire tonight—humming tunes quietly so we don’t wake the car.', 'Ask them to hum a bar of their favorite reel', 'Owen taps two fingers lightly on the table in a toe-tapping country rhythm that makes you grin.', 'Ask how they travel safely with instruments', '“Fiddles get the window seat—we take the aisle!” Claire laughs.'),
  v('v-ne-14', 'new-england', 'Mr. Pembrook', 'Lighthouse Enthusiast', 'Did you know Maine has sixty-five standing lighthouses, each with its own flash signature at night?', 'Ask which lighthouse is his absolute favorite', '“Portland Head at sunrise—George Washington himself commissioned it in 1791!”', 'Tell him you’re keeping an eye out for sightings', '“Keep watching the headlands—you’ll spot white stone gleaming above the pines!”'),

  // --- Scottish Highlands (14) ---
  v('v-sh-01', 'scottish-highlands', 'Fiona MacLeod', 'Fair Isle Knitter', 'Fourteen shades of Shetland wool in my basket—heather, moss, peat, and sky—stolen straight from the hills outside!', 'Admire the intricate star pattern on her needles', '“Thank you kindly! My granny taught me when my feet barely reached the hearthrug.”', 'Ask what she’s knitting on this trip', '“A warm cardigan for my grandson starting university in Aberdeen!”'),
  v('v-sh-02', 'scottish-highlands', 'Hamish Gordon', 'Retired Gamekeeper', 'Keep your eyes on the high heather ridges past Blair Atholl—the red stags love watching the morning train go by.', 'Thank him for the wildlife tip', '“You’ve a keen eye—watch near the pine line where the mist thins!”', 'Ask how long he lived in the Cairngorms', '“Fifty winters, and every single snowmelt felt brand new.”'),
  v('v-sh-03', 'scottish-highlands', 'Dr. Alistair Kerr', 'Railway Historian', 'When they built Glenfinnan Viaduct in 1898, nobody believed mass concrete arches could look as graceful as Roman stone!', 'Agree that it looks straight out of a storybook', '“Doesn’t it? Sitting by the left-hand window on the curve is pure magic.”', 'Ask his favorite stretch of the West Highland line', '“Right across Rannoch Moor—tracks floating over ancient peat and lochans!”'),
  v('v-sh-04', 'scottish-highlands', 'Moira Campbell', 'Village Postmaster', 'I’m heading out to Mallaig to catch the afternoon ferry to Skye—carrying three birthday cakes in hatboxes!', 'Marvel at her cake-balancing skill', '“Trains are grand for frosting—smooth as silk compared to coastal lanes!” she winks.', 'Ask what flavors are tucked in the boxes', '“Lemon drizzle, sticky ginger, and raspberry cranachan sponge!”'),
  v('v-sh-05', 'scottish-highlands', 'Callum Reid', 'Landscape Photographer', 'Folks complain about Scottish mist, yet without mist you’d never get those silver sunbeams breaking over the loch!', 'Agree that moody skies make the best scenery', '“Spot on! Sunshine is lovely, drama is unforgettable.”', 'Ask what camera he travels with', 'He pats a battered brass film camera: “Slow, mechanical, and never needs charging.”'),
  v('v-sh-06', 'scottish-highlands', 'Lady Marjory Hay', 'Botanical Collector', 'Did you smell the bog myrtle and heather when they opened the vestibule window at Pitlochry? Heavenly!', 'Say it smelled like crisp rain and wildflowers', '“Yes! If someone bottled a Highland railway platform, I’d buy three cases.”', 'Ask about her favorite Highland flower', '“Scottish bluebells—harebells, properly—delicate as tissue paper yet tough enough for mountain gales!”'),
  v('v-sh-07', 'scottish-highlands', 'Ewan & Pip', 'Shepherd & Border Collie', 'Pip here thinks the sheep outside the window need rounding up—see his ears twitch every mile?', 'Smile at Pip’s laser-focused ears', 'Pip glances at you briefly for a polite tail wag, then goes right back to supervising the hillside.', 'Ask if Pip enjoys train rides', '“Loves ’em—mostly because passengers keep accidentally dropping bits of shortbread!”'),
  v('v-sh-08', 'scottish-highlands', 'Isobel Fraser', 'Cozy Mystery Author', 'Every time the train enters a misty tunnel, I plot another harmless theft of a fictional laird’s silver teapot!', 'Ask who solves the crime in her new book', '“A retired tea-room proprietress from Inverness who notices everyone’s shoe mud!”', 'Say a train dining car is the classic mystery setting', '“Unbeatable! Porcelain cups, brass lamps, and everyone gathered in one warm carriage.”'),
  v('v-sh-09', 'scottish-highlands', 'Angus Munro', 'Fiddle Maker', 'Spruce from the glens makes a fiddle sing warmer than sunshine—listen when you tap the grain lightly.', 'Ask how long one fiddle takes to carve', '“Two hundred unhurried hours with hand planes and tea breaks,” he smiles.', 'Wish him safe travels to the coast', '“Slàinte! May your journey have plenty of smooth curves and hot tea.”'),
  v('v-sh-10', 'scottish-highlands', 'penny Sterling', 'Watercolour Postcard Artist', 'I paint one miniature postcard at every stop and mail it home to myself—beats any diary!', 'Say that’s a brilliant travel tradition', '“By the time I unlock my front door, six sunny memories are waiting on the mat!”', 'Ask which stop had the prettiest colors today', '“Lochaber—emerald grass, white crofts, and water the color of dark sapphire.”'),
  v('v-sh-11', 'scottish-highlands', 'Mr. MacPherson', 'Tartan Weaver', 'Every stripe in an old district tartan originally came from local plants—heather tips, alder bark, and blaeberries.', 'Ask which color was hardest to dye', '“True sky blue! Took patience and clear soft highland stream water.”', 'Admire his cozy woven scarf', '“Woven forty years ago and warmer every winter since!”'),
  v('v-sh-12', 'scottish-highlands', 'Catriona Bell', 'Ferry Naturalist', 'Once we reach Mallaig, watch the harbor mouth—porpoises and seals love greeting the evening boats.', 'Promise to keep watch at the harbor', '“You’ll spot their glossy heads popping up like curious corks!”', 'Ask about seabirds along the West Coast', '“Puffins in spring, gannets diving like white arrows all summer long!”'),
  v('v-sh-13', 'scottish-highlands', 'Gordon Wallace', 'Shortbread Baker', 'Three ingredients only—flour, sugar, and generous Scottish butter! Anything else is overthinking.', 'Wholeheartedly endorse his baking philosophy', '“Ha! A fellow purist—may your biscuit tin never sit empty.”', 'Ask whether he prefers rounds or fingers', '“Thick petticoat tails snapped round the table with friends!”'),
  v('v-sh-14', 'scottish-highlands', 'Maeve Douglas', 'Gaelic Folksinger', 'Every loch along this track has its own lullaby—soft and rocking, just like the carriage wheels.', 'Ask what the songs are usually about', '“Coming home safely across the water, warm hearths, and faithful friends.”', 'Thank her for the peaceful thought', 'She smiles warmly, raising her porcelain cup in quiet salute.'),

  // --- Pacific Coast (14) ---
  v('v-pc-01', 'pacific-coast', 'Mateo Reyes', 'Marine Biologist', 'Right along these kelp beds, sea otters wrap themselves in seaweed ribbons so they don’t drift while napping!', 'Say that might be the coziest fact ever', '“Right?! They even hold paws sometimes—nature perfected relaxation.”', 'Ask what else to watch for offshore', '“Look for sudden puffs of white mist along the horizon—gray whales heading north!”'),
  v('v-pc-02', 'pacific-coast', 'June Takahashi', 'Plein-Air Painter', 'Nowhere else on earth does golden grasslands meet cobalt ocean quite like Big Sur from an upper train window.', 'Ask how she captures moving scenery', '“Quick ink contours on the train, watercolor washes once we stop for coffee!”', 'Compliment the turquoise hues on her palette', '“Ultramarine plus a drop of viridian—pure Pacific magic!”'),
  v('v-pc-03', 'pacific-coast', 'Ranger Walt', 'Retired Redwood Ranger', 'Wait till we roll through the Santa Cruz grove—some of those coast redwoods were saplings during Roman times!', 'Ask how trees grow over 300 feet tall', '“Summer coastal fog! The needles drink moisture right out of the clouds.”', 'Say redwood groves feel like quiet cathedrals', '“Even the chattiest hikers start whispering the moment they step beneath them.”'),
  v('v-pc-04', 'pacific-coast', 'celia Navarro', 'Sourdough Baker', 'I’m bringing a jar of seventy-year-old San Francisco sourdough starter down to my daughter’s bakery!', 'Ask if the starter has a name', '“Goldie!” she laughs. “Bubbling happily in my picnic basket like a tiny pet.”', 'Say warm sourdough and butter is unbeatable', '“Crust that crackles, crumb like a cloud—nothing finer!”'),
  v('v-pc-05', 'pacific-coast', 'Arthur Pendelton', 'Vintage Train Buff', 'In the 1940s, the Coast Daylight streamliner was painted bright orange, red, and black to match California sunsets!', 'Say it’s wonderful that scenic rail still thrives', '“People think travel is just getting there—on a coast train, getting there IS the holiday.”', 'Ask his favorite curve on the route', '“Horseshoe Curve above San Luis Obispo—you can wave at the locomotive from the rear car!”'),
  v('v-pc-06', 'pacific-coast', 'Miriam Gold', 'Monarch Butterfly Volunteer', 'Every autumn, thousands of monarchs cluster in the eucalyptus groves near Pismo and Monterey like glowing amber leaves.', 'Ask how such tiny wings travel so far', '“Generations passing the relay baton—tiny miracles in orange and black.”', 'Promise to watch the coastal groves closely', '“Bring binoculars or just keen eyes—when the sun warms them, the whole tree shimmers!”'),
  v('v-pc-07', 'pacific-coast', 'Leo & Sunny', 'Surfer & Guitar Player', 'Left my surfboard at home today just to watch swells roll in from fifty feet up with a cup of hot coffee.', 'Ask his favorite sleepy beach town along the line', '“Capitola and Carpinteria—colorful cottages, zero rush, great pie.”', 'Agree that watching waves never gets old', '“Every seventh wave tells a brand-new story, friend.”'),
  v('v-pc-08', 'pacific-coast', 'Dr. Evelyn Shaw', 'Mission Historian', 'Notice the bronze bells beside the San Juan Capistrano platform? The tracks pass steps from centuries of history.', 'Ask about the courtyard gardens there', '“Bougainvillea, olive trees, and fountain courtyards humming with hummingbirds!”', 'Thank her for pointing out the architecture', '“That’s the joy of rail—you arrive right in the historic heart of every town.”'),
  v('v-pc-09', 'pacific-coast', 'harvey Lin', 'Tea & Citrus Grower', 'Meyer lemons love coastal mornings—sweeter than regular lemons, with peels fragrant as orange blossoms!', 'Say the Dining Car lemon tartlet is delicious', '“Haha, those might actually be lemons from our Ventura orchard!” he beams.', 'Ask what else grows well in the coastal breeze', '“Figs, rosemary, avocados, and very contented gardeners.”'),
  v('v-pc-10', 'pacific-coast', 'Clara & Bea', 'Twin Sisters on Holiday', 'We promised ourselves: no phones, just knitting, crosswords, and pointing at every pelican between San Diego and the Bay!', 'Applaud their screen-free holiday rule', '“Our shoulders dropped two inches before we even reached Oceanside!”', 'Tell them you saw pelicans skimming the surf', '“Aren’t they graceful? Like little prehistoric gliders!”'),
  v('v-pc-11', 'pacific-coast', 'Capt. Rosa Delgado', 'Bay Ferry Skipper', 'Funny riding on rails instead of water! Once we reach the Bay, watch how the fog pours through the Golden Gate like cream.', 'Ask if San Francisco fog really has a name', '“Folks call it Karl!” she laughs. “Keeps the redwoods watered and our sweaters employed.”', 'Ask her favorite view on San Francisco Bay', '“Looking back at the twinkling hills just after sunset from mid-channel.”'),
  v('v-pc-12', 'pacific-coast', 'Simon Brooks', 'Mystery Bookshop Owner', 'I run a tiny seaside mystery shop in Monterey—half my customers are locals, the other half are barking sea lions on the wharf!', 'Say that sounds like the dreamiest job imaginable', '“Stop by anytime—the kettle’s always hot and the red herrings are friendly!”', 'Ask what he’s reading on the Starlight today', '“A classic train-car caper, naturally—though everyone in this car looks far too polite!”'),
  v('v-pc-13', 'pacific-coast', 'Hazel Patel', 'Botanical Perfumer', 'Coast sagebrush, eucalyptus, and salt spray—if you close your eyes at a station stop, California tells you exactly where you are.', 'Say scent memories last longer than photographs', '“True! One whiff of eucalyptus takes me straight back to childhood picnics.”', 'Ask her favorite coastal plant', '“California poppies—whole hillsides of glowing tangerine satin in spring!”'),
  v('v-pc-14', 'pacific-coast', 'benjamin Cole', 'Retired Lighthouse Keeper', 'I tended Point Sur Light before automation—three hundred feet up on a volcanic rock surrounded by clouds and whales!', 'Ask if nights on the rock were peaceful', '“Peaceful as a starship—just the turning Fresnel lens sweeping silver beams across the sea.”', 'Thank him for sharing such a rare memory', 'He tips his cap warmly: “Happy trails up the coast, fellow traveler!”'),
];

// Capitalize minor casing typos cleanly & validate!
for (const vig of VIGNETTES) {
  vig.passenger = vig.passenger.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

for (const r of ROUTES) {
  if (r.stops.length < 8 || r.stops.length > 10) {
    throw new Error(`Route ${r.id} must have 8-10 stops`);
  }
  const routeVigs = VIGNETTES.filter((x) => x.routeId === r.id);
  if (routeVigs.length < 12) {
    throw new Error(`Route ${r.id} needs vignettes`);
  }
}

const payload = {
  routes: ROUTES,
  vignettes: VIGNETTES,
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(
  `Verified & wrote Scenic Express world: ${ROUTES.length} routes (${ROUTES.reduce((s, r) => s + r.stops.length, 0)} stops, ${ROUTES.reduce((s, r) => s + r.sightings.length, 0)} sightings) + ${VIGNETTES.length} vignettes -> ${OUT_PATH}`
);
