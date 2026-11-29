export function ParlorSolitaireArtwork({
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
      {/* Rich parlor green-teal felt background */}
      <rect width="280" height="140" rx="16" fill="#1F594A" />
      {/* Subtle gold parlor inlay border */}
      <rect
        x="10"
        y="10"
        width="260"
        height="120"
        rx="10"
        fill="none"
        stroke="#F4BE52"
        strokeWidth="1.5"
        opacity="0.35"
      />

      {/* Left card: vintage navy patterned card back */}
      <g transform="translate(52, 26) rotate(-8)">
        <rect width="58" height="82" rx="8" fill="#FFFDF8" stroke="#D5C8B3" strokeWidth="1.5" />
        <rect x="5" y="5" width="48" height="72" rx="5" fill="#243B55" />
        <rect x="9" y="9" width="40" height="64" rx="3" fill="none" stroke="#F4BE52" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.8" />
        <path d="M29 28 L37 41 L29 54 L21 41 Z" fill="#F4BE52" opacity="0.85" />
      </g>

      {/* Center card: Queen of Hearts */}
      <g transform="translate(110, 20)">
        <rect width="62" height="88" rx="9" fill="#FFFDF8" stroke="#D7CBB6" strokeWidth="1.8" />
        <text x="9" y="21" fill="#C42B2B" fontSize="14" fontWeight="900">
          Q
        </text>
        <text x="10" y="34" fill="#C42B2B" fontSize="13" fontWeight="900">
          ♥
        </text>
        <text x="31" y="61" textAnchor="middle" fill="#C42B2B" fontSize="30">
          ♥
        </text>
      </g>

      {/* Right card: Ace of Spades */}
      <g transform="translate(166, 30) rotate(7)">
        <rect width="60" height="84" rx="9" fill="#FFFDF8" stroke="#D7CBB6" strokeWidth="1.8" />
        <text x="9" y="21" fill="#1F242B" fontSize="14" fontWeight="900">
          A
        </text>
        <text x="10" y="34" fill="#1F242B" fontSize="13" fontWeight="900">
          ♠
        </text>
        <text x="30" y="59" textAnchor="middle" fill="#1F242B" fontSize="28">
          ♠
        </text>
      </g>
    </svg>
  );
}
