export function SeasonsGambitArtwork({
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
      {/* Wedgwood Jasperware Blue & Gilded Parlor Backdrop */}
      <rect width="360" height="156" fill="#E5EFF4" />
      <rect
        x="14"
        y="12"
        width="332"
        height="132"
        rx="14"
        fill="#35627A"
        stroke="#214052"
        strokeWidth="2.2"
      />
      {/* Neoclassical White Cameo Garlands */}
      <path
        d="M32 30 Q90 48 148 30 M212 30 Q270 48 328 30"
        stroke="#EAF2F6"
        strokeWidth="1.6"
        strokeDasharray="3 3"
        opacity="0.7"
      />

      {/* Regency Arched Ballroom Window in Center */}
      <path
        d="M138 112 V52 A42 42 0 0 1 222 52 V112 Z"
        fill="#FBF5E8"
        stroke="#E8B84B"
        strokeWidth="3"
      />
      <line x1="180" y1="14" x2="180" y2="112" stroke="#D9A74A" strokeWidth="1.5" />
      <line x1="138" y1="68" x2="222" y2="68" stroke="#D9A74A" strokeWidth="1.5" />

      {/* Cameo Regency Couple Silhouettes inside Arch */}
      <g fill="#243B55" opacity="0.88">
        <circle cx="164" cy="68" r="7" />
        <path d="M153 110 Q155 80 164 78 Q173 80 174 110 Z" />
        <circle cx="197" cy="70" r="6.5" />
        <path d="M185 110 Q189 82 197 80 Q207 82 211 110 Z" />
      </g>

      {/* Wax-Sealed Letter on Left */}
      <g transform="translate(38, 52) rotate(-8)">
        <rect
          x="0"
          y="0"
          width="74"
          height="48"
          rx="5"
          fill="#FFFDF8"
          stroke="#4E3828"
          strokeWidth="1.8"
        />
        <path d="M3 3 L37 28 L71 3" stroke="#C8B9A4" strokeWidth="1.5" />
        <circle cx="37" cy="26" r="8" fill="#A63D40" />
        <text
          x="37"
          y="29"
          textAnchor="middle"
          fill="#FDE5BE"
          fontSize="8"
          fontWeight="900"
          fontFamily="Georgia, serif"
        >
          S
        </text>
      </g>

      {/* Pair of Ivory 2d6 Dice on Right */}
      <g transform="translate(248, 46) rotate(10)">
        <rect
          x="0"
          y="0"
          width="34"
          height="34"
          rx="6"
          fill="#FFFDF8"
          stroke="#3F2E21"
          strokeWidth="1.8"
        />
        <circle cx="10" cy="10" r="2.6" fill="#24221F" />
        <circle cx="24" cy="10" r="2.6" fill="#24221F" />
        <circle cx="17" cy="17" r="2.6" fill="#24221F" />
        <circle cx="10" cy="24" r="2.6" fill="#24221F" />
        <circle cx="24" cy="24" r="2.6" fill="#24221F" />
      </g>
      <g transform="translate(284, 68) rotate(-9)">
        <rect
          x="0"
          y="0"
          width="34"
          height="34"
          rx="6"
          fill="#FFFDF8"
          stroke="#3F2E21"
          strokeWidth="1.8"
        />
        <circle cx="10" cy="10" r="2.6" fill="#A63D40" />
        <circle cx="10" cy="17" r="2.6" fill="#24221F" />
        <circle cx="10" cy="24" r="2.6" fill="#24221F" />
        <circle cx="24" cy="10" r="2.6" fill="#24221F" />
        <circle cx="24" cy="17" r="2.6" fill="#24221F" />
        <circle cx="24" cy="24" r="2.6" fill="#A63D40" />
      </g>

      {/* Syntax-Highlighted Parser Bar Pill Along Bottom */}
      <rect
        x="58"
        y="112"
        width="244"
        height="24"
        rx="8"
        fill="#FFFDF8"
        stroke="#E8B84B"
        strokeWidth="2"
      />
      <text
        x="70"
        y="128"
        fontSize="11"
        fontWeight="800"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        <tspan fill="#857D70">&gt; </tspan>
        <tspan fill="#1E6B69">flatter </tspan>
        <tspan fill="#D98A1C">Lady Pemberton</tspan>
      </text>
    </svg>
  );
}
