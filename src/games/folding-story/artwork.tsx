export function FoldingStoryArtwork({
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
      <rect width="280" height="140" rx="16" fill="#F4ECE2" />

      {/* Accordion-folded parchment paper panels */}
      {/* Fold 1 (top-left tucked back) */}
      <polygon
        points="42,26 116,18 116,114 42,122"
        fill="#EFE4D4"
        stroke="#C5AA8C"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Fold 2 (middle bright panel) */}
      <polygon
        points="116,18 190,28 190,124 116,114"
        fill="#FFFDF8"
        stroke="#B3916E"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Fold 3 (right warm panel) */}
      <polygon
        points="190,28 242,20 242,116 190,124"
        fill="#F7EFE2"
        stroke="#C5AA8C"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Subtle handwritten lines across folds */}
      <line x1="56" y1="46" x2="102" y2="41" stroke="#C5AA8C" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <line x1="56" y1="62" x2="96" y2="57" stroke="#C5AA8C" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      <line x1="56" y1="78" x2="104" y2="73" stroke="#C5AA8C" strokeWidth="3" strokeLinecap="round" opacity="0.5" />

      <line x1="129" y1="46" x2="177" y2="52" stroke="#8C5A32" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
      <line x1="129" y1="62" x2="173" y2="68" stroke="#8C5A32" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <line x1="129" y1="78" x2="176" y2="84" stroke="#1E6B69" strokeWidth="3.2" strokeLinecap="round" opacity="0.75" />
      <line x1="129" y1="94" x2="164" y2="99" stroke="#8C5A32" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />

      <line x1="201" y1="50" x2="230" y2="45" stroke="#D98A1C" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
      <line x1="201" y1="66" x2="227" y2="61" stroke="#C5AA8C" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <line x1="201" y1="82" x2="231" y2="77" stroke="#C5AA8C" strokeWidth="3" strokeLinecap="round" opacity="0.5" />

      {/* Feather quill pen resting diagonally */}
      <path
        d="M214 92 C232 72 246 46 254 24 C236 30 218 46 206 68 L194 98 L214 92 Z"
        fill="#8C5A32"
        stroke="#FFFDF8"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M194 98 L244 36"
        stroke="#F4BE52"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Little wax seal accent bottom-left */}
      <circle cx="52" cy="108" r="10" fill="#B94A3E" stroke="#FFFDF8" strokeWidth="1.8" />
      <circle cx="52" cy="108" r="5" fill="none" stroke="#F4BE52" strokeWidth="1.4" />
    </svg>
  );
}
