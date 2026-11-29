import type { ScenicRoute, StationStop } from '../types';

interface VintageTicketSvgProps {
  route: ScenicRoute;
  stop: StationStop;
  stamped: boolean;
  className?: string;
}

export function VintageTicketSvg({
  route,
  stop,
  stamped,
  className = 'w-full max-w-xs',
}: VintageTicketSvgProps) {
  return (
    <svg
      viewBox="0 0 280 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Souvenir ticket for ${stop.name}`}
    >
      {/* Classic Perforated Ticket Silhouette with Corner Notches */}
      <path
        d="M14 8 H266 A6 6 0 0 0 272 14 V50 A12 12 0 0 0 272 74 V110 A6 6 0 0 0 266 116 H14 A6 6 0 0 0 8 110 V74 A12 12 0 0 0 8 50 V14 A6 6 0 0 0 14 8 Z"
        fill={route.ticketAccent}
        stroke={route.ticketColor}
        strokeWidth="2.2"
      />
      {/* Inner decorative border */}
      <rect
        x="18"
        y="16"
        width="184"
        height="92"
        rx="4"
        stroke={route.ticketColor}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      {/* Perforated stub divider */}
      <line
        x1="210"
        y1="14"
        x2="210"
        y2="110"
        stroke={route.ticketColor}
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Route Eyebrow */}
      <text
        x="28"
        y="33"
        fill={route.ticketColor}
        fontSize="8.5"
        fontWeight="800"
        letterSpacing="1"
        fontFamily="system-ui, sans-serif"
      >
        {route.shortName.toUpperCase()}
      </text>

      {/* Station Name */}
      <text
        x="28"
        y="57"
        fill="#24221F"
        fontSize="14.5"
        fontWeight="800"
        fontFamily="Georgia, serif"
      >
        {stop.name.length > 22 ? `${stop.name.slice(0, 21)}…` : stop.name}
      </text>

      {/* Station Code & Milepost */}
      <text
        x="28"
        y="78"
        fill="#5F594F"
        fontSize="10"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        STATION {stop.code}  ·  MILEPOST {stop.mile}
      </text>

      <text
        x="28"
        y="97"
        fill="#857D70"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="Georgia, serif"
        fontStyle="italic"
      >
        First Class Parlor &amp; Observation Pass
      </text>

      {/* Right Stub Code */}
      <text
        x="240"
        y="52"
        textAnchor="middle"
        fill={route.ticketColor}
        fontSize="16"
        fontWeight="800"
        fontFamily="Georgia, serif"
      >
        {stop.code}
      </text>
      <text
        x="240"
        y="68"
        textAnchor="middle"
        fill="#5F594F"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        NO. {stop.id.slice(-2)}
      </text>

      {/* Conductor's Circular Ink Stamp */}
      {stamped && (
        <g transform="translate(178, 72) rotate(-14)">
          <circle
            cx="0"
            cy="0"
            r="22"
            fill={route.ticketColor}
            fillOpacity="0.12"
            stroke="#A63D40"
            strokeWidth="2"
          />
          <circle
            cx="0"
            cy="0"
            r="18"
            stroke="#A63D40"
            strokeWidth="0.9"
            strokeDasharray="2.5 2"
          />
          <text
            x="0"
            y="-2"
            textAnchor="middle"
            fill="#A63D40"
            fontSize="7.5"
            fontWeight="900"
            letterSpacing="0.8"
            fontFamily="system-ui, sans-serif"
          >
            STAMPED
          </text>
          <text
            x="0"
            y="8"
            textAnchor="middle"
            fill="#A63D40"
            fontSize="7"
            fontWeight="800"
            fontFamily="Georgia, serif"
          >
            ★ {stop.code} ★
          </text>
        </g>
      )}
    </svg>
  );
}
