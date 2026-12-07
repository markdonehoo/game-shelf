import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Binoculars,
  Camera,
  CheckCircle2,
  Coffee,
  Compass,
  Gift,
  MapPin,
  MessageCircle,
  Sparkles,
  Stamp,
  Ticket,
  TrainFront,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  buildGlidingSightingsForRide,
  getCompletedFavorForStop,
  getFavorById,
  getPassingSightings,
  getRouteById,
  getTotalFavorsCount,
  getTotalSightingsCount,
  getTotalStopsCount,
  pickAvailableFavorForRoute,
  pickNextVignette,
  SCENIC_DATA,
} from './engine';
import {
  loadScenicExpressState,
  saveScenicExpressState,
} from './storage';
import type {
  DiningMenuItem,
  GlidingWindowSighting,
  PassengerFavor,
  PassengerVignette,
  RouteSighting,
  ScenicExpressStorageState,
  ScenicRouteId,
} from './types';
import { TrainWindowSvg } from './components/TrainWindowSvg';
import { VintageTicketSvg } from './components/VintageTicketSvg';
import { TicketAlbumPanel } from './components/TicketAlbumPanel';

type CarTab = 'station' | 'observation' | 'dining' | 'album';

const RIDE_DURATION_MS = 10_000;

interface ActiveRideState {
  mode: 'next-stop' | 'lookout';
  targetStopIndex: number;
  label: string;
  glidingSightings: GlidingWindowSighting[];
}

