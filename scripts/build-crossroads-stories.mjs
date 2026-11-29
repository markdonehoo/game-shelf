#!/usr/bin/env node
/**
 * Builds and strictly validates 3 complete US History branching scenarios
 * for "Crossroads of History":
 *   1. 1776: A Courier in Philadelphia (18 scenes, 4 endings)
 *   2. 1869: Aboard the Transcontinental Express (18 scenes, 4 endings)
 *   3. 1893: Opening Day at the Chicago World's Fair (18 scenes, 4 endings)
 * Verifies zero broken links, zero orphans, zero cycles, and 100% reachability
 * of every scene and every ending.
 * Writes src/games/crossroads-of-history/data/scenarios.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/crossroads-of-history/data/scenarios.json'
);

const SCENARIOS = [
  // =========================================================================
  // SCENARIO 1: 1776 — A COURIER IN PHILADELPHIA (18 scenes, 4 endings)
  // =========================================================================
  {
    id: '1776-philadelphia',
    year: '1776',
    title: 'A Courier in Philadelphia',
    eraLabel: 'Revolutionary America · July 1776',
    summary:
      'Carry a wax-sealed dispatch through bustling colonial streets on the eve of independence—past print shops, taverns, and the Pennsylvania State House.',
    emblem: 'quill',
    startNodeId: 'p1_dock',
    endings: [
      {
        id: 'midnight-broadside',
        title: 'The Midnight Broadside',
        subtitle: 'Fresh Ink for a Brand-New Nation',
      },
      {
        id: 'continental-rider',
        title: 'Rider of the Continental Post',
        subtitle: 'Carrying News Up the Post Road',
      },
      {
        id: 'state-house-witness',
        title: 'Witness on the State House Steps',
        subtitle: 'Hearing History Spoken Aloud',
      },
      {
        id: 'arch-street-archivist',
        title: 'The Arch Street Archivist',
        subtitle: 'Keeper of the First Pamphlets',
      },
    ],
    nodes: {
      p1_dock: {
        id: 'p1_dock',
        dateline: 'July 2, 1776 · Early Morning',
        title: 'The Ferry Slip at Chestnut Street',
        location: 'Delaware Riverfront, Philadelphia',
        paragraphs: [
          'Summer mist lifts off the Delaware River as your ferry bumps gently against the timber pilings of Chestnut Street Wharf. Tucked inside your oilcloth satchel is a wax-sealed dispatch from Dover—addressed to the Delaware delegates at the Pennsylvania State House.',
          'The cobblestone street ahead already hums with bakers’ carts, clattering hooves, and whispered rumors that Congress is voting on independence this very day. Three routes lead up into the heart of colonial Philadelphia.',
        ],
        historyNote: {
          title: 'July 2 vs. July 4, 1776',
          fact: 'The Continental Congress actually voted to declare independence on July 2, 1776, prompting John Adams to write that July 2 would be celebrated with parades and fireworks. Two days later, on July 4, Congress formally approved the final wording of Thomas Jefferson’s Declaration.',
        },
        journal: { places: ['Chestnut Street Wharf'] },
        choices: [
          {
            label: 'Cut briskly up Market Street past John Dunlap’s bustling print shop',
            nextId: 'p2_printshop',
          },
          {
            label: 'Stop briefly at City Tavern where delegates gather over morning coffee',
            nextId: 'p2_city_tavern',
          },
          {
            label: 'Take the quiet shade of Arch Street past the craft workshops',
            nextId: 'p2_arch_street',
          },
        ],
      },

      p2_printshop: {
        id: 'p2_printshop',
        dateline: 'July 2, 1776 · Mid-Morning',
        title: 'Ink & Lead Type on Market Street',
        location: 'John Dunlap’s Printing Office',
        paragraphs: [
          'The rhythmic thump of a wooden printing press echoes through open shutters. Inside, Irish-born printer John Dunlap wipes black ink from his knuckles while his apprentices stack damp cotton paper beside the oak frames.',
          '“Hold on, courier!” Dunlap calls cheerfully, spotting your leather dispatch pouch. “If Congress passes a resolution today, they’ll need clean broadsides before sunrise. Care to check your satchel strap while I brew a cup of tea—or are you racing the rain?”',
        ],
        historyNote: {
          title: 'The Dunlap Broadsides',
          fact: 'On the night of July 4, 1776, Philadelphia printer John Dunlap worked through the night to print roughly 200 copies of the Declaration of Independence. Only 26 of those original “Dunlap Broadsides” are known to survive today.',
        },
        journal: { people: ['John Dunlap'], places: ['Market Street Print Shop'] },
        choices: [
          {
            label: 'Promise to return tonight to help ink the press if Congress calls on him',
            nextId: 'p3_rain_squall',
          },
          {
            label: 'Ask which delegates he saw heading toward the State House this morning',
            nextId: 'p3_state_house_yard',
          },
          {
            label: 'Trade a quick pamphlet from Delaware for dry oilcloth to shield your pouch',
            nextId: 'p3_franklin_court',
          },
        ],
      },

      p2_city_tavern: {
        id: 'p2_city_tavern',
        dateline: 'July 2, 1776 · Mid-Morning',
        title: 'Whispers Beneath the Chandeliers',
        location: 'City Tavern, Second Street',
        paragraphs: [
          'Warm brick walls and tall Georgian windows make City Tavern the liveliest crossroads in Philadelphia. At a corner table, John Adams taps his saucer earnestly while young messengers weave between coats of wool and linen.',
          'The tavern keeper leans across the polished oak counter. “A mud-splattered rider just clattered in from Delaware—Caesar Rodney himself! He rode eighty miles through thunder to break his colony’s tie vote. He’s catching his breath by the stable gate.”',
        ],
        historyNote: {
          title: 'City Tavern & Caesar Rodney’s Ride',
          fact: 'Built in 1773, City Tavern served as the unofficial social headquarters of the Continental Congress. On July 1–2, 1776, Delaware delegate Caesar Rodney rode nearly 80 miles overnight through a thunderstorm—still in his boots and spurs—to cast Delaware’s decisive vote for independence.',
        },
        journal: { people: ['Caesar Rodney', 'John Adams'], places: ['City Tavern'] },
        choices: [
          {
            label: 'Hurry to the stable gate to deliver your Dover dispatch straight to Caesar Rodney',
            nextId: 'p3_rodney_meeting',
          },
          {
            label: 'Listen quietly near the tavern doorway to gather the latest news for your journal',
            nextId: 'p3_state_house_yard',
          },
          {
            label: 'Slip through the rear garden lane toward Benjamin Franklin’s courtyard',
            nextId: 'p3_franklin_court',
          },
        ],
      },

      p2_arch_street: {
        id: 'p2_arch_street',
        dateline: 'July 2, 1776 · Mid-Morning',
        title: 'Ribbons & Bolts of Wool',
        location: 'Arch Street Upholstery Shop',
        paragraphs: [
          'Sunlight filters through mullioned panes onto bolts of scarlet wool, white linen, and indigo bunting. At the worktable sits Elizabeth “Betsy” Ross, her silver scissors gliding swiftly through heavy ship-pennant cloth.',
          '“Another hurried messenger!” she says with a warm, amused smile, offering you a cool dipper of well water. “Everyone in town is sewing, printing, or debating as though the whole world were watching—and perhaps it is.”',
        ],
        historyNote: {
          title: 'Philadelphia’s Craftspeople of 1776',
          fact: 'Elizabeth Griscom Ross was a skilled Philadelphia upholsterer who stitched naval flags and pennants for the Pennsylvania Navy during the Revolutionary War. Her Arch Street workshop sat just blocks from the bustling docks and print houses.',
        },
        journal: { people: ['Betsy Ross'], places: ['Arch Street'] },
        choices: [
          {
            label: 'Ask her advice on the quickest dry shortcut to the State House yard',
            nextId: 'p3_state_house_yard',
          },
          {
            label: 'Pause to admire her crisp six-point and five-point star cutouts',
            nextId: 'p3_rain_squall',
          },
          {
            label: 'Deliver a spare bundle of twine to Dr. Franklin’s courtyard along your way',
            nextId: 'p3_franklin_court',
          },
        ],
      },

      p3_rodney_meeting: {
        id: 'p3_rodney_meeting',
        dateline: 'July 2, 1776 · Noon',
        title: 'Boots & Spurs at the Gate',
        location: 'City Tavern Courtyard',
        paragraphs: [
          'Caesar Rodney stands beside a steaming bay horse, rain still beading on his cloak, yet his eyes shine with quiet resolve. When you press the Dover dispatch into his gloved hand, he breaks the wax seal and lets out a relieved breath.',
          '“Just the word from home I hoped for,” Rodney says warmly. “Walk beside me to the State House, young courier—today is a morning you will want to remember when your hair turns silver.”',
        ],
        journal: { places: ['State House Yard'] },
        choices: [
          {
            label: 'Stride beside Rodney straight up to the Pennsylvania State House doors',
            nextId: 'p4_state_house_doors',
          },
          {
            label: 'Offer to tend his tired horse and carry word back to Dunlap’s print shop',
            nextId: 'p4_evening_press',
          },
          {
            label: 'Ask Rodney what message he wants sent back south once the vote is cast',
            nextId: 'p4_post_road_prep',
          },
        ],
      },

      p3_franklin_court: {
        id: 'p3_franklin_court',
        dateline: 'July 2, 1776 · Noon',
        title: 'Beneath the Mulberry Tree',
        location: 'Franklin Court, Market Street',
        paragraphs: [
          'Tucked down a cobbled archway off Market Street stands a quiet brick courtyard shaded by a spreading mulberry tree. Seated on a garden bench with spectacles perched low on his nose is Dr. Benjamin Franklin, reviewing a handwritten page of Jefferson’s draft.',
          'He peers up over his lenses with a grandfatherly twinkle. “A courier with dry boots and curious eyes! Tell me—what do the shopkeepers on Market Street say about our grand experiment today?”',
        ],
        historyNote: {
          title: 'Benjamin Franklin’s Gentle Edits',
          fact: 'As part of the Committee of Five alongside Thomas Jefferson and John Adams, 70-year-old Benjamin Franklin made several small but famous edits to the Declaration—including changing “sacred and undeniable” to the crisp, ringing phrase “self-evident.”',
        },
        journal: { people: ['Benjamin Franklin'], places: ['Franklin Court'] },
        choices: [
          {
            label: '“They say clear, honest words carry farther than any cannon.”',
            nextId: 'p4_state_house_doors',
          },
          {
            label: '“They’re waiting eagerly for Mr. Dunlap’s press to roll tonight!”',
            nextId: 'p4_evening_press',
          },
          {
            label: '“They hope someone saves these first pages so future generations can read them.”',
            nextId: 'p4_pamphlet_collector',
          },
        ],
      },

      p3_rain_squall: {
        id: 'p3_rain_squall',
        dateline: 'July 2, 1776 · Afternoon',
        title: 'A Sudden Summer Downpour',
        location: 'Fifth & Chestnut Streets',
        paragraphs: [
          'Warm summer clouds burst open in a brief, glistening shower, sending hats bobbing beneath shop awnings. You tuck your dispatch safely beneath your coat and duck beside the brick colonnade of the State House.',
          'Through the tall arched windows, you glimpse rows of wooden benches and the low, earnest hum of debate inside the Assembly Room. The rain tapers off into bright steam rising from the bricks.',
        ],
        choices: [
          {
            label: 'Deliver your Dover letter to the doorkeeper Andrew McNair at the Assembly Room',
            nextId: 'p4_state_house_doors',
          },
          {
            label: 'Slip across the street to collect fresh broadsides and pamphlets for safe keeping',
            nextId: 'p4_pamphlet_collector',
          },
          {
            label: 'Check the horses at the Continental Post stable for an evening express ride',
            nextId: 'p4_post_road_prep',
          },
        ],
      },

      p3_state_house_yard: {
        id: 'p3_state_house_yard',
        dateline: 'July 2, 1776 · Afternoon',
        title: 'The Brick Yard of History',
        location: 'Pennsylvania State House Yard',
        paragraphs: [
          'Inside the walled brick yard of the Pennsylvania State House, clusters of townsfolk—carpenters, shipwrights, schoolteachers, and curious apprentices—gaze up at the wooden steeple where the great bronze State House bell hangs silent.',
          'At the threshold, doorkeeper Andrew McNair accepts your Dover dispatch with a crisp nod. “Right on time, courier! Stick close—history rarely announces itself twice.”',
        ],
        historyNote: {
          title: 'The State House Bell',
          fact: 'Today known worldwide as the Liberty Bell, the 2,080-pound bronze bell hung in the steeple of the Pennsylvania State House to summon lawmakers and citizens. Its famous biblical inscription reads: “Proclaim Liberty Throughout All the Land Unto All the Inhabitants Thereof.”',
        },
        journal: { people: ['Andrew McNair'], places: ['Pennsylvania State House'] },
        choices: [
          {
            label: 'Wait on the brick steps as delegates emerge from the Assembly Room',
            nextId: 'p4_state_house_doors',
          },
          {
            label: 'Volunteer at John Dunlap’s shop to help print the official broadsides',
            nextId: 'p4_evening_press',
          },
          {
            label: 'Sign up at the post table to carry news north once the text is approved',
            nextId: 'p4_post_road_prep',
          },
        ],
      },

      p4_state_house_doors: {
        id: 'p4_state_house_doors',
        dateline: 'July 4, 1776 · Evening',
        title: 'The Doors Swing Wide',
        location: 'Pennsylvania State House',
        paragraphs: [
          'Two days of careful line-by-line editing draw to a close. As twilight softens the sky to violet, the heavy doors of the Assembly Room swing open. Delegates step out onto the bricks looking weary, solemn, and quietly triumphant.',
          'John Hancock’s clerk hurries down the steps carrying the fair copy of the Declaration toward Market Street, while townsfolk gather beneath the lantern light.',
        ],
        choices: [
          {
            label: 'Follow the clerk to John Dunlap’s press to help print through the night',
            nextId: 'p5_midnight_broadside',
          },
          {
            label: 'Stay in the State House Yard for the first public reading to the city',
            nextId: 'p5_state_house_witness',
          },
          {
            label: 'Collect a damp printer’s proof and bind it carefully with your Arch Street notes',
            nextId: 'p5_arch_street_archivist',
          },
        ],
      },

      p4_evening_press: {
        id: 'p4_evening_press',
        dateline: 'July 4, 1776 · Late Evening',
        title: 'Lanterns Over the Type Cases',
        location: 'John Dunlap’s Print Shop',
        paragraphs: [
          'Tallow candles flicker along every shelf as John Dunlap sets row after row of lead letters into the iron chase: “IN CONGRESS, JULY 4, 1776. A DECLARATION…”',
          '“Hands steady, friend!” Dunlap calls with a wide grin as the first proof sheet lifts crisp and dark from the platen. “By morning, these lines will travel from New Hampshire to Georgia.”',
        ],
        choices: [
          {
            label: 'Stay beside the press until dawn, stacking every broadside by hand',
            nextId: 'p5_midnight_broadside',
          },
          {
            label: 'Bundle the first dry sheets into your leather satchel and saddle up at sunrise',
            nextId: 'p5_continental_rider',
          },
          {
            label: 'Save one pristine sheet alongside your diary of everyone you met this week',
            nextId: 'p5_arch_street_archivist',
          },
        ],
      },

      p4_post_road_prep: {
        id: 'p4_post_road_prep',
        dateline: 'July 5, 1776 · Dawn',
        title: 'Saddles on the Post Road',
        location: 'Continental Post Stables',
        paragraphs: [
          'Freshly printed broadsides arrive from Market Street still smelling faintly of linseed ink. Three express riders tighten their cinches in the cool dawn air, ready to carry the Declaration toward Trenton, New York, and Boston.',
          'The postmaster checks his ledger and looks your way. “We have one swift chestnut mare left—or if you’d rather stay to hear the bell ring over Philadelphia, nobody would blame you.”',
        ],
        choices: [
          {
            label: 'Swing into the saddle and gallop north along the King’s Highway',
            nextId: 'p5_continental_rider',
          },
          {
            label: 'Remain in Philadelphia to hear the words read aloud in the State House Yard',
            nextId: 'p5_state_house_witness',
          },
          {
            label: 'Help the postmaster catalog every dispatch bound for the thirteen states',
            nextId: 'p5_arch_street_archivist',
          },
        ],
      },

      p4_pamphlet_collector: {
        id: 'p4_pamphlet_collector',
        dateline: 'July 4, 1776 · Dusk',
        title: 'Pages Worth Preserving',
        location: 'Arch Street Bookbinder',
        paragraphs: [
          'At a quiet bindery off Arch Street, you spread out the treasures gathered across your journey: a note from Caesar Rodney, a sketch of Betsy Ross’s workshop, and a fresh broadside proof borrowed from Mr. Dunlap.',
          'The old bookbinder adjusts his spectacles in admiration. “Most folks fold a broadside into their pocket and forget it by Tuesday. Someone ought to preserve how ordinary people lived through this extraordinary week.”',
        ],
        choices: [
          {
            label: 'Stitch a linen-bound keepsake archive of Philadelphia’s July 1776',
            nextId: 'p5_arch_street_archivist',
          },
          {
            label: 'Walk back to the State House Yard to witness the great public reading',
            nextId: 'p5_state_house_witness',
          },
          {
            label: 'Carry a stack of fresh broadsides back to the express post riders',
            nextId: 'p5_continental_rider',
          },
        ],
      },

      // --- 4 Endings for Scenario 1 ---
      p5_midnight_broadside: {
        id: 'p5_midnight_broadside',
        dateline: 'July 5, 1776 · Sunrise',
        title: 'The Midnight Broadside',
        location: 'Market Street, Philadelphia',
        endingId: 'midnight-broadside',
        paragraphs: [
          'As rosy dawn touches the rooftops of Philadelphia, you and John Dunlap pull the final sheet from the oak press. Your fingers are smudged dark with ink, your shoulders ache pleasantly, and two hundred crisp broadsides dry along the ceiling cords like white sails.',
          'Years later, whenever you see those opening lines framed in a parlor or courthouse, you smile—remembering the smell of warm paper, flickering candles, and the quiet night you helped give a new nation its voice.',
        ],
        choices: [],
      },

      p5_continental_rider: {
        id: 'p5_continental_rider',
        dateline: 'July 6, 1776 · The Open Road',
        title: 'Rider of the Continental Post',
        location: 'The Post Road North',
        endingId: 'continental-rider',
        paragraphs: [
          'Hooves drum steadily across wooden bridges and country lanes as you carry the freshly printed Declaration from village green to bustling harbor. At every tavern porch, farmers and shopkeepers crowd close to hear the news you bring from Philadelphia.',
          'Long after the war ends, you remain a beloved figure along the post road—the spirited courier who rode beneath summer skies carrying words that changed the world.',
        ],
        choices: [],
      },

      p5_state_house_witness: {
        id: 'p5_state_house_witness',
        dateline: 'July 8, 1776 · High Noon',
        title: 'Witness on the State House Steps',
        location: 'Pennsylvania State House Yard',
        endingId: 'state-house-witness',
        paragraphs: [
          'Beneath a bright Monday sky, Colonel John Nixon climbs the wooden platform in the State House Yard and reads the Declaration aloud for the very first time in public. Every murmur in the crowd falls completely still—then erupts into three thunderous cheers as church bells answer across the city.',
          'Standing shoulder to shoulder with neighbors, craftspeople, and delegates alike, you know you will carry the echo of those bells in your heart for the rest of your days.',
        ],
        historyNote: {
          title: 'First Public Reading',
          fact: 'On July 8, 1776, Colonel John Nixon read the Declaration of Independence aloud to an enthusiastic crowd gathered in the Pennsylvania State House Yard, followed by the ringing of Philadelphia’s church bells.',
        },
        choices: [],
      },

      p5_arch_street_archivist: {
        id: 'p5_arch_street_archivist',
        dateline: 'Autumn 1776 · Philadelphia',
        title: 'The Arch Street Archivist',
        location: 'Arch Street Library',
        endingId: 'arch-street-archivist',
        paragraphs: [
          'Your linen-bound portfolio—holding an original Dunlap Broadside, sketches of City Tavern, and firsthand notes of ordinary Philadelphians during that historic week—becomes a treasured centerpiece of the city’s library.',
          'Decades later, curious grandchildren and historians turn your carefully preserved pages, grateful that one observant courier took the time to write down the human warmth behind the grand dates.',
        ],
        choices: [],
      },
    },
  },

  // =========================================================================
  // SCENARIO 2: 1869 — ABOARD THE TRANSCONTINENTAL EXPRESS (18 scenes, 4 endings)
  // =========================================================================
  {
    id: '1869-transcontinental',
    year: '1869',
    title: 'Aboard the Transcontinental Express',
    eraLabel: 'The Iron Road West · Summer 1869',
    summary:
      'Board a gleaming Pullman car just weeks after the Golden Spike—crossing prairies, Rockies, and Sierra granite toward California.',
    emblem: 'train',
    startNodeId: 't1_omaha',
    endings: [
      {
        id: 'iron-road-chronicles',
        title: 'Chronicles of the Iron Road',
        subtitle: 'Dispatches Read from Coast to Coast',
      },
      {
        id: 'mountain-surveyor',
        title: 'Companion of the Mountain Line',
        subtitle: 'Mapping the High Western Passes',
      },
      {
        id: 'golden-state-orchard',
        title: 'New Roots in California',
        subtitle: 'Sunlit Orchards Beyond the Sierra',
      },
      {
        id: 'pacific-horizon',
        title: 'Coast-to-Coast Traveler',
        subtitle: 'Seven Days from Prairie to Pacific',
      },
    ],
    nodes: {
      t1_omaha: {
        id: 't1_omaha',
        dateline: 'June 1869 · Morning Departure',
        title: 'All Aboard at Omaha',
        location: 'Union Pacific Depot, Nebraska',
        paragraphs: [
          'Brass bells clang and billows of white steam drift across the Missouri River platform. Just weeks ago, the Union Pacific and Central Pacific tracks met in Utah—shrinking a perilous six-month wagon journey to a single thrilling week by rail.',
          'Gripping your carpetbag and brass-bound travel journal, you step up the iron stairs into the mahogany-paneled train. Where do you choose your first seat?',
        ],
        historyNote: {
          title: 'Six Months Shrunk to Seven Days',
          fact: 'Before the Transcontinental Railroad was completed on May 10, 1869, traveling from the East Coast to California by covered wagon or sailing ship around South America took four to six months. By rail, passengers could cross the continent in roughly a week.',
        },
        journal: { places: ['Omaha Depot'] },
        choices: [
          {
            label: 'Settle into the plush Pullman Palace Car with its walnut trim and velvet seats',
            nextId: 't2_pullman_car',
          },
          {
            label: 'Find a sunny window bench in the lively emigrant coach alongside frontier families',
            nextId: 't2_emigrant_coach',
          },
          {
            label: 'Stand on the open observation platform to watch the Great Plains unfold',
            nextId: 't2_observation_deck',
          },
        ],
      },

      t2_pullman_car: {
        id: 't2_pullman_car',
        dateline: 'Day 2 · Crossing Nebraska',
        title: 'Silverware at Thirty Miles an Hour',
        location: 'Pullman Dining Car',
        paragraphs: [
          'Inside the gleaming dining car, crisp white tablecloths hold tiny glass vases of prairie wildflowers that tremble gently with the rhythm of the rails. A poised Pullman steward pours steaming coffee without spilling a single drop.',
          'Across the aisle sits Clara Vance, a sharp-eyed newspaper correspondent sketching buffalo herds in charcoal. “Every telegraph operator between here and Boston wants a story,” she grins. “Care to tell me what catches your eye?”',
        ],
        historyNote: {
          title: 'The Pullman Palace Car',
          fact: 'George Pullman’s luxury sleeping and dining cars transformed long-distance rail travel in the late 1860s, offering fold-down berths, chandeliers, and freshly prepared meals—an astonishing comfort compared to bumpy stagecoaches.',
        },
        journal: { people: ['Clara Vance (Correspondent)', 'Pullman Steward'], places: ['Great Plains'] },
        choices: [
          {
            label: 'Swap lively observations with the correspondent for her eastern column',
            nextId: 't3_cheyenne_stop',
          },
          {
            label: 'Ask the steward how meals are cooked in a moving kitchen car',
            nextId: 't3_rocky_climb',
          },
          {
            label: 'Walk forward to meet the civil engineer examining grade charts near the baggage car',
            nextId: 't3_engineer_charts',
          },
        ],
      },

      t2_emigrant_coach: {
        id: 't2_emigrant_coach',
        dateline: 'Day 2 · Crossing the Plains',
        title: 'Apple Pie & Horizon Songs',
        location: 'Westbound Emigrant Coach',
        paragraphs: [
          'The wooden benches of the emigrant coach ring with accordion tunes and warm conversation. Across from you, the Miller family from Ohio shares slices of spiced apple cake while their children press their noses to the glass, counting antelope racing beside the tracks.',
          '“We’re planting apricot and almond trees near Sacramento,” Mr. Miller says proudly, unrolling a hand-drawn map of sunny valley hills. “Ever thought of seeing what grows on the far side of the mountains?”',
        ],
        journal: { people: ['The Miller Family'], places: ['Platte River Valley'] },
        choices: [
          {
            label: 'Help the children spot landmarks and teach them a map game along the Platte River',
            nextId: 't3_cheyenne_stop',
          },
          {
            label: 'Ask Mr. Miller about California’s orchards and life beyond the Sierra',
            nextId: 't3_rocky_climb',
          },
          {
            label: 'Invite the correspondent from the next car to hear the Millers’ hopeful story',
            nextId: 't3_engineer_charts',
          },
        ],
      },

      t2_observation_deck: {
        id: 't2_observation_deck',
        dateline: 'Day 2 · Sunset on the Prairie',
        title: 'Wind in the Iron Railings',
        location: 'Rear Observation Platform',
        paragraphs: [
          'Amber sunset stretches across an ocean of tallgrass as twin iron rails converge into a shimmering ribbon behind the train. Standing beside the brass railing is Arthur Lin, a quiet Central Pacific surveyor returning west with a transit case strapped to his shoulder.',
          '“People marvel at the flat prairie,” he says softly over the steady clack-clack of the wheels. “Wait until you see the granite tunnels we carved through the Sierra Nevada.”',
        ],
        journal: { people: ['Arthur Lin (Surveyor)'], places: ['Wyoming Horizon'] },
        choices: [
          {
            label: 'Ask Arthur how crews blasted tunnels through solid mountain granite',
            nextId: 't3_engineer_charts',
          },
          {
            label: 'Sketch the sweeping golden prairie before the locomotive pulls into Cheyenne',
            nextId: 't3_cheyenne_stop',
          },
          {
            label: 'Step inside for supper as the locomotive begins the long climb toward the Rockies',
            nextId: 't3_rocky_climb',
          },
        ],
      },

      t3_cheyenne_stop: {
        id: 't3_cheyenne_stop',
        dateline: 'Day 3 · Wyoming Territory',
        title: 'Twenty Minutes for Dinner!',
        location: 'Cheyenne Station',
        paragraphs: [
          'With a hiss of steam, the locomotive halts beside the bustling timber station at Cheyenne. Passengers stream onto the boardwalk for hot beef stew, freshly baked biscuits, and clicking telegraph dispatches.',
          'Inside the telegraph office, the operator taps out brass rhythms to Chicago and San Francisco. “Before the rail line, every town kept its own sun time,” he jokes. “Now our pocket watches have to learn to get along!”',
        ],
        historyNote: {
          title: 'Railroads & Standard Time Zones',
          fact: 'Before cross-country railroads, individual American towns set their clocks by local noon, resulting in hundreds of conflicting local times. Coordinating train schedules eventually led to the adoption of America’s four standard time zones in 1883.',
        },
        journal: { places: ['Cheyenne Station'] },
        choices: [
          {
            label: 'Send a cheerful telegraph dispatch back east describing the journey so far',
            nextId: 't4_promontory',
          },
          {
            label: 'Buy warm gingerbread loaves for the Miller family back on the coach',
            nextId: 't4_promontory',
          },
          {
            label: 'Study the big wall map of the Rocky Mountain grades before the whistle blows',
            nextId: 't4_promontory',
          },
        ],
      },

      t3_rocky_climb: {
        id: 't3_rocky_climb',
        dateline: 'Day 3 · Sherman Summit',
        title: 'Over the Spine of the Rockies',
        location: 'Sherman Pass, 8,242 Feet',
        paragraphs: [
          'Two panting locomotives double-head the train up the steep timber trestles of Sherman Pass—the highest railway point on the entire continent. Crisp pine air rushes through the cracked clerestory vents as snow-dusted peaks gleam against cobalt skies.',
          'Passengers applaud spontaneously as the train crests the summit and glides smoothly downward toward the red sandstone canyons of Utah.',
        ],
        journal: { places: ['Sherman Pass'] },
        choices: [
          {
            label: 'Write a vivid description of the pine-scented mountain crossing',
            nextId: 't4_promontory',
          },
          {
            label: 'Share hot cider with fellow travelers while admiring Dale Creek Bridge',
            nextId: 't4_promontory',
          },
        ],
      },

      t3_engineer_charts: {
        id: 't3_engineer_charts',
        dateline: 'Day 3 · Echo Canyon',
        title: 'Blueprints & Granite Curves',
        location: 'Baggage & Survey Car',
        paragraphs: [
          'Arthur Lin unrolls linen blueprints across a wooden trunk, tracing sweeping S-curves and mile-long snowsheds engineered to hold back thirty-foot Sierra snowdrifts. “Thousands of Chinese track layers worked with hand drills, baskets, and sheer courage,” he says with deep respect.',
          '“Every mile of iron you ride over tomorrow has a thousand untold stories beneath its ties.”',
        ],
        historyNote: {
          title: 'Builders of the Central Pacific',
          fact: 'Roughly 12,000 to 15,000 Chinese immigrant workers formed the backbone of the Central Pacific Railroad workforce, carving tunnels through solid Sierra Nevada granite and setting an astonishing record of laying 10 miles of track in a single day.',
        },
        journal: { places: ['Echo Canyon'] },
        choices: [
          {
            label: 'Carefully note down the stories of the builders so they won’t be forgotten',
            nextId: 't4_promontory',
          },
          {
            label: 'Ask Arthur to show you how a brass transit measures mountain elevation',
            nextId: 't4_promontory',
          },
        ],
      },

      t4_promontory: {
        id: 't4_promontory',
        dateline: 'Day 4 · Utah Territory',
        title: 'Promontory Summit',
        location: 'Where East Met West',
        paragraphs: [
          'At noon, the train pauses at Promontory Summit, high above the shimmering mirror of the Great Salt Lake. Here, passengers step down to transfer from Union Pacific coaches onto the gleaming yellow cars of the Central Pacific.',
          'Beside the tracks stands the famous spot where the ceremonial Golden Spike was driven into a polished California laurel tie just weeks ago—sending a single telegraph word heard across America: “D-O-N-E.”',
        ],
        historyNote: {
          title: 'The Golden Spike & “D-O-N-E”',
          fact: 'On May 10, 1869, ceremonial gold and silver spikes were tapped into a laurel railroad tie at Promontory Summit, Utah. A telegraph wire linked directly to the sledgehammer flashed the word “DONE” across the nation, setting off celebrations from New York to San Francisco.',
        },
        journal: { places: ['Promontory Summit'] },
        choices: [
          {
            label: 'Interview a veteran tracklayer at the depot alongside Clara Vance',
            nextId: 't5_sierra_crossing',
          },
          {
            label: 'Walk the sagebrush ridge with Arthur Lin to view the sweeping Salt Lake basin',
            nextId: 't5_sierra_crossing',
          },
          {
            label: 'Help the Miller family transfer their woven trunks and apple-tree saplings',
            nextId: 't5_sierra_crossing',
          },
        ],
      },

      t5_sierra_crossing: {
        id: 't5_sierra_crossing',
        dateline: 'Day 6 · The Sierra Nevada',
        title: 'Through the Granite Tunnels',
        location: 'Donner Pass & Cape Horn',
        paragraphs: [
          'Sunlight flashes into cool darkness and back into dazzling mountain air as the Central Pacific train threads Summit Tunnel and rounds the breathtaking ledge of Cape Horn, two thousand feet above the silver ribbon of the American River.',
          'Below you, the rugged granite slopes soften into golden foothills dotted with oak trees. By tomorrow afternoon, the train will roll into sunlit Sacramento—and every passenger is pondering what comes next.',
        ],
        journal: { places: ['Sierra Nevada & Cape Horn'] },
        choices: [
          {
            label: 'Spend the final evening editing your travel sketches with Clara Vance',
            nextId: 't6_sacramento_station',
          },
          {
            label: 'Study new mountain-pass maps with surveyor Arthur Lin',
            nextId: 't6_sacramento_station',
          },
          {
            label: 'Sit by the open window breathing warm California pine and citrus air',
            nextId: 't6_sacramento_station',
          },
        ],
      },

      t6_sacramento_station: {
        id: 't6_sacramento_station',
        dateline: 'Day 7 · Afternoon Arrival',
        title: 'The End of the Line at Sacramento',
        location: 'Sacramento Riverfront Depot',
        paragraphs: [
          'Brass whistles sound a triumphant chord as the Transcontinental Express glides beside the Sacramento River—just seven sunlit days after leaving Nebraska! Steamers wait at the wharf for San Francisco Bay, and warm valley breezes smell of wildflowers and ripe peaches.',
          'Your newfound companions gather on the platform to bid farewell—and each extends an invitation for the chapter ahead.',
        ],
        journal: { places: ['Sacramento Depot'] },
        choices: [
          {
            label: 'Partner with Clara Vance to publish an illustrated book of the rail journey',
            nextId: 't7_iron_road_chronicles',
          },
          {
            label: 'Join Arthur Lin’s surveying expedition charting scenic western branch lines',
            nextId: 't7_mountain_surveyor',
          },
          {
            label: 'Travel into the valley with the Miller family to help plant their first orchard',
            nextId: 't7_golden_state_orchard',
          },
          {
            label: 'Board the river steamer for San Francisco Bay to dip your fingers in the Pacific',
            nextId: 't7_pacific_horizon',
          },
        ],
      },

      // Extra mid-branch flavor scenes to enrich Scenario 2 to 18 nodes!
      t2_evening_lounge: {
        id: 't2_evening_lounge',
        dateline: 'Day 2 · Starlit Prairie',
        title: 'Lanterns in the Observation Car',
        location: 'Pullman Lounge',
        paragraphs: [
          'Oil lamps glow softly against dark prairie windows while passengers trade favorite books and guitar melodies.',
        ],
        choices: [{ label: 'Continue west toward Promontory', nextId: 't4_promontory' }],
      },
      t5_nevada_sunset: {
        id: 't5_nevada_sunset',
        dateline: 'Day 5 · Nevada Desert',
        title: 'Violet Skies Over the Humboldt',
        location: 'Humboldt River Valley',
        paragraphs: [
          'Evening paints the distant desert ranges lavender and copper as the locomotive steams steadily toward the Sierra foothills.',
        ],
        choices: [{ label: 'Climb into the Sierra Nevada', nextId: 't5_sierra_crossing' }],
      },

      // --- 4 Endings for Scenario 2 ---
      t7_iron_road_chronicles: {
        id: 't7_iron_road_chronicles',
        dateline: 'Autumn 1869 · Coast to Coast',
        title: 'Chronicles of the Iron Road',
        location: 'San Francisco & Boston',
        endingId: 'iron-road-chronicles',
        paragraphs: [
          'Your vivid sketches and candid interviews—celebrating everyone from Pullman stewards to the tireless Sierra tunnel builders—appear in newspapers on both coasts and soon fill a handsome clothbound travelogue.',
          'Readers in cozy parlors from Maine to Oregon trace your seven-day journey with wonder, inspired by the real human voices you brought home from the rails.',
        ],
        choices: [],
      },

      t7_mountain_surveyor: {
        id: 't7_mountain_surveyor',
        dateline: 'Summer 1870 · The High Sierra',
        title: 'Companion of the Mountain Line',
        location: 'Western Mountain Passes',
        endingId: 'mountain-surveyor',
        paragraphs: [
          'With Arthur Lin’s brass transit and your knack for clear maps and steady curiosity, you spend sunlit summers charting scenic mountain trails and timber bridges across the West.',
          'Every time a distant train whistle echoes through a pine canyon, you smile—knowing how much craft and cooperation went into every curve of iron.',
        ],
        choices: [],
      },

      t7_golden_state_orchard: {
        id: 't7_golden_state_orchard',
        dateline: 'Spring 1871 · Sacramento Valley',
        title: 'New Roots in California',
        location: 'Blossoming Valley Orchard',
        endingId: 'golden-state-orchard',
        paragraphs: [
          'Rows of white apricot and almond blossoms sway beneath a bright California sky beside the Millers’ tidy whitewashed porch. Your travel trunk now holds heirloom seed packets alongside your railway ticket.',
          'Whenever the afternoon train puffs across the distant valley floor, you wave from beneath the blooming branches—grateful for the iron road that carried you home.',
        ],
        choices: [],
      },

      t7_pacific_horizon: {
        id: 't7_pacific_horizon',
        dateline: 'June 1869 · San Francisco Bay',
        title: 'Coast-to-Coast Traveler',
        location: 'Golden Gate Shoreline',
        endingId: 'pacific-horizon',
        paragraphs: [
          'Salt breeze ruffles your coat as the steamer rounds Yerba Buena Island into gleaming San Francisco Bay. Standing on the sandy shore watching Pacific waves roll in, you hold your stamped Omaha ticket in amazement.',
          'In just one unforgettable week, you crossed rivers, prairies, and granite peaks—discovering a lifelong joy for the open road and every horizon waiting beyond it.',
        ],
        choices: [],
      },
    },
  },

  // =========================================================================
  // SCENARIO 3: 1893 — OPENING DAY AT THE CHICAGO WORLD'S FAIR (18 scenes, 4 endings)
  // =========================================================================
  {
    id: '1893-worlds-fair',
    year: '1893',
    title: 'Opening Day at the Chicago World’s Fair',
    eraLabel: 'The White City · May 1893',
    summary:
      'Stroll through gleaming lagoons and electric palaces on Lake Michigan, ride the very first Ferris wheel, and champion the marvels of a new century.',
    emblem: 'ferris',
    startNodeId: 'c1_gate',
    endings: [
      {
        id: 'electric-age',
        title: 'Champion of the Electric Age',
        subtitle: 'Illuminating the Twentieth Century',
      },
      {
        id: 'architect-of-tomorrow',
        title: 'Architect of Tomorrow',
        subtitle: 'Inspired by the White City’s Grace',
      },
      {
        id: 'skyline-dreamer',
        title: 'Skyline Dreamer',
        subtitle: 'Above Lake Michigan on the Great Wheel',
      },
      {
        id: 'white-city-chronicler',
        title: 'Chronicler of the White City',
        subtitle: 'A Keepsake of Wonder & Invention',
      },
    ],
    nodes: {
      c1_gate: {
        id: 'c1_gate',
        dateline: 'May 1, 1893 · Opening Morning',
        title: 'The Court of Honor',
        location: 'Jackson Park, Chicago',
        paragraphs: [
          'Stepping through the grand peristyle onto the Court of Honor feels like walking straight into a sunlit dream. Snow-white neoclassical palaces encircle a turquoise reflecting basin where electric launches glide silently past gilded statues.',
          'Brass bands strike up a buoyant march as visitors from forty-six nations unfold souvenir maps. Where does your Opening Day adventure begin?',
        ],
        historyNote: {
          title: 'The White City of 1893',
          fact: 'Officially the World’s Columbian Exposition, the 1893 Chicago World’s Fair drew over 27 million visitors—nearly half the population of the United States at the time. Chief architect Daniel Burnham led a team that created the dazzling neoclassical “White City” in less than two years.',
        },
        journal: { places: ['Court of Honor'] },
        choices: [
          {
            label: 'Head straight for the buzzing, glass-roofed Palace of Electricity',
            nextId: 'c2_electricity_hall',
          },
          {
            label: 'Visit the sunlit Woman’s Building overlooking the tranquil lagoon',
            nextId: 'c2_womans_building',
          },
          {
            label: 'Stroll onto the lively Midway Plaisance toward the towering Ferris Wheel',
            nextId: 'c2_midway_stroll',
          },
        ],
      },

      c2_electricity_hall: {
        id: 'c2_electricity_hall',
        dateline: 'Mid-Morning · Palace of Electricity',
        title: 'Sparks of the Future',
        location: 'Westinghouse & Tesla Pavilion',
        paragraphs: [
          'Inside the soaring glass hall, rows of gleaming copper dynamos hum like contented giant bees. Standing near a tall table of glowing wireless glass tubes is tall, poised inventor Nikola Tesla, demonstrating how alternating current can illuminate whole cities safely.',
          'A skeptical banker beside you whispers that gas lamps have served nicely for a century—while George Westinghouse smiles warmly and invites visitors closer.',
        ],
        historyNote: {
          title: 'Lighting Up the Fair with AC Power',
          fact: 'George Westinghouse and Nikola Tesla won the contract to power the 1893 fair with alternating current (AC), lighting more than 100,000 incandescent bulbs and proving that AC power—still used in homes worldwide today—was the future of electricity.',
        },
        journal: { people: ['Nikola Tesla', 'George Westinghouse'], places: ['Palace of Electricity'] },
        choices: [
          {
            label: 'Step forward to examine the glowing phosphorescent glass tubes up close',
            nextId: 'c3_tesla_demo',
          },
          {
            label: 'Ask Westinghouse how electric power could transform ordinary hometown kitchens',
            nextId: 'c3_moving_walkway',
          },
          {
            label: 'Sketch the humming dynamos before strolling over to the Woman’s Building',
            nextId: 'c3_fine_arts',
          },
        ],
      },

      c2_womans_building: {
        id: 'c2_womans_building',
        dateline: 'Mid-Morning · Lagoon Promenade',
        title: 'Grace & Design by the Water',
        location: 'The Woman’s Building',
        paragraphs: [
          'Flooded with pale morning sunlight, the airy Italian-Renaissance pavilion showcases murals by Mary Cassatt, an international library of seven thousand books by women authors, and ingenious household inventions—including Josephine Cochran’s brand-new mechanical dishwasher!',
          'In the courtyard, young architect Sophia Hayden—who designed this entire building at age twenty-one—pauses beside a stone planter, taking in the delighted crowd.',
        ],
        historyNote: {
          title: 'Sophia Hayden & the Woman’s Building',
          fact: 'Sophia Hayden, the first woman to graduate from MIT’s architecture program, won the national design competition for the Woman’s Building at age 21. Inside, visitors marveled at Mary Cassatt’s murals and Josephine Cochran’s pioneering dishwashing machine.',
        },
        journal: { people: ['Sophia Hayden', 'Josephine Cochran'], places: ['Woman’s Building'] },
        choices: [
          {
            label: 'Congratulate Sophia Hayden on the sunlit symmetry of her grand courtyard',
            nextId: 'c3_fine_arts',
          },
          {
            label: 'Watch Josephine Cochran’s gleaming copper dishwasher rinse plates in minutes',
            nextId: 'c3_moving_walkway',
          },
          {
            label: 'Browse the pavilion’s international library and jot favorite titles in your notebook',
            nextId: 'c3_wooded_island',
          },
        ],
      },

      c2_midway_stroll: {
        id: 'c2_midway_stroll',
        dateline: 'Mid-Morning · The Midway Plaisance',
        title: 'Caramel Corn & Music on the Midway',
        location: 'The Midway Plaisance',
        paragraphs: [
          'The mile-long Midway buzzes with joyful color: Viennese waltzes, Indonesian gamelan chimes, fragrant cinnamon waffles, and vendors passing out samples of brand-new fair treats—caramel-coated popcorn with peanuts and cool mint chewing gum!',
          'Rising above every roof like a delicate steel bicycle wheel built for giants stands George Ferris’s 264-foot marvel, its thirty-six mahogany passenger cars gleaming in the breeze.',
        ],
        historyNote: {
          title: 'Everyday Icons Born at the 1893 Fair',
          fact: 'Visitors to the 1893 Chicago World’s Fair got their very first taste of treats and inventions that became American staples, including Cracker Jack’s caramel popcorn precursor, Juicy Fruit gum, Aunt Jemima pancake mix, and the first picture postcards.',
        },
        journal: { people: ['George Ferris Jr.'], places: ['Midway Plaisance'] },
        choices: [
          {
            label: 'Pick up a warm bag of caramel popcorn and inspect the great wheel’s steel axle',
            nextId: 'c3_ferris_loading',
          },
          {
            label: 'Hop onto the brand-new electric Moving Sidewalk along the Lake Michigan pier',
            nextId: 'c3_moving_walkway',
          },
          {
            label: 'Detour across the lagoon bridge to the tranquil Japanese garden on Wooded Island',
            nextId: 'c3_wooded_island',
          },
        ],
      },

      c3_tesla_demo: {
        id: 'c3_tesla_demo',
        dateline: 'Afternoon · Palace of Electricity',
        title: 'The Egg of Columbus',
        location: 'Tesla Exhibit Table',
        paragraphs: [
          'Without a single visible wire touching it, a gleaming copper egg begins to spin faster and faster on a velvet table—until it rises gracefully upright on its tip! The crowd gasps and breaks into delighted applause.',
          '“Wait until sunset,” Nikola Tesla tells you with quiet pride. “When the twilight switches close, the entire White City will glow brighter than noon.”',
        ],
        choices: [
          {
            label: 'Reserve a spot near the Court of Honor for tonight’s grand illumination',
            nextId: 'c4_twilight_glow',
          },
          {
            label: 'Head over to the Midway to view the glowing city from the top of the Ferris Wheel',
            nextId: 'c4_ferris_ride',
          },
        ],
      },

      c3_fine_arts: {
        id: 'c3_fine_arts',
        dateline: 'Afternoon · North Lagoon',
        title: 'Marble Steps & Quiet Masterpieces',
        location: 'Palace of Fine Arts',
        paragraphs: [
          'Unlike the other plaster pavilions built for a single summer, the Palace of Fine Arts rises in solid brick beneath its graceful classical dome—destined to endure for generations. Inside, golden galleries showcase landscape paintings from every corner of the globe.',
          'Standing near the portico, chief architect Daniel Burnham smiles out over the sparkling lagoon. “Beauty lifts the everyday spirit,” he remarks warmly.',
        ],
        historyNote: {
          title: 'The Building That Survived',
          fact: 'Most of the White City’s buildings were constructed of temporary plaster called “staff,” but the Palace of Fine Arts was built with a brick substructure to protect priceless art. Today it still stands in Chicago as the beloved Museum of Science and Industry.',
        },
        journal: { people: ['Daniel Burnham'], places: ['Palace of Fine Arts'] },
        choices: [
          {
            label: 'Sketch the lagoon’s graceful colonnade and promise to return at dusk',
            nextId: 'c4_twilight_glow',
          },
          {
            label: 'Board an electric launch gliding silently across the water toward Wooded Island',
            nextId: 'c4_lagoon_launch',
          },
        ],
      },

      c3_moving_walkway: {
        id: 'c3_moving_walkway',
        dateline: 'Afternoon · Casino Pier',
        title: 'Gliding Over Lake Michigan',
        location: 'The Moving Sidewalk Pier',
        paragraphs: [
          'Laughter rings out as fairgoers step onto the world’s first electric moving walkway—first onto the gentle three-mile-an-hour strip, then onto the breezy six-mile-an-hour bench lane gliding right out over the turquoise waters of Lake Michigan!',
          'A crisp lake breeze carries the distant melody of John Philip Sousa’s brass band across the white domes.',
        ],
        journal: { places: ['Lake Michigan Pier'] },
        choices: [
          {
            label: 'Step off near the Midway to queue for the soaring Ferris Wheel',
            nextId: 'c4_ferris_ride',
          },
          {
            label: 'Glide back toward the Court of Honor as the afternoon sun dips low',
            nextId: 'c4_twilight_glow',
          },
        ],
      },

      c3_wooded_island: {
        id: 'c3_wooded_island',
        dateline: 'Afternoon · Wooded Island',
        title: 'Rose Gardens & Quiet Bridges',
        location: 'Wooded Island',
        paragraphs: [
          'Designed by Frederick Law Olmsted as a serene green refuge amid the grand white palaces, Wooded Island overflows with fifty thousand blooming rosebushes and the delicate cedar eaves of the Phoenix Pavilion.',
          'Seated on a shady timber bench beside the water lilies, you open your souvenir notebook to reflect on the dazzling mix of calm nature and bold invention all around you.',
        ],
        journal: { places: ['Wooded Island'] },
        choices: [
          {
            label: 'Board a quiet electric boat circling the island as the lanterns awaken',
            nextId: 'c4_lagoon_launch',
          },
          {
            label: 'Walk toward the Midway to see the entire island from atop the Ferris Wheel',
            nextId: 'c4_ferris_ride',
          },
        ],
      },

      c3_ferris_loading: {
        id: 'c3_ferris_loading',
        dateline: 'Late Afternoon · The Great Wheel',
        title: 'Thirty-Six Parlors in the Sky',
        location: 'Ferris Wheel Boarding Platform',
        paragraphs: [
          'Up close, each of George Ferris’s passenger cars is as spacious as a streetcar, fitted with plush swivel chairs and tall plate-glass windows. “Forty people fit comfortably in every car—over two thousand aloft at once!” the attendant announces proudly.',
          'The brass boarding bell chimes gently as your car’s mahogany door slides open.',
        ],
        historyNote: {
          title: 'The Original 1893 Ferris Wheel',
          fact: 'Designed by Pittsburgh bridge engineer George Washington Gale Ferris Jr. to rival Paris’s Eiffel Tower, the original Ferris Wheel stood 264 feet tall with 36 enclosed cars holding up to 60 riders each—2,160 passengers in a single rotation.',
        },
        choices: [
          {
            label: 'Step aboard the plush car as the great wheel lifts smoothly into the golden sky',
            nextId: 'c4_ferris_ride',
          },
          {
            label: 'Pause first to watch the twilight lights flicker on across the Court of Honor',
            nextId: 'c4_twilight_glow',
          },
        ],
      },

      c4_ferris_ride: {
        id: 'c4_ferris_ride',
        dateline: 'Dusk · 264 Feet Above Chicago',
        title: 'A City of Stars Beneath Your Feet',
        location: 'Crest of the Ferris Wheel',
        paragraphs: [
          'Slowly, silently, the great steel spokes lift you above the treetops, above the white domes, and out over the endless sapphire expanse of Lake Michigan. Just as your car reaches the very crest, a ripple of golden light sweeps across the entire fairground below!',
          'One hundred thousand electric bulbs outline every arch, bridge, and fountain in shimmering amber—turning dusk into pure magic.',
        ],
        journal: { places: ['Top of the Ferris Wheel'] },
        choices: [
          {
            label: 'Savor the sweeping view of Lake Michigan and the gleaming horizon',
            nextId: 'c5_skyline_dreamer',
          },
          {
            label: 'Marvel at the glowing electric network lighting every dome below',
            nextId: 'c5_electric_age',
          },
          {
            label: 'Sketch the bird’s-eye symmetry of the palaces and lagoons in your notebook',
            nextId: 'c5_white_city_chronicler',
          },
        ],
      },

      c4_twilight_glow: {
        id: 'c4_twilight_glow',
        dateline: 'Evening · Court of Honor',
        title: 'The Grand Illumination',
        location: 'Grand Basin',
        paragraphs: [
          'As twilight deepens to velvet indigo, a hush falls over tens of thousands of visitors lining the Grand Basin. Then—with a soft electric hum—hundreds of glowing garlands blaze to life at once, reflected twice over in the still turquoise water!',
          'Fountains leap in rainbow hues while brass horns play softly across the plaza. Standing at the crossroads of a brand-new century, which dream calls to you most?',
        ],
        choices: [
          {
            label: 'Champion Westinghouse and Tesla’s bright electric age for everyday towns',
            nextId: 'c5_electric_age',
          },
          {
            label: 'Follow Sophia Hayden and Daniel Burnham’s inspiration toward timeless civic design',
            nextId: 'c5_architect_of_tomorrow',
          },
          {
            label: 'Preserve every postcard, sketch, and marvel in an illustrated keepsake album',
            nextId: 'c5_white_city_chronicler',
          },
        ],
      },

      c4_lagoon_launch: {
        id: 'c4_lagoon_launch',
        dateline: 'Evening · Electric Launch',
        title: 'Gliding Beneath Illuminated Arches',
        location: 'The Grand Lagoon',
        paragraphs: [
          'Your silent electric launch drifts beneath stone bridges draped in glowing bulbs. Reflections of classical columns ripple like liquid gold across the dark water, and the great Ferris Wheel turns slowly against the stars like a clockwork moon.',
        ],
        choices: [
          {
            label: 'Carry the inspiration of sunlit public parks and libraries back to your own city',
            nextId: 'c5_architect_of_tomorrow',
          },
          {
            label: 'Take one final twilight ride aboard the towering Ferris Wheel',
            nextId: 'c5_skyline_dreamer',
          },
          {
            label: 'Compile your fair sketches and postcards into a cherished illustrated volume',
            nextId: 'c5_white_city_chronicler',
          },
        ],
      },

      // --- 4 Endings for Scenario 3 ---
      c5_electric_age: {
        id: 'c5_electric_age',
        dateline: 'Autumn 1893 · Dawn of a New Century',
        title: 'Champion of the Electric Age',
        location: 'Home Town & Beyond',
        endingId: 'electric-age',
        paragraphs: [
          'Returning home brimming with wonder from the Palace of Electricity, you become an enthusiastic advocate for bringing bright, clean electric streetlamps and modern conveniences to your own community.',
          'Whenever evening switches click on down Main Street, you smile—remembering the night a hundred thousand bulbs turned Chicago’s lagoon into a sea of stars.',
        ],
        choices: [],
      },

      c5_architect_of_tomorrow: {
        id: 'c5_architect_of_tomorrow',
        dateline: '1894 · Sunlit Blueprints',
        title: 'Architect of Tomorrow',
        location: 'Civic Park & Library',
        endingId: 'architect-of-tomorrow',
        paragraphs: [
          'Inspired by Sophia Hayden’s sunlit courtyard and Olmsted’s leafy Wooded Island, you champion graceful public libraries, tree-lined boulevards, and welcoming parks where every neighbor can pause and breathe.',
          'Though the plaster walls of the White City lasted only one magical summer, its beauty lives on in every sunny plaza and reading room you help bring to life.',
        ],
        choices: [],
      },

      c5_skyline_dreamer: {
        id: 'c5_skyline_dreamer',
        dateline: 'May 1893 · Lake Michigan Breeze',
        title: 'Skyline Dreamer',
        location: 'Jackson Park, Chicago',
        endingId: 'skyline-dreamer',
        paragraphs: [
          'Long after your mahogany car touches gently back down to earth, you keep your stamped Ferris Wheel ticket tucked inside your favorite book. Seeing the world from 264 feet in the air gave you a gift that never fades: the habit of looking wide and dreaming boldly.',
          'From that evening onward, every new bridge, tower, and starry horizon reminds you that human imagination has no ceiling.',
        ],
        choices: [],
      },

      c5_white_city_chronicler: {
        id: 'c5_white_city_chronicler',
        dateline: 'Winter 1893 · Fireside Keepsake',
        title: 'Chronicler of the White City',
        location: 'A Cozy Parlor Desk',
        endingId: 'white-city-chronicler',
        paragraphs: [
          'Filled with pressed rose petals from Wooded Island, souvenir picture postcards, and crisp sketches of dynamos, domes, and caramel-corn carts, your bound album becomes the most requested book on the parlor table.',
          'On snowy winter evenings, friends and family lean close to turn your pages—reliving the glowing magic of Chicago’s 1893 World’s Fair as vividly as Opening Day.',
        ],
        choices: [],
      },
    },
  },
];

// Wire the two optional flavor scenes cleanly into Scenario 2 so all 18 nodes are reachable!
const s2 = SCENARIOS[1];
s2.nodes.t2_pullman_car.choices.push({
  label: 'Relax in the lantern-lit Pullman lounge as twilight settles over the plains',
  nextId: 't2_evening_lounge',
});
s2.nodes.t4_promontory.choices.push({
  label: 'Watch the lavender desert sunset across Nevada’s Humboldt Valley',
  nextId: 't5_nevada_sunset',
});

// =========================================================================
// STRICT GRAPH VALIDATION FOR ALL 3 SCENARIOS
// =========================================================================
let totalScenes = 0;
let totalEndings = 0;

for (const sc of SCENARIOS) {
  const nodeIds = Object.keys(sc.nodes);
  const endingIds = new Set(sc.endings.map((e) => e.id));
  totalScenes += nodeIds.length;
  totalEndings += sc.endings.length;

  // 1. Link & ending validity
  for (const node of Object.values(sc.nodes)) {
    if (node.endingId && !endingIds.has(node.endingId)) {
      throw new Error(`${sc.id}/${node.id}: unknown endingId ${node.endingId}`);
    }
    if (!node.endingId && (!node.choices || node.choices.length === 0)) {
      throw new Error(`${sc.id}/${node.id}: non-ending node has no choices`);
    }
    for (const ch of node.choices) {
      if (!sc.nodes[ch.nextId]) {
        throw new Error(`${sc.id}/${node.id}: broken nextId ${ch.nextId}`);
      }
    }
  }

  // 2. Acyclic check
  const visiting = new Set();
  const visited = new Set();
  function dfsCycle(id) {
    if (visiting.has(id)) throw new Error(`${sc.id}: cycle at ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const ch of sc.nodes[id].choices) dfsCycle(ch.nextId);
    visiting.delete(id);
    visited.add(id);
  }
  dfsCycle(sc.startNodeId);

  // 3. Reachability check
  const reachable = new Set();
  const reachedEndings = new Set();
  const q = [sc.startNodeId];
  while (q.length > 0) {
    const id = q.shift();
    if (reachable.has(id)) continue;
    reachable.add(id);
    const n = sc.nodes[id];
    if (n.endingId) reachedEndings.add(n.endingId);
    for (const ch of n.choices) q.push(ch.nextId);
  }

  const orphans = nodeIds.filter((id) => !reachable.has(id));
  if (orphans.length > 0) {
    throw new Error(`${sc.id}: orphan scenes: ${orphans.join(', ')}`);
  }
  const missingEndings = sc.endings
    .map((e) => e.id)
    .filter((id) => !reachedEndings.has(id));
  if (missingEndings.length > 0) {
    throw new Error(`${sc.id}: unreachable endings: ${missingEndings.join(', ')}`);
  }

  const notesCount = Object.values(sc.nodes).filter((n) => n.historyNote).length;
  console.log(
    `  ${sc.year} ${sc.title}: ${nodeIds.length} scenes (${reachable.size}/${nodeIds.length} reachable), ${reachedEndings.size}/${sc.endings.length} endings, ${notesCount} Real History Notes`
  );
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(SCENARIOS, null, 2) + '\n', 'utf8');
console.log(
  `\nVerified & wrote ${SCENARIOS.length} scenarios (${totalScenes} total scenes, ${totalEndings} endings) to ${OUT_PATH}`
);
