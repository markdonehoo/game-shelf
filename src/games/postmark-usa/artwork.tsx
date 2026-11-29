export function PostmarkUsaArtwork({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="280" height="140" rx="16" fill="#E4EFE8" />

      {/* Subtle atlas latitude/longitude grid */}
      <line x1="20" y1="44" x2="260" y2="44" stroke="#B7D1C2" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="20" y1="96" x2="260" y2="96" stroke="#B7D1C2" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="92" y1="16" x2="92" y2="124" stroke="#B7D1C2" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="188" y1="16" x2="188" y2="124" stroke="#B7D1C2" strokeWidth="1" strokeDasharray="4 4" />

      {/* Stylized warm US map silhouette card */}
      <path
        d="M44 40 L92 34 L148 36 L192 42 L222 30 L236 44 L224 62 L214 82 L206 104 L192 102 L180 86 L154 90 L138 110 L118 96 L88 94 L62 84 L44 68 Z"
        fill="#FFFDF8"
        stroke="#2E6B53"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Highlighted amber state region */}
      <path
        d="M96 52 L134 50 L136 74 L98 76 Z"
        fill="#F4BE52"
        stroke="#D98A1C"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Highlighted teal neighboring state */}
      <path
        d="M138 50 L172 52 L170 76 L140 74 Z"
        fill="#2E6B53"
        fillOpacity="0.22"
        stroke="#2E6B53"
        strokeWidth="1.5"
      />

      {/* Vintage map pin */}
      <g transform="translate(116, 44)">
        <path
          d="M0 16 C-8 6 -11 0 -11 -5 A11 11 0 1 1 11 -5 C11 0 8 6 0 16 Z"
          fill="#B94A3E"
          stroke="#FFFDF8"
          strokeWidth="2"
        />
        <circle cx="0" cy="-5" r="4" fill="#FFFDF8" />
      </g>

      {/* Circular USA postmark seal bottom-right */}
      <g transform="translate(226, 98)">
        <circle r="24" fill="#FFFDF8" fillOpacity="0.92" stroke="#2E6B53" strokeWidth="2" />
        <circle r="18" fill="none" stroke="#2E6B53" strokeWidth="1.2" strokeDasharray="3 2" />
        <text
          y="-3"
          textAnchor="middle"
          fill="#2E6B53"
          fontSize="7.5"
          fontWeight="800"
          letterSpacing="0.08em"
        >
          USA
        </text>
        <text
          y="8"
          textAnchor="middle"
          fill="#D98A1C"
          fontSize="6.5"
          fontWeight="800"
          letterSpacing="0.06em"
        >
          50 STATES
        </text>
      </g>

      {/* Mini Alaska & Hawaii inset badge bottom-left */}
      <rect x="26" y="96" width="50" height="28" rx="6" fill="#FFFDF8" stroke="#9EC0AE" strokeWidth="1.5" strokeDasharray="3 2" />
      <path d="M35 112 L44 103 L53 108 L49 116 Z" fill="#2E6B53" opacity="0.45" />
      <circle cx="62" cy="112" r="2.5" fill="#2E6B53" opacity="0.55" />
      <circle cx="68" cy="115" r="2.2" fill="#2E6B53" opacity="0.55" />
    </svg>
  );
}
