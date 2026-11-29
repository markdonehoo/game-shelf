import type { ShopUpgradeId } from '../types';

interface BookshopSceneProps {
  purchasedUpgrades: readonly ShopUpgradeId[];
  day: number;
  visitorCountLabel: string;
  isNightClosed?: boolean;
  className?: string;
}

export function BookshopScene({
  purchasedUpgrades,
  day,
  visitorCountLabel,
  isNightClosed = false,
  className = '',
}: BookshopSceneProps) {
  const has = (id: ShopUpgradeId) => purchasedUpgrades.includes(id);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-oak bg-card shadow-sm ${className}`}
    >
      <svg
        viewBox="0 0 720 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-auto w-full"
        aria-label="Your cozy village bookshop interior"
      >
        {/* Warm Plaster Wall & Timber Wainscoting */}
        <rect
          width="720"
          height="250"
          fill={isNightClosed ? '#EFE4D2' : '#F8F1E3'}
        />
        <rect y="182" width="720" height="68" fill="#CFAF89" />
        <line x1="0" y1="182" x2="720" y2="182" stroke="#8C6440" strokeWidth="2.5" />
        {/* Floorboard lines */}
        <line x1="0" y1="205" x2="720" y2="205" stroke="#B59168" strokeWidth="1.2" opacity="0.6" />
        <line x1="0" y1="228" x2="720" y2="228" stroke="#B59168" strokeWidth="1.2" opacity="0.6" />

        {/* Soft fireplace ambient glow when fireplace is installed */}
        {has('fireplace') && (
          <circle cx="88" cy="155" r="108" fill="url(#bs-fire-glow)" />
        )}

        {/* ===== LEFT WALL: CRACKLING FIREPLACE UPGRADE (or cozy framed poster) ===== */}
        {has('fireplace') ? (
          <g transform="translate(24, 90)">
            {/* Mantel & Brick Chimney */}
            <rect x="14" y="0" width="96" height="92" rx="4" fill="#A65341" stroke="#573825" strokeWidth="2" />
            {/* Subtle brick courses */}
            <g stroke="#853D2E" strokeWidth="1" opacity="0.6">
              <line x1="16" y1="18" x2="108" y2="18" />
              <line x1="16" y1="34" x2="108" y2="34" />
              <line x1="16" y1="50" x2="108" y2="50" />
            </g>
            {/* Wooden Mantelpiece */}
            <rect x="6" y="22" width="112" height="10" rx="3" fill="#6E4932" stroke="#462C1C" strokeWidth="1.8" />
            {/* Tiny Mantel Clock */}
            <rect x="52" y="6" width="20" height="16" rx="4" fill="#D98A1C" stroke="#462C1C" strokeWidth="1.5" />
            <circle cx="62" cy="14" r="5" fill="#FFFDF8" />
            {/* Hearth Opening */}
            <path d="M32 92 V56 C32 42 92 42 92 56 V92 Z" fill="#2D2420" stroke="#462C1C" strokeWidth="2" />
            {/* Logs */}
            <rect x="44" y="80" width="36" height="7" rx="3" fill="#6E4932" />
            {/* Warm Animated Flame */}
            <g className="pm-breathe">
              <path d="M62 54 C72 64 74 78 62 82 C50 78 52 64 62 54 Z" fill="#E87A24" />
              <path d="M62 63 C67 70 68 78 62 81 C56 78 57 70 62 63 Z" fill="#FBE07B" />
            </g>
          </g>
        ) : (
          <g transform="translate(36, 62)">
            <rect width="74" height="58" rx="6" fill="#FFFDF8" stroke="#8C6440" strokeWidth="2" />
            <rect x="6" y="6" width="62" height="46" rx="3" fill="#E8F2E4" />
            <path d="M8 46 Q30 30 66 44 L66 52 L8 52 Z" fill="#8FB07C" />
            <circle cx="52" cy="18" r="7" fill="#F4BE52" />
          </g>
        )}

        {/* ===== CENTER-LEFT: ARCHED VILLAGE BAY WINDOW ===== */}
        <g transform="translate(154, 34)">
          {/* Sky outside window */}
          <path
            d="M8 122 V48 C8 14 128 14 128 48 V122 Z"
            fill={isNightClosed ? '#2C3D5C' : '#CDE7F2'}
          />
          {isNightClosed ? (
            <>
              <circle cx="96" cy="46" r="10" fill="#FBE49F" />
              <circle cx="101" cy="43" r="8.5" fill="#2C3D5C" />
              <circle cx="42" cy="44" r="2" fill="#FFFDF8" />
              <circle cx="66" cy="34" r="1.8" fill="#FFFDF8" />
            </>
          ) : (
            <>
              <circle cx="98" cy="42" r="12" fill="#FDE49B" />
              <path d="M8 104 Q48 82 88 98 T128 92 V122 H8 Z" fill="#9CC085" />
            </>
          )}
          {/* Mullions & Wood Arch Frame */}
          <line x1="68" y1="22" x2="68" y2="122" stroke="#6E4932" strokeWidth="3" />
          <line x1="8" y1="76" x2="128" y2="76" stroke="#6E4932" strokeWidth="3" />
          <path
            d="M8 122 V48 C8 14 128 14 128 48 V122 Z"
            stroke="#6E4932"
            strokeWidth="4.5"
          />
          {/* Window Sill Bench */}
          <rect x="0" y="122" width="136" height="14" rx="4" fill="#8C5A32" stroke="#4E321D" strokeWidth="2" />
          <rect x="10" y="136" width="116" height="20" fill="#B58A60" stroke="#5A3A22" strokeWidth="1.8" />

          {/* UPGRADE: WINDOW SEAT CUSHIONS */}
          {has('window-cushions') && (
            <g>
              <rect x="12" y="113" width="112" height="11" rx="5" fill="#A63D40" stroke="#573825" strokeWidth="1.6" />
              <rect x="16" y="96" width="28" height="22" rx="6" transform="rotate(-10 30 107)" fill="#EAB949" stroke="#573825" strokeWidth="1.6" />
              <rect x="92" y="96" width="28" height="22" rx="6" transform="rotate(10 106 107)" fill="#4F7A42" stroke="#573825" strokeWidth="1.6" />
              {/* Cozy folded throw blanket */}
              <path d="M52 122 Q68 128 84 122 L80 144 Q68 148 56 144 Z" fill="#F3EBF7" stroke="#7A4B8A" strokeWidth="1.5" />
            </g>
          )}
        </g>

        {/* ===== RIGHT WALL: TALL MAHOGANY BOOKSHELVES ===== */}
        <g transform="translate(316, 26)">
          <rect width="246" height="158" rx="6" fill="#6E4932" stroke="#462C1C" strokeWidth="2.5" />
          {[10, 56, 102].map((sy, shelfIdx) => (
            <g key={sy}>
              <rect x="10" y={sy} width="226" height="38" rx="2" fill="#4E3220" />
              {/* Colorful hand-placed book spines */}
              {[
                { x: 14, w: 12, h: 32, c: '#A63D40' },
                { x: 28, w: 14, h: 35, c: '#1E6B69' },
                { x: 44, w: 11, h: 30, c: '#D98A1C' },
                { x: 57, w: 15, h: 34, c: '#3B5B8A' },
                { x: 74, w: 12, h: 29, c: '#6D3B56' },
                { x: 88, w: 14, h: 35, c: '#4F7A42' },
                { x: 108, w: 13, h: 33, c: '#B65A3A' },
                { x: 123, w: 15, h: 35, c: '#243B55' },
                { x: 140, w: 11, h: 31, c: '#E0A841' },
                { x: 153, w: 14, h: 34, c: '#7D3244' },
                { x: 169, w: 12, h: 30, c: '#3D7E7A' },
                { x: 185, w: 15, h: 35, c: '#8E622B' },
                { x: 202, w: 12, h: 32, c: '#7A4B8A' },
                { x: 216, w: 14, h: 34, c: '#2E6B53' },
              ].map((b, bi) => {
                const shift = ((bi + shelfIdx * 3) % 5) - 2;
                return (
                  <rect
                    key={bi}
                    x={b.x}
                    y={sy + (38 - b.h) + Math.max(0, shift)}
                    width={b.w}
                    height={b.h - Math.max(0, shift)}
                    rx="1.5"
                    fill={b.c}
                    stroke="#2E1E14"
                    strokeWidth="0.8"
                  />
                );
              })}
            </g>
          ))}

          {/* UPGRADE: TALL OAK LADDER */}
          {has('oak-ladder') && (
            <g transform="translate(166, -4)">
              {/* Brass Rail */}
              <line x1="-156" y1="8" x2="72" y2="8" stroke="#D9A13B" strokeWidth="3" strokeLinecap="round" />
              {/* Leaning Oak Ladder */}
              <line x1="18" y1="8" x2="4" y2="168" stroke="#C59154" strokeWidth="5" strokeLinecap="round" />
              <line x1="50" y1="8" x2="36" y2="168" stroke="#C59154" strokeWidth="5" strokeLinecap="round" />
              {[28, 54, 80, 106, 132, 154].map((ry, idx) => (
                <line
                  key={ry}
                  x1={16 - idx * 2}
                  y1={ry}
                  x2={48 - idx * 2}
                  y2={ry}
                  stroke="#A8743B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              ))}
            </g>
          )}
        </g>

        {/* ===== FAR RIGHT: TEA NOOK & HANGING TEA KETTLE UPGRADE ===== */}
        <g transform="translate(580, 46)">
          <rect x="8" y="88" width="112" height="54" rx="4" fill="#8C5A32" stroke="#4E321D" strokeWidth="2" />
          {/* Little teacup row on shelf */}
          <rect x="18" y="75" width="16" height="12" rx="3" fill="#FFFDF8" stroke="#573825" strokeWidth="1.5" />
          <rect x="42" y="75" width="16" height="12" rx="3" fill="#E0F1F0" stroke="#1E6B69" strokeWidth="1.5" />
          <rect x="66" y="75" width="16" height="12" rx="3" fill="#F8EAE3" stroke="#B65A3A" strokeWidth="1.5" />

          {/* UPGRADE: HANGING TEA KETTLE */}
          {has('tea-kettle') && (
            <g transform="translate(46, 0)">
              <path d="M24 -12 V20" stroke="#573825" strokeWidth="2.4" />
              <path d="M12 34 C12 20 36 20 36 34" stroke="#573825" strokeWidth="2.4" fill="none" />
              <ellipse cx="24" cy="46" rx="18" ry="13" fill="#C97342" stroke="#4E2C1A" strokeWidth="2" />
              <ellipse cx="20" cy="42" rx="6" ry="3" fill="#F2B488" opacity="0.7" />
              <path d="M40 46 Q52 42 50 32" stroke="#C97342" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Gentle steam */}
              <path d="M52 26 Q56 18 50 12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.85" className="pm-zzz" />
            </g>
          )}
        </g>

        {/* ===== UPGRADE: STRING FAIRY LIGHTS ===== */}
        {has('fairy-lights') && (
          <g>
            <path
              d="M120 26 Q260 60 400 28 T690 36"
              stroke="#6E4932"
              strokeWidth="1.6"
              fill="none"
              opacity="0.7"
            />
            {[
              [155, 36],
              [210, 44],
              [265, 46],
              [325, 40],
              [385, 30],
              [445, 28],
              [510, 34],
              [575, 42],
              [640, 40],
            ].map(([lx, ly], idx) => (
              <g key={idx}>
                <circle cx={lx} cy={ly} r="9" fill="#FBE28A" opacity="0.35" />
                <circle cx={lx} cy={ly} r="3.6" fill="#FFF7CC" stroke="#D98A1C" strokeWidth="1" />
              </g>
            ))}
          </g>
        )}

        {/* ===== FRONT BOOKSHOP COUNTER & FOREGROUND PROPS ===== */}
        <g transform="translate(216, 168)">
          {/* Polished Oak Counter */}
          <rect x="0" y="10" width="290" height="62" rx="6" fill="#7C5134" stroke="#462C1C" strokeWidth="2.4" />
          <rect x="-8" y="4" width="306" height="12" rx="4" fill="#9E6B47" stroke="#462C1C" strokeWidth="2" />
          {/* Counter Brass Service Bell */}
          <path d="M128 4 C128 -4 144 -4 144 4 Z" fill="#EAB949" stroke="#573825" strokeWidth="1.5" />
          <circle cx="136" cy="-5" r="2" fill="#EAB949" />
          {/* Little Stack of Books on Counter */}
          <rect x="162" y="-4" width="34" height="8" rx="2" fill="#3B5B8A" stroke="#24221F" strokeWidth="1.2" />
          <rect x="166" y="-11" width="28" height="7" rx="2" fill="#A63D40" stroke="#24221F" strokeWidth="1.2" />

          {/* UPGRADE: FRESH FLOWER VASE */}
          {has('flower-vase') && (
            <g transform="translate(24, -44)">
              {/* Stems */}
              <line x1="20" y1="22" x2="12" y2="4" stroke="#4F7A42" strokeWidth="2.4" />
              <line x1="20" y1="22" x2="22" y2="0" stroke="#4F7A42" strokeWidth="2.4" />
              <line x1="20" y1="22" x2="30" y2="7" stroke="#4F7A42" strokeWidth="2.4" />
              {/* Blooms */}
              <circle cx="12" cy="4" r="6" fill="#F4BE52" stroke="#8C5A32" strokeWidth="1.2" />
              <circle cx="12" cy="4" r="2.2" fill="#6E4932" />
              <circle cx="23" cy="0" r="6.5" fill="#F4BE52" stroke="#8C5A32" strokeWidth="1.2" />
              <circle cx="23" cy="0" r="2.4" fill="#6E4932" />
              <circle cx="31" cy="7" r="4.5" fill="#9E7BB5" />
              {/* Stoneware Pitcher */}
              <path d="M10 22 H30 L33 48 H7 L10 22 Z" fill="#FFFDF8" stroke="#573825" strokeWidth="2" strokeLinejoin="round" />
              <line x1="9" y1="34" x2="31" y2="34" stroke="#3B5B8A" strokeWidth="2" />
            </g>
          )}

          {/* UPGRADE: SLEEPING SHOP CAT (Marmalade!) */}
          {has('shop-cat') && (
            <g transform="translate(212, -26)" className="pm-breathe">
              {/* Curled ginger body */}
              <ellipse cx="30" cy="21" rx="24" ry="13" fill="#DF8E45" stroke="#4E321D" strokeWidth="2" />
              {/* Curled tail */}
              <path d="M52 24 C62 24 62 12 48 14" stroke="#DF8E45" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M52 24 C62 24 62 12 48 14" stroke="#4E321D" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              {/* Cute head & cat ears */}
              <circle cx="14" cy="18" r="11" fill="#E69B55" stroke="#4E321D" strokeWidth="2" />
              <polygon points="6,11 4,2 13,8" fill="#E69B55" stroke="#4E321D" strokeWidth="1.6" strokeLinejoin="round" />
              <polygon points="22,11 24,2 15,8" fill="#E69B55" stroke="#4E321D" strokeWidth="1.6" strokeLinejoin="round" />
              {/* Peaceful sleeping eyes */}
              <path d="M9 18 Q11 20 13 18" stroke="#4E321D" strokeWidth="1.6" strokeLinecap="round" fill="none" />
              <path d="M16 18 Q18 20 20 18" stroke="#4E321D" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            </g>
          )}
        </g>

        {/* ===== UPGRADE: VINTAGE GLOBE (Left of counter) ===== */}
        {has('vintage-globe') && (
          <g transform="translate(132, 162)">
            <ellipse cx="26" cy="68" rx="16" ry="5" fill="#6E4932" stroke="#462C1C" strokeWidth="1.8" />
            <rect x="23" y="48" width="6" height="20" fill="#8C5A32" stroke="#462C1C" strokeWidth="1.6" />
            {/* Brass meridian ring */}
            <path d="M12 10 A24 24 0 0 1 40 48" stroke="#D9A13B" strokeWidth="3" fill="none" />
            <circle cx="26" cy="28" r="18" fill="#89B5C9" stroke="#573825" strokeWidth="2" />
            <path d="M18 18 Q26 22 22 30 Q14 34 14 24 Z" fill="#84A874" />
            <path d="M30 22 Q38 24 38 34 Q30 38 28 28 Z" fill="#84A874" />
          </g>
        )}

        <defs>
          <radialGradient id="bs-fire-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F7B955" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F7B955" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* Subtle Floating Day & Visitor Pill Over Scene */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
        <span className="rounded-full border border-oak bg-card/92 px-3 py-1 text-xs font-extrabold text-walnut shadow-2xs backdrop-blur-xs">
          Day {day} · {visitorCountLabel}
        </span>
      </div>
    </div>
  );
}
