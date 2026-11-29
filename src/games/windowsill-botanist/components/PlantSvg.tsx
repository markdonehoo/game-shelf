import type { PlantSpeciesId, PlantStage, PlantVariant } from '../types';

interface PlantSvgProps {
  speciesId: PlantSpeciesId;
  stage: PlantStage;
  variant: PlantVariant;
  showPot?: boolean;
  animated?: boolean;
  className?: string;
}

const INK = '#3A3229';

function TerracottaPot() {
  return (
    <g>
      {/* Subtle sill shadow */}
      <ellipse cx="70" cy="146" rx="34" ry="6" fill="#3A3229" opacity="0.16" />
      {/* Soil mound */}
      <ellipse cx="70" cy="100" rx="28" ry="7" fill="#5B4230" stroke={INK} strokeWidth="1.6" />
      {/* Pot body */}
      <path
        d="M44 104 H96 L89 144 C88.5 146 86.5 147 84 147 H56 C53.5 147 51.5 146 51 144 L44 104 Z"
        fill="#C9704D"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Warm terracotta highlight */}
      <path d="M51 108 L55 141" stroke="#E29572" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
      {/* Pot rim */}
      <rect
        x="38"
        y="95"
        width="64"
        height="12"
        rx="4"
        fill="#D67C58"
        stroke={INK}
        strokeWidth="2"
      />
      <line x1="42" y1="99" x2="98" y2="99" stroke="#EAA688" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
    </g>
  );
}

