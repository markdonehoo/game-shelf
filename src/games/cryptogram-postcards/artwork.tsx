export function CryptogramPostcardsArtwork({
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
      <rect width="280" height="140" rx="16" fill="#F6ECE4" />

      {/* Decorative vintage airmail border stripes around inner postcard */}
      <rect
        x="22"
        y="16"
        width="236"
        height="108"
        rx="12"
        fill="#FFFDF8"
        stroke="#D4B59E"
        strokeWidth="2.5"
      />

      {/* Airmail accent bar across top */}
      <rect x="34" y="24" width="24" height="5" rx="2.5" fill="#B65A3A" />
      <rect x="64" y="24" width="24" height="5" rx="2.5" fill="#243B55" />
      <rect x="94" y="24" width="24" height="5" rx="2.5" fill="#B65A3A" />
      <rect x="124" y="24" width="24" height="5" rx="2.5" fill="#243B55" />

      {/* Faux vintage postage stamp top-right */}
      <rect
        x="202"
        y="24"
        width="44"
        height="52"
        rx="4"
        fill="#F4E5D8"
        stroke="#B65A3A"
        strokeWidth="2"
        strokeDasharray="4 2.5"
      />
      <rect x="208" y="30" width="32" height="32" rx="3" fill="#B65A3A" opacity="0.88" />
      {/* Tiny botanical leaf inside stamp */}
      <path
        d="M224 55 C224 44 231 37 234 35 C226 36 218 42 218 52 Z"
        fill="#FFFDF8"
      />
      <line x1="221" y1="56" x2="229" y2="41" stroke="#F4BE52" strokeWidth="1.75" strokeLinecap="round" />
      <text
        x="224"
        y="72"
        textAnchor="middle"
        fill="#B65A3A"
        fontSize="8.5"
        fontWeight="800"
      >
        5¢ POST
      </text>

      {/* Circular postmark waves */}
      <circle
        cx="182"
        cy="48"
        r="15"
        stroke="#243B55"
        strokeWidth="1.5"
        strokeDasharray="3 2"
        opacity="0.45"
      />
      <path
        d="M158 42 Q165 39 172 42 M158 48 Q165 45 172 48 M158 54 Q165 51 172 54"
        stroke="#243B55"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.4"
      />

      {/* Cipher tiles preview on left side of postcard */}
      {[
        { x: 36, plain: 'T', cipher: 'Q', active: false },
        { x: 64, plain: 'E', cipher: 'M', active: true },
        { x: 92, plain: 'A', cipher: 'Z', active: false },
        { x: 120, plain: '?', cipher: 'K', active: false },
      ].map((tile) => (
        <g key={tile.x}>
          <rect
            x={tile.x}
            y="48"
            width="23"
            height="28"
            rx="6"
            fill={tile.active ? '#E0F1F0' : '#FAF5EA'}
            stroke={tile.active ? '#1E6B69' : '#D5C5AF'}
            strokeWidth={tile.active ? '2' : '1.5'}
          />
          <text
            x={tile.x + 11.5}
            y="67"
            textAnchor="middle"
            fill={tile.plain === '?' ? '#A69987' : '#24221F'}
            fontSize="13.5"
            fontWeight="800"
          >
            {tile.plain}
          </text>
          <text
            x={tile.x + 11.5}
            y="88"
            textAnchor="middle"
            fill="#B65A3A"
            fontSize="10"
            fontWeight="700"
          >
            {tile.cipher}
          </text>
        </g>
      ))}

      {/* Subtle handwritten lines at bottom */}
      <line x1="36" y1="104" x2="152" y2="104" stroke="#E4D9C5" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="36" y1="113" x2="118" y2="113" stroke="#E4D9C5" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="176" y1="98" x2="244" y2="98" stroke="#E4D9C5" strokeWidth="2" strokeLinecap="round" />
      <line x1="176" y1="109" x2="232" y2="109" stroke="#E4D9C5" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