export function ScenicExpressGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<ScenicExpressStorageState>(() =>
    loadScenicExpressState()
  );
  const [tab, setTab] = useState<CarTab>('station');

  // Interactive 10-second Scenic Ride state
  const [activeRide, setActiveRide] = useState<ActiveRideState | null>(null);
  const [rideProgress, setRideProgress] = useState(0);
  const [lastSnappedName, setLastSnappedName] = useState<string | null>(null);
  const [trackHint, setTrackHint] = useState<string | null>(null);
  const [favorToast, setFavorToast] = useState<string | null>(null);

  // Dining Car state
  const [orderedSnack, setOrderedSnack] = useState<DiningMenuItem | null>(null);
  const [activeVignette, setActiveVignette] =
    useState<PassengerVignette | null>(null);
  const [chosenReply, setChosenReply] = useState<string | null>(null);
  const [offeredFavor, setOfferedFavor] = useState<PassengerFavor | null>(null);

  const rideRafRef = useRef<number | null>(null);
  const snapToastTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveScenicExpressState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (rideRafRef.current) window.cancelAnimationFrame(rideRafRef.current);
      if (snapToastTimerRef.current)
        window.clearTimeout(snapToastTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const route = useMemo(
    () => getRouteById(store.activeRouteId),
    [store.activeRouteId]
  );

  const stopIndex = Math.min(
    route.stops.length - 1,
    Math.max(0, store.stopIndexByRoute[route.id] ?? 0)
  );
  const currentStop = route.stops[stopIndex];

  const activeFavor = useMemo(
    () => getFavorById(store.activeFavorByRoute[route.id]),
    [route.id, store.activeFavorByRoute]
  );

  const activeFavorStop = useMemo(
    () =>
      activeFavor
        ? route.stops.find((s) => s.id === activeFavor.targetStopId) ?? null
        : null,
    [activeFavor, route.stops]
  );

  const passingSightings = useMemo(
    () => getPassingSightings(route, stopIndex, store.spottedSightingIds),
    [route, stopIndex, store.spottedSightingIds]
  );

  const finishRide = useCallback(
    (ride: ActiveRideState) => {
      if (rideRafRef.current) {
        window.cancelAnimationFrame(rideRafRef.current);
        rideRafRef.current = null;
      }
      if (ride.mode === 'next-stop') {
        setStore((prev) => ({
          ...prev,
          stopIndexByRoute: {
            ...prev.stopIndexByRoute,
            [route.id]: ride.targetStopIndex,
          },
        }));
      }
      setActiveRide(null);
      setRideProgress(0);
    },
    [route.id]
  );

  const startScenicRide = useCallback(
    (mode: 'next-stop' | 'lookout') => {
      if (rideRafRef.current) {
        window.cancelAnimationFrame(rideRafRef.current);
        rideRafRef.current = null;
      }

      const nextIdx =
        mode === 'next-stop'
          ? (stopIndex + 1) % route.stops.length
          : stopIndex;
      const destStop = route.stops[nextIdx];
      const sightings = buildGlidingSightingsForRide(
        route,
        mode === 'next-stop' ? nextIdx : stopIndex,
        store.spottedSightingIds
      );

      const rideObj: ActiveRideState = {
        mode,
        targetStopIndex: nextIdx,
        label:
          mode === 'next-stop'
            ? `En route to ${destStop.name}`
            : `Lookout Glide near ${currentStop.name}`,
        glidingSightings: sightings,
      };

      setActiveRide(rideObj);
      setRideProgress(0);
      setTrackHint(null);
      if (mode === 'next-stop') {
        setFavorToast(null);
        setOrderedSnack(null);
        setActiveVignette(null);
        setChosenReply(null);
        setOfferedFavor(null);
      }

      const startedAt = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startedAt;
        const pct = Math.min(100, (elapsed / RIDE_DURATION_MS) * 100);
        setRideProgress(pct);
        if (pct < 100) {
          rideRafRef.current = window.requestAnimationFrame(tick);
        } else {
          finishRide(rideObj);
        }
      };
      rideRafRef.current = window.requestAnimationFrame(tick);
    },
    [
      currentStop.name,
      finishRide,
      route,
      stopIndex,
      store.spottedSightingIds,
    ]
  );

  const handleSwitchRoute = useCallback(
    (nextRouteId: ScenicRouteId) => {
      if (rideRafRef.current) {
        window.cancelAnimationFrame(rideRafRef.current);
        rideRafRef.current = null;
      }
      setActiveRide(null);
      setRideProgress(0);
      setFavorToast(null);
      setTrackHint(null);
      setStore((prev) => ({ ...prev, activeRouteId: nextRouteId }));
      setOrderedSnack(null);
      setActiveVignette(null);
      setChosenReply(null);
      setOfferedFavor(null);
      if (tab === 'album') setTab('station');
    },
    [tab]
  );

  const handleJumpToStop = useCallback(
    (idx: number) => {
      if (activeRide) return;
      const target = route.stops[idx];
      if (!target || idx === stopIndex) return;

      const isStamped = store.stampedStopIds.includes(target.id);
      if (!isStamped) {
        setTrackHint(
          `Chug down the line to visit & stamp ${target.name} first—stamped depots unlock instant Express Jumps!`
        );
        if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = window.setTimeout(() => {
          setTrackHint(null);
        }, 4000);
        return;
      }

      setTrackHint(null);
      setFavorToast(null);
      setStore((prev) => ({
        ...prev,
        stopIndexByRoute: {
          ...prev.stopIndexByRoute,
          [route.id]: idx,
        },
      }));
      setOrderedSnack(null);
      setActiveVignette(null);
      setChosenReply(null);
      setOfferedFavor(null);
    },
    [activeRide, route.id, route.stops, stopIndex, store.stampedStopIds]
  );

  const handleStampTicket = useCallback(() => {
    setStore((prev) => {
      if (prev.stampedStopIds.includes(currentStop.id)) return prev;
      return {
        ...prev,
        stampedStopIds: [...prev.stampedStopIds, currentStop.id],
      };
    });
  }, [currentStop.id]);

  const handleSpotSighting = useCallback((sighting: RouteSighting) => {
    setLastSnappedName(sighting.name);
    if (snapToastTimerRef.current)
      window.clearTimeout(snapToastTimerRef.current);
    snapToastTimerRef.current = window.setTimeout(() => {
      setLastSnappedName(null);
    }, 2400);

    setStore((prev) => {
      if (prev.spottedSightingIds.includes(sighting.id)) return prev;
      return {
        ...prev,
        spottedSightingIds: [...prev.spottedSightingIds, sighting.id],
      };
    });
  }, []);

  const handleOrderTreat = useCallback(
    (item: DiningMenuItem) => {
      setOrderedSnack(item);
      setChosenReply(null);
      setOfferedFavor(null);
      const vig = pickNextVignette(
        route.id,
        store.seenVignetteIds,
        activeVignette?.id
      );
      setActiveVignette(vig);
    },
    [activeVignette?.id, route.id, store.seenVignetteIds]
  );

  const handleChooseVignetteOption = useCallback(
    (reply: string) => {
      if (!activeVignette) return;
      setChosenReply(reply);
      const candidateFavor = pickAvailableFavorForRoute(
        route.id,
        currentStop.id,
        store.activeFavorByRoute[route.id],
        store.completedFavorIds
      );
      setOfferedFavor(candidateFavor);

      setStore((prev) => ({
        ...prev,
        seenVignetteIds: prev.seenVignetteIds.includes(activeVignette.id)
          ? prev.seenVignetteIds
          : [...prev.seenVignetteIds, activeVignette.id],
      }));
    },
    [
      activeVignette,
      currentStop.id,
      route.id,
      store.activeFavorByRoute,
      store.completedFavorIds,
    ]
  );

  const handleAcceptFavor = useCallback(
    (favor: PassengerFavor) => {
      setStore((prev) => ({
        ...prev,
        activeFavorByRoute: {
          ...prev.activeFavorByRoute,
          [route.id]: favor.id,
        },
      }));
      setOfferedFavor(null);
    },
    [route.id]
  );

  const handleFulfillFavorAtDepot = useCallback(() => {
    if (!activeFavor || activeFavor.targetStopId !== currentStop.id) return;
    setFavorToast(activeFavor.thankYouNote);
    setStore((prev) => {
      const nextStamped = prev.stampedStopIds.includes(currentStop.id)
        ? prev.stampedStopIds
        : [...prev.stampedStopIds, currentStop.id];
      const nextCompleted = prev.completedFavorIds.includes(activeFavor.id)
        ? prev.completedFavorIds
        : [...prev.completedFavorIds, activeFavor.id];
      const nextActiveByRoute = { ...prev.activeFavorByRoute };
      delete nextActiveByRoute[route.id];

      return {
        ...prev,
        stampedStopIds: nextStamped,
        completedFavorIds: nextCompleted,
        activeFavorByRoute: nextActiveByRoute,
      };
    });
  }, [activeFavor, currentStop.id, route.id]);

  const isTicketStamped = store.stampedStopIds.includes(currentStop.id);
  const completedStopFavor = getCompletedFavorForStop(
    currentStop.id,
    store.completedFavorIds
  );
  const canFulfillFavorHere =
    activeFavor !== null && activeFavor.targetStopId === currentStop.id;
  const isFinalStop = stopIndex === route.stops.length - 1;

  const totalCollected =
    store.stampedStopIds.length +
    store.spottedSightingIds.length +
    store.completedFavorIds.length;
  const totalCollectibles =
    getTotalStopsCount() + getTotalSightingsCount() + getTotalFavorsCount();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-sm font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Shelf</span>
          </button>

          <div>
            <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
              The Scenic Express
            </h2>
            <p className="text-xs text-ink-muted">
              {route.name} · {route.region}
            </p>
          </div>
        </div>

        {/* Route Selector Pills */}
        <div
          role="tablist"
          aria-label="Scenic train routes"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-oak bg-card p-1 shadow-2xs"
        >
          {SCENIC_DATA.routes.map((r) => {
            const active = r.id === route.id;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchRoute(r.id)}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-cobalt text-white shadow-2xs'
                    : 'text-ink-muted hover:bg-linen hover:text-ink'
                }`}
              >
                {r.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Parallax SVG Train Window with Live Wildlife Spotting */}
      <TrainWindowSvg
        routeId={route.id}
        stationName={currentStop.name}
        mile={currentStop.mile}
        chugging={Boolean(activeRide)}
        isRiding={Boolean(activeRide)}
        rideLabel={activeRide?.label}
        rideProgress={rideProgress}
        glidingSightings={activeRide?.glidingSightings ?? []}
        spottedSightingIds={store.spottedSightingIds}
        onSpotSighting={handleSpotSighting}
        onSkipRide={activeRide ? () => finishRide(activeRide) : undefined}
        lastSnappedName={lastSnappedName}
        className="mb-4"
      />

      {/* Station Track Progress Bar + Big "Chug to Next Stop" Button */}
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-oak bg-card px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-ink-muted">
              <span>
                Stop {stopIndex + 1} of {route.stops.length}:{' '}
                <strong className="text-ink">{currentStop.name}</strong>
              </span>
              <span>Mile {currentStop.mile}</span>
            </div>

            {/* Clickable Station Dots Along the Line */}
            <div className="flex items-center gap-1.5">
              {route.stops.map((st, idx) => {
                const isHere = idx === stopIndex;
                const stamped = store.stampedStopIds.includes(st.id);
                const isFavorTarget = activeFavor?.targetStopId === st.id;
                const hasGoldSeal = Boolean(
                  getCompletedFavorForStop(st.id, store.completedFavorIds)
                );

                return (
                  <button
                    key={st.id}
                    type="button"
                    title={`${st.name} (Mile ${st.mile})${
                      isFavorTarget
                        ? ' · Passenger Favor Destination!'
                        : stamped
                          ? ' · Stamped (Tap for Express Jump)'
                          : ' · Unvisited'
                    }`}
                    onClick={() => handleJumpToStop(idx)}
                    className={`h-3 flex-1 rounded-full transition-all ${
                      isHere
                        ? 'bg-cobalt ring-2 ring-amber-glow scale-y-125'
                        : isFavorTarget
                          ? 'bg-amber-honey ring-2 ring-amber-honey/45 animate-pulse'
                          : hasGoldSeal
                            ? 'bg-amber-honey/85 hover:bg-amber-honey'
                            : stamped
                              ? 'bg-emerald/75 hover:bg-emerald'
                              : 'bg-linen-deep hover:bg-oak-strong'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {activeRide ? (
            <button
              type="button"
              onClick={() => finishRide(activeRide)}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl border border-cobalt bg-cobalt-soft px-5 py-2.5 text-sm font-bold text-cobalt shadow-2xs transition hover:bg-cobalt hover:text-white active:scale-[0.98]"
            >
              <TrainFront className="h-4 w-4" />
              <span>Arrive at Depot ({Math.round(rideProgress)}%)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startScenicRide('next-stop')}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl bg-cobalt px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-cobalt-hover active:scale-[0.98]"
            >
              <TrainFront className="h-4 w-4" />
              <span>
                {isFinalStop ? 'Return to First Depot' : 'Chug to Next Stop'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Gentle Track Hint */}
        {trackHint && (
          <p className="rounded-xl border border-oak bg-linen/70 px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {trackHint}
          </p>
        )}

        {/* Pinned Active Passenger Favor Banner */}
        {activeFavor && activeFavorStop && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-honey/55 bg-amber-soft/75 px-3.5 py-2 text-xs">
            <div className="flex items-center gap-2 text-ink">
              <Gift className="h-4 w-4 shrink-0 text-amber-honey" />
              <span>
                <strong>Traveler&apos;s Favor:</strong> Pick up{' '}
                <em>{activeFavor.itemTitle}</em> at{' '}
                <strong>{activeFavorStop.name}</strong> (Mile{' '}
                {activeFavorStop.mile})
              </span>
            </div>
            {canFulfillFavorHere ? (
              <span className="rounded-full bg-emerald px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                You&apos;re here! Check Station Stop
              </span>
            ) : (
              <span className="font-bold text-ink-muted">
                Reward: Golden Pullman Seal
              </span>
            )}
          </div>
        )}
      </div>

      {/* 4 Train Car / Album Tabs */}
      <div
        role="tablist"
        aria-label="Train cars and album"
        className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-oak bg-card p-1.5 shadow-2xs sm:grid-cols-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'station'}
          onClick={() => setTab('station')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'station'
              ? 'bg-cobalt text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <MapPin className="h-4 w-4 shrink-0" />
          <span>Station Stop</span>
          {canFulfillFavorHere && (
            <span className="ml-0.5 h-2 w-2 rounded-full bg-amber-glow" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'observation'}
          onClick={() => setTab('observation')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'observation'
              ? 'bg-cobalt text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <Binoculars className="h-4 w-4 shrink-0" />
          <span>Observation Deck</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dining'}
          onClick={() => setTab('dining')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'dining'
              ? 'bg-cobalt text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <Coffee className="h-4 w-4 shrink-0" />
          <span>Dining Car</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'album'}
          onClick={() => setTab('album')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            tab === 'album'
              ? 'bg-cobalt text-white shadow-2xs'
              : 'text-ink-muted hover:bg-linen hover:text-ink'
          }`}
        >
          <Ticket className="h-4 w-4 shrink-0" />
          <span>
            Album ({totalCollected}/{totalCollectibles})
          </span>
        </button>
      </div>

      {/* TAB 1: STATION STOP */}
      {tab === 'station' && (
        <section className="animate-fade-up grid grid-cols-1 items-center gap-6 rounded-3xl border border-oak bg-card p-6 shadow-xs md:grid-cols-[1fr_auto]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cobalt">
              <MapPin className="h-3.5 w-3.5" />
              Depot Postcard · Stop {stopIndex + 1} of {route.stops.length}
            </div>
            <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
              {currentStop.name}
            </h3>
            <p className="mt-2.5 font-serif text-base leading-relaxed text-ink-muted">
              {currentStop.postcard}
            </p>

            {/* Passenger Favor Fulfillment Card at Target Station */}
            {canFulfillFavorHere && activeFavor && (
              <div className="mt-4 rounded-2xl border-2 border-amber-honey bg-amber-soft/85 p-4 shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink">
                  <Gift className="h-4 w-4 text-amber-honey" />
                  <span>Passenger Favor Destination!</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-ink">
                  Pick up <strong>{activeFavor.itemTitle}</strong> at the
                  platform kiosk to earn the{' '}
                  <strong>{activeFavor.sealTitle}</strong> Golden Pullman Seal.
                </p>
                <button
                  type="button"
                  onClick={handleFulfillFavorAtDepot}
                  className="mt-3 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-honey px-5 py-2 text-xs font-extrabold text-ink shadow-2xs transition hover:brightness-105 active:scale-[0.98]"
                >
                  <Award className="h-4 w-4" />
                  <span>Pick Up Souvenir &amp; Claim Golden Seal</span>
                </button>
              </div>
            )}

            {/* Celebratory Favor Completion Note */}
            {favorToast && (
              <div className="mt-4 animate-gentle-pop rounded-2xl border border-amber-honey bg-amber-soft/75 px-4 py-3 text-xs font-semibold leading-relaxed text-ink">
                ★ {favorToast}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {isTicketStamped ? (
                <span className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-emerald/35 bg-emerald-soft px-5 py-2.5 text-sm font-bold text-emerald">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {completedStopFavor
                      ? `Golden Seal: ${completedStopFavor.sealTitle}`
                      : 'Souvenir Ticket Stamped!'}
                  </span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleStampTicket}
                  disabled={Boolean(activeRide)}
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-crimson px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-crimson-hover active:scale-[0.97] disabled:opacity-50"
                >
                  <Stamp className="h-4 w-4" />
                  <span>Stamp Souvenir Ticket</span>
                </button>
              )}
            </div>
          </div>

          <div
            className={`flex justify-center ${
              isTicketStamped ? 'animate-gentle-pop' : ''
            }`}
          >
            <VintageTicketSvg
              route={route}
              stop={currentStop}
              stamped={isTicketStamped}
              goldenSealTitle={completedStopFavor?.sealTitle ?? null}
              className="w-68 sm:w-72"
            />
          </div>
        </section>
      )}

      {/* TAB 2: OBSERVATION DECK (Spotter's Guide & Lookout Glide) */}
      {tab === 'observation' && (
        <section className="animate-fade-up rounded-3xl border border-oak bg-card p-6 shadow-xs">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl font-bold text-ink">
                Observation Deck &amp; Spotter&apos;s Guide
              </h3>
              <p className="text-sm text-ink-muted">
                Wildlife and landmarks glide past the{' '}
                <strong>Pullman window above</strong> while riding! Tap them
                directly in the moving scenery to snap a Travelogue stamp.
              </p>
            </div>

            {!activeRide && (
              <button
                type="button"
                onClick={() => startScenicRide('lookout')}
                className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-2xl bg-cobalt px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-cobalt-hover active:scale-[0.98]"
              >
                <Camera className="h-4 w-4" />
                <span>Start 10s Scenic Lookout Glide</span>
              </button>
            )}
          </div>

          <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
            <Compass className="h-3.5 w-3.5 text-cobalt" />
            <span>Sights Rumored Near {currentStop.name}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {passingSightings.map((sighting) => {
              const spotted = store.spottedSightingIds.includes(sighting.id);
              return (
                <article
                  key={sighting.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                    spotted
                      ? 'border-emerald/35 bg-emerald-soft/45'
                      : 'border-oak bg-card-warm/80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-oak bg-card px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                        {sighting.kind}
                      </span>
                      {spotted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Logged
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-amber-honey">
                          Unspotted
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 font-serif text-base font-bold text-ink">
                      {sighting.name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {sighting.spotNote}
                    </p>
                  </div>

                  {!spotted && (
                    <p className="mt-3 rounded-xl border border-dashed border-oak bg-linen/70 px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft">
                      Watch the window during a Scenic Glide or when chugging to
                      the next stop!
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: DINING CAR */}
      {tab === 'dining' && (
        <section className="animate-fade-up rounded-3xl border border-oak bg-card p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="font-serif text-2xl font-bold text-ink">
              The Dining Car
            </h3>
            <p className="text-sm text-ink-muted">
              Order a complimentary regional treat and chat with fellow
              travelers—some may ask a cozy favor at a depot down the line!
            </p>
          </div>

          {/* Regional Menu Strip */}
          <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {route.menu.map((item) => {
              const selected = orderedSnack?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOrderTreat(item)}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                    selected
                      ? 'border-cobalt bg-cobalt-soft ring-2 ring-cobalt/25'
                      : 'border-oak bg-card-warm/70 hover:border-cobalt/45 hover:bg-card-warm'
                  }`}
                >
                  <div>
                    <div className="font-serif text-base font-bold text-ink">
                      {item.name}
                    </div>
                    <div className="text-xs text-ink-muted">{item.note}</div>
                  </div>
                  <Coffee className="h-5 w-5 shrink-0 text-cobalt" />
                </button>
              );
            })}
          </div>

          {/* Active Passenger Vignette */}
          {activeVignette && orderedSnack ? (
            <div className="animate-gentle-pop rounded-2xl border border-cobalt/25 bg-linen/65 p-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-cobalt" />
                  <span className="font-serif text-lg font-bold text-ink">
                    {activeVignette.passenger}
                  </span>
                  <span className="text-xs font-semibold text-ink-soft">
                    · {activeVignette.role}
                  </span>
                </div>
                <span className="rounded-full bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">
                  Enjoying {orderedSnack.name}
                </span>
              </div>

              <p className="rounded-2xl border border-oak bg-card px-4 py-3 font-serif text-base leading-relaxed text-ink">
                “{activeVignette.quote}”
              </p>

              {chosenReply ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl border border-emerald/30 bg-emerald-soft/65 px-4 py-3 font-serif text-sm leading-relaxed text-ink">
                    {chosenReply}
                  </div>

                  {/* Passenger Favor Offer Card */}
                  {offeredFavor && (
                    <div className="animate-gentle-pop rounded-2xl border-2 border-amber-honey/80 bg-amber-soft/80 p-4">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink">
                        <Gift className="h-4 w-4 text-amber-honey" />
                        <span>
                          A Small Traveler&apos;s Favor ·{' '}
                          {offeredFavor.itemTitle}
                        </span>
                      </div>
                      <p className="mt-1.5 font-serif text-sm leading-relaxed text-ink">
                        “{offeredFavor.requestText}”
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink-muted">
                          Reward: ★ {offeredFavor.sealTitle} (Golden Pullman
                          Seal)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAcceptFavor(offeredFavor)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-honey px-4 py-2 text-xs font-extrabold text-ink shadow-2xs transition hover:brightness-105 active:scale-[0.98]"
                        >
                          <Award className="h-4 w-4" />
                          <span>Accept Traveler&apos;s Favor</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleOrderTreat(orderedSnack)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-cobalt px-4 py-2 text-xs font-bold text-white transition hover:bg-cobalt-hover"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Chat with Another Passenger</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {activeVignette.choices.map((ch, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChooseVignetteOption(ch.reply)}
                      className="min-h-[50px] rounded-xl border border-oak-strong/80 bg-card px-4 py-2.5 text-left text-sm font-bold text-ink shadow-2xs transition hover:border-cobalt hover:bg-cobalt-soft/50 active:scale-[0.98]"
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-oak-strong bg-linen/45 px-4 py-6 text-center text-sm text-ink-muted">
              Tap any warm drink or snack above to take a booth seat and meet a
              fellow traveler!
            </div>
          )}
        </section>
      )}

      {/* TAB 4: TICKET & SIGHTINGS ALBUM */}
      {tab === 'album' && (
        <TicketAlbumPanel
          stampedStopIds={store.stampedStopIds}
          spottedSightingIds={store.spottedSightingIds}
          completedFavorIds={store.completedFavorIds}
        />
      )}
    </main>
  );
}
