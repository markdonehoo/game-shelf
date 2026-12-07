export type ScenicRouteId =
  | 'new-england'
  | 'scottish-highlands'
  | 'pacific-coast';

export interface DiningMenuItem {
  id: string;
  name: string;
  note: string;
}

export interface RouteSighting {
  id: string;
  name: string;
  kind: 'wildlife' | 'landmark';
  spotNote: string;
}

export interface StationStop {
  id: string;
  code: string;
  name: string;
  mile: number;
  postcard: string;
}

export interface ScenicRoute {
  id: ScenicRouteId;
  name: string;
  shortName: string;
  region: string;
  tagline: string;
  ticketColor: string;
  ticketAccent: string;
  menu: DiningMenuItem[];
  sightings: RouteSighting[];
  stops: StationStop[];
}

export interface VignetteChoice {
  label: string;
  reply: string;
}

export interface PassengerVignette {
  id: string;
  routeId: ScenicRouteId;
  passenger: string;
  role: string;
  quote: string;
  choices: [VignetteChoice, VignetteChoice];
}

export interface PassengerFavor {
  id: string;
  routeId: ScenicRouteId;
  targetStopId: string;
  itemTitle: string;
  requestText: string;
  thankYouNote: string;
  sealTitle: string;
}

export interface GlidingWindowSighting {
  sighting: RouteSighting;
  /** Vertical lane percentage inside the window pane (22..72) */
  topPct: number;
  /** Progress window [startPct, endPct] within 0..100 ride progress */
  enterAt: number;
  exitAt: number;
}

export interface ScenicExpressDataset {
  routes: ScenicRoute[];
  vignettes: PassengerVignette[];
}

export interface ScenicExpressStorageState {
  activeRouteId: ScenicRouteId;
  stopIndexByRoute: Record<ScenicRouteId, number>;
  stampedStopIds: string[];
  spottedSightingIds: string[];
  seenVignetteIds: string[];
  /** Active passenger favor ID per route (if accepted in Dining Car) */
  activeFavorByRoute: Partial<Record<ScenicRouteId, string>>;
  /** Completed passenger favor IDs (unlocks Golden Pullman Seals) */
  completedFavorIds: string[];
}
