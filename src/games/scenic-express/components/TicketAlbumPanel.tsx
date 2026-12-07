import { Award, Binoculars, CheckCircle2, Lock, Ticket } from 'lucide-react';
import {
  getCompletedFavorForStop,
  getFavorsForRoute,
  getTotalFavorsCount,
  getTotalSightingsCount,
  getTotalStopsCount,
  SCENIC_DATA,
} from '../engine';
import { VintageTicketSvg } from './VintageTicketSvg';

interface TicketAlbumPanelProps {
  stampedStopIds: readonly string[];
  spottedSightingIds: readonly string[];
  completedFavorIds: readonly string[];
}

export function TicketAlbumPanel({
  stampedStopIds,
  spottedSightingIds,
  completedFavorIds,
}: TicketAlbumPanelProps) {
  const stampedSet = new Set(stampedStopIds);
  const spottedSet = new Set(spottedSightingIds);
  const completedFavorSet = new Set(completedFavorIds);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-oak bg-card p-5 shadow-xs">
        <div>
          <h3 className="font-serif text-2xl font-bold text-ink">
            Ticket &amp; Sightings Album
          </h3>
          <p className="text-sm text-ink-muted">
            Stamp depot tickets, spot passing wildlife directly in the moving
            window, and fulfill Dining Car passenger favors for Golden Pullman
            Seals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-2xl bg-cobalt-soft px-3.5 py-2 text-cobalt">
            <Ticket className="h-4 w-4" />
            {stampedStopIds.length}/{getTotalStopsCount()} Tickets
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-soft px-3.5 py-2 text-emerald">
            <Binoculars className="h-4 w-4" />
            {spottedSightingIds.length}/{getTotalSightingsCount()} Sightings
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-honey/45 bg-amber-soft px-3.5 py-2 text-ink">
            <Award className="h-4 w-4 text-amber-honey" />
            {completedFavorIds.length}/{getTotalFavorsCount()} Golden Seals
          </span>
        </div>
      </div>

      {/* Per-Route Album Sections */}
      {SCENIC_DATA.routes.map((route) => {
        const routeTickets = route.stops.filter((s) =>
          stampedSet.has(s.id)
        ).length;
        const routeSightings = route.sightings.filter((s) =>
          spottedSet.has(s.id)
        ).length;
        const routeFavors = getFavorsForRoute(route.id);
        const routeFavorsDone = routeFavors.filter((f) =>
          completedFavorSet.has(f.id)
        ).length;

        return (
          <section
            key={route.id}
            className="rounded-3xl border border-oak bg-card p-5 shadow-xs sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-oak/70 pb-3">
              <div>
                <h4 className="font-serif text-xl font-bold text-ink">
                  {route.name}
                </h4>
                <p className="text-xs text-ink-muted">{route.region}</p>
              </div>
              <span className="text-xs font-bold text-ink-muted">
                {routeTickets}/{route.stops.length} tickets · {routeSightings}/
                {route.sightings.length} sightings · {routeFavorsDone}/
                {routeFavors.length} gold seals
              </span>
            </div>

            {/* Tickets Grid */}
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {route.stops.map((stop) => {
                const collected = stampedSet.has(stop.id);
                const favorDone = getCompletedFavorForStop(
                  stop.id,
                  completedFavorIds
                );
                return collected ? (
                  <div key={stop.id} className="flex justify-center">
                    <VintageTicketSvg
                      route={route}
                      stop={stop}
                      stamped={true}
                      goldenSealTitle={favorDone?.sealTitle ?? null}
                      className="w-full"
                    />
                  </div>
                ) : (
                  <div
                    key={stop.id}
                    className="flex min-h-[96px] flex-col items-center justify-center rounded-2xl border border-dashed border-oak-strong bg-linen/50 p-3 text-center"
                  >
                    <Lock className="mb-1 h-4 w-4 text-ink-soft/60" />
                    <span className="font-serif text-sm font-bold text-ink-muted">
                      {stop.name}
                    </span>
                    <span className="text-[11px] text-ink-soft">
                      Mile {stop.mile} · Unstamped
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Golden Pullman Seals (Passenger Favors) */}
            <div className="mb-5">
              <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                Golden Pullman Seals (Dining Car Passenger Favors)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {routeFavors.map((favor) => {
                  const done = completedFavorSet.has(favor.id);
                  const stop = route.stops.find(
                    (s) => s.id === favor.targetStopId
                  );
                  return (
                    <div
                      key={favor.id}
                      className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs ${
                        done
                          ? 'border-amber-honey bg-amber-soft/70'
                          : 'border-dashed border-oak bg-linen/40 text-ink-soft'
                      }`}
                    >
                      <Award
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          done ? 'text-amber-honey' : 'opacity-45'
                        }`}
                      />
                      <div>
                        <div className="font-bold text-ink">
                          {done ? favor.sealTitle : 'Unclaimed Golden Seal'}
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          {done
                            ? `${favor.itemTitle} (${stop?.name ?? ''})`
                            : `Chat in Dining Car · Depot: ${stop?.name ?? ''}`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sightings Chips */}
            <div>
              <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                Window Sightings Logged
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {route.sightings.map((s) => {
                  const seen = spottedSet.has(s.id);
                  return (
                    <div
                      key={s.id}
                      className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs ${
                        seen
                          ? 'border-emerald/35 bg-emerald-soft/45'
                          : 'border-dashed border-oak bg-linen/40 text-ink-soft'
                      }`}
                    >
                      {seen ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                      ) : (
                        <Binoculars className="mt-0.5 h-4 w-4 shrink-0 opacity-45" />
                      )}
                      <div>
                        <div className="font-bold text-ink">
                          {seen ? s.name : 'Undiscovered Sighting'}
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          {seen
                            ? s.spotNote
                            : `Spot through the moving window on ${route.shortName}`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
