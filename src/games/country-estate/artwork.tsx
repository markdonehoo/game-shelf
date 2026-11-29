interface ArtworkProps {
  className?: string;
}

export function CountryEstateArtwork({ className }: ArtworkProps) {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Golden October Regency dusk sky */}
      <rect width="400" height="200" fill="url(#estate-sky)" />
      <circle cx="318" cy="48" r="28" fill="#FBE4A4" opacity="0.88" />
      <circle cx="318" cy="48" r="42" fill="#FBE4A4" opacity="0.22" />

      {/* Distant Derbyshire hills */}
      <path d="M0 144 Q110 108 215 134 T400 124 L400 200 L0 200 Z" fill="#C9C0A6" opacity="0.65" />

      {/* Georgian Country Manor Silhouette (Pemberton Hall) */}
      <g transform="translate(88, 62)">
        {/* Side wings */}
        <rect x="0" y="34" width="224" height="58" rx="2" fill="#EFE4CC" stroke="#5A4637" strokeWidth="2" />
        {/* Center pavilion & pediment */}
        <rect x="52" y="18" width="120" height="74" fill="#F7EEDB" stroke="#5A4637" strokeWidth="2" />
        <polygon points="44,20 112,-6 180,20" fill="#7D3244" stroke="#5A4637" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="112" cy="9" r="5" fill="#FBE4A4" stroke="#5A4637" strokeWidth="1.4" />

        {/* Chimneys */}
        <rect x="18" y="14" width="10" height="20" fill="#8C6D56" stroke="#5A4637" strokeWidth="1.5" />
        <rect x="196" y="14" width="10" height="20" fill="#8C6D56" stroke="#5A4637" strokeWidth="1.5" />

        {/* Warm lantern-lit Georgian windows */}
        {[14, 32, 176, 194].map((wx) => (
          <g key={`wing-${wx}`}>
            <rect x={wx} y="44" width="12" height="16" rx="1.5" fill="#F7D77F" stroke="#5A4637" strokeWidth="1.3" />
            <rect x={wx} y="66" width="12" height="16" rx="1.5" fill="#F7D77F" stroke="#5A4637" strokeWidth="1.3" />
          </g>
        ))}
        {[66, 86, 126, 146].map((wx) => (
          <g key={`main-${wx}`}>
            <rect x={wx} y="30" width="12" height="18" rx="1.5" fill="#FCE294" stroke="#5A4637" strokeWidth="1.3" />
            <rect x={wx} y="58" width="12" height="20" rx="1.5" fill="#FCE294" stroke="#5A4637" strokeWidth="1.3" />
          </g>
        ))}

        {/* Arched front portico doorway */}
        <path d="M103 92 V64 C103 58 121 58 121 64 V92 Z" fill="#7D3244" stroke="#5A4637" strokeWidth="1.8" />
        <path d="M105 64 C105 60 119 60 119 64 Z" fill="#FBE4A4" />
      </g>

      {/* Lawn & Chestnut Avenue */}
      <path d="M0 152 Q200 144 400 152 L400 200 L0 200 Z" fill="#8BA878" />
      {/* Winding gravel drive */}
      <path d="M188 154 L212 154 L250 200 L150 200 Z" fill="#E8DCC3" />

      {/* Autumn Chestnut Trees framing left & right */}
      <g>
        <rect x="46" y="132" width="8" height="32" fill="#6E4E37" />
        <circle cx="50" cy="118" r="24" fill="#B56E42" opacity="0.92" />
        <circle cx="36" cy="126" r="16" fill="#C98A4B" opacity="0.9" />
        <circle cx="64" cy="126" r="15" fill="#9D5836" opacity="0.88" />
      </g>
      <g>
        <rect x="346" y="134" width="8" height="30" fill="#6E4E37" />
        <circle cx="350" cy="120" r="23" fill="#6E8E5A" opacity="0.94" />
        <circle cx="336" cy="128" r="15" fill="#89A86F" opacity="0.9" />
        <circle cx="364" cy="127" r="15" fill="#5A7A49" opacity="0.9" />
      </g>

      {/* Subtle gilded double-rule corner framing */}
      <rect x="10" y="10" width="380" height="180" rx="10" stroke="#7D3244" strokeOpacity="0.22" strokeWidth="1.5" />

      <defs>
        <linearGradient id="estate-sky" x1="0" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E5E0" />
          <stop offset="55%" stopColor="#FAF0DA" />
          <stop offset="100%" stopColor="#E6DFC5" />
        </linearGradient>
      </defs>
    </svg>
  );
}
