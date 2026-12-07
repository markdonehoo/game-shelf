import routesJson from './data/routes.json';
import type {
  GlidingWindowSighting,
  PassengerFavor,
  PassengerVignette,
  RouteSighting,
  ScenicExpressDataset,
  ScenicRoute,
  ScenicRouteId,
} from './types';

export const SCENIC_DATA: ScenicExpressDataset =
  routesJson as unknown as ScenicExpressDataset;

/**
 * 9 Cross-Station Passenger Favors (3 per scenic line).
 * Accepting a favor in the Dining Car and fulfilling it at the requested depot
 * awards a Golden Pullman Seal on that station's souvenir ticket!
 */
export const PASSENGER_FAVORS: PassengerFavor[] = [
  // New England Autumn Line
  {
    id: 'favor-ne-woodstock',
    routeId: 'new-england',
    targetStopId: 'ne-03',
    itemTitle: 'Cedar-Scented Maple Postcard',
    requestText:
      'If you step off at Woodstock Covered Bridge, would you pick up a maple-wood postcard stamp from the depot kiosk for my niece?',
    thankYouNote:
      'The stationmaster presses a fragrant maple-leaf wax seal onto your pass and hands over a crisp Golden Pullman Seal!',
    sealTitle: 'Covered Bridge Courier',
  },
  {
    id: 'favor-ne-camden',
    routeId: 'new-england',
    targetStopId: 'ne-07',
    itemTitle: 'Schooner-Dock Wild Blueberry Jam',
    requestText:
      'When the train reaches Camden Harbor, could you grab a tiny ribboned jar of Maine wild blueberry jam by the schooner wharf?',
    thankYouNote:
      'Packed safely in warm butcher paper! In gratitude, the harbor conductor awards you a gleaming Penobscot Clipper Seal.',
    sealTitle: 'Penobscot Clipper Pass',
  },
  {
    id: 'favor-ne-portland',
    routeId: 'new-england',
    targetStopId: 'ne-08',
    itemTitle: "Lighthouse Keeper's Tide Almanac",
    requestText:
      'I promised an old captain friend I would fetch the annual brass-bound Tide Almanac sold at Portland Head Light!',
    thankYouNote:
      'The lighthouse docent signs the almanac cover and stamps your ticket album with the golden Atlantic Beacon Medallion!',
    sealTitle: 'Atlantic Beacon Medallion',
  },

  // Scottish Highlands Express
  {
    id: 'favor-sh-aviemore',
    routeId: 'scottish-highlands',
    targetStopId: 'sh-05',
    itemTitle: 'Comb of Purple Heather Honey',
    requestText:
      'If your journey pauses at Aviemore Moor, a shepherd sells small jars of dark purple-heather honey right beside the platform!',
    thankYouNote:
      'Rich, floral, and warm as amber! You earn the Cairngorm Honey Crest in gold foil on your Highland ticket.',
    sealTitle: 'Cairngorm Honey Crest',
  },
  {
    id: 'favor-sh-glenfinnan',
    routeId: 'scottish-highlands',
    targetStopId: 'sh-07',
    itemTitle: '21-Arch Copperplate Etching',
    requestText:
      'When we curve across Glenfinnan Viaduct, ask the tiny museum booth for their postcard etching of all twenty-one stone arches!',
    thankYouNote:
      'Wrapped in heather twine! The viaduct guard embosses your ticket with the Golden Glenfinnan Royal Crest.',
    sealTitle: 'Glenfinnan Royal Crest',
  },
  {
    id: 'favor-sh-mallaig',
    routeId: 'scottish-highlands',
    targetStopId: 'sh-09',
    itemTitle: 'Tartan Tin of Sea-Salt Shortbread',
    requestText:
      'At the end of the West Highland tracks in Mallaig Harbour, could you pick up a warm tartan tin of Isle-of-Skye sea-salt shortbread?',
    thankYouNote:
      'Still warm from the harbour bakery oven! You receive the prestigious Sound of Skye Golden Pullman Emblem.',
    sealTitle: 'Sound of Skye Emblem',
  },

  // Pacific Coast Starlight
  {
    id: 'favor-pc-capistrano',
    routeId: 'pacific-coast',
    targetStopId: 'pc-02',
    itemTitle: 'Courtyard Seville Orange Marmalade',
    requestText:
      'If you pass through San Juan Capistrano, the adobe platform stand sells sun-bright marmalade made from courtyard oranges!',
    thankYouNote:
      'Bright as California sunshine! Your ticket earns the embossed Bell-Tower Sun Seal.',
    sealTitle: 'Bell-Tower Sun Seal',
  },
  {
    id: 'favor-pc-monterey',
    routeId: 'pacific-coast',
    targetStopId: 'pc-06',
    itemTitle: 'Carved Cedar Sea-Otter Charm',
    requestText:
      'When we glide beside Monterey Bay Cove, could you pick up a pocket driftwood sea-otter charm from the coastal naturalist booth?',
    thankYouNote:
      'Holding a tiny polished abalone shell in its paws! You unlock the Golden Kelp Cove Medallion.',
    sealTitle: 'Kelp Cove Medallion',
  },
  {
    id: 'favor-pc-sf',
    routeId: 'pacific-coast',
    targetStopId: 'pc-08',
    itemTitle: 'Ferry-Dock Sourdough Recipe Tin',
    requestText:
      'Once we reach San Francisco Bay Shore, would you pick up a heritage sourdough recipe card & baker’s stamp at the depot counter?',
    thankYouNote:
      'Complete with a 1920s Pullman dining-car baking note! Your collection shines with the Golden Gate Pullman Pass.',
    sealTitle: 'Golden Gate Pullman Pass',
  },
];

