import { useMemo, useState } from 'react';
import { Award, Compass, MapPin, Stamp, X } from 'lucide-react';
import { POSTMARK_CLUES, US_STATES } from '../engine';
import type { PassportStamp, UsRegion } from '../types';
import { UsMapSvg } from './UsMapSvg';

interface TravelPassportProps {
  passport: Record<string, PassportStamp>;
  onPlaySpecificState: (stateCode: string) => void;
}

const REGION_FILTERS: ReadonlyArray<'All' | UsRegion | 'Stamped'> = [
  'All',
  'Northeast',
  'Midwest',
  'South',
  'West',
  'Stamped',
];

const REGION_STAMP_COLORS: Record<UsRegion, string> = {
  Northeast: '#243B55',
  Midwest: '#D98A1C',
  South: '#B65A3A',
  West: '#2E6B53',
};

function VintageStateStamp({
  stamp,
  region,
}: {
  stamp: PassportStamp;
  region: UsRegion;
}) {
  const ink = REGION_STAMP_COLORS[region];
  return (
    <svg viewBox="0 0 116 116" className="h-[88px] w-[88px] shrink-0" aria-hidden="true">
      <circle
        cx="58"
        cy="58"
        r="52"
        fill="#FFFDF8"
        stroke={ink}
        strokeWidth="3"
      />
      <circle
        cx="58"
        cy="58"
        r="45"
        fill="none"
        stroke={ink}
        strokeWidth="1.25"
        strokeDasharray="4 3"
      />
      <text
        x="58"
        y="30"
        textAnchor="middle"
        fill={ink}
        fontSize="8"
        fontWeight="800"
        letterSpacing="0.14em"
      >
        USA POSTMARK
      </text>
      <text
        x="58"
        y="66"
        textAnchor="middle"
        fill={ink}
        fontSize="30"
        fontWeight="900"
        letterSpacing="0.04em"
      >
        {stamp.stateCode}
      </text>
      <text
        x="58"
        y="86"
        textAnchor="middle"
        fill={ink}
        fontSize="7.5"
        fontWeight="800"
        letterSpacing="0.06em"
      >
        {stamp.stampedDate}
      </text>
    </svg>
  );
}

export function TravelPassport({
  passport,
  onPlaySpecificState,
}: TravelPassportProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | UsRegion | 'Stamped'>(
    'All'
  );
  const [selectedStateCode, setSelectedStateCode] = useState<string | null>(null);

  const stampedSet = useMemo(() => new Set(Object.keys(passport)), [passport]);
  const stampedCount = stampedSet.size;

  const filteredStates = useMemo(() => {
    if (regionFilter === 'All') return US_STATES;
    if (regionFilter === 'Stamped') {
      return US_STATES.filter((s) => stampedSet.has(s.code));
    }
    return US_STATES.filter((s) => s.region === regionFilter);
  }, [regionFilter, stampedSet]);

  const selectedState = selectedStateCode
    ? US_STATES.find((s) => s.code === selectedStateCode) ?? null
    : null;
  const selectedStamp = selectedStateCode ? passport[selectedStateCode] ?? null : null;
  const selectedStateClue = selectedStateCode
    ? POSTMARK_CLUES.find(
        (c) => c.kind === 'state' && c.stateCode === selectedStateCode
      ) ?? null
    : null;

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      {/* Passport Summary Hero */}
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-pine" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-pine">
                Collectible Travel Log · Saved Offline
              </p>
              <h2 className="mt-0.5 font-serif text-2xl font-bold text-ink sm:text-3xl">
                USA Postmark Passport
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Every state you identify earns a dated vintage postmark stamp. Tap any state on
                the map or below to inspect its stamp or visit it next!
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2.5 self-start rounded-2xl border border-pine/25 bg-pine-soft px-4 py-2.5 text-sm font-bold text-pine sm:self-center">
              <Award className="h-5 w-5" />
              <span>{stampedCount} / 50 States Stamped</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-linen-deep">
            <div
              className="h-full rounded-full bg-pine transition-all duration-300"
              style={{ width: `${Math.round((stampedCount / 50) * 100)}%` }}
            />
          </div>

          {/* Interactive Passport Overview Map */}
          <div className="mt-5">
            <UsMapSvg
              mode="passport"
              selectedCode={selectedStateCode}
              wrongCodes={[]}
              solvedCode={null}
              stampedCodes={stampedSet}
              onSelectState={(code) =>
                setSelectedStateCode((prev) => (prev === code ? null : code))
              }
            />
          </div>

          {/* Selected State Inspector Banner */}
          {selectedState && (
            <div className="animate-fade-up mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-pine/30 bg-pine-soft/60 p-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-lg font-bold text-ink">
                    {selectedState.name} ({selectedState.code})
                  </span>
                  <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-ink-muted">
                    {selectedState.region}
                  </span>
                  {selectedStamp && (
                    <span className="rounded-full bg-pine px-2.5 py-0.5 text-xs font-bold text-white">
                      Stamped {selectedStamp.stampedDate}
                    </span>
                  )}
                </div>
                {selectedStamp && selectedStateClue ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {selectedStateClue.funFact}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-ink-muted">
                    Not yet stamped in your passport — ready to visit {selectedState.name}?
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPlaySpecificState(selectedState.code)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-pine px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-hover active:scale-95"
                >
                  <Compass className="h-4 w-4" />
                  <span>{selectedStamp ? 'Replay State' : 'Visit State'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStateCode(null)}
                  aria-label="Close state details"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-oak bg-card text-ink-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filter Pills + 50-State Stamp Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {REGION_FILTERS.map((rf) => {
              const active = regionFilter === rf;
              return (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRegionFilter(rf)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                    active
                      ? 'border-pine bg-pine text-white'
                      : 'border-oak bg-card text-ink-muted hover:border-oak-strong hover:text-ink'
                  }`}
                >
                  {rf === 'Stamped' ? `Stamped (${stampedCount})` : rf}
                </button>
              );
            })}
          </div>
        </div>

        {filteredStates.length === 0 ? (
          <div className="shelf-card rounded-3xl p-8 text-center">
            <Stamp className="mx-auto mb-2 h-8 w-8 text-pine/60" />
            <p className="font-serif text-lg font-bold text-ink">
              No stamps collected yet!
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Switch back to the Map tab and identify your first state to earn a vintage postmark.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredStates.map((state) => {
              const stamp = passport[state.code];
              if (stamp) {
                return (
                  <button
                    key={state.code}
                    type="button"
                    onClick={() => {
                      setSelectedStateCode(state.code);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="shelf-card shelf-card-interactive flex flex-col items-center justify-between rounded-3xl border-pine/30 p-3.5 text-center"
                  >
                    <VintageStateStamp stamp={stamp} region={state.region} />
                    <div className="mt-2 font-serif text-sm font-bold text-ink">
                      {state.name}
                    </div>
                    <div className="text-[11px] font-semibold text-pine">
                      {state.region}
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={state.code}
                  type="button"
                  onClick={() => onPlaySpecificState(state.code)}
                  className="flex min-h-[152px] flex-col items-center justify-between rounded-3xl border-2 border-dashed border-oak-strong/75 bg-linen/60 p-3.5 text-center transition hover:border-pine hover:bg-card active:scale-[0.98]"
                >
                  <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-dashed border-oak-strong/70 text-ink-soft">
                    <MapPin className="h-6 w-6 opacity-60" />
                  </div>
                  <div className="mt-2 font-serif text-sm font-bold text-ink-muted">
                    {state.name}
                  </div>
                  <span className="text-[11px] font-bold text-pine">
                    Visit →
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
