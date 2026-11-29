export function TelephoneSketchbookArtwork({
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
      <rect width="280" height="140" rx="16" fill="#FBECEB" />

      {/* Spiral sketchbook pad */}
      <rect
        x="34"
        y="22"
        width="156"
        height="102"
        rx="12"
        fill="#FFFDF8"
        stroke="#DFB5B1"
        strokeWidth="2.5"
      />
      {/* Spiral binding rings along top */}
      {[54, 78, 102, 126, 150, 174].map((x) => (
        <g key={x}>
          <circle cx={x} cy="22" r="4.5" fill="#FBECEB" stroke="#C85046" strokeWidth="2" />
          <line x1={x} y1="13" x2={x} y2="20" stroke="#9D7248" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}

      {/* Playful hand-drawn doodle inside sketchbook (cat + teacup!) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Cute cat face */}
        <path
          d="M72 86 C72 68 84 58 100 58 C116 58 128 68 128 86 C128 99 116 106 100 106 C84 106 72 99 72 86 Z"
          fill="#FDF1D6"
          stroke="#24221F"
          strokeWidth="2.5"
        />
        {/* Cat ears */}
        <path d="M77 67 L75 48 L91 59" fill="#FDF1D6" stroke="#24221F" strokeWidth="2.5" />
        <path d="M123 67 L125 48 L109 59" fill="#FDF1D6" stroke="#24221F" strokeWidth="2.5" />
        {/* Eyes & smile */}
        <circle cx="90" cy="79" r="2.6" fill="#24221F" />
        <circle cx="110" cy="79" r="2.6" fill="#24221F" />
        <path d="M96 86 Q100 90 104 86" stroke="#C85046" strokeWidth="2.4" fill="none" />
        {/* Whiskers */}
        <line x1="66" y1="81" x2="77" y2="83" stroke="#24221F" strokeWidth="1.8" />
        <line x1="66" y1="89" x2="77" y2="88" stroke="#24221F" strokeWidth="1.8" />
        <line x1="123" y1="83" x2="134" y2="81" stroke="#24221F" strokeWidth="1.8" />
        <line x1="123" y1="88" x2="134" y2="89" stroke="#24221F" strokeWidth="1.8" />

        {/* Little speech bubble on right of sketchbook */}
        <rect x="142" y="44" width="36" height="24" rx="8" fill="#E0F1F0" stroke="#1E6B69" strokeWidth="2" />
        <text x="160" y="60" textAnchor="middle" fill="#1E6B69" fontSize="13" fontWeight="800">
          ?!
        </text>
      </g>

      {/* Cozy colored pencil / Surface stylus resting on right */}
      <g transform="translate(226, 74) rotate(22)">
        <rect x="-8" y="-44" width="16" height="68" rx="4" fill="#C85046" stroke="#FFFDF8" strokeWidth="1.5" />
        <rect x="-8" y="-44" width="16" height="12" rx="3" fill="#F4BE52" />
        <polygon points="-8,24 8,24 0,40" fill="#F5DFC6" stroke="#24221F" strokeWidth="1.5" />
        <polygon points="-3,34 3,34 0,40" fill="#24221F" />
      </g>

      {/* Palette dots bottom-right */}
      <circle cx="206" cy="112" r="6" fill="#C85046" />
      <circle cx="222" cy="112" r="6" fill="#D98A1C" />
      <circle cx="238" cy="112" r="6" fill="#1E6B69" />
      <circle cx="254" cy="112" r="6" fill="#243B55" />
    </svg>
  );
}
