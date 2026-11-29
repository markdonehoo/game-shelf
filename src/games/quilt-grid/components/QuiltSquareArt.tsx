import type { QuiltPuzzle } from '../types';

interface QuiltSquareArtProps {
  puzzle: QuiltPuzzle;
  className?: string;
  showStitchLines?: boolean;
}

export function QuiltSquareArt({
  puzzle,
  className = 'h-24 w-24',
  showStitchLines = true,
}: QuiltSquareArtProps) {
  const n = puzzle.size;
  const cell = 100 / n;

  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${puzzle.title} quilt square`}
    >
      {/* Warm vintage linen fabric backing */}
      <rect width="100" height="100" fill="#FAF4E8" />

      {/* Colored pixel-art fabric patches */}
      {puzzle.colorGrid.map((rowStr, r) =>
        rowStr.split('').map((ch, c) => {
          if (ch === '.') return null;
          const color = puzzle.palette[ch] ?? '#3C322A';
          return (
            <rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell + 0.25}
              height={cell + 0.25}
              fill={color}
            />
          );
        })
      )}

      {/* Subtle hand-quilted seam overlay */}
      {showStitchLines && (
        <g stroke="#24221F" strokeOpacity="0.12" strokeWidth="0.45">
          {Array.from({ length: n - 1 }, (_, i) => {
            const pos = (i + 1) * cell;
            return (
              <g key={i}>
                <line x1={pos} y1="0" x2={pos} y2="100" />
                <line x1="0" y1={pos} x2="100" y2={pos} />
              </g>
            );
          })}
          <rect
            x="2.2"
            y="2.2"
            width="95.6"
            height="95.6"
            fill="none"
            stroke="#5F594F"
            strokeOpacity="0.28"
            strokeWidth="0.9"
            strokeDasharray="2.2 1.8"
          />
        </g>
      )}
    </svg>
  );
}
