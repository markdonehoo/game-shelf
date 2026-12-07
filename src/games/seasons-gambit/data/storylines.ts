import type {
  LetterOrClue,
  RoomId,
  StorylineId,
  StorylineMetadata,
} from '../types';

export interface StorylineSetup {
  meta: StorylineMetadata;
  initialRoomItems: Partial<Record<RoomId, string[]>>;
  initialNpcLocations: Record<string, RoomId>;
  openingLog: string[];
  starterLetter: LetterOrClue;
}

export const STORYLINES: Record<StorylineId, StorylineSetup> = {
  'lost-codicil': {
    meta: {
      id: 'lost-codicil',
      title: 'I. The Lost Codicil',
      subtitle: 'An Inheritance Mystery Before Sunday Dinner',
      durationLabel: '~12–15 min · Mystery & Persuasion',
      premise:
        'The late Earl promised his sunlit conservatory and dower trust to young botanist Miss Clara Finch—yet greedy Cousin Horace claims no signed codicil exists. Search the manor, outwit Horace, and present the truth to Dowager Lady Pemberton!',
      startingRoom: 'grand-foyer',
    },
    initialRoomItems: {
      'sunlit-conservatory': ['earl-spectacles'],
      'oak-library': ['botanical-folio'],
    },
    initialNpcLocations: {
      'lady-pemberton': 'drawing-room',
      'cousin-horace': 'oak-library',
      'mrs-finch': 'servants-corridor',
      'miss-clara': 'sunlit-conservatory',
      'mr-hale': 'village-post',
    },
    openingLog: [
      'Rain-washed sunlight gleams across the marble tiles of Ashbourne Hall. Tonight at Sunday dinner, Dowager Lady Pemberton must formally recognize the heir to the estate.',
      'Pompous Cousin Horace Vance has already installed himself in the Oak Library (`east`), boasting that he will tear down the Sunlit Conservatory for hunting kennels. Yet rumour whispers the Seventh Earl signed and hid a crimson-sealed codicil in his final week!',
      'Try typing natural commands like `go west`, `talk to Lady Pemberton`, `go east`, or `help` at any time.',
    ],
    starterLetter: {
      id: 'letter-clara-plea',
      title: 'A Hasty Note from Miss Clara Finch',
      kind: 'letter',
      source: 'Slipped into your glove upon arrival',
      body: '“Pray help me before dinner! My late guardian told me that ‘Truth blooms beneath the painted oak,’ and Mrs. Finch downstairs knows how fond he was of secret catches. I am tending his orchids in the Sunlit Conservatory if we may speak.”',
    },
  },

  'masquerade-match': {
    meta: {
      id: 'masquerade-match',
      title: 'II. The Masquerade Match',
      subtitle: 'Matchmaking, Forged Notes & Ballroom Intrigue',
      durationLabel: '~12–15 min · Romance & Sabotage',
      premise:
        'Shy pianist Miss Eleanor Vance and gallant Captain Julian Sterling are deeply in love—until a cruel forged note drives them apart on the night of the Midsummer Ball. Uncover Lord Bellingham’s violet-ink scheme and orchestrate their reunion!',
      startingRoom: 'drawing-room',
    },
    initialRoomItems: {
      'drawing-room': ['crumpled-note'],
      'oak-library': ['moonlight-waltz'],
    },
    initialNpcLocations: {
      'miss-eleanor': 'drawing-room',
      'captain-sterling': 'rose-garden',
      'lord-bellingham': 'grand-ballroom',
      'lady-pemberton': 'grand-ballroom',
      'monsieur-laurent': 'grand-ballroom',
    },
    openingLog: [
      'Candlelight flickers to life across Ashbourne Hall as carriages arrive for the Midsummer Ball. Yet here in the Morning Drawing Room, Miss Eleanor Vance sits pale beside the harpsichord, a crumpled violet-ink note trembling near her teacup.',
      'Out in the Rose Garden (`east` → `north` → `north`), Captain Julian Sterling paces alone, baffled by her sudden frostiness—while smug Lord Bellingham polishes his cuffs in the Grand Ballroom.',
      'Try `talk to Miss Eleanor`, `take crumpled note`, `read note`, or explore the Blue Writing Parlor (`west`)!',
    ],
    starterLetter: {
      id: 'letter-ball-programme',
      title: 'Midsummer Assembly Card',
      kind: 'clue',
      source: 'Dowager Lady Pemberton’s Supper Programme',
      body: '“The Grand Waltz shall commence as soon as Monsieur Laurent selects an evening score—and Lord Bellingham has boasted he will announce an engagement before the final chord!”',
    },
  },

  'whispered-scandal': {
    meta: {
      id: 'whispered-scandal',
      title: 'III. The Whispered Scandal',
      subtitle: 'Unmask (or Bargain With) a Society Pamphleteer',
      durationLabel: '~12–15 min · Eavesdropping & Wit',
      premise:
        'An anonymous broadsheet called The Ashbourne Tatler is spilling houseguests’ foibles—and your household is rumored to be featured next! Trace the nicked printing type and lavender stationery before the evening post departs.',
      startingRoom: 'grand-foyer',
    },
    initialRoomItems: {
      'grand-foyer': ['tatler-broadsheet'],
      'servants-corridor': ['lavender-sachet'],
    },
    initialNpcLocations: {
      'colonel-graves': 'grand-foyer',
      'lady-camilla': 'sunlit-conservatory',
      'mr-wilde': 'portrait-gallery',
      'miss-penelope': 'writing-parlor',
      'postmaster-barnaby': 'village-post',
    },
    openingLog: [
      'A scandalous hush hangs over the Grand Foyer! Beneath the crystal chandelier lies a fresh copy of *The Ashbourne Tatler*, signed only by “The Silver Starling,” while Colonel Graves fumes crimson beside the staircase.',
      'Unless someone uncovers the secret chronicler before the evening mail coach leaves Ashbourne Village (`south`), every family under this roof risks becoming London’s favorite punchline.',
      'Try `take broadsheet`, `examine broadsheet`, `flatter Colonel Graves`, or `eavesdrop` in the Sunlit Conservatory!',
    ],
    starterLetter: {
      id: 'rumor-starling',
      title: 'Whispered Foyer Gossip',
      kind: 'rumor',
      source: 'Overheard on the staircase',
      body: '“They say The Silver Starling prints right under our noses using a pocket hand-press—and someone was seen whispering by the Conservatory fountain ten minutes ago!”',
    },
  },
};

export const STORYLINE_LIST: StorylineMetadata[] = [
  STORYLINES['lost-codicil'].meta,
  STORYLINES['masquerade-match'].meta,
  STORYLINES['whispered-scandal'].meta,
];
