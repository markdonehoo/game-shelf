import type {
  HeartsDesireDef,
  RoomDef,
  RoomId,
  SocialBackgroundDef,
  StoryItemDef,
  StoryNpcDef,
} from '../types';

export const SAMPLE_REGENCY_NAMES: string[] = [
  'Miss Elizabeth Bennet',
  'Lady Georgiana Darcy',
  'Miss Emma Woodhouse',
  'Miss Marianne Dashwood',
  'Lady Henrietta Fairford',
  'Miss Rosalind Ashworth',
  'Mr. Julian Fitzwilliam',
  'Lord Sebastian Lennox',
  'MissCordelia Wentworth'.replace('MissC', 'Miss C'),
  'Lady Beatrice Thorne',
];

export const SOCIAL_BACKGROUNDS: SocialBackgroundDef[] = [
  {
    id: 'wealthy-heiress',
    title: 'Wealthy Heiress',
    subtitle: 'High Standing · +2 Charm',
    startingReputation: 7,
    startingScandal: 1,
    stats: { wit: 1, charm: 2, composure: 1, observation: 0 },
    perkSummary:
      'Begins with high Reputation (7/10) and +2 Charm. Aristocrats welcome you warmly, though society gossips watch your every move.',
  },
  {
    id: 'clever-companion',
    title: 'Clever Companion',
    subtitle: 'Sharp Eyes · +2 Observation',
    startingReputation: 5,
    startingScandal: 0,
    stats: { wit: 1, charm: 0, composure: 1, observation: 2 },
    perkSummary:
      'Begins with +2 Observation and 0 Scandal. Housekeepers, postmasters, and shy wallflowers confide secrets in you freely.',
  },
  {
    id: 'witty-author',
    title: 'Witty Author',
    subtitle: 'Silver Pen · +2 Wit',
    startingReputation: 5,
    startingScandal: 0,
    stats: { wit: 2, charm: 1, composure: 0, observation: 1 },
    perkSummary:
      'Begins with +2 Wit. Excels at sparkling repartee, decoding ciphers, and composing persuasive letters at the secretaire.',
  },
  {
    id: 'poised-debutante',
    title: 'Poised Debutante',
    subtitle: 'Unshakeable Grace · +2 Composure',
    startingReputation: 6,
    startingScandal: 0,
    stats: { wit: 0, charm: 1, composure: 2, observation: 1 },
    perkSummary:
      'Begins with +2 Composure and 6 Reputation. Graceful on the dance floor and resistant to scandal during bold bluffs.',
  },
];

export const HEARTS_DESIRES: HeartsDesireDef[] = [
  {
    id: 'true-love',
    title: 'Find True Love',
    description:
      'Above all fortunes and titles, you hope this country-house weekend kindles a sincere, lasting romance.',
  },
  {
    id: 'family-honor',
    title: 'Protect Family Honor',
    description:
      'You are determined to safeguard your household’s good name and leave Ashbourne Hall respected by all.',
  },
  {
    id: 'uncover-truth',
    title: 'Uncover the Truth',
    description:
      'No locked drawer, forged note, or whispered rumor escapes your curiosity until every mystery is solved.',
  },
];