export function getRouteById(id: ScenicRouteId): ScenicRoute {
  return SCENIC_DATA.routes.find((r) => r.id === id) ?? SCENIC_DATA.routes[0];
}

export function getTotalStopsCount(): number {
  return SCENIC_DATA.routes.reduce((sum, r) => sum + r.stops.length, 0);
}

export function getTotalSightingsCount(): number {
  return SCENIC_DATA.routes.reduce((sum, r) => sum + r.sightings.length, 0);
}

export function getTotalFavorsCount(): number {
  return PASSENGER_FAVORS.length;
}

export function getFavorById(id: string | undefined): PassengerFavor | null {
  if (!id) return null;
  return PASSENGER_FAVORS.find((f) => f.id === id) ?? null;
}

export function getFavorsForRoute(routeId: ScenicRouteId): PassengerFavor[] {
  return PASSENGER_FAVORS.filter((f) => f.routeId === routeId);
}

export function getCompletedFavorForStop(
  stopId: string,
  completedFavorIds: readonly string[]
): PassengerFavor | null {
  return (
    PASSENGER_FAVORS.find(
      (f) => f.targetStopId === stopId && completedFavorIds.includes(f.id)
    ) ?? null
  );
}

/**
 * Picks an available Passenger Favor to offer in the Dining Car on this route
 * if the player doesn't already hold an active favor on this route.
 */
export function pickAvailableFavorForRoute(
  routeId: ScenicRouteId,
  currentStopId: string,
  activeFavorId: string | undefined,
  completedFavorIds: readonly string[]
): PassengerFavor | null {
  if (activeFavorId) return null;
  const completedSet = new Set(completedFavorIds);
  const available = PASSENGER_FAVORS.filter(
    (f) => f.routeId === routeId && !completedSet.has(f.id)
  );
  if (available.length === 0) return null;
  // Prefer a target station different from the station we are currently parked at so it feels like a journey!
  const ahead = available.filter((f) => f.targetStopId !== currentStopId);
  return ahead.length > 0 ? ahead[0] : available[0];
}

/**
 * Returns 2–3 passing sightings rumored along this stretch of the route,
 * gently prioritizing unspotted sightings so players can discover all 8.
 */
export function getPassingSightings(
  route: ScenicRoute,
  stopIndex: number,
  spottedIds: readonly string[]
): RouteSighting[] {
  const spottedSet = new Set(spottedIds);
  const unspotted = route.sightings.filter((s) => !spottedSet.has(s.id));

  const primaryIdx = stopIndex % route.sightings.length;
  const secondaryIdx = (stopIndex * 3 + 2) % route.sightings.length;
  const tertiaryIdx = (stopIndex * 5 + 4) % route.sightings.length;

  const list: RouteSighting[] = [];
  if (unspotted.length > 0) {
    list.push(unspotted[stopIndex % unspotted.length]);
  } else {
    list.push(route.sightings[primaryIdx]);
  }

  for (const cand of [
    route.sightings[secondaryIdx],
    unspotted[(stopIndex + 1) % Math.max(1, unspotted.length)],
    route.sightings[tertiaryIdx],
  ]) {
    if (cand && !list.some((s) => s.id === cand.id) && list.length < 3) {
      list.push(cand);
    }
  }

  for (const fallback of route.sightings) {
    if (list.length >= 3) break;
    if (!list.some((s) => s.id === fallback.id)) {
      list.push(fallback);
    }
  }

  return list;
}

/**
 * Schedules 3 passing wildlife/landmarks to glide across the parallax train window
 * during a 10-second scenic ride (rideProgress 0..100).
 */
export function buildGlidingSightingsForRide(
  route: ScenicRoute,
  stopIndex: number,
  spottedIds: readonly string[]
): GlidingWindowSighting[] {
  const picks = getPassingSightings(route, stopIndex, spottedIds);

  // Assign natural vertical heights (e.g., eagles high in sky, landmarks mid-horizon, critters trackside)
  const windows: Array<{ enterAt: number; exitAt: number; defaultTop: number }> = [
    { enterAt: 4, exitAt: 52, defaultTop: 58 },
    { enterAt: 26, exitAt: 76, defaultTop: 34 },
    { enterAt: 50, exitAt: 97, defaultTop: 64 },
  ];

  return picks.map((sighting, i) => {
    const slot = windows[i % windows.length];
    const lowerName = sighting.name.toLowerCase();
    const isSky =
      lowerName.includes('eagle') ||
      lowerName.includes('pelican') ||
      lowerName.includes('steeple') ||
      lowerName.includes('spires') ||
      lowerName.includes('butterfly');
    const isHorizon =
      sighting.kind === 'landmark' || lowerName.includes('whale') || lowerName.includes('stag');

    const topPct = isSky ? 24 : isHorizon ? 44 : slot.defaultTop;

    return {
      sighting,
      topPct,
      enterAt: slot.enterAt,
      exitAt: slot.exitAt,
    };
  });
}

/**
 * Picks a fellow Dining Car passenger vignette for this route,
 * preferring unseen encounters first before cycling warmly.
 */
export function pickNextVignette(
  routeId: ScenicRouteId,
  seenIds: readonly string[],
  excludeCurrentId?: string
): PassengerVignette {
  const routePool = SCENIC_DATA.vignettes.filter((v) => v.routeId === routeId);
  const seenSet = new Set(seenIds);
  const unseen = routePool.filter(
    (v) => !seenSet.has(v.id) && v.id !== excludeCurrentId
  );

  const pool =
    unseen.length > 0
      ? unseen
      : routePool.filter((v) => v.id !== excludeCurrentId);
  const effective = pool.length > 0 ? pool : routePool;
  return effective[Math.floor(Math.random() * effective.length)];
}
