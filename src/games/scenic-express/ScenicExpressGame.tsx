import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Binoculars,
  CheckCircle2,
  Coffee,
  MapPin,
  MessageCircle,
  Sparkles,
  Stamp,
  Ticket,
  TrainFront,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  getPassingSightings,
  getRouteById,
  getTotalSightingsCount,
  getTotalStopsCount,
  pickNextVignette,
  SCENIC_DATA,
} from './engine';
import {
  loadScenicExpressState,
  saveScenicExpressState,
} from './storage';
import type {
  DiningMenuItem,
  PassengerVignette,
  ScenicExpressStorageState,
  ScenicRouteId,
} from './types';
import { TrainWindowSvg } from './components/TrainWindowSvg';
import { VintageTicketSvg } from './components/VintageTicketSvg';
import { TicketAlbumPanel } from './components/TicketAlbumPanel';

type CarTab = 'station' | 'observation' | 'dining' | 'album';

export function ScenicExpressGame({ onBackToShelf }: GameViewProps) {
  const [store, setStore] = useState<ScenicExpressStorageState>(() =>
    loadScenicExpressState()
  );
  const [tab, setTab] = useState<CarTab>('station');
  const [chugging, setChugging] = useState(false);

  // Dining Car state
  const [orderedSnack, setOrderedSnack] = useState<DiningMenuItem | null>(null);
  const [activeVignette, setActiveVignette] =
    useState<PassengerVignette | null>(null);
  const [chosenReply, setChosenReply] = useState<string | null>(null);

  const chugTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveScenicExpressState(store);
  }, [store]);

  useEffect(() => {
    return () => {
      if (chugTimerRef.current) window.clearTimeout(chugTimerRef.current);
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

  const passingSightings = useMemo(
    () => getPassingSightings(route, stopIndex, store.spottedSightingIds),
    [route, stopIndex, store.spottedSightingIds]
  );

  const handleSwitchRoute = useCallback((nextRouteId: ScenicRouteId) => {
    setStore((prev) => ({ ...prev, activeRouteId: nextRouteId }));
    setOrderedSnack(null);
    setActiveVignette(null);
    setChosenReply(null);
    if (tab === 'album') setTab('station');
  }, [tab]);

  const handleChugNextStop = useCallback(() => {
    if (chugTimerRef.current) window.clearTimeout(chugTimerRef.current);
    setChugging(true);
    setOrderedSnack(null);
    setActiveVignette(null);
    setChosenReply(null);

    setStore((prev) => {
      const cur = prev.stopIndexByRoute[route.id] ?? 0;
      const nextIdx = (cur + 1) % route.stops.length;
      return {
        ...prev,
        stopIndexByRoute: {
          ...prev.stopIndexByRoute,
          [route.id]: nextIdx,
        },
      };
    });

    chugTimerRef.current = window.setTimeout(() => {
      setChugging(false);
    }, 900);
  }, [route.id, route.stops.length]);

  const handleJumpToStop = useCallback(
    (idx: number) => {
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
    },
    [route.id]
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

  const handleSpotSighting = useCallback((sightingId: string) => {
    setStore((prev) => {
      if (prev.spottedSightingIds.includes(sightingId)) return prev;
      return {
        ...prev,
        spottedSightingIds: [...prev.spottedSightingIds, sightingId],
      };
    });
  }, []);

  const handleOrderTreat = useCallback(
    (item: DiningMenuItem) => {
      setOrderedSnack(item);
      setChosenReply(null);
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
      setStore((prev) => ({
        ...prev,
        seenVignetteIds: prev.seenVignetteIds.includes(activeVignette.id)
          ? prev.seenVignetteIds
          : [...prev.seenVignetteIds, activeVignette.id],
      }));
    },
    [activeVignette]
  );

  const isTicketStamped = store.stampedStopIds.includes(currentStop.id);
  const isFinalStop = stopIndex === route.stops.length - 1;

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

      {/* Animated Parallax SVG Train Window */}
      <TrainWindowSvg
        routeId={route.id}
        stationName={currentStop.name}
        mile={currentStop.mile}
        chugging={chugging}
        className="mb-4"
      />

      {/* Station Track Progress Bar + Big "Chug to Next Stop" Button */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-oak bg-card px-4 py-3 shadow-2xs">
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
              return (
                <button
                  key={st.id}
                  type="button"
                  title={`${st.name} (Mile ${st.mile})`}
                  onClick={() => handleJumpToStop(idx)}
                  className={`h-3 flex-1 rounded-full transition-all ${
                    isHere
                      ? 'bg-cobalt ring-2 ring-amber-glow scale-y-125'
                      : stamped
                        ? 'bg-emerald/75 hover:bg-emerald'
                        : 'bg-linen-deep hover:bg-oak-strong'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleChugNextStop}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl bg-cobalt px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-cobalt-hover active:scale-[0.98]"
        >
          <TrainFront className="h-4 w-4" />
          <span>{isFinalStop ? 'Return to First Depot' : 'Chug to Next Stop'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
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
            Album ({store.stampedStopIds.length + store.spottedSightingIds.length}/
            {getTotalStopsCount() + getTotalSightingsCount()})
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

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {isTicketStamped ? (
                <span className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-emerald/35 bg-emerald-soft px-5 py-2.5 text-sm font-bold text-emerald">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Souvenir Ticket Stamped!</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleStampTicket}
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-crimson px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-crimson-hover active:scale-[0.97]"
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
              className="w-68 sm:w-72"
            />
          </div>
        </section>
      )}

      {/* TAB 2: OBSERVATION DECK */}
      {tab === 'observation' && (
        <section className="animate-fade-up rounded-3xl border border-oak bg-card p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="font-serif text-2xl font-bold text-ink">
              Observation Deck
            </h3>
            <p className="text-sm text-ink-muted">
              Fresh breeze along the brass railing! Tap any passing sight near{' '}
              <strong>{currentStop.name}</strong> to log it in your Travelogue.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      {spotted && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Logged
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 font-serif text-lg font-bold text-ink">
                      {sighting.name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {sighting.spotNote}
                    </p>
                  </div>

                  {!spotted && (
                    <button
                      type="button"
                      onClick={() => handleSpotSighting(sighting.id)}
                      className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-cobalt px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-cobalt-hover active:scale-[0.98]"
                    >
                      <Binoculars className="h-4 w-4" />
                      <span>Spot &amp; Log in Travelogue</span>
                    </button>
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
              Order a complimentary treat from today&apos;s regional menu and
              strike up a cozy chat with a fellow traveler.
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
                <div className="mt-4">
                  <div className="rounded-2xl border border-emerald/30 bg-emerald-soft/65 px-4 py-3 font-serif text-sm leading-relaxed text-ink">
                    {chosenReply}
                  </div>
                  <div className="mt-3 flex justify-end">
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
        />
      )}
    </main>
  );
}
