import routesJson from './data/routes.json';
import type {
  PassengerVignette,
  RouteSighting,
  ScenicExpressDataset,
  ScenicRoute,
  ScenicRouteId,
} from './types';

export const SCENIC_DATA: ScenicExpressDataset =
  routesJson as unknown as ScenicExpressDataset;

export function getRouteById(id: ScenicRouteId): ScenicRoute {
  return SCENIC_DATA.routes.find((r) => r.id === id) ?? SCENIC_DATA.routes[0];
}

export function getTotalStopsCount(): number {
  return SCENIC_DATA.routes.reduce((sum, r) => sum + r.stops.length, 0);
}

export function getTotalSightingsCount(): number {
  return SCENIC_DATA.routes.reduce((sum, r) => sum + r.sightings.length, 0);
}

/**
 * Returns 2 passing sightings visible from the Observation Deck at the current stop,
 * gently prioritizing unspotted sightings on this route so players can collect all 8!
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

  const list: RouteSighting[] = [];
  if (unspotted.length > 0) {
    list.push(unspotted[stopIndex % unspotted.length]);
  } else {
    list.push(route.sightings[primaryIdx]);
  }

  const candidate2 = route.sightings[secondaryIdx];
  if (!list.some((s) => s.id === candidate2.id)) {
    list.push(candidate2);
  } else {
    const fallback = route.sightings.find((s) => !list.some((x) => x.id === s.id));
    if (fallback) list.push(fallback);
  }

  return list;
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
