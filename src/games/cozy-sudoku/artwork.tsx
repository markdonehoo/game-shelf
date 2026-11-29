interface ArtworkProps {
  className?: string;
}

export function CozySudokuArtwork({ className }: ArtworkProps) {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm cream drafting-paper backdrop */}
      <rect width="400" height="200" fill="#F5F2FA" />
      <rect width="400" height="200" fill="url(#sudoku-bg-grad)" />

      {/* Subtle decorative rings */}
      <circle cx="48" cy="36" r="56" fill="#E9ECF7" opacity="0.7" />
      <circle cx="362" cy="170" r="64" fill="#FDF1D6" opacity="0.85" />

      {/* Tilted warm grid card */}
      <g transform="translate(110, 22) rotate(-2 90 78)">
        <rect
          x="6"
          y="8"
          width="168"
          height="156"
          rx="14"
          fill="#24221F"
          opacity="0.08"
        />
        <rect
          x="0"
          y="0"
          width="168"
          height="156"
          rx="14"
          fill="#FFFDF8"
          stroke="#3E4A7B"
          strokeWidth="2.5"
        />

        {/* Highlighted row & box wash */}
        <rect x="2" y="53" width="164" height="50" fill="#E9ECF7" opacity="0.55" />
        {/* Highlighted active pencil cell */}
        <rect
          x="57"
          y="53"
          width="54"
          height="50"
          fill="#FDF1D6"
          stroke="#D98A1C"
          strokeWidth="2"
          strokeDasharray="4 3"
        />

        {/* 3x3 bold box grid lines */}
        <line x1="56" y1="2" x2="56" y2="154" stroke="#3E4A7B" strokeWidth="2" />
        <line x1="112" y1="2" x2="112" y2="154" stroke="#3E4A7B" strokeWidth="2" />
        <line x1="2" y1="52" x2="166" y2="52" stroke="#3E4A7B" strokeWidth="2" />
        <line x1="2" y1="104" x2="166" y2="104" stroke="#3E4A7B" strokeWidth="2" />

        {/* Placed ink numbers */}
        <text
          x="28"
          y="36"
          textAnchor="middle"
          fill="#24221F"
          fontSize="26"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          5
        </text>
        <text
          x="140"
          y="36"
          textAnchor="middle"
          fill="#3E4A7B"
          fontSize="26"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          8
        </text>
        <text
          x="28"
          y="87"
          textAnchor="middle"
          fill="#3E4A7B"
          fontSize="26"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          4
        </text>
        <text
          x="140"
          y="87"
          textAnchor="middle"
          fill="#24221F"
          fontSize="26"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          9
        </text>
        <text
          x="84"
          y="139"
          textAnchor="middle"
          fill="#24221F"
          fontSize="26"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          2
        </text>

        {/* Signature fixed 3x3 pencil notes in center cell */}
        <g fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">
          <text x="68" y="67" textAnchor="middle" fill="#6F685E">
            1
          </text>
          <rect x="77" y="56" width="14" height="14" rx="3" fill="#F4BE52" />
          <text x="84" y="67" textAnchor="middle" fill="#24221F">
            2
          </text>
          <text x="100" y="82" textAnchor="middle" fill="#6F685E">
            6
          </text>
          <text x="68" y="96" textAnchor="middle" fill="#6F685E">
            7
          </text>
        </g>

        {/* Subtle 3x3 pencil notes in top-center cell */}
        <g fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif" fill="#857D70">
          <text x="84" y="18" textAnchor="middle">
            2
          </text>
          <text x="100" y="18" textAnchor="middle">
            3
          </text>
          <text x="68" y="45" textAnchor="middle">
            7
          </text>
        </g>
      </g>

      {/* Fountain pen accent on left */}
      <g transform="translate(52, 118) rotate(-32)">
        <rect x="0" y="0" width="52" height="13" rx="6.5" fill="#3E4A7B" />
        <rect x="38" y="1.5" width="4" height="10" fill="#F4BE52" />
        <polygon points="52,2 68,6.5 52,11" fill="#E4D9C5" />
        <circle cx="60" cy="6.5" r="1.4" fill="#3E4A7B" />
      </g>

      {/* Cozy yellow wooden pencil on right */}
      <g transform="translate(292, 54) rotate(28)">
        <rect x="0" y="0" width="58" height="13" rx="3" fill="#F4BE52" stroke="#D98A1C" strokeWidth="1.2" />
        <rect x="-10" y="0" width="11" height="13" rx="3" fill="#E8A59E" />
        <rect x="-1" y="0" width="5" height="13" fill="#D4CFC7" />
        <polygon points="58,0 74,6.5 58,13" fill="#F2DEC1" />
        <polygon points="69,4.5 74,6.5 69,8.5" fill="#3A3631" />
      </g>

      <defs>
        <linearGradient id="sudoku-bg-grad" x1="0" y1="0" x2="400" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECEFFA" />
          <stop offset="100%" stopColor="#FAF4E8" />
        </linearGradient>
      </defs>
    </svg>
  );
}