export const ESTATE_ROOMS: Record<RoomId, RoomDef> = {
  'grand-foyer': {
    id: 'grand-foyer',
    name: 'The Grand Foyer',
    subtitle: 'Ashbourne Hall Entrance',
    description:
      'Sunlight spills through a fanlight transom onto black-and-white marble tiles. A sweeping oak staircase curves upward toward the portrait gallery, while brass service steps lead down below stairs. Crystal drops chime softly on the chandelier overhead.',
    exits: {
      north: 'grand-ballroom',
      west: 'drawing-room',
      east: 'oak-library',
      up: 'portrait-gallery',
      down: 'servants-corridor',
      south: 'village-post',
    },
    scenery: {
      chandelier:
        'Hundreds of hand-cut crystal prisms scatter warm rainbows across the marble floor.',
      staircase:
        'Carved oak balusters sweep upward (`up`) toward the East Portrait Gallery.',
      marble:
        'Polished checkerboard marble reflects the silk hems and polished boots of passing guests.',
      bell:
        'A braided velvet bell-pull beside the wainscoting rings down in the Servants’ Corridor.',
    },
  },

  'drawing-room': {
    id: 'drawing-room',
    name: 'The Morning Drawing Room',
    subtitle: 'West Wing Parlor',
    description:
      'Wedgwood-blue walls frame gilded mirrors and plump damask settees arranged for polite conversation. A silver tea service steams gently on a low walnut table beside a polished mahogany harpsichord.',
    exits: {
      east: 'grand-foyer',
      north: 'sunlit-conservatory',
      west: 'writing-parlor',
    },
    scenery: {
      harpsichord:
        'Inlaid with mother-of-pearl keys; sheets of Mozart and country dances rest upon its stand.',
      mirrors:
        'Tall gilt mirrors offer a discreet angle for observing guests without appearing to stare.',
      tea: 'Earl Grey, ratafia biscuits, and delicate porcelain cups arranged with impeccable symmetry.',
      settee:
        'Upholstered in cream silk damask—ideal for trading polite compliments or pointed wit.',
    },
  },

  'writing-parlor': {
    id: 'writing-parlor',
    name: 'The Blue Writing Parlor',
    subtitle: 'Quiet Correspondence Nook',
    description:
      'Tucked away from the chatter of the drawing room, this intimate parlor houses a lady’s inlaid secretaire stocked with vellum stationery, goose-feather quills, and sticks of crimson sealing wax. Tip: You can type `write letter to [someone]` whenever inspiration strikes.',
    exits: {
      east: 'drawing-room',
    },
    scenery: {
      secretaire:
        'A satinwood writing desk with pigeonholes, fresh vellum, brass seal stamps, and blotting paper.',
      stationery:
        'Cream vellum embossed with the Ashbourne oak-leaf crest—ready for `write letter to [name]`.',
      wax: 'Sticks of vermilion and gold sealing wax resting beside a tiny brass spirit lamp.',
      wastebasket:
        'A woven willow basket tucked beside the desk legs where careless writers toss drafts.',
    },
  },

  'oak-library': {
    id: 'oak-library',
    name: 'The Oak Library',
    subtitle: 'East Wing Study',
    description:
      'Floor-to-ceiling walnut shelves rise around a rolling brass ladder, rich with the scent of calfskin bindings and cedar smoke. The late Earl’s broad mahogany desk commands the bay window, and a narrow spiral stair winds north into the upper gallery.',
    exits: {
      west: 'grand-foyer',
      north: 'portrait-gallery',
    },
    scenery: {
      shelves:
        'Thousands of leather-bound histories, botanical folios, and poetry volumes organized by gilt spine.',
      ladder:
        'A brass-wheeled oak ladder gliding smoothly along an iron rail beneath the upper shelves.',
      desk: 'The late Earl’s heavy mahogany desk, fitted with an ornate brass keyhole on its center drawer.',
      fireplace:
        'Embers glow beneath a carved stone mantel inscribed with the motto: "Veritas SubQuercu" (Truth Beneath the Oak).',
    },
  },

  'sunlit-conservatory': {
    id: 'sunlit-conservatory',
    name: 'The Sunlit Conservatory',
    subtitle: 'Glasshouse & Palm Walk',
    description:
      'Arched wrought-iron ribs hold panes of sparkling glass high above potted palms, fragrant orange trees, and cascading white orchids. A tiered stone fountain murmurs softly in the center, masking hushed conversations behind the ferns.',
    exits: {
      south: 'drawing-room',
      east: 'grand-ballroom',
    },
    scenery: {
      fountain:
        'Clear water trickles over mossy cherubs, ideal for muffling secret whispers (`eavesdrop`).',
      orchids:
        'Rare white Phalaenopsis orchids tended lovingly with brass misters and handwritten Latin tags.',
      ferns:
        'Dense Boston ferns and potted Seville oranges forming secluded alcoves along the glass walls.',
      bench:
        'A wrought-iron garden bench tucked among fragrant jasmine vines.',
    },
  },

  'grand-ballroom': {
    id: 'grand-ballroom',
    name: 'The Grand Ballroom',
    subtitle: 'Assembly & Waltz Hall',
    description:
      'Beeswaxed parquet floors gleam like honey beneath three tiered chandeliers. A musicians’ gallery overlooks tall French doors opening north onto the moonlit rose garden, while silk banners rustle in the evening breeze.',
    exits: {
      south: 'grand-foyer',
      west: 'sunlit-conservatory',
      north: 'rose-garden',
    },
    scenery: {
      parquet:
        'Herringbone oak polished to a mirror sheen—ready for a lively `dance` or country cotillion.',
      gallery:
        'A gilded balcony where violinists and a cellist tune their strings.',
      doors:
        'Tall paned French doors leading north (`north`) into the lantern-lit Rose Garden.',
    },
  },

  'rose-garden': {
    id: 'rose-garden',
    name: 'The Topiary & Rose Garden',
    subtitle: 'North Terrace Grounds',
    description:
      'Gravel paths wind beneath trellises heavy with damask and ivory roses. Beyond sculpted yew hedges stands a white stone gazebo draped in paper lanterns, overlooking rolling parkland under a silver sky.',
    exits: {
      south: 'grand-ballroom',
    },
    scenery: {
      gazebo:
        'A classical limestone pavilion half-curtained by climbing roses—a favorite rendezvous for romantics.',
      roses:
        'Heirloom blush roses perfuming the cool country air.',
      hedges:
        'Trimmed yew topiaries shaped like peacocks and chess pieces.',
    },
  },

  'portrait-gallery': {
    id: 'portrait-gallery',
    name: 'The East Portrait Gallery',
    subtitle: 'Upper Floor Long Gallery',
    description:
      'Generations of Ashbourne earls and countesses gaze down from heavy gilt frames along a crimson-carpeted hall. At the center hangs a towering oil painting of the Seventh Earl standing beside an ancient knotted oak.',
    exits: {
      down: 'grand-foyer',
      south: 'oak-library',
    },
    scenery: {
      portrait:
        'The Seventh Earl rests one painted hand upon a carved oak-leaf signet ring; the gilt frame looks slightly hinged along its right edge!',
      painting:
        'The Seventh Earl rests one painted hand upon a carved oak-leaf signet ring; the gilt frame looks slightly hinged along its right edge!',
      frames:
        'Ancestral portraits spanning two centuries, though the Seventh Earl’s oak-carved frame gleams newest.',
      window:
        'A leaded oriel window overlooking the carriage drive toward Ashbourne Village.',
    },
  },

  'servants-corridor': {
    id: 'servants-corridor',
    name: "The Servants' Corridor",
    subtitle: 'Below Stairs & Housekeeper’s Nook',
    description:
      'Warm flagstone floors run beneath a row of labeled brass call-bells—Drawing Room, Library, Ballroom. Through the open door of the housekeeper’s sitting room, copper kettles gleam beside a neat oak key-rack and estate ledger table.',
    exits: {
      up: 'grand-foyer',
    },
    scenery: {
      bells:
        'Spring-mounted brass bells connected by taut wires to every parlor upstairs.',
      keyrack:
        'Numbered hooks for linen closets and guest chambers—though the late Earl’s private study hook stands empty.',
      kettle:
        'A comforting copper kettle humming over the grate with chamomile and lavender tea.',
    },
  },

  'village-post': {
    id: 'village-post',
    name: 'Ashbourne Village Post Office',
    subtitle: 'High Street Dispatch & Stationer',
    description:
      'A short gravel stroll south of the manor gates brings you to a bow-windowed timber shop smelling of sealing wax, twine, and dried lavender. Wooden pigeonholes hold incoming London mail beside a heavy leather dispatch register.',
    exits: {
      north: 'grand-foyer',
    },
    scenery: {
      pigeonholes:
        'Alphabetized cubbies stuffed with ribbon-tied packets, society broadsheets, and London newspapers.',
      counter:
        'Polished pine worn smooth by brass postal scales and iron date-stamps.',
      window:
        'Bottle-glass panes displaying bottled inks, brass nibs, and packets of lavender blotting sand.',
    },
  },
};

