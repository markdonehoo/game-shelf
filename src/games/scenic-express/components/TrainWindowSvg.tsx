import { useId } from 'react';
import type { ScenicRouteId } from '../types';

interface TrainWindowSvgProps {
  routeId: ScenicRouteId;
  stationName: string;
  mile: number;
  chugging?: boolean;
  animated?: boolean;
  className?: string;
}

export function TrainWindowSvg({
  routeId,
  stationName,
  mile,
  chugging = false,
  animated = true,
  className = '',
}: TrainWindowSvgProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const skyPalette: Record<ScenicRouteId, [string, string]> = {
    'new-england': ['#CFE5F2', '#FBE7C6'],
    'scottish-highlands': ['#C8D4E6', '#EAE4EC'],
    'pacific-coast': ['#BDE0EE', '#FCE2B6'],
  };
  const [skyTop, skyBot] = skyPalette[routeId];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-oak bg-card shadow-sm ${className}`}
    >
      <svg
        viewBox="0 0 760 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-auto w-full"
        aria-label={`Scenic train window overlooking ${stationName}`}
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <clipPath id={`${uid}-pane`}>
            <rect x="48" y="18" width="664" height="190" rx="18" />
          </clipPath>
        </defs>

        {/* Mahogany Pullman Coach Interior Wall */}
        <rect width="760" height="250" fill="#5A3A26" />
        <rect x="12" y="8" width="736" height="234" rx="18" fill="#6E4932" stroke="#3F2718" strokeWidth="2.5" />

        {/* Clipped Parallax Window Scenery */}
        <g clipPath={`url(#${uid}-pane)`}>
          <rect x="48" y="18" width="664" height="190" fill={`url(#${uid}-sky)`} />

          {/* Sun / Highland Light */}
          {routeId === 'new-england' && (
            <circle cx="590" cy="64" r="24" fill="#FDE396" opacity="0.92" />
          )}
          {routeId === 'scottish-highlands' && (
            <circle cx="560" cy="62" r="22" fill="#FFF8E2" opacity="0.72" />
          )}
          {routeId === 'pacific-coast' && (
            <>
              <circle cx="600" cy="76" r="28" fill="#FFE294" opacity="0.95" />
              <circle cx="600" cy="76" r="46" fill="#FFE294" opacity="0.24" />
            </>
          )}

          {/* LAYER 1: Far Clouds & Distant Mountains (Slowest Parallax, 700px seamless tile x2) */}
          <g className={animated ? 'se-parallax-slow' : ''}>
            {[0, 700].map((ox) => (
              <g key={`far-${ox}`} transform={`translate(${ox}, 0)`}>
                {/* Soft drifting clouds */}
                <g fill="#FFFDF8" opacity="0.78">
                  <ellipse cx="140" cy="54" rx="44" ry="12" />
                  <ellipse cx="166" cy="48" rx="28" ry="11" />
                  <ellipse cx="460" cy="62" rx="52" ry="13" />
                  <ellipse cx="492" cy="56" rx="30" ry="11" />
                </g>

                {routeId === 'new-england' && (
                  <path
                    d="M0 162 Q90 108 190 144 T390 124 T570 148 T700 162 V215 H0 Z"
                    fill="#95A9BF"
                  />
                )}
                {routeId === 'scottish-highlands' && (
                  <path
                    d="M0 160 L85 98 L175 142 L290 88 L410 146 L545 96 L700 160 V215 H0 Z"
                    fill="#7D7B9B"
                  />
                )}
                {routeId === 'pacific-coast' && (
                  /* Shimmering Pacific Ocean Horizon */
                  <g>
                    <rect x="0" y="132" width="700" height="80" fill="#3D87A8" />
                    <line x1="40" y1="148" x2="130" y2="148" stroke="#CFEBF5" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
                    <line x1="260" y1="158" x2="360" y2="158" stroke="#CFEBF5" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
                    <line x1="510" y1="145" x2="620" y2="145" stroke="#CFEBF5" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
                  </g>
                )}
              </g>
            ))}
          </g>

          {/* LAYER 2: Mid-Ground Hills, Lochs, Bridges & Landmarks (Medium Parallax) */}
          <g className={animated ? 'se-parallax-med' : ''}>
            {[0, 700].map((ox) => (
              <g key={`mid-${ox}`} transform={`translate(${ox}, 0)`}>
                {routeId === 'new-england' && (
                  <g>
                    <path
                      d="M0 176 Q110 134 240 164 T480 146 T700 176 V215 H0 Z"
                      fill="#CE7B46"
                    />
                    {/* Red Covered Bridge */}
                    <rect x="255" y="152" width="58" height="18" rx="2" fill="#B94A3E" stroke="#4E2B25" strokeWidth="1.5" />
                    <polygon points="250,152 284,139 318,152" fill="#6E4932" />
                    {/* White Clapboard Steeple */}
                    <rect x="556" y="138" width="16" height="26" fill="#FFFDF8" stroke="#5A4E42" strokeWidth="1.2" />
                    <polygon points="554,138 564,114 574,138" fill="#FFFDF8" stroke="#5A4E42" strokeWidth="1.2" />
                  </g>
                )}

                {routeId === 'scottish-highlands' && (
                  <g>
                    {/* Loch Water */}
                    <rect x="0" y="158" width="700" height="36" fill="#4A6B8A" />
                    <path
                      d="M0 164 Q140 128 290 160 T560 138 T700 164 V174 H0 Z"
                      fill="#7D5C7D"
                    />
                    {/* Multi-Arch Stone Viaduct */}
                    <g fill="#B6ABA0" stroke="#57504A" strokeWidth="1.3">
                      <rect x="330" y="140" width="124" height="7" />
                      {[338, 362, 386, 410, 434].map((ax) => (
                        <path key={ax} d={`M${ax} 168 V147 H${ax + 10} V168 Z`} />
                      ))}
                    </g>
                  </g>
                )}

                {routeId === 'pacific-coast' && (
                  <g>
                    {/* Golden Coastal Bluffs */}
                    <path
                      d="M0 178 Q120 142 260 176 T520 154 T700 178 V215 H0 Z"
                      fill="#C89F5D"
                    />
                    {/* Point Sur Lighthouse on Headland */}
                    <rect x="494" y="132" width="10" height="24" fill="#FFFDF8" stroke="#3C322A" strokeWidth="1.2" />
                    <rect x="492" y="127" width="14" height="6" rx="1" fill="#C85046" />
                  </g>
                )}
              </g>
            ))}
          </g>

          {/* LAYER 3: Foreground Trees & Meadow Trackside (Brisk Parallax) */}
          <g className={animated ? (chugging ? 'se-parallax-chug' : 'se-parallax-fast') : ''}>
            {[0, 700].map((ox) => (
              <g key={`near-${ox}`} transform={`translate(${ox}, 0)`}>
                <rect x="0" y="186" width="700" height="28" fill={routeId === 'scottish-highlands' ? '#587250' : '#6A8B56'} />

                {routeId === 'new-england' &&
                  [68, 195, 390, 515, 642].map((tx, idx) => (
                    <g key={tx} transform={`translate(${tx}, 168)`}>
                      <rect x="-2.5" y="10" width="5" height="14" fill="#5A3A26" />
                      <circle
                        cx="0"
                        cy="2"
                        r="13"
                        fill={idx % 3 === 0 ? '#C85046' : idx % 3 === 1 ? '#E8A338' : '#4F7A42'}
                      />
                    </g>
                  ))}

                {routeId === 'scottish-highlands' &&
                  [90, 240, 480, 620].map((tx) => (
                    <g key={tx} transform={`translate(${tx}, 164)`}>
                      <rect x="-2" y="14" width="4" height="12" fill="#4E3524" />
                      <polygon points="0,-6 -12,16 12,16" fill="#355843" />
                    </g>
                  ))}

                {routeId === 'pacific-coast' &&
                  [84, 112, 340, 368, 630].map((tx) => (
                    <g key={tx} transform={`translate(${tx}, 148)`}>
                      <rect x="-3" y="18" width="6" height="26" fill="#6B3F2B" />
                      <polygon points="0,-16 -14,22 14,22" fill="#2E6248" />
                      <polygon points="0,-26 -10,6 10,6" fill="#3B7558" />
                    </g>
                  ))}
              </g>
            ))}
          </g>
        </g>

        {/* Plush Velvet Window Curtains & Brass Tiebacks */}
        <path d="M46 18 H98 Q84 110 74 208 H46 Z" fill="#7D3244" stroke="#4A1B27" strokeWidth="2" />
        <path d="M714 18 H662 Q676 110 686 208 H714 Z" fill="#7D3244" stroke="#4A1B27" strokeWidth="2" />
        <rect x="46" y="128" width="36" height="6" rx="3" fill="#EAB949" />
        <rect x="678" y="128" width="36" height="6" rx="3" fill="#EAB949" />

        {/* Rounded Brass-Trimmed Pullman Window Frame */}
        <rect x="48" y="18" width="664" height="190" rx="18" stroke="#D9A74A" strokeWidth="4" />
        <rect x="44" y="14" width="672" height="198" rx="21" stroke="#3F2718" strokeWidth="3" />

        {/* Wooden Window Sill & Cozy Brass Table Lamp */}
        <rect x="28" y="208" width="704" height="18" rx="5" fill="#8C5A32" stroke="#3F2718" strokeWidth="2.2" />
        {/* Little Porcelain Teacup on Sill */}
        <g transform="translate(612, 192)">
          <ellipse cx="16" cy="16" rx="14" ry="3" fill="#FFFDF8" stroke="#462C1C" strokeWidth="1.4" />
          <path d="M6 6 H26 L23 16 H9 Z" fill="#FFFDF8" stroke="#462C1C" strokeWidth="1.5" />
        </g>
      </svg>

      {/* Station Milepost Plaque Overlay */}
      <div className="pointer-events-none absolute bottom-3 left-6 flex items-center gap-2">
        <span className="rounded-full border border-amber-glow/60 bg-ink/80 px-3.5 py-1 text-xs font-bold text-card shadow-sm backdrop-blur-xs">
          {stationName} · Mile {mile}
        </span>
      </div>
    </div>
  );
}
