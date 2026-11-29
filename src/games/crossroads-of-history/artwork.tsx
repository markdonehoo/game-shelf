interface ArtworkProps {
  className?: string;
}

export function CrossroadsArtwork({ className }: ArtworkProps) {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm archival parchment backdrop */}
      <rect width="400" height="200" fill="url(#cr-bg)" />
      <rect
        x="10"
        y="10"
        width="380"
        height="180"
        rx="12"
        stroke="#8E622B"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />

      {/* Three vintage era medallions: 1776 · 1869 · 1893 */}
      {/* 1. 1776 Colonial Scroll & Quill */}
      <g transform="translate(34, 34)">
        <rect
          width="98"
          height="132"
          rx="12"
          fill="#FFFDF8"
          stroke="#C8B48E"
          strokeWidth="1.8"
        />
        <text
          x="49"
          y="25"
          textAnchor="middle"
          fill="#8E622B"
          fontSize="13"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          1776
        </text>
        {/* Rolled parchment scroll */}
        <rect
          x="26"
          y="40"
          width="46"
          height="56"
          rx="4"
          fill="#F6ECD6"
          stroke="#5C4630"
          strokeWidth="1.8"
        />
        <line x1="34" y1="54" x2="64" y2="54" stroke="#8E622B" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="34" y1="64" x2="60" y2="64" stroke="#8E622B" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="34" y1="74" x2="54" y2="74" stroke="#8E622B" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="62" cy="84" r="6" fill="#B94A3E" />
        {/* Feather quill */}
        <path
          d="M54 90 C62 66 74 44 82 34 C76 52 70 70 58 92 Z"
          fill="#D98A1C"
          stroke="#5C4630"
          strokeWidth="1.3"
        />
        <text
          x="49"
          y="118"
          textAnchor="middle"
          fill="#5F594F"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          PHILADELPHIA
        </text>
      </g>

      {/* 2. 1869 Transcontinental Steam Train */}
      <g transform="translate(151, 26)">
        <rect
          width="98"
          height="148"
          rx="12"
          fill="#FFFDF8"
          stroke="#8E622B"
          strokeWidth="2"
        />
        <text
          x="49"
          y="26"
          textAnchor="middle"
          fill="#8E622B"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          1869
        </text>
        {/* Distant mountain peaks */}
        <polygon points="14,96 38,58 62,96" fill="#D9D0BD" />
        <polygon points="44,96 68,64 88,96" fill="#C9BEA8" />
        {/* Steam plume */}
        <circle cx="34" cy="52" r="7" fill="#E8E4DC" />
        <circle cx="44" cy="46" r="8" fill="#EFECE6" />
        <circle cx="56" cy="44" r="6" fill="#F4F1EB" />
        {/* Locomotive silhouette */}
        <rect x="22" y="72" width="48" height="20" rx="3" fill="#2C3E50" />
        <rect x="52" y="62" width="18" height="14" rx="2" fill="#8E622B" />
        <polygon points="27,72 35,72 37,58 25,58" fill="#2C3E50" />
        <circle cx="32" cy="94" r="5" fill="#D98A1C" stroke="#24221F" strokeWidth="1.5" />
        <circle cx="46" cy="94" r="5" fill="#D98A1C" stroke="#24221F" strokeWidth="1.5" />
        <circle cx="62" cy="94" r="5" fill="#D98A1C" stroke="#24221F" strokeWidth="1.5" />
        <line x1="14" y1="100" x2="84" y2="100" stroke="#5C4630" strokeWidth="2" />
        <text
          x="49"
          y="128"
          textAnchor="middle"
          fill="#5F594F"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          IRON ROAD WEST
        </text>
      </g>

      {/* 3. 1893 Chicago World's Fair Ferris Wheel */}
      <g transform="translate(268, 34)">
        <rect
          width="98"
          height="132"
          rx="12"
          fill="#FFFDF8"
          stroke="#C8B48E"
          strokeWidth="1.8"
        />
        <text
          x="49"
          y="25"
          textAnchor="middle"
          fill="#8E622B"
          fontSize="13"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          1893
        </text>
        {/* Ferris Wheel */}
        <circle cx="49" cy="66" r="24" stroke="#3B5B8A" strokeWidth="2.2" fill="#F2F6FA" />
        <circle cx="49" cy="66" r="14" stroke="#8E622B" strokeWidth="1.2" strokeDasharray="3 2" />
        <line x1="49" y1="42" x2="49" y2="90" stroke="#3B5B8A" strokeWidth="1.1" />
        <line x1="25" y1="66" x2="73" y2="66" stroke="#3B5B8A" strokeWidth="1.1" />
        <line x1="32" y1="49" x2="66" y2="83" stroke="#3B5B8A" strokeWidth="1.1" />
        <line x1="66" y1="49" x2="32" y2="83" stroke="#3B5B8A" strokeWidth="1.1" />
        {/* Support legs */}
        <line x1="49" y1="66" x2="34" y2="98" stroke="#5C4630" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="49" y1="66" x2="64" y2="98" stroke="#5C4630" strokeWidth="2.4" strokeLinecap="round" />
        {/* Electric glow dots */}
        {[
          [49, 42],
          [73, 66],
          [49, 90],
          [25, 66],
          [66, 49],
          [32, 49],
        ].map(([gx, gy], idx) => (
          <circle key={idx} cx={gx} cy={gy} r="2.6" fill="#F4BE52" />
        ))}
        <text
          x="49"
          y="118"
          textAnchor="middle"
          fill="#5F594F"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          WHITE CITY
        </text>
      </g>

      <defs>
        <linearGradient id="cr-bg" x1="0" y1="0" x2="400" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6EFE2" />
          <stop offset="100%" stopColor="#EFE5D1" />
        </linearGradient>
      </defs>
    </svg>
  );
}