export const STORY_ITEMS: Record<string, StoryItemDef> = {
  // === Storyline 1: The Lost Codicil ===
  'earl-spectacles': {
    id: 'earl-spectacles',
    name: 'Tortoiseshell Spectacles',
    aliases: ['tortoiseshell spectacles', 'spectacles', 'glasses'],
    portable: true,
    visualKind: 'spectacles',
    description:
      'The late Earl’s beloved reading spectacles, left resting beside his prize white orchids. Mrs. Finch the housekeeper cherished keeping them safe.',
  },
  'botanical-folio': {
    id: 'botanical-folio',
    name: 'Hollowed Botanical Folio',
    aliases: ['hollowed botanical folio', 'botanical folio', 'folio', 'oak book'],
    portable: false,
    visualKind: 'book',
    description:
      'A heavy green leather volume titled *Quercus Britannica*. Looking closely, its pages have been neatly hollowed out!',
    readText:
      'Penciled inside the front board in the Earl’s steady hand: "Only my oak-leaf signet opens the frame where I stand watch upstairs."',
  },
  'oak-signet': {
    id: 'oak-signet',
    name: 'Oak-Leaf Signet Ring',
    aliases: ['oak-leaf signet ring', 'oak signet', 'signet ring', 'signet', 'ring'],
    portable: true,
    visualKind: 'seal',
    description:
      'A heavy gold signet ring engraved with an intertwined oak leaf—shaped like a small keyhole catch!',
  },
  'postal-receipt': {
    id: 'postal-receipt',
    name: 'Stamped Witness Receipt',
    aliases: ['stamped witness receipt', 'witness receipt', 'postal receipt', 'receipt'],
    portable: true,
    visualKind: 'receipt',
    description:
      'An official Ashbourne Post certificate bearing last Tuesday’s iron date-stamp and Solicitor Arthur Hale’s countersignature.',
    readText:
      '"Registered & Witnessed: One Supplemental Codicil by the 7th Earl of Ashbourne, bequeathing the Conservatory & Dower Trust to Miss Clara Finch."',
  },
  'sealed-codicil': {
    id: 'sealed-codicil',
    name: 'Sealed Crimson Codicil',
    aliases: ['sealed crimson codicil', 'sealed codicil', 'codicil', 'will'],
    portable: true,
    visualKind: 'letter',
    description:
      'Thick vellum bound in green silk ribbon and stamped with the Seventh Earl’s crimson wax crest.',
    readText:
      'The codicil clearly names Miss Clara Finch guardian of the Ashbourne Conservatory & Dower House, leaving Cousin Horace only the Earl’s collection of dry parliamentary speeches!',
  },

  // === Storyline 2: The Masquerade Match ===
  'crumpled-note': {
    id: 'crumpled-note',
    name: 'Violet-Ink Forged Note',
    aliases: ['violet-ink forged note', 'crumpled note', 'forged note', 'cold note', 'note'],
    portable: true,
    visualKind: 'letter',
    description:
      'A stiff billet-doux written in flamboyant violet ink with an affected flourish.',
    readText:
      '"My dear Miss Vance—A naval officer has little patience for quiet country sonatas. Pray do not save a dance for me tonight. —J.S." (Curiously, the ink smells of French Parma violets!)',
  },
  'sincere-poem': {
    id: 'sincere-poem',
    name: "Captain Sterling's Iron-Gall Letter",
    aliases: [
      "captain sterling's iron-gall letter",
      'iron-gall letter',
      'sincere letter',
      'poem',
      'sterling letter',
    ],
    portable: true,
    visualKind: 'letter',
    description:
      'Folded naval-chart paper written in plain, honest black iron-gall ink.',
    readText:
      '"Dearest Eleanor—Every league at sea I remembered your Mozart sonata in the morning parlor. Meet me by the rose gazebo if your heart still answers mine. —Yours faithfully, Julian."',
  },
  'violet-blotter': {
    id: 'violet-blotter',
    name: 'Parma-Violet Blotting Sheet',
    aliases: ['parma-violet blotting sheet', 'violet blotter', 'blotting sheet', 'blotter'],
    portable: true,
    visualKind: 'ink',
    description:
      'Retrieved from the Writing Parlor wastebasket! Mirror-reversed impressions show Lord Bellingham practicing Captain Sterling’s initials in bright violet ink.',
    readText:
      'Held up to the light, the violet ink blotter reveals both "J.S." practice signatures AND Lord Bellingham’s own monogram crest!',
  },
  'moonlight-waltz': {
    id: 'moonlight-waltz',
    name: 'Ashbourne Moonlight Waltz Score',
    aliases: ['ashbourne moonlight waltz score', 'moonlight waltz', 'sheet music', 'waltz', 'score'],
    portable: true,
    visualKind: 'music',
    description:
      'Hand-copied violin and harpsichord sheet music marked "Julian & Eleanor’s Country Waltz" on the title page.',
  },

  // === Storyline 3: The Whispered Scandal ===
  'tatler-broadsheet': {
    id: 'tatler-broadsheet',
    name: 'The Ashbourne Tatler Broadsheet',
    aliases: ['ashbourne tatler broadsheet', 'tatler broadsheet', 'broadsheet', 'tatler', 'gossip sheet'],
    portable: true,
    visualKind: 'broadsheet',
    description:
      'A freshly printed half-sheet of society satire. Two physical clues stand out: every lowercase letter "g" has a tiny nicked tail, and the paper carries a faint scent of dried lavender.',
    readText:
      '"WHICH POMPOUS MAGISTRATE fell asleep during his own toast? And WHICH HOUSEHOLD’S private debts shall grace tomorrow’s final edition? —Signed, The Silver Starling."',
  },
  'handwriting-sample': {
    id: 'handwriting-sample',
    name: 'Starling Satire Draft',
    aliases: ['starling satire draft', 'handwriting sample', 'satire draft', 'draft'],
    portable: true,
    visualKind: 'letter',
    description:
      'A half-hidden margin draft tucked beneath the Writing Parlor blotter, penned in neat upright calligraphy scented with lavender.',
    readText:
      '"Rule 1 of The Silver Starling: Punch upward at arrogant bullies; never wound the kindhearted."',
  },
  'lavender-sachet': {
    id: 'lavender-sachet',
    name: 'Embroidered Starling Sachet',
    aliases: ['embroidered starling sachet', 'lavender sachet', 'starling sachet', 'sachet'],
    portable: true,
    visualKind: 'seal',
    description:
      'A linen lavender sachet stitched with a tiny silver starling—matching Miss Penelope Pryce’s workbasket!',
  },
  'printer-slug': {
    id: 'printer-slug',
    name: "Nicked Lead 'g' Type-Slug",
    aliases: ["nicked lead 'g' type-slug", 'printer slug', 'type-slug', 'lead slug', 'slug'],
    portable: true,
    visualKind: 'slug',
    description:
      'A pocket hand-press lead letter "g" with a telltale chip on its lower loop, held at the Village Post Office for "P.P. & P.W."',
  },
};