export function PlantSvg({
  speciesId,
  stage,
  variant,
  showPot = true,
  animated = true,
  className = 'h-36 w-36',
}: PlantSvgProps) {
  const { petal, petalAccent, leaf, variegated, isRare } = variant;

  return (
    <svg
      viewBox="0 0 140 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${stage} ${speciesId}`}
    >
      {showPot && <TerracottaPot />}

      <g className={animated ? 'pm-breathe' : ''}>
        {/* ===== STAGE 1: SEEDLING ===== */}
        {stage === 'seedling' && (
          <g>
            <path d="M70 100 Q70 86 70 80" stroke={leaf} strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="62" cy="79" rx="9" ry="5" transform="rotate(-24 62 79)" fill={leaf} stroke={INK} strokeWidth="1.6" />
            <ellipse cx="78" cy="79" rx="9" ry="5" transform="rotate(24 78 79)" fill={leaf} stroke={INK} strokeWidth="1.6" />
          </g>
        )}

        {/* ===== STAGE 2: SPROUT ===== */}
        {stage === 'sprout' && (
          <g>
            <path d="M70 100 Q68 78 65 62" stroke={leaf} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M70 100 Q74 80 78 66" stroke={leaf} strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="55" cy="74" rx="13" ry="6.5" transform="rotate(-28 55 74)" fill={leaf} stroke={INK} strokeWidth="1.7" />
            <ellipse cx="86" cy="76" rx="12" ry="6" transform="rotate(28 86 76)" fill={leaf} stroke={INK} strokeWidth="1.7" />
            <ellipse cx="64" cy="56" rx="10" ry="6" transform="rotate(-15 64 56)" fill={variegated ? petalAccent : leaf} stroke={INK} strokeWidth="1.6" />
            <ellipse cx="80" cy="60" rx="9" ry="5.5" transform="rotate(20 80 60)" fill={leaf} stroke={INK} strokeWidth="1.6" />
          </g>
        )}

        {/* ===== STAGE 3: BUDDING ===== */}
        {stage === 'budding' && (
          <g>
            {/* Lush foliage stems */}
            <path d="M70 100 Q60 72 52 50" stroke={leaf} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M70 100 Q70 68 70 42" stroke={leaf} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M70 100 Q80 74 88 52" stroke={leaf} strokeWidth="3.4" strokeLinecap="round" />
            <ellipse cx="48" cy="76" rx="15" ry="7.5" transform="rotate(-30 48 76)" fill={leaf} stroke={INK} strokeWidth="1.7" />
            <ellipse cx="92" cy="76" rx="15" ry="7.5" transform="rotate(30 92 76)" fill={leaf} stroke={INK} strokeWidth="1.7" />
            <ellipse cx="58" cy="64" rx="12" ry="6" transform="rotate(-18 58 64)" fill={variegated ? petalAccent : leaf} stroke={INK} strokeWidth="1.6" />
            <ellipse cx="82" cy="66" rx="12" ry="6" transform="rotate(18 82 66)" fill={leaf} stroke={INK} strokeWidth="1.6" />
            {/* Plump colored buds hinting at the rolled variant */}
            <ellipse cx="52" cy="46" rx="6" ry="9" transform="rotate(-18 52 46)" fill={petal} stroke={INK} strokeWidth="1.7" />
            <ellipse cx="70" cy="36" rx="7.5" ry="11" fill={petal} stroke={INK} strokeWidth="1.8" />
            <ellipse cx="88" cy="48" rx="6" ry="9" transform="rotate(18 88 48)" fill={petalAccent} stroke={INK} strokeWidth="1.7" />
          </g>
        )}

        {/* ===== STAGE 4: FULL BLOOM (12 distinct species!) ===== */}
        {stage === 'bloom' && (
          <g>
            {/* 1. ENGLISH LAVENDER */}
            {speciesId === 'lavender' && (
              <g>
                {[
                  [50, 34, -14],
                  [62, 24, -5],
                  [76, 22, 5],
                  [89, 34, 15],
                ].map(([tx, ty, rot], idx) => (
                  <g key={idx}>
                    <path d={`M70 100 Q${(70 + tx) / 2} 72 ${tx} ${ty}`} stroke={leaf} strokeWidth="2.8" strokeLinecap="round" />
                    <g transform={`translate(${tx}, ${ty}) rotate(${rot})`}>
                      {[0, 7, 14, 21].map((dy, j) => (
                        <g key={j}>
                          <ellipse cx="-3.5" cy={dy} rx="4" ry="3.2" fill={j % 2 === 0 ? petal : petalAccent} stroke={INK} strokeWidth="1.1" />
                          <ellipse cx="3.5" cy={dy + 2} rx="4" ry="3.2" fill={j % 2 === 0 ? petalAccent : petal} stroke={INK} strokeWidth="1.1" />
                        </g>
                      ))}
                    </g>
                  </g>
                ))}
                <ellipse cx="52" cy="88" rx="14" ry="5" transform="rotate(-25 52 88)" fill={leaf} stroke={INK} strokeWidth="1.5" />
                <ellipse cx="88" cy="88" rx="14" ry="5" transform="rotate(25 88 88)" fill={leaf} stroke={INK} strokeWidth="1.5" />
              </g>
            )}

            {/* 2. SUNBURST SUNFLOWER */}
            {speciesId === 'sunflower' && (
              <g>
                <path d="M70 100 Q72 72 70 46" stroke={leaf} strokeWidth="5" strokeLinecap="round" />
                <ellipse cx="51" cy="78" rx="16" ry="8" transform="rotate(-28 51 78)" fill={leaf} stroke={INK} strokeWidth="1.8" />
                <ellipse cx="89" cy="72" rx="15" ry="7.5" transform="rotate(25 89 72)" fill={leaf} stroke={INK} strokeWidth="1.8" />
                <g transform="translate(70, 42)">
                  {Array.from({ length: 12 }, (_, i) => (
                    <ellipse
                      key={i}
                      cx="0"
                      cy="-21"
                      rx="6.2"
                      ry="13"
                      transform={`rotate(${i * 30})`}
                      fill={petal}
                      stroke={INK}
                      strokeWidth="1.4"
                    />
                  ))}
                  <circle cx="0" cy="0" r="14" fill={petalAccent} stroke={INK} strokeWidth="2" />
                  <circle cx="-4" cy="-3" r="1.5" fill="#FBE5A2" opacity="0.6" />
                  <circle cx="4" cy="-2" r="1.5" fill="#FBE5A2" opacity="0.6" />
                  <circle cx="0" cy="4" r="1.5" fill="#FBE5A2" opacity="0.6" />
                </g>
              </g>
            )}

            {/* 3. TRAILING IVY */}
            {speciesId === 'ivy' && (
              <g>
                {/* Arching & cascading vines spilling over the pot rim */}
                <path d="M64 98 C46 72 28 84 26 126" stroke={leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M76 98 C94 70 112 86 112 130" stroke={leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M70 98 C66 64 80 54 72 42" stroke={leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
                {[
                  [52, 76, -25],
                  [35, 86, -40],
                  [27, 108, -15],
                  [28, 126, 5],
                  [88, 76, 25],
                  [105, 88, 40],
                  [112, 110, 15],
                  [110, 128, -5],
                  [70, 52, 0],
                  [60, 62, -18],
                  [82, 62, 18],
                ].map(([lx, ly, rot], idx) => (
                  <g key={idx} transform={`translate(${lx}, ${ly}) rotate(${rot})`}>
                    <path
                      d="M0 -10 L7 -3 L10 5 L0 9 L-10 5 L-7 -3 Z"
                      fill={idx % 2 === 0 ? petal : leaf}
                      stroke={INK}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {variegated && (
                      <path
                        d="M0 -7 L4 -2 L6 3 L0 5 L-6 3 L-4 -2 Z"
                        fill={petalAccent}
                        opacity="0.7"
                      />
                    )}
                  </g>
                ))}
              </g>
            )}

            {/* 4. TEACUP ROSE */}
            {speciesId === 'rose' && (
              <g>
                <path d="M70 100 Q54 74 46 54" stroke={leaf} strokeWidth="3.2" strokeLinecap="round" />
                <path d="M70 100 Q70 70 70 42" stroke={leaf} strokeWidth="3.6" strokeLinecap="round" />
                <path d="M70 100 Q86 74 94 56" stroke={leaf} strokeWidth="3.2" strokeLinecap="round" />
                <ellipse cx="46" cy="82" rx="14" ry="7" transform="rotate(-24 46 82)" fill={leaf} stroke={INK} strokeWidth="1.6" />
                <ellipse cx="94" cy="82" rx="14" ry="7" transform="rotate(24 94 82)" fill={leaf} stroke={INK} strokeWidth="1.6" />
                {[
                  [46, 52, 11],
                  [70, 38, 15],
                  [94, 54, 11],
                ].map(([rx, ry, rr], i) => (
                  <g key={i} transform={`translate(${rx}, ${ry})`}>
                    <circle cx="0" cy="0" r={rr} fill={petal} stroke={INK} strokeWidth="1.8" />
                    <circle cx="0" cy="0" r={rr * 0.65} fill={petalAccent} stroke={INK} strokeWidth="1.3" />
                    <path
                      d={`M ${-rr * 0.35} 0 C ${-rr * 0.35} ${-rr * 0.4} ${rr * 0.35} ${-rr * 0.4} ${rr * 0.35} 0 C ${rr * 0.35} ${rr * 0.35} ${-rr * 0.2} ${rr * 0.35} 0 0`}
                      stroke={INK}
                      strokeWidth="1.4"
                      fill="none"
                    />
                  </g>
                ))}
              </g>
            )}

            {/* 5. MOONLIGHT ORCHID */}
            {speciesId === 'orchid' && (
              <g>
                <ellipse cx="52" cy="90" rx="22" ry="8" transform="rotate(-18 52 90)" fill={leaf} stroke={INK} strokeWidth="1.8" />
                <ellipse cx="88" cy="90" rx="22" ry="8" transform="rotate(18 88 90)" fill={leaf} stroke={INK} strokeWidth="1.8" />
                <path d="M68 98 C64 62 72 28 102 36" stroke={leaf} strokeWidth="3.4" fill="none" strokeLinecap="round" />
                {[
                  [68, 54, 0.85],
                  [80, 36, 1],
                  [98, 42, 0.85],
                ].map(([ox, oy, sc], idx) => (
                  <g key={idx} transform={`translate(${ox}, ${oy}) scale(${sc})`}>
                    <ellipse cx="-11" cy="0" rx="10" ry="8" fill={petal} stroke={INK} strokeWidth="1.5" />
                    <ellipse cx="11" cy="0" rx="10" ry="8" fill={petal} stroke={INK} strokeWidth="1.5" />
                    <ellipse cx="0" cy="-9" rx="7" ry="9" fill={petal} stroke={INK} strokeWidth="1.5" />
                    <ellipse cx="0" cy="8" rx="6" ry="7" fill={petalAccent} stroke={INK} strokeWidth="1.4" />
                    <circle cx="0" cy="2" r="3" fill="#F2B830" />
                  </g>
                ))}
              </g>
            )}

            {/* 6. WILD STRAWBERRY */}
            {speciesId === 'strawberry' && (
              <g>
                <path d="M70 98 Q46 72 38 92" stroke={leaf} strokeWidth="2.8" fill="none" />
                <path d="M70 98 Q94 72 102 90" stroke={leaf} strokeWidth="2.8" fill="none" />
                <path d="M70 98 Q70 64 70 52" stroke={leaf} strokeWidth="3.2" fill="none" />
                <ellipse cx="54" cy="78" rx="14" ry="8" transform="rotate(-20 54 78)" fill={leaf} stroke={INK} strokeWidth="1.7" />
                <ellipse cx="86" cy="78" rx="14" ry="8" transform="rotate(20 86 78)" fill={leaf} stroke={INK} strokeWidth="1.7" />
                {/* Delicate white blossoms */}
                {[
                  [60, 52],
                  [80, 54],
                ].map(([fx, fy], idx) => (
                  <g key={idx} transform={`translate(${fx}, ${fy})`}>
                    {[0, 72, 144, 216, 288].map((a) => (
                      <circle
                        key={a}
                        cx={Math.cos((a * Math.PI) / 180) * 6}
                        cy={Math.sin((a * Math.PI) / 180) * 6}
                        r="4"
                        fill={petalAccent}
                        stroke={INK}
                        strokeWidth="1.2"
                      />
                    ))}
                    <circle cx="0" cy="0" r="3.2" fill="#F2B830" />
                  </g>
                ))}
                {/* Plump hanging berries */}
                {[
                  [38, 96],
                  [70, 82],
                  [102, 94],
                ].map(([bx, by], idx) => (
                  <g key={idx} transform={`translate(${bx}, ${by})`}>
                    <path
                      d="M-8 -4 C-8 -10 8 -10 8 -4 C8 4 3 11 0 12 C-3 11 -8 4 -8 -4 Z"
                      fill={petal}
                      stroke={INK}
                      strokeWidth="1.7"
                    />
                    <circle cx="-2.5" cy="0" r="1" fill="#FFFDF8" />
                    <circle cx="2.5" cy="1" r="1" fill="#FFFDF8" />
                    <circle cx="0" cy="5" r="1" fill="#FFFDF8" />
                  </g>
                ))}
              </g>
            )}

            {/* 7. BLUEBELL CLUSTER */}
            {speciesId === 'bluebell' && (
              <g>
                <path d="M62 100 Q48 76 42 54" stroke={leaf} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M78 100 Q92 76 98 56" stroke={leaf} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M68 100 C64 56 68 32 94 34" stroke={leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M72 100 C72 60 66 36 46 38" stroke={leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
                {[
                  [50, 42, -12],
                  [60, 38, -5],
                  [76, 34, 8],
                  [90, 38, 16],
                  [84, 52, 12],
                ].map(([bx, by, rot], idx) => (
                  <g key={idx} transform={`translate(${bx}, ${by}) rotate(${rot})`}>
                    <path
                      d="M0 0 C-7 3 -9 12 -10 16 Q-5 13 0 16 Q5 13 10 16 C9 12 7 3 0 0 Z"
                      fill={idx % 2 === 0 ? petal : petalAccent}
                      stroke={INK}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}
              </g>
            )}

            {/* 8. GOLDEN FERN */}
            {speciesId === 'fern' && (
              <g>
                {[
                  ['M70 98 Q46 66 26 52', -35],
                  ['M70 98 Q56 58 46 28', -16],
                  ['M70 98 Q70 52 70 22', 0],
                  ['M70 98 Q84 58 94 28', 16],
                  ['M70 98 Q94 66 114 52', 35],
                ].map(([d, rot], idx) => (
                  <g key={idx}>
                    <path d={d as string} stroke={leaf} strokeWidth="2.8" fill="none" strokeLinecap="round" />
                    <g transform={`translate(70, 96) rotate(${rot})`}>
                      {[-24, -36, -48, -60, -70].map((ly, j) => (
                        <g key={j}>
                          <ellipse cx="-8" cy={ly} rx="8" ry="3.5" transform={`rotate(-18 -8 ${ly})`} fill={j >= 3 && variegated ? petalAccent : petal} stroke={INK} strokeWidth="1.2" />
                          <ellipse cx="8" cy={ly} rx="8" ry="3.5" transform={`rotate(18 8 ${ly})`} fill={j >= 3 && variegated ? petalAccent : petal} stroke={INK} strokeWidth="1.2" />
                        </g>
                      ))}
                    </g>
                  </g>
                ))}
              </g>
            )}

            {/* 9. CAMELLIA */}
            {speciesId === 'camellia' && (
              <g>
                <ellipse cx="44" cy="78" rx="18" ry="10" transform="rotate(-24 44 78)" fill={leaf} stroke={INK} strokeWidth="1.8" />
                <ellipse cx="96" cy="78" rx="18" ry="10" transform="rotate(24 96 78)" fill={leaf} stroke={INK} strokeWidth="1.8" />
                <ellipse cx="52" cy="54" rx="14" ry="8" transform="rotate(-35 52 54)" fill={leaf} stroke={INK} strokeWidth="1.7" />
                <ellipse cx="88" cy="54" rx="14" ry="8" transform="rotate(35 88 54)" fill={leaf} stroke={INK} strokeWidth="1.7" />
                <g transform="translate(70, 56)">
                  {Array.from({ length: 8 }, (_, i) => (
                    <ellipse
                      key={`o-${i}`}
                      cx="0"
                      cy="-16"
                      rx="9"
                      ry="11"
                      transform={`rotate(${i * 45})`}
                      fill={petal}
                      stroke={INK}
                      strokeWidth="1.5"
                    />
                  ))}
                  {Array.from({ length: 6 }, (_, i) => (
                    <ellipse
                      key={`i-${i}`}
                      cx="0"
                      cy="-9"
                      rx="6.5"
                      ry="8"
                      transform={`rotate(${i * 60 + 20})`}
                      fill={petalAccent}
                      stroke={INK}
                      strokeWidth="1.3"
                    />
                  ))}
                  <circle cx="0" cy="0" r="6" fill="#F2B830" stroke={INK} strokeWidth="1.3" />
                </g>
              </g>
            )}

            {/* 10. SWEET PEA */}
            {speciesId === 'sweet-pea' && (
              <g>
                {/* Trellis sticks */}
                <line x1="56" y1="98" x2="64" y2="26" stroke="#8C5A32" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="84" y1="98" x2="76" y2="26" stroke="#8C5A32" strokeWidth="2.5" strokeLinecap="round" />
                {/* Twining vine */}
                <path d="M70 98 C50 82 90 66 62 46 C50 36 82 28 72 22" stroke={leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
                <ellipse cx="50" cy="80" rx="11" ry="6" transform="rotate(-22 50 80)" fill={leaf} stroke={INK} strokeWidth="1.5" />
                <ellipse cx="90" cy="70" rx="11" ry="6" transform="rotate(22 90 70)" fill={leaf} stroke={INK} strokeWidth="1.5" />
                {/* Butterfly blossoms */}
                {[
                  [56, 56],
                  [80, 44],
                  [66, 30],
                ].map(([px, py], idx) => (
                  <g key={idx} transform={`translate(${px}, ${py})`}>
                    <ellipse cx="-7" cy="-4" rx="9" ry="7" transform="rotate(-20 -7 -4)" fill={petal} stroke={INK} strokeWidth="1.5" />
                    <ellipse cx="7" cy="-4" rx="9" ry="7" transform="rotate(20 7 -4)" fill={petal} stroke={INK} strokeWidth="1.5" />
                    <ellipse cx="0" cy="4" rx="7" ry="6" fill={petalAccent} stroke={INK} strokeWidth="1.4" />
                  </g>
                ))}
              </g>
            )}

            {/* 11. FOXGLOVE */}
            {speciesId === 'foxglove' && (
              <g>
                <ellipse cx="48" cy="88" rx="18" ry="8" transform="rotate(-22 48 88)" fill={leaf} stroke={INK} strokeWidth="1.7" />
                <ellipse cx="92" cy="88" rx="18" ry="8" transform="rotate(22 92 88)" fill={leaf} stroke={INK} strokeWidth="1.7" />
                <line x1="70" y1="98" x2="70" y2="20" stroke={leaf} strokeWidth="4" strokeLinecap="round" />
                {[
                  [58, 72, -25],
                  [82, 66, 25],
                  [59, 54, -22],
                  [81, 48, 22],
                  [61, 36, -18],
                  [79, 32, 18],
                  [70, 22, 0],
                ].map(([fx, fy, rot], idx) => (
                  <g key={idx} transform={`translate(${fx}, ${fy}) rotate(${rot})`}>
                    <ellipse cx="0" cy="0" rx="7.5" ry="10" fill={petal} stroke={INK} strokeWidth="1.5" />
                    <circle cx="0" cy="3" r="3.5" fill={petalAccent} />
                  </g>
                ))}
              </g>
            )}

            {/* 12. MONSTERA */}
            {speciesId === 'monstera' && (
              <g>
                <path d="M70 98 Q52 74 44 58" stroke={leaf} strokeWidth="4" strokeLinecap="round" />
                <path d="M70 98 Q70 68 70 42" stroke={leaf} strokeWidth="4.4" strokeLinecap="round" />
                <path d="M70 98 Q88 74 96 58" stroke={leaf} strokeWidth="4" strokeLinecap="round" />
                {[
                  [44, 58, -28, 0.78],
                  [96, 58, 28, 0.78],
                  [70, 42, 0, 1],
                ].map(([mx, my, rot, sc], idx) => (
                  <g key={idx} transform={`translate(${mx}, ${my}) rotate(${rot}) scale(${sc})`}>
                    <path
                      d="M0 -24 C18 -24 26 -6 22 10 C18 22 6 24 0 18 C-6 24 -18 22 -22 10 C-26 -6 -18 -24 0 -24 Z"
                      fill={idx === 2 ? petal : leaf}
                      stroke={INK}
                      strokeWidth="2"
                    />
                    {variegated && (
                      <path
                        d="M0 -22 C16 -22 22 -6 19 8 C12 6 6 2 0 0 Z"
                        fill={petalAccent}
                        opacity="0.88"
                      />
                    )}
                    {/* Signature Monstera fenestration slits */}
                    <line x1="0" y1="-20" x2="0" y2="16" stroke={INK} strokeWidth="1.6" opacity="0.55" />
                    <ellipse cx="-11" cy="-6" rx="4" ry="2.2" transform="rotate(-15 -11 -6)" fill="#FFFDF8" opacity="0.85" />
                    <ellipse cx="11" cy="-6" rx="4" ry="2.2" transform="rotate(15 11 -6)" fill="#FFFDF8" opacity="0.85" />
                    <ellipse cx="-12" cy="5" rx="4.5" ry="2.2" transform="rotate(-10 -12 5)" fill="#FFFDF8" opacity="0.85" />
                    <ellipse cx="12" cy="5" rx="4.5" ry="2.2" transform="rotate(10 12 5)" fill="#FFFDF8" opacity="0.85" />
                  </g>
                ))}
              </g>
            )}

            {/* Subtle golden sparkle glint for Rare Morph Full Blooms */}
            {isRare && (
              <g fill="#F4BE52" stroke={INK} strokeWidth="0.9">
                <polygon points="108,22 110,27 115,29 110,31 108,36 106,31 101,29 106,27" />
                <circle cx="30" cy="34" r="3" />
              </g>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}
