interface ArtworkProps {
  className?: string;
}

export function ConnectionsArtwork({ className }: ArtworkProps) {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="400" height="200" fill="url(#conn-bg)" />
      <circle cx="52" cy="172" r="56" fill="#F6DF8D" opacity="0.45" />
      <circle cx="356" cy="34" r="52" fill="#D3BCE2" opacity="0.5" />

      {/* Main 4x4 board preview */}
      <g transform="translate(56, 22)">
        {/* Solved Yellow Category Banner */}
        <rect
          x="0"
          y="0"
          width="288"
          height="36"
          rx="10"
          fill="#F6DF8D"
          stroke="#DFBE52"
          strokeWidth="1.5"
        />
        <text
          x="144"
          y="16"
          textAnchor="middle"
          fill="#2B2413"
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="0.8"
          fontFamily="system-ui, sans-serif"
        >
          AFTERNOON TEA TREATS
        </text>
        <text
          x="144"
          y="29"
          textAnchor="middle"
          fill="#4E4223"
          fontSize="8"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
        >
          CRUMPET · MACARON · SCONE · SHORTBREAD
        </text>

        {/* Solved Green Category Banner */}
        <rect
          x="0"
          y="44"
          width="288"
          height="36"
          rx="10"
          fill="#B9D8A8"
          stroke="#8CB876"
          strokeWidth="1.5"
        />
        <text
          x="144"
          y="60"
          textAnchor="middle"
          fill="#1E2E1A"
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="0.8"
          fontFamily="system-ui, sans-serif"
        >
          THE GREAT LAKES
        </text>
        <text
          x="144"
          y="73"
          textAnchor="middle"
          fill="#2E4528"
          fontSize="8"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
        >
          ERIE · HURON · MICHIGAN · SUPERIOR
        </text>

        {/* Row 3: Interactive tiles (2 selected in deep ink) */}
        {[
          { x: 0, label: 'LIBERTY', selected: true },
          { x: 74, label: 'TINKER', selected: true },
          { x: 148, label: 'SONNET', selected: false },
          { x: 222, label: 'HAIKU', selected: false },
        ].map((tile) => (
          <g key={tile.label} transform={`translate(${tile.x}, 88)`}>
            <rect
              width="66"
              height="30"
              rx="8"
              fill={tile.selected ? '#24221F' : '#FFFDF8'}
              stroke={tile.selected ? '#24221F' : '#D8CCB8'}
              strokeWidth="1.5"
            />
            <text
              x="33"
              y="18.5"
              textAnchor="middle"
              fill={tile.selected ? '#FFFDF8' : '#24221F'}
              fontSize="8.5"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              {tile.label}
            </text>
          </g>
        ))}

        {/* Row 4: Interactive tiles (2 selected in deep ink) */}
        {[
          { x: 0, label: 'BALLAD', selected: false },
          { x: 74, label: 'COW', selected: true },
          { x: 148, label: 'LIMERICK', selected: false },
          { x: 222, label: 'DUMB', selected: true },
        ].map((tile) => (
          <g key={tile.label} transform={`translate(${tile.x}, 126)`}>
            <rect
              width="66"
              height="30"
              rx="8"
              fill={tile.selected ? '#24221F' : '#FFFDF8'}
              stroke={tile.selected ? '#24221F' : '#D8CCB8'}
              strokeWidth="1.5"
            />
            <text
              x="33"
              y="18.5"
              textAnchor="middle"
              fill={tile.selected ? '#FFFDF8' : '#24221F'}
              fontSize="8.5"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              {tile.label}
            </text>
          </g>
        ))}
      </g>

      {/* Four colored tier dots badge */}
      <g transform="translate(174, 184)">
        <circle cx="0" cy="0" r="4.5" fill="#E3B93B" />
        <circle cx="17" cy="0" r="4.5" fill="#6EA358" />
        <circle cx="34" cy="0" r="4.5" fill="#5689BD" />
        <circle cx="51" cy="0" r="4.5" fill="#8E5FB0" />
      </g>

      <defs>
        <linearGradient id="conn-bg" x1="0" y1="0" x2="400" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4EEF8" />
          <stop offset="100%" stopColor="#F9F4E8" />
        </linearGradient>
      </defs>
    </svg>
  );
}
