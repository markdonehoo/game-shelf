export function WordHiveArtwork({ className = '' }: { className?: string }) {
  // Flat-top / pointy-top miniature cozy honeycomb illustration
  const hexPoints = (cx: number, cy: number, r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i);
      pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const cx = 140;
  const cy = 70;
  const r = 21;
  const dist = 39;
  const outerAngles = [-90, -30, 30, 90, 150, 210];
  const outerLetters = ['H', 'A', 'R', 'M', 'O', 'N'];

  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="280" height="140" rx="16" fill="#FAF0DA" />
      {/* Subtle decorative faint hexes */}
      <polygon points={hexPoints(46, 36, 18)} fill="#F3E1BC" opacity="0.55" />
      <polygon points={hexPoints(234, 102, 20)} fill="#F3E1BC" opacity="0.55" />

      {/* Outer 6 honeycombs */}
      {outerAngles.map((deg, idx) => {
        const rad = (Math.PI / 180) * deg;
        const hx = cx + dist * Math.cos(rad);
        const hy = cy + dist * Math.sin(rad);
        return (
          <g key={deg}>
            <polygon
              points={hexPoints(hx, hy, r)}
              fill="#FFFDF8"
              stroke="#DECAA8"
              strokeWidth="2.5"
            />
            <text
              x={hx}
              y={hy + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#24221F"
              fontSize="14"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {outerLetters[idx]}
            </text>
          </g>
        );
      })}

      {/* Center amber honeycomb */}
      <polygon
        points={hexPoints(cx, cy, r + 1)}
        fill="#E59B26"
        stroke="#C57B14"
        strokeWidth="2.5"
      />
      <text
        x={cx}
        y={cy + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFFDF8"
        fontSize="15"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        Y
      </text>
    </svg>
  );
}
