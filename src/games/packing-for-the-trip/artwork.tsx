export function PackingForTheTripArtwork({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm Sunlit Parlor Travel Backdrop */}
      <rect width="360" height="156" fill="#F9ECE2" />
      <circle cx="56" cy="28" r="54" fill="#FDE5BE" opacity="0.65" />
      <circle cx="310" cy="134" r="62" fill="#F2D7BE" opacity="0.6" />

      {/* Subtle Dotted Travel Route Arc */}
      <path
        d="M28 118 Q105 32 186 78 T332 42"
        stroke="#C59B73"
        strokeWidth="2"
        strokeDasharray="4 4"
        fill="none"
      />

      {/* Open Vintage Leather Steamer Suitcase */}
      {/* Lid (Tilted Open Behind) */}
      <rect
        x="104"
        y="20"
        width="152"
        height="58"
        rx="10"
        fill="#8E4E24"
        stroke="#4E2A12"
        strokeWidth="2.4"
      />
      <rect
        x="112"
        y="27"
        width="136"
        height="44"
        rx="6"
        fill="#FAF0E2"
        stroke="#C7A683"
        strokeWidth="1.4"
      />
      {/* Crisscross Ribbon Straps inside Lid */}
      <line
        x1="116"
        y1="31"
        x2="244"
        y2="67"
        stroke="#D98A1C"
        strokeWidth="2.2"
      />
      <line
        x1="244"
        y1="31"
        x2="116"
        y2="67"
        stroke="#D98A1C"
        strokeWidth="2.2"
      />

      {/* Cozy Packed Treasures Peeking Out (Coffee Cup, Apple, Green Book) */}
      {/* Green Double-Letter Book */}
      <g transform="translate(122, 58) rotate(-7)">
        <rect
          x="0"
          y="0"
          width="34"
          height="28"
          rx="3"
          fill="#2E6B53"
          stroke="#1B4232"
          strokeWidth="1.6"
        />
        <line x1="6" y1="2" x2="6" y2="26" stroke="#A9D6C1" strokeWidth="1.5" />
      </g>
      {/* Crisp Red Apple */}
      <g transform="translate(180, 69)">
        <circle
          cx="0"
          cy="4"
          r="13"
          fill="#C85046"
          stroke="#68221D"
          strokeWidth="1.6"
        />
        <path d="M0 -9 Q4 -15 9 -12 Q5 -7 0 -9 Z" fill="#4F7A42" />
      </g>
      {/* Brass Magnifying Glass Clue */}
      <g transform="translate(220, 65) rotate(16)">
        <circle
          cx="0"
          cy="0"
          r="12"
          fill="#E0F1F0"
          stroke="#D98A1C"
          strokeWidth="3"
        />
        <rect x="-2" y="12" width="4" height="14" rx="2" fill="#5A371E" />
      </g>

      {/* Main Lower Leather Trunk Body */}
      <rect
        x="96"
        y="76"
        width="168"
        height="58"
        rx="11"
        fill="#9E5727"
        stroke="#4E2A12"
        strokeWidth="2.5"
      />
      {/* Brass Corner Bumpers */}
      <path d="M96 87 A11 11 0 0 1 107 76 H114 V88 H96 Z" fill="#E8B249" />
      <path d="M264 87 A11 11 0 0 0 253 76 H246 V88 H264 Z" fill="#E8B249" />

      {/* Vertical Leather Straps & Brass Buckles */}
      <rect
        x="128"
        y="76"
        width="12"
        height="58"
        fill="#6D3917"
        stroke="#4E2A12"
        strokeWidth="1.4"
      />
      <rect
        x="220"
        y="76"
        width="12"
        height="58"
        fill="#6D3917"
        stroke="#4E2A12"
        strokeWidth="1.4"
      />
      <rect
        x="126"
        y="96"
        width="16"
        height="12"
        rx="2"
        fill="#F4BE52"
        stroke="#4E2A12"
        strokeWidth="1.4"
      />
      <rect
        x="218"
        y="96"
        width="16"
        height="12"
        rx="2"
        fill="#F4BE52"
        stroke="#4E2A12"
        strokeWidth="1.4"
      />

      {/* Trunk Handle */}
      <path
        d="M164 134 V141 A5 5 0 0 0 169 146 H191 A5 5 0 0 0 196 141 V134"
        stroke="#4E2A12"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Vintage Travel Stickers on Trunk Front */}
      {/* Green Check Tag (Allowed!) */}
      <g transform="translate(52, 72) rotate(-10)">
        <rect
          x="0"
          y="0"
          width="36"
          height="24"
          rx="5"
          fill="#E0EFEA"
          stroke="#1F594A"
          strokeWidth="1.8"
        />
        <path
          d="M11 12 L16 17 L26 7"
          stroke="#1F594A"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Red Cross Tag (Left at Home!) */}
      <g transform="translate(274, 82) rotate(9)">
        <rect
          x="0"
          y="0"
          width="36"
          height="24"
          rx="5"
          fill="#F8E8E8"
          stroke="#A63D40"
          strokeWidth="1.8"
        />
        <path
          d="M13 7 L23 17 M23 7 L13 17"
          stroke="#A63D40"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>

      {/* Center Mystery Question Medallion on Trunk */}
      <circle
        cx="180"
        cy="104"
        r="14"
        fill="#FFFDF8"
        stroke="#4E2A12"
        strokeWidth="2"
      />
      <text
        x="180"
        y="109"
        textAnchor="middle"
        fill="#9E5727"
        fontSize="15"
        fontWeight="900"
        fontFamily="Georgia, serif"
      >
        ?
      </text>
    </svg>
  );
}