export const STORY_NPCS: Record<string, StoryNpcDef> = {
  // === Storyline 1 Cast ===
  'lady-pemberton': {
    id: 'lady-pemberton',
    name: 'Dowager Lady Pemberton',
    shortName: 'Lady Pemberton',
    role: 'Matriarch of Ashbourne Hall',
    aliases: ['dowager lady pemberton', 'lady pemberton', 'pemberton', 'dowager', 'aunt'],
    silhouetteColor: '#5D3A58',
    accessory: 'fan',
    portraitNote: 'Silver curls, silk fan, and an eagle eye for impeccable manners.',
  },
  'cousin-horace': {
    id: 'cousin-horace',
    name: 'Cousin Horace Vance',
    shortName: 'Cousin Horace',
    role: 'Pompous Presumptive Heir',
    aliases: ['cousin horace vance', 'cousin horace', 'horace vance', 'horace', 'cousin'],
    silhouetteColor: '#6E4932',
    accessory: 'tophat',
    portraitNote: 'Measuring the library bookshelves as if pricing the timber already.',
  },
  'mrs-finch': {
    id: 'mrs-finch',
    name: 'Mrs. Martha Finch',
    shortName: 'Mrs. Finch',
    role: 'Head Housekeeper',
    aliases: ['mrs. martha finch', 'mrs finch', 'mrs. finch', 'housekeeper', 'martha'],
    silhouetteColor: '#355843',
    accessory: 'keys',
    portraitNote: 'Crisp linen apron, chatelaine of household keys, and fierce loyalty to the late Earl.',
  },
  'miss-clara': {
    id: 'miss-clara',
    name: 'Miss Clara Finch',
    shortName: 'Miss Clara',
    role: 'Botanical Ward',
    aliases: ['miss clara finch', 'miss clara', 'clara finch', 'clara', 'ward'],
    silhouetteColor: '#3F7056',
    accessory: 'spectacles',
    portraitNote: 'Tending the Earl’s rare orchids with ink-stained fingers and quiet hope.',
  },
  'mr-hale': {
    id: 'mr-hale',
    name: 'Mr. Arthur Hale',
    shortName: 'Mr. Hale',
    role: 'Family Solicitor',
    aliases: ['mr. arthur hale', 'mr hale', 'mr. hale', 'arthur hale', 'hale', 'solicitor', 'lawyer'],
    silhouetteColor: '#2B4C7E',
    accessory: 'quill',
    portraitNote: 'Methodical, honest, and deeply fond of properly stamped documentary proof.',
  },

  // === Storyline 2 Cast ===
  'miss-eleanor': {
    id: 'miss-eleanor',
    name: 'Miss Eleanor Vance',
    shortName: 'Miss Eleanor',
    role: 'Accomplished Pianist',
    aliases: ['miss eleanor vance', 'miss eleanor', 'eleanor vance', 'eleanor'],
    silhouetteColor: '#35627A',
    accessory: 'fan',
    portraitNote: 'Playing wistful sonatas while concealing a bruised heart.',
  },
  'captain-sterling': {
    id: 'captain-sterling',
    name: 'Captain Julian Sterling',
    shortName: 'Capt. Sterling',
    role: 'Gallant Naval Officer',
    aliases: ['captain julian sterling', 'captain sterling', 'capt sterling', 'julian', 'sterling', 'captain'],
    silhouetteColor: '#243B55',
    accessory: 'epaulettes',
    portraitNote: 'Brave before a storm at sea, yet endearingly tongue-tied in matters of love.',
  },
  'lord-bellingham': {
    id: 'lord-bellingham',
    name: 'Lord Victor Bellingham',
    shortName: 'Lord Bellingham',
    role: 'Scheming Fortune-Hunter',
    aliases: ['lord victor bellingham', 'lord bellingham', 'bellingham', 'victor'],
    silhouetteColor: '#7D3244',
    accessory: 'tophat',
    portraitNote: 'Immaculate cravat, Parma-violet cologne, and a calculating smile.',
  },
  'monsieur-laurent': {
    id: 'monsieur-laurent',
    name: 'Monsieur Henri Laurent',
    shortName: 'M. Laurent',
    role: 'Ballroom String Maestro',
    aliases: ['monsieur henri laurent', 'monsieur laurent', 'laurent', 'maestro', 'musician'],
    silhouetteColor: '#8E622B',
    accessory: 'quill',
    portraitNote: 'Baton poised, longing for a truly romantic waltz score worthy of midsummer.',
  },

  // === Storyline 3 Cast ===
  'lady-camilla': {
    id: 'lady-camilla',
    name: 'Lady Camilla Thorne',
    shortName: 'Lady Camilla',
    role: 'Society Wit & Salon Hostess',
    aliases: ['lady camilla thorne', 'lady camilla', 'camilla thorne', 'camilla'],
    silhouetteColor: '#7A4B8A',
    accessory: 'fan',
    portraitNote: 'Laughing behind an ostrich-plume fan; knows half of London’s secrets.',
  },
  'mr-wilde': {
    id: 'mr-wilde',
    name: 'Mr. Peregrine Wilde',
    shortName: 'Mr. Wilde',
    role: 'Bohemian Poet',
    aliases: ['mr. peregrine wilde', 'mr wilde', 'mr. wilde', 'peregrine', 'wilde', 'poet'],
    silhouetteColor: '#2E6B53',
    accessory: 'quill',
    portraitNote: 'Velvet waistcoat, mischievous eyes, and suspiciously ink-smudged cuffs.',
  },
  'miss-penelope': {
    id: 'miss-penelope',
    name: 'Miss Penelope Pryce',
    shortName: 'Miss Penelope',
    role: 'Quiet Companion & Observer',
    aliases: ['miss penelope pryce', 'miss penelope', 'penelope pryce', 'penelope', 'pryce'],
    silhouetteColor: '#35627A',
    accessory: 'spectacles',
    portraitNote: 'Overlooked in every corner of the room—which means she hears everything.',
  },
  'postmaster-barnaby': {
    id: 'postmaster-barnaby',
    name: 'Postmaster Barnaby',
    shortName: 'Barnaby',
    role: 'Village Postmaster',
    aliases: ['postmaster barnaby', 'postmaster', 'barnaby'],
    silhouetteColor: '#8C5A32',
    accessory: 'spectacles',
    portraitNote: 'Keeper of every parcel, wax seal, and printing packet in Ashbourne.',
  },
  'colonel-graves': {
    id: 'colonel-graves',
    name: 'Colonel Reginald Graves',
    shortName: 'Col. Graves',
    role: 'Blustery Local Magistrate',
    aliases: ['colonel reginald graves', 'colonel graves', 'col graves', 'colonel', 'graves'],
    silhouetteColor: '#A63D40',
    accessory: 'epaulettes',
    portraitNote: 'Huffing over his whiskers after The Tatler mocked his after-dinner snores.',
  },
};
