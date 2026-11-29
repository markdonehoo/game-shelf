export function CozyMiniCrosswordsArtwork({
  className = '',
}: {
  className?: string;
}) {
  const cells = [
    ['#', 'T', 'E', 'A', '#'],
    ['S', 'C', 'O', 'N', 'E'],
    ['M', 'A', 'P', 'L', 'E'],
    ['#', 'R', 'E', 'A', 'D'],
  ];

  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="280" height="140" rx="16" fill="#E8EEF6" />

      {/* Warm paper crossword card */}
      <rect
        x="24"
        y="14"
        width="148"
        height="112"
        rx="12"
        fill="#FFFDF8"
        stroke="#BFCDE0"
        strokeWidth="2.2"
      />

      {/* Crisp 5x4 preview of mini crossword */}
      {cells.map((row, r) =>
        row.map((ch, c) => {
          const x = 35 + c * 25;
          const y = 21 + r * 24.5;
          const isBlack = ch === '#';
          const isActiveRow = r === 1;
          const isActiveCell = r === 1 && c === 2;
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width="24"
                height="23.5"
                rx="3"
                fill={
                  isBlack
                    ? '#2F4668'
                    : isActiveCell
                      ? '#F4BE52'
                      : isActiveRow
                        ? '#DFEBFA'
                        : '#FFFDF8'
                }
                stroke="#B5C5DA"
                strokeWidth="1.2"
              />
              {!isBlack && (
                <text
                  x={x + 12}
                  y={y + 16.5}
                  textAnchor="middle"
                  fill="#24221F"
                  fontSize="12.5"
                  fontWeight="800"
                >
                  {ch}
                </text>
              )}
            </g>
          );
        })
      )}

      {/* Clue card preview on right */}
      <rect
        x="184"
        y="22"
        width="74"
        height="96"
        rx="12"
        fill="#FFFDF8"
        stroke="#C7D4E6"
        strokeWidth="2"
      />
      <rect x="194" y="34" width="32" height="7" rx="3.5" fill="#3B5B8A" />
      <rect x="194" y="48" width="54" height="5" rx="2.5" fill="#C4D1E3" />
      <rect x="194" y="59" width="46" height="5" rx="2.5" fill="#C4D1E3" />

      <rect x="194" y="76" width="28" height="7" rx="3.5" fill="#D98A1C" />
      <rect x="194" y="90" width="52" height="5" rx="2.5" fill="#E3D7C3" />
      <rect x="194" y="101" width="40" height="5" rx="2.5" fill="#E3D7C3" />
    </svg>
  );
}
