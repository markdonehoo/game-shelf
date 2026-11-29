import { useState } from 'react';

interface HoneycombProps {
  center: string;
  outer: string[];
  highlightedLetter: string | null;
  onLetterTap: (letter: string) => void;
}

// Flat-top regular hexagon points centered at (cx, cy) with circumradius r
function flatTopHexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i);
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

const VIEW_W = 340;
const VIEW_H = 316;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;
const HEX_R = 51;
// Exact flat-top honeycomb neighbor distance = sqrt(3) * r + gap
const NEIGHBOR_DIST = Math.sqrt(3) * HEX_R + 9;
const OUTER_ANGLES_DEG = [-90, -30, 30, 90, 150, 210];

export function Honeycomb({
  center,
  outer,
  highlightedLetter,
  onLetterTap,
}: HoneycombProps) {
  const [pressedLetter, setPressedLetter] = useState<string | null>(null);

  const cells = [
    {
      letter: center,
      x: CX,
      y: CY,
      isCenter: true,
    },
    ...outer.slice(0, 6).map((letter, idx) => {
      const rad = (Math.PI / 180) * OUTER_ANGLES_DEG[idx];
      return {
        letter,
        x: CX + NEIGHBOR_DIST * Math.cos(rad),
        y: CY + NEIGHBOR_DIST * Math.sin(rad),
        isCenter: false,
      };
    }),
  ];

  const handleActivate = (letter: string) => {
    setPressedLetter(letter);
    onLetterTap(letter);
    window.setTimeout(() => {
      setPressedLetter((prev) => (prev === letter ? null : prev));
    }, 130);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[340px] select-none sm:max-w-[368px]"
      role="group"
      aria-label="Word Hive letter honeycomb"
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="h-auto w-full overflow-visible drop-shadow-[0_10px_18px_rgba(45,34,20,0.08)]"
      >
        <defs>
          <linearGradient id="hexCenterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F5C35A" />
            <stop offset="100%" stopColor="#D98A1C" />
          </linearGradient>
          <linearGradient id="hexCenterPressed" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E19A27" />
            <stop offset="100%" stopColor="#C17612" />
          </linearGradient>
          <linearGradient id="hexOuterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="100%" stopColor="#F2E9D9" />
          </linearGradient>
          <linearGradient id="hexOuterPressed" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EDE2CE" />
            <stop offset="100%" stopColor="#DFD1B8" />
          </linearGradient>
        </defs>

        {cells.map((cell) => {
          const isActive =
            pressedLetter === cell.letter || highlightedLetter === cell.letter;
          const fill = cell.isCenter
            ? isActive
              ? 'url(#hexCenterPressed)'
              : 'url(#hexCenterGrad)'
            : isActive
              ? 'url(#hexOuterPressed)'
              : 'url(#hexOuterGrad)';
          const stroke = cell.isCenter ? '#B97110' : '#D9CCB5';

          return (
            <g
              key={`${cell.isCenter ? 'center' : 'outer'}-${cell.letter}`}
              transform={`translate(${cell.x.toFixed(2)}, ${cell.y.toFixed(2)})`}
              role="button"
              tabIndex={0}
              aria-label={
                cell.isCenter
                  ? `Center required letter ${cell.letter.toUpperCase()}`
                  : `Letter ${cell.letter.toUpperCase()}`
              }
              onClick={() => handleActivate(cell.letter)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleActivate(cell.letter);
                }
              }}
              className="cursor-pointer focus:outline-none"
              style={{ touchAction: 'manipulation' }}
            >
              <g
                style={{
                  transform: isActive ? 'scale(0.93)' : 'scale(1)',
                  transition: 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Soft wooden tile shadow base */}
                <polygon
                  points={flatTopHexPoints(0, 4, HEX_R)}
                  fill={cell.isCenter ? '#A9670E' : '#D6C8AF'}
                  opacity={isActive ? 0.35 : 0.72}
                />

                {/* Main hexagon face */}
                <polygon
                  points={flatTopHexPoints(0, 0, HEX_R)}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={cell.isCenter ? 2.5 : 2}
                  strokeLinejoin="round"
                />

                {/* Subtle inner bevel highlight */}
                <polygon
                  points={flatTopHexPoints(0, 0, HEX_R - 4.5)}
                  fill="none"
                  stroke={cell.isCenter ? 'rgba(255,253,248,0.38)' : 'rgba(255,255,255,0.75)'}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                {/* Bold legible uppercase letter */}
                <text
                  x="0"
                  y="2"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={cell.isCenter ? '#FFFDF8' : '#24221F'}
                  fontSize="31"
                  fontWeight="800"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {cell.letter.toUpperCase()}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
