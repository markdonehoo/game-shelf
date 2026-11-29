#!/usr/bin/env node
/**
 * Builds and strictly validates 44 hand-crafted 4x4 Connections boards
 * (11 per pack across US History, Classic Literature & British Culture,
 * Everyday Wordplay, and Mixed Grab Bag) into src/games/connections/data/boards.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(
  __dirname,
  '../src/games/connections/data/boards.json'
);

const TIERS = ['yellow', 'green', 'blue', 'purple'];

function board(pack, title, groups) {
  return {
    pack,
    title,
    groups: groups.map(([category, words], idx) => ({
      difficulty: TIERS[idx],
      category,
      words: words.map((w) => w.trim().toUpperCase()),
    })),
  };
}

const RAW_BOARDS = [
  // =========================================================================
  // PACK 1: US HISTORY (11 boards)
  // =========================================================================
  board('us-history', 'Founding Era', [
    ['SIGNERS OF THE DECLARATION', ['ADAMS', 'FRANKLIN', 'HANCOCK', 'JEFFERSON']],
    ['ORIGINAL THIRTEEN COLONIES', ['DELAWARE', 'GEORGIA', 'MARYLAND', 'VIRGINIA']],
    ['REVOLUTIONARY WAR BATTLES', ['BUNKER HILL', 'LEXINGTON', 'SARATOGA', 'YORKTOWN']],
    ['___ BELL', ['COW', 'DUMB', 'LIBERTY', 'TINKER']],
  ]),
  board('us-history', 'Westward Trails', [
    ['ICONIC NATIONAL PARKS', ['ACADIA', 'GLACIER', 'YELLOWSTONE', 'YOSEMITE']],
    ['HISTORIC WESTERN TRAILS', ['CHISHOLM', 'MORMON', 'OREGON', 'SANTA FE']],
    ['MAJOR AMERICAN RIVERS', ['COLORADO', 'HUDSON', 'MISSOURI', 'POTOMAC']],
    ['GOLD RUSH TERMS', ['CLAIM', 'NUGGET', 'PAN', 'PROSPECT']],
  ]),
  board('us-history', 'Presidential Homes', [
    ['PRESIDENTIAL ESTATES', ['HERMITAGE', 'MONTICELLO', 'MONTPELIER', 'MOUNT VERNON']],
    ['FACES ON U.S. COINS', ['EISENHOWER', 'KENNEDY', 'LINCOLN', 'ROOSEVELT']],
    ['U.S. CAPITOL ROOMS & SPACES', ['CRYPT', 'GALLERY', 'ROTUNDA', 'SENATE']],
    ['___ HOUSE', ['CARRIAGE', 'GREEN', 'OPERA', 'WHITE']],
  ]),
  board('us-history', 'American Ingenuity', [
    ['FAMOUS AMERICAN INVENTORS', ['CARVER', 'EDISON', 'FULTON', 'WHITNEY']],
    ['APOLLO SPACEFLIGHT TERMS', ['CAPSULE', 'EAGLE', 'ORBIT', 'SPLASHDOWN']],
    ['WRIGHT BROTHERS MILESTONES', ['BIPLANE', 'DAYTON', 'GLIDER', 'KITTY HAWK']],
    ['THINGS WITH A PATENT', ['BULB', 'PHONOGRAPH', 'TELEGRAPH', 'ZIPPER']],
  ]),
  board('us-history', 'Civic & Constitutional', [
    ['BRANCHES & CHAMBERS OF GOVT', ['CONGRESS', 'EXECUTIVE', 'JUDICIAL', 'SUPREME']],
    ['WORDS IN THE PREAMBLE', ['BLESSINGS', 'JUSTICE', 'POSTERITY', 'TRANQUILITY']],
    ['BILL OF RIGHTS FREEDOMS', ['ASSEMBLY', 'PETITION', 'PRESS', 'SPEECH']],
    ['___ PARTY', ['BLOCK', 'DINNER', 'SURPRISE', 'TEA']],
  ]),
  board('us-history', 'Great Lakes & Landmarks', [
    ['THE GREAT LAKES', ['ERIE', 'HURON', 'MICHIGAN', 'SUPERIOR']],
    ['FAMOUS AMERICAN BRIDGES', ['BROOKLYN', 'GOLDEN GATE', 'MACKINAC', 'VERRAZZANO']],
    ['HISTORIC SHIPS', ['CONSTITUTION', 'MAYFLOWER', 'MONITOR', 'NINA']],
    ['STATE CAPITALS NAMED FOR PRESIDENTS', ['JACKSON', 'JEFFERSON CITY', 'LINCOLN', 'MADISON']],
  ]),
  board('us-history', 'American Songbook', [
    ['PATRIOTIC SONGS', ['AMERICA', 'DIXIE', 'YANKEE DOODLE', 'YOU\'RE A GRAND OLD FLAG']],
    ['HARLEM RENAISSANCE LEGENDS', ['ARMSTRONG', 'ELLINGTON', 'HUGHES', 'HURSTON']],
    ['CLASSIC U.S. HIGHWAYS', ['BLUE RIDGE', 'LINCOLN HWY', 'PACIFIC COAST', 'ROUTE 66']],
    ['STAR-SPANGLED BANNER WORDS', ['BOMBS', 'DAWN', 'GLEAMING', 'RAMPARTS']],
  ]),
  board('us-history', 'Trailblazers', [
    ['SUFFRAGE & CIVIL RIGHTS LEADERS', ['ANTHONY', 'DOUGLASS', 'PARKS', 'TUBMAN']],
    ['FAMOUS FIRST LADIES', ['ABIGAIL', 'DOLLEY', 'ELEANOR', 'JACQUELINE']],
    ['CIVIL RIGHTS LANDMARKS', ['BIRMINGHAM', 'LITTLE ROCK', 'MONTGOMERY', 'SELMA']],
    ['___ MARCH', ['DILLON', 'FREEDOM', 'WEDDING', 'WOMEN\'S']],
  ]),
  board('us-history', 'State Nicknames', [
    ['STATE NICKNAME WORDS', ['BUCKEYE', 'HOOSIER', 'LONE STAR', 'SUNSHINE']],
    ['COLONIAL CRAFTSPEOPLE', ['BLACKSMITH', 'COOPER', 'MILLINER', 'TANNER']],
    ['ELLIS ISLAND EXPERIENCE', ['FERRY', 'MANIFEST', 'PASSAGE', 'STEAMER']],
    ['STATES WITH "NEW" IN THEIR NAME', ['HAMPSHIRE', 'JERSEY', 'MEXICO', 'YORK']],
  ]),
  board('us-history', 'Tall Tales & Folklore', [
    ['AMERICAN FOLKLORE HEROES', ['APPLESEED', 'BUNYAN', 'CROCKETT', 'HENRY']],
    ['1930S NEW DEAL PROGRAMS', ['CCC', 'FDIC', 'TVA', 'WPA']],
    ['HISTORIC BOSTON SITES', ['FANEUIL', 'FENWAY', 'OLD NORTH', 'PAUL REVERE']],
    ['___ TRAIL', ['APPALACHIAN', 'CRUMB', 'HAPPY', 'PAPER']],
  ]),
  board('us-history', 'American Classics', [
    ['SMITHSONIAN MUSEUMS', ['AIR & SPACE', 'AMERICAN ART', 'NATURAL HISTORY', 'POSTAL']],
    ['BASEBALL HALL OF FAMERS', ['AARON', 'DIMAGGIO', 'GEHRIG', 'ROBINSON']],
    ['ICONIC U.S. REGIONAL FOODS', ['BEIGNET', 'CHEESESTEAK', 'CHOWDER', 'GUMBO']],
    ['WORDS BEFORE "DOLLAR"', ['ALMADEN', 'SAND', 'SILVER', 'TOP']],
  ]),

  // =========================================================================
  // PACK 2: CLASSIC LITERATURE & BRITISH CULTURE (11 boards)
  // =========================================================================
  board('classic-lit', 'Jane Austen Parlor', [
    ['JANE AUSTEN HEROINES', ['ANNE', 'ELINOR', 'ELIZABETH', 'EMMA']],
    ['FAMOUS AUSTEN ESTATES', ['HARTFIELD', 'LONGOURN', 'MANSFIELD', 'PEMBERLEY']],
    ['REGENCY PARLOR PASTIMES', ['EMBROIDERY', 'PIANOFORTE', 'WATERCOLOR', 'WHIST']],
    ['___ PRIDE', ['CIVIC', 'LION', 'PREJUDICE', 'SWALLOW']],
  ]),
  board('classic-lit', 'Afternoon Tea', [
    ['AFTERNOON TEA TREATS', ['CRUMPET', 'MACARON', 'SCONE', 'SHORTBREAD']],
    ['CLASSIC BLACK TEAS', ['ASSAM', 'CEYLON', 'DARJEELING', 'EARL GREY']],
    ['TEA TABLE HARDWARE', ['COZY', 'INFUSER', 'SAUCER', 'TEAPOT']],
    ['___ CAKE', ['CARROT', 'CUP', 'LAYER', 'PIECE OF']],
  ]),
  board('classic-lit', 'Baker Street', [
    ['SHERLOCK HOLMES CHARACTERS', ['HOLMES', 'HUDSON', 'MORIARTY', 'WATSON']],
    ['DETECTIVE CLUES', ['ALIBI', 'CIPHER', 'FOOTPRINT', 'MOTIVE']],
    ['LONDON LANDMARKS', ['BIG BEN', 'PICCADILLY', 'TOWER BRIDGE', 'WESTMINSTER']],
    ['THINGS WITH A MAGNIFYING GLASS', ['DETECTIVE', 'JEWELER', 'PHILATELIST', 'SEARCH BAR']],
  ]),
  board('classic-lit', 'Shakespeare\'s Stage', [
    ['SHAKESPEAREAN TRAGEDIES', ['HAMLET', 'LEAR', 'MACBETH', 'OTHELLO']],
    ['SHAKESPEAREAN COMEDIES', ['AS YOU LIKE IT', 'MUCH ADO', 'TEMPEST', 'TWELFTH NIGHT']],
    ['PARTS OF A THEATER', ['BALCONY', 'CURTAIN', 'ORCHESTRA', 'WINGS']],
    ['FAMOUS SHAKESPEAREAN QUOTES FIRST WORDS', ['ALL', 'FRIENDS', 'NOW', 'TO']],
  ]),
  board('classic-lit', 'Dickensian London', [
    ['CHARLES DICKENS CHARACTERS', ['COPPERFIELD', 'HAVISHAM', 'SCROOGE', 'TWIST']],
    ['PARTS OF A HARDCOVER BOOK', ['ENDPAPER', 'FOREWORD', 'JACKET', 'SPINE']],
    ['VICTORIAN STREET SIGHTS', ['COBBLESTONE', 'GASLAMP', 'HANSOM', 'TOP HAT']],
    ['WORDS AFTER "GREAT"', ['BRITAIN', 'DANE', 'EXPECTATIONS', 'LAKES']],
  ]),
  board('classic-lit', 'English Countryside', [
    ['ENGLISH GARDEN FLOWERS', ['BLUEBELL', 'FOXGLOVE', 'LAVENDER', 'PRIMROSE']],
    ['BRITISH COUNTIES', ['CORNWALL', 'DEVON', 'KENT', 'YORKSHIRE']],
    ['BEATRIX POTTER CHARACTERS', ['BENJAMIN', 'JEMIMA', 'JEREMY', 'PETER']],
    ['___ MANOR', ['BAD', 'GOOD', 'TABLE', 'WAYNE']],
  ]),
  board('classic-lit', 'Cozy Mysteries', [
    ['AGATHA CHRISTIE SLEUTHS & STORIES', ['MARPLE', 'NILE', 'ORIENT', 'POIROT']],
    ['CLUE MANSION ROOMS', ['BILLIARD', 'CONSERVATORY', 'LIBRARY', 'STUDY']],
    ['SUSPECT ARCHETYPES', ['BUTLER', 'COLONEL', 'DOWAGER', 'VICAR']],
    ['___ PLOT', ['GARDEN', 'GRAVE', 'SCATTER', 'TWIST']],
  ]),
  board('classic-lit', 'British Isles', [
    ['UK CAPITAL CITIES', ['BELFAST', 'CARDIFF', 'EDINBURGH', 'LONDON']],
    ['SCOTTISH TRADITIONS', ['BAGPIPE', 'HIGHLANDS', 'KILT', 'TARTAN']],
    ['BRITISH PUB FARE', ['BANGERS', 'FISH & CHIPS', 'PASTY', 'SHEPHERD\'S PIE']],
    ['BRITISH WORDS FOR EVERYDAY THINGS', ['BOOT', 'JUMPER', 'LIFT', 'LORRY']],
  ]),
  board('classic-lit', 'Storybook Worlds', [
    ['WIZARD OF OZ COMPANIONS', ['DOROTHY', 'LION', 'SCARECROW', 'TIN MAN']],
    ['WONDERLAND CHARACTERS', ['ALICE', 'CHESHIRE', 'DORMOUSE', 'HATTER']],
    ['NARNIA TOUCHSTONES', ['ASLAN', 'LAMPPOST', 'TURKISH DELIGHT', 'WARDROBE']],
    ['FAMOUS FICTIONAL BEARS', ['BALOO', 'PADDINGTON', 'POOH', 'YOGI']],
  ]),
  board('classic-lit', 'Poets & Verse', [
    ['POETIC FORMS', ['BALLAD', 'HAIKU', 'LIMERICK', 'SONNET']],
    ['FAMOUS BRITISH POETS', ['BLAKE', 'KEATS', 'TENNYSON', 'WORDSWORTH']],
    ['BRONTE NOVEL TOUCHSTONES', ['EYRE', 'HEATHCLIFF', 'MOORS', 'THORNFIELD']],
    ['WORDS THAT FOLLOW "POETIC"', ['FORM', 'JUSTICE', 'LICENSE', 'METER']],
  ]),
  board('classic-lit', 'American Novelists', [
    ['LITTLE WOMEN SISTERS', ['AMY', 'BETH', 'JO', 'MEG']],
    ['MARK TWAIN CLASSICS', ['FINN', 'MISSISSIPPI', 'SAWYER', 'STEAMBOAT']],
    ['GREAT GATSBY MOTIFS', ['DAISY', 'EAST EGG', 'GREEN LIGHT', 'JAZZ']],
    ['___ BOOK', ['CHECK', 'COMIC', 'COOK', 'POCKET']],
  ]),

  // =========================================================================
  // PACK 3: EVERYDAY WORDPLAY (11 boards)
  // =========================================================================
  board('wordplay', 'Morning Routine', [
    ['BREAKFAST STAPLES', ['BACON', 'OATMEAL', 'PANCAKE', 'WAFFLE']],
    ['COFFEE SHOP ORDERS', ['CORTADO', 'ESPRESSO', 'LATTE', 'MOCHA']],
    ['THINGS THAT RING', ['ALARM', 'DOORBELL', 'PHONE', 'TIMER']],
    ['___ TOAST', ['FRENCH', 'MELBA', 'MILK', 'WEDDING']],
  ]),
  board('wordplay', 'Double Meanings', [
    ['CARD GAME TERMS', ['DEAL', 'FLUSH', 'FOLD', 'TRUMP']],
    ['WAYS TO COOK EGGS', ['CODDLE', 'POACH', 'SCRAMBLE', 'SHIRR']],
    ['THINGS YOU CAN PITCH', ['CAMP', 'IDEA', 'TENT', 'VOICE']],
    ['WORDS BEFORE "BOARD"', ['CHALK', 'DASH', 'KEY', 'SPRING']],
  ]),
  board('wordplay', 'Hidden Gems', [
    ['PRECIOUS STONES', ['EMERALD', 'OPAL', 'RUBY', 'SAPPHIRE']],
    ['SHADES OF GREEN', ['JADE', 'OLIVE', 'PINE', 'SAGE']],
    ['SHINY METALS', ['BRASS', 'CHROME', 'PEWTER', 'SILVER']],
    ['___ RING', ['BOXING', 'KEY', 'MOOD', 'ONION']],
  ]),
  board('wordplay', 'Kitchen Cleverness', [
    ['BAKING MEASUREMENTS', ['CUP', 'DASH', 'PINCH', 'TABLESPOON']],
    ['PASTA SHAPES', ['FARFALLE', 'PENNE', 'RIGATONI', 'ROTINI']],
    ['KITCHEN GADGETS', ['COLANDER', 'GRATER', 'PEELER', 'WHISK']],
    ['WORDS BEFORE "POT"', ['CROCK', 'FLOWER', 'JACK', 'MELTING']],
  ]),
  board('wordplay', 'Sound Alikes', [
    ['PALINDROMES', ['CIVIC', 'KAYAK', 'LEVEL', 'RADAR']],
    ['THINGS WITH KEYS', ['FLORIDA', 'MAP', 'PIANO', 'TYPEWRITER']],
    ['KINDS OF NUTS', ['ALMOND', 'CASHEW', 'PECAN', 'WALNUT']],
    ['HOMOPHONES OF BODY PARTS', ['HEEL', 'KNEAD', 'VEIN', 'WASTE']],
  ]),
  board('wordplay', 'Weather & Sky', [
    ['TYPES OF CLOUDS', ['CIRRUS', 'CUMULUS', 'NIMBUS', 'STRATUS']],
    ['LIGHT RAINFALLS', ['DRIZZLE', 'MIST', 'SHOWER', 'SPRINKLE']],
    ['THINGS WITH A TAIL', ['COMET', 'KITE', 'PEACOCK', 'TUXEDO']],
    ['___ STORM', ['BRAIN', 'DUST', 'FIRE', 'QUIET BEFORE']],
  ]),
  board('wordplay', 'Paper & Ink', [
    ['OFFICE SUPPLIES', ['BINDER', 'CLIPBOARD', 'HIGHLIGHTER', 'STAPLER']],
    ['FONT STYLES', ['BOLD', 'ITALIC', 'SERIF', 'SCRIPT']],
    ['WAYS TO FOLD PAPER', ['CREASE', 'ORIGAMI', 'PLEAT', 'TUCK']],
    ['___ PAPER', ['FLY', 'SAND', 'TISSUE', 'WALL']],
  ]),
  board('wordplay', 'In the Garden', [
    ['GARDENING TOOLS', ['HOE', 'PRUNER', 'RAKE', 'TROWEL']],
    ['CULINARY HERBS', ['BASIL', 'DILL', 'ROSEMARY', 'THYME']],
    ['SPRING BULBS', ['CROCUS', 'DAFFODIL', 'HYACINTH', 'TULIP']],
    ['WORDS AFTER "GREEN"', ['HOUSE', 'LIGHT', 'ROOM', 'THUMB']],
  ]),
  board('wordplay', 'On the Move', [
    ['WAYS TO WALK', ['AMBLE', 'SAUNTER', 'STRIDE', 'STROLL']],
    ['PARTS OF A BICYCLE', ['CHAIN', 'HANDLEBAR', 'PEDAL', 'SPOKE']],
    ['ROAD SIGNS', ['DETOUR', 'MERGE', 'STOP', 'YIELD']],
    ['___ LINE', ['CLOTHES', 'FINISH', 'PUNCH', 'SKY']],
  ]),
  board('wordplay', 'Sweet & Savory', [
    ['PIE FILLINGS', ['CHERRY', 'PEACH', 'PUMPKIN', 'RHUBARB']],
    ['ICE CREAM TOPPINGS', ['CARAMEL', 'FUDGE', 'SPRINKLES', 'WHIPPED CREAM']],
    ['CHEESE VARIETIES', ['BRIE', 'CHEDDAR', 'GOUDA', 'SWISS']],
    ['___ BUTTER', ['APPLE', 'COCOA', 'PEANUT', 'SHEA']],
  ]),
  board('wordplay', 'Word Builders', [
    ['SYNONYMS FOR "HAPPY"', ['CHEERY', 'GLAD', 'JOLLY', 'MERRY']],
    ['THINGS WITH HANDS', ['CARD GAME', 'CLOCK', 'DECKHAND', 'FARM']],
    ['MUSICAL TEMPOS', ['ADAGIO', 'ALLEGRO', 'ANDANTE', 'PRESTO']],
    ['WORDS STARTING WITH A DAY ABBR.', ['FRIED', 'MONARCH', 'SATIN', 'SUNDAY']],
  ]),

  // =========================================================================
  // PACK 4: MIXED GRAB BAG (11 boards)
  // =========================================================================
  board('mixed', 'Cozy Cabin', [
    ['WARM FABRICS', ['CASHMERE', 'FLANNEL', 'FLEECE', 'WOOL']],
    ['FIREPLACE ESSENTIALS', ['BELLOWS', 'EMBER', 'KINDLING', 'POKER']],
    ['HOT WINTER DRINKS', ['CIDER', 'COCOA', 'MULLED WINE', 'TODDY']],
    ['___ BLANKET', ['ELECTRIC', 'PICNIC', 'SECURITY', 'WET']],
  ]),
  board('mixed', 'Game Night', [
    ['CLASSIC BOARD GAMES', ['CHECKERS', 'CLUE', 'MONOPOLY', 'SCRABBLE']],
    ['CHESS PIECES', ['BISHOP', 'KNIGHT', 'PAWN', 'ROOK']],
    ['THINGS YOU ROLL', ['DICE', 'DOUGH', 'SLEEVES', 'THUNDER']],
    ['___ JACK', ['APPLE', 'CRACKER', 'FLAP', 'LUMBER']],
  ]),
  board('mixed', 'World Traveler', [
    ['EUROPEAN CAPITALS', ['LISBON', 'PRAGUE', 'ROME', 'VIENNA']],
    ['AIRPORT STEPS', ['BOARDING', 'CUSTOMS', 'LAYOVER', 'TERMINAL']],
    ['FAMOUS WORLD MONUMENTS', ['ACROPOLIS', 'COLOSSEUM', 'PETRA', 'TAJ MAHAL']],
    ['___ TICKET', ['GOLDEN', 'MEAL', 'PARKING', 'ROUND-TRIP']],
  ]),
  board('mixed', 'At the Symphony', [
    ['STRING INSTRUMENTS', ['CELLO', 'HARP', 'VIOLA', 'VIOLIN']],
    ['WOODWIND INSTRUMENTS', ['BASSOON', 'CLARINET', 'FLUTE', 'OBOE']],
    ['FAMOUS COMPOSERS', ['BACH', 'CHOPIN', 'MOZART', 'VIVALDI']],
    ['___ NOTE', ['BANK', 'FOOT', 'GRACE', 'KEY']],
  ]),
  board('mixed', 'By the Sea', [
    ['SEASIDE TREASURES', ['CONCH', 'DRIFTWOOD', 'SAND DOLLAR', 'SEA GLASS']],
    ['SHOREBIRDS', ['GULL', 'HERON', 'PELICAN', 'PLOVER']],
    ['BOATING TERMS', ['ANCHOR', 'BOW', 'STARBOARD', 'STERN']],
    ['WORDS AFTER "SEA"', ['BREEZE', 'HORSE', 'LEVEL', 'SALT']],
  ]),
  board('mixed', 'Stargazing', [
    ['ZODIAC CONSTELLATIONS', ['ARIES', 'GEMINI', 'LEO', 'ORION']],
    ['PLANETS WITH RINGS', ['JUPITER', 'NEPTUNE', 'SATURN', 'URANUS']],
    ['PHASES OF THE MOON', ['CRESCENT', 'FULL', 'GIBBOUS', 'NEW']],
    ['___ STAR', ['ALL', 'FALLING', 'GOLD', 'NORTH']],
  ]),
  board('mixed', 'Craft Basket', [
    ['KNITTING & SEWING TERMS', ['BOBBIN', 'PURL', 'STITCH', 'THIMBLE']],
    ['PAINTER\'S TOOLS', ['CANVAS', 'EASEL', 'PALETTE', 'TURPENTINE']],
    ['SHADES OF BLUE', ['COBALT', 'INDIGO', 'NAVY', 'TEAL']],
    ['___ THREAD', ['COMMON', 'CONVERSATION', 'SCREW', 'SILK']],
  ]),
  board('mixed', 'Farmers Market', [
    ['SUMMER STONE FRUITS', ['APRICOT', 'NECTARINE', 'PLUM', 'MANGO']],
    ['ROOT VEGETABLES', ['BEET', 'PARSNIP', 'RADISH', 'TURNIP']],
    ['ARTISAN BREADS', ['BAGUETTE', 'BRIOCHE', 'CIABATTA', 'SOURDOUGH']],
    ['___ JAM', ['PAPER', 'PEARL', 'SPACE', 'TRAFFIC']],
  ]),
  board('mixed', 'Silver Screen', [
    ['CLASSIC HOLLYWOOD STARS', ['BOGART', 'GRANT', 'HEPBURN', 'STEWART']],
    ['MOVIE GENRES', ['COMEDY', 'MUSICAL', 'NOIR', 'WESTERN']],
    ['FILM CREW ROLES', ['DIRECTOR', 'EDITOR', 'GAFFER', 'PRODUCER']],
    ['___ SCREEN', ['SILK', 'SILVER', 'SPLIT', 'SUN']],
  ]),
  board('mixed', 'Woodland Walk', [
    ['DECIDUOUS TREES', ['BIRCH', 'ELM', 'MAPLE', 'OAK']],
    ['FOREST CRITTERS', ['BADGER', 'CHIPMUNK', 'FOX', 'RACCOON']],
    ['CAMPING GEAR', ['CANTEEN', 'COMPASS', 'LANTERN', 'THERMOS']],
    ['THINGS WITH BARK', ['CINNAMON', 'DOG', 'PEPPERMINT', 'REDWOOD']],
  ]),
  board('mixed', 'Sunday Afternoon', [
    ['NEWSPAPER SECTIONS', ['CROSSWORD', 'EDITORIAL', 'METRO', 'STYLE']],
    ['COZY CHAIRS', ['ARMCHAIR', 'GLIDER', 'RECLINER', 'ROCKER']],
    ['CAT BEHAVIORS', ['KNEAD', 'NAP', 'POUNCE', 'PURR']],
    ['___ TIME', ['BED', 'PRIME', 'STORY', 'TEA']],
  ]),
];

// Clean up any subtle issues we spot during review before writing!
// Wait - let's review a few boards for potential ambiguities or typos:
// 1. us-history "American Classics" had 'ALMADEN' for "WORDS BEFORE DOLLAR" -> better: 'BOTTOM' (BOTTOM DOLLAR, SAND DOLLAR, SILVER DOLLAR, TOP DOLLAR)!
// 2. us-history "Trailblazers" had 'DILLON' for "___ MARCH" -> better: 'DIME' (MARCH OF DIMES? No, ___ MARCH: 'DEATH', 'FORCED', 'FUNERAL', 'WEDDING', or 'LONG', 'VICTORY', 'WEDDING', 'WOMEN\'S' -> wait: 'FREEDOM', 'LONG', 'VICTORY', 'WEDDING'!).
// 3. classic-lit "Jane Austen Parlor" had typo 'LONGOURN' -> 'LONGBOURN', and 'PREJUDICE' in "___ PRIDE" doesn't fit "___ PRIDE" (it's "PRIDE AND PREJUDICE"). Let's make Purple: 'WORDS WITH "PRIDE" OR "PREJUDICE"'? Better: '___ BALL' -> 'CANON', 'CRYSTAL', 'DISCO', 'MASQUERADE' or 'REGENCY' fits! Let's use '___ GARDEN' or '___ ROOM' ('DRAWING', 'ELBOW', 'POWDER', 'WAITING')!
// 4. classic-lit "English Countryside" had 'MANOR' vs 'MANNER' homophones ('BAD', 'GOOD', 'TABLE', 'WAYNE') — let's label it clearly: '___ MANOR / MANNER (HOMOPHONES)' or cleaner '___ TEA' ('BUBBLE', 'GREEN', 'HIGH', 'ICED') — wait, Afternoon Tea is board 2. Let's make it 'WORDS BEFORE "ROSE"' ('BRIAR', 'COMPASS', 'PRIM', 'TUDOR') — oh, PRIMROSE is in English Garden Flowers, so let's do '___ GARDEN' ('BEER', 'KITCHEN', 'ROCK', 'SECRET')!
// 5. mixed "Stargazing" had ORION in ZODIAC CONSTELLATIONS (Orion is NOT a zodiac constellation!). Fix to 'LIBRA'!
// 6. us-history "American Songbook" had "YOU'RE A GRAND OLD FLAG" (23 chars) -> 'STAR-SPANGLED'? No, 'STAR-SPANGLED BANNER WORDS' is purple! Use 'BATTLE HYMN' (11 chars) — super clean and fits neatly on a tile!
// 7. us-history "Founding Era" — ADMITTEDLY clean!
// 8. classic-lit "Shakespeare's Stage" Purple 'FAMOUS SHAKESPEAREAN QUOTES FIRST WORDS' ('ALL', 'FRIENDS', 'NOW', 'TO') is slightly abstract. Let's make Purple super fun and crisp: 'WORDS BEFORE "PLAY"' ('FAIR', 'FOUL', 'POWER', 'WORD')!
// 9. wordplay "Weather & Sky" Purple 'QUIET BEFORE' doesn't fit '___ STORM' cleanly -> use 'SNOW' ('BRAIN', 'DUST', 'FIRE', 'SNOW')! Wait: SNOW STORM is weather-adjacent; let's use 'BARN' ('BARN', 'BRAIN', 'FIRE', 'PERFECT') — BARNSTORM, BRAINSTORM, FIRESTORM, PERFECT STORM!
// 10. wordplay "Word Builders" 'DAYS ABBR' had 'SUNDAY' (which IS a full day). Better: 'FRIED', 'MONARCH', 'SATIN', 'SUNDAE' — or 'MONKEY', 'TUES' doesn't work; 'FRIED', 'MONARCH', 'SATIN', 'TUXEDO' (no). Let's do 'MONARCH', 'SATIN', 'SUNDAE', 'WEDDING' (MON, SAT, SUN, WED)!
// 11. wordplay "Sound Alikes" 'WASTE' (WAIST), 'HEEL' (HEAL? Wait: HEEL IS a body part! We want words that SOUND like body parts: 'CHILLY'? No: 'AISLE' no; 'HARE' (HAIR), 'KNEAD' (KNEE? no), 'MUSSEL' (MUSCLE), 'PAWS' (no), 'TOE' -> 'TOW' (TOE), 'VAIN' (VEIN), 'WASTE' (WAIST), 'HARE' (HAIR)! Yes!! HARE, MUSSEL, TOW, WASTE — all 4 are pure homophones of body parts (hair, muscle, toe, waist) and NONE are body parts themselves!
// 12. mixed "Farmers Market" — MANGO is a stone fruit (drupe), super cool, or PEACH/CHERRY/PLUM/APRICOT! Let's use 'APRICOT', 'CHERRY', 'NECTARINE', 'PLUM' so it's 100% unmistakably summer stone fruits!
// 13. mixed "Cozy Cabin" — 'ELECTRIC', 'PICNIC', 'SECURITY', 'WET' for '___ BLANKET' — awesome!
// 14. mixed "Game Night" — 'APPLE', 'CRACKER', 'FLAP', 'LUMBER' for '___ JACK' — awesome!
// 15. us-history "Great Lakes & Landmarks" — 'LINCOLN' appears in board 3 and board 6 (different boards is totally fine!).

// Apply those polish fixes directly in RAW_BOARDS via a clean patch map:
const FIXES = {
  'us-history::American Songbook': [
    ['PATRIOTIC SONGS', ['AMERICA', 'BATTLE HYMN', 'DIXIE', 'YANKEE DOODLE']],
    ['HARLEM RENAISSANCE LEGENDS', ['ARMSTRONG', 'ELLINGTON', 'HUGHES', 'HURSTON']],
    ['CLASSIC U.S. HIGHWAYS', ['BLUE RIDGE', 'LINCOLN HWY', 'PACIFIC COAST', 'ROUTE 66']],
    ['STAR-SPANGLED BANNER WORDS', ['BOMBS', 'DAWN', 'GLEAMING', 'RAMPARTS']],
  ],
  'us-history::Trailblazers': [
    ['SUFFRAGE & CIVIL RIGHTS LEADERS', ['ANTHONY', 'DOUGLASS', 'PARKS', 'TUBMAN']],
    ['FAMOUS FIRST LADIES', ['ABIGAIL', 'DOLLEY', 'ELEANOR', 'JACQUELINE']],
    ['CIVIL RIGHTS LANDMARKS', ['BIRMINGHAM', 'LITTLE ROCK', 'MONTGOMERY', 'SELMA']],
    ['___ MARCH', ['FREEDOM', 'LONG', 'VICTORY', 'WEDDING']],
  ],
  'us-history::American Classics': [
    ['SMITHSONIAN MUSEUMS', ['AIR & SPACE', 'AMERICAN ART', 'NATURAL HISTORY', 'POSTAL']],
    ['BASEBALL HALL OF FAMERS', ['AARON', 'DIMAGGIO', 'GEHRIG', 'ROBINSON']],
    ['ICONIC U.S. REGIONAL FOODS', ['BEIGNET', 'CHEESESTEAK', 'CHOWDER', 'GUMBO']],
    ['___ DOLLAR', ['BOTTOM', 'SAND', 'SILVER', 'TOP']],
  ],
  'classic-lit::Jane Austen Parlor': [
    ['JANE AUSTEN HEROINES', ['ANNE', 'ELINOR', 'ELIZABETH', 'EMMA']],
    ['FAMOUS AUSTEN ESTATES', ['HARTFIELD', 'LONGBOURN', 'MANSFIELD', 'PEMBERLEY']],
    ['REGENCY PARLOR PASTIMES', ['EMBROIDERY', 'PIANOFORTE', 'WATERCOLOR', 'WHIST']],
    ['___ ROOM', ['DRAWING', 'ELBOW', 'POWDER', 'WAITING']],
  ],
  'classic-lit::Shakespeare\'s Stage': [
    ['SHAKESPEAREAN TRAGEDIES', ['HAMLET', 'LEAR', 'MACBETH', 'OTHELLO']],
    ['SHAKESPEAREAN COMEDIES', ['AS YOU LIKE IT', 'MUCH ADO', 'TEMPEST', 'TWELFTH NIGHT']],
    ['PARTS OF A THEATER', ['BALCONY', 'CURTAIN', 'ORCHESTRA', 'WINGS']],
    ['___ PLAY', ['FAIR', 'FOUL', 'POWER', 'WORD']],
  ],
  'classic-lit::English Countryside': [
    ['ENGLISH GARDEN FLOWERS', ['BLUEBELL', 'FOXGLOVE', 'LAVENDER', 'PRIMROSE']],
    ['BRITISH COUNTIES', ['CORNWALL', 'DEVON', 'KENT', 'YORKSHIRE']],
    ['BEATRIX POTTER CHARACTERS', ['BENJAMIN', 'JEMIMA', 'JEREMY', 'PETER']],
    ['___ GARDEN', ['BEER', 'KITCHEN', 'ROCK', 'SECRET']],
  ],
  'wordplay::Sound Alikes': [
    ['PALINDROMES', ['CIVIC', 'KAYAK', 'LEVEL', 'RADAR']],
    ['THINGS WITH KEYS', ['FLORIDA', 'MAP', 'PIANO', 'TYPEWRITER']],
    ['KINDS OF NUTS', ['ALMOND', 'CASHEW', 'PECAN', 'WALNUT']],
    ['HOMOPHONES OF BODY PARTS', ['HARE', 'MUSSEL', 'TOW', 'WASTE']],
  ],
  'wordplay::Weather & Sky': [
    ['TYPES OF CLOUDS', ['CIRRUS', 'CUMULUS', 'NIMBUS', 'STRATUS']],
    ['LIGHT RAINFALLS', ['DRIZZLE', 'MIST', 'SHOWER', 'SPRINKLE']],
    ['THINGS WITH A TAIL', ['COMET', 'KITE', 'PEACOCK', 'TUXEDO']],
    ['___ STORM', ['BARN', 'BRAIN', 'FIRE', 'PERFECT']],
  ],
  'wordplay::Word Builders': [
    ['SYNONYMS FOR "HAPPY"', ['CHEERY', 'GLAD', 'JOLLY', 'MERRY']],
    ['THINGS WITH HANDS', ['CARD GAME', 'CLOCK', 'FARM', 'SHIP CREW']],
    ['MUSICAL TEMPOS', ['ADAGIO', 'ALLEGRO', 'ANDANTE', 'PRESTO']],
    ['START WITH A DAY ABBREVIATION', ['MONARCH', 'SATIN', 'SUNDAE', 'WEDDING']],
  ],
  'mixed::Stargazing': [
    ['ZODIAC CONSTELLATIONS', ['ARIES', 'GEMINI', 'LEO', 'LIBRA']],
    ['PLANETS WITH RINGS', ['JUPITER', 'NEPTUNE', 'SATURN', 'URANUS']],
    ['PHASES OF THE MOON', ['CRESCENT', 'FULL', 'GIBBOUS', 'NEW']],
    ['___ STAR', ['ALL', 'FALLING', 'GOLD', 'NORTH']],
  ],
  'mixed::Farmers Market': [
    ['SUMMER STONE FRUITS', ['APRICOT', 'CHERRY', 'NECTARINE', 'PLUM']],
    ['ROOT VEGETABLES', ['BEET', 'PARSNIP', 'RADISH', 'TURNIP']],
    ['ARTISAN BREADS', ['BAGUETTE', 'BRIOCHE', 'CIABATTA', 'SOURDOUGH']],
    ['___ JAM', ['PAPER', 'PEARL', 'SPACE', 'TRAFFIC']],
  ],
};

// Also check for any subtle overlap inside any board:
// - wordplay "Paper & Ink": FLY, SAND, TISSUE, WALL — clean!
// - wordplay "On the Move": CLOTHES, FINISH, PUNCH, SKY — clean!
// - classic-lit "Afternoon Tea": CARROT, CUP, LAYER, PIECE OF -> 'PIECE OF' is slightly clunky; let's use 'PAN' (PANCAKE) or 'POUND' (POUND CAKE)! Yes: CARROT, CUP, POUND, SPONGE? (No, LAYER is great: CARROT, CUP, LAYER, POUND!)
FIXES['classic-lit::Afternoon Tea'] = [
  ['AFTERNOON TEA TREATS', ['CRUMPET', 'MACARON', 'SCONE', 'SHORTBREAD']],
  ['CLASSIC BLACK TEAS', ['ASSAM', 'CEYLON', 'DARJEELING', 'EARL GREY']],
  ['TEA TABLE HARDWARE', ['COZY', 'INFUSER', 'SAUCER', 'TEAPOT']],
  ['___ CAKE', ['CARROT', 'CUP', 'LAYER', 'POUND']],
];
// - classic-lit "British Isles": 'FISH & CHIPS' & 'SHEPHERD\'S PIE' are great; keep crisp!
// - classic-lit "Poets & Verse": 'FORM', 'JUSTICE', 'LICENSE', 'METER' — wait, 'FORM' might slightly overlap with POETIC FORMS? Let's make Purple: '___ POEM' or 'WORDS AFTER "OPEN"' -> 'BOOK', 'DOOR', 'HEART', 'SECRET'! Clean and zero overlap with poetry!
FIXES['classic-lit::Poets & Verse'] = [
  ['POETIC FORMS', ['BALLAD', 'HAIKU', 'LIMERICK', 'SONNET']],
  ['FAMOUS BRITISH POETS', ['BLAKE', 'KEATS', 'TENNYSON', 'WORDSWORTH']],
  ['BRONTË NOVEL TOUCHSTONES', ['EYRE', 'HEATHCLIFF', 'MOORS', 'THORNFIELD']],
  ['OPEN ___', ['BOOK', 'HOUSE', 'MIND', 'SECRET']],
];

const packCounters = {
  'us-history': 0,
  'classic-lit': 0,
  wordplay: 0,
  mixed: 0,
};

const finalBoards = RAW_BOARDS.map((b) => {
  const key = `${b.pack}::${b.title}`;
  const patchedGroups = FIXES[key]
    ? FIXES[key].map(([category, words], idx) => ({
        difficulty: TIERS[idx],
        category,
        words: words.map((w) => w.trim().toUpperCase()),
      }))
    : b.groups;

  packCounters[b.pack]++;
  const num = packCounters[b.pack];

  return {
    id: `${b.pack}-${String(num).padStart(2, '0')}`,
    pack: b.pack,
    number: num,
    title: b.title,
    groups: patchedGroups,
  };
});

// Strict validation pass
const seenBoardIds = new Set();
let maxWordLen = 0;
let longestWord = '';

for (const b of finalBoards) {
  if (seenBoardIds.has(b.id)) {
    throw new Error(`Duplicate board id: ${b.id}`);
  }
  seenBoardIds.add(b.id);

  if (b.groups.length !== 4) {
    throw new Error(`${b.id} must have 4 groups`);
  }

  const boardWords = new Set();
  b.groups.forEach((g, idx) => {
    if (g.difficulty !== TIERS[idx]) {
      throw new Error(`${b.id} group ${idx} has wrong tier ${g.difficulty}`);
    }
    if (g.words.length !== 4) {
      throw new Error(`${b.id} group ${g.category} must have 4 words`);
    }
    for (const w of g.words) {
      if (!w || w.length === 0) {
        throw new Error(`${b.id} has empty word`);
      }
      if (boardWords.has(w)) {
        throw new Error(`${b.id} has duplicate word "${w}"`);
      }
      boardWords.add(w);
      if (w.length > maxWordLen) {
        maxWordLen = w.length;
        longestWord = `${w} (${b.id})`;
      }
    }
  });

  if (boardWords.size !== 16) {
    throw new Error(`${b.id} does not have 16 unique words`);
  }
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(finalBoards, null, 2) + '\n', 'utf8');

console.log(`Validated & wrote ${finalBoards.length} Connections boards to ${OUT_PATH}`);
console.log('Boards per pack:', packCounters);
console.log(`Longest tile label: ${longestWord} (${maxWordLen} chars)`);
