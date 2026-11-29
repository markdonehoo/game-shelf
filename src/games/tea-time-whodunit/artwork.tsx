export function TeaTimeWhodunitArtwork({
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
      <rect width="280" height="140" rx="16" fill="#F2E7EE" />

      {/* Mini cozy logic grid card on the left */}
      <rect
        x="26"
        y="22"
        width="104"
        height="96"
        rx="12"
        fill="#FFFDF8"
        stroke="#D4BACC"
        strokeWidth="2.5"
      />
      {/* Grid lines */}
      <line x1="60" y1="22" x2="60" y2="118" stroke="#E7D8E2" strokeWidth="1.75" />
      <line x1="95" y1="22" x2="95" y2="118" stroke="#E7D8E2" strokeWidth="1.75" />
      <line x1="26" y1="54" x2="130" y2="54" stroke="#E7D8E2" strokeWidth="1.75" />
      <line x1="26" y1="86" x2="130" y2="86" stroke="#E7D8E2" strokeWidth="1.75" />

      {/* Grid checkmarks and crosses */}
      <path
        d="M37 38 L42 43 L51 32"
        stroke="#1E6B69"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M72 33 L82 43 M82 33 L72 43"
        stroke="#B94A3E"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M106 33 L116 43 M116 33 L106 43"
        stroke="#B94A3E"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M71 70 L76 75 L85 64"
        stroke="#1E6B69"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M105 102 L110 107 L119 96"
        stroke="#D98A1C"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Charming porcelain teacup & saucer on the right */}
      <ellipse cx="204" cy="108" rx="46" ry="9" fill="#E1CDD9" />
      <ellipse cx="204" cy="104" rx="42" ry="7" fill="#FFFDF8" stroke="#C5A3B9" strokeWidth="2" />
      {/* Cup handle */}
      <path
        d="M234 68 C252 68 252 92 232 94"
        stroke="#6D3B56"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Cup body */}
      <path
        d="M170 62 H238 L231 94 C229 102 218 106 204 106 C190 106 179 102 177 94 Z"
        fill="#6D3B56"
      />
      {/* Gold decorative stripe on teacup */}
      <path d="M174 75 H234" stroke="#F4BE52" strokeWidth="3.5" opacity="0.9" />
      {/* Tea surface */}
      <ellipse cx="204" cy="62" rx="34" ry="7" fill="#FFFDF8" stroke="#6D3B56" strokeWidth="2.5" />
      <ellipse cx="204" cy="62" rx="28" ry="4.5" fill="#C97D2B" opacity="0.85" />

      {/* Gentle curling steam wisps */}
      <path
        d="M192 48 C188 40 198 34 194 25"
        stroke="#6D3B56"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M206 46 C202 37 212 31 208 21"
        stroke="#D98A1C"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M220 49 C217 41 225 36 222 28"
        stroke="#6D3B56"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.4"
      />

      {/* Brass magnifying glass peeking at bottom-center */}
      <circle
        cx="148"
        cy="96"
        r="17"
        fill="#FFFDF8"
        fillOpacity="0.92"
        stroke="#D98A1C"
        strokeWidth="4"
      />
      <line
        x1="160"
        y1="108"
        x2="173"
        y2="122"
        stroke="#9D7248"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
