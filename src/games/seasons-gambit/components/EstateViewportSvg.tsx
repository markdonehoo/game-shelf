import type {
  Direction,
  RoomDef,
  RoomId,
  StoryItemDef,
  StoryNpcDef,
} from '../types';

interface EstateViewportSvgProps {
  room: RoomDef;
  npcs: readonly StoryNpcDef[];
  items: readonly StoryItemDef[];
  onQuickCommand?: (cmd: string) => void;
}

function renderRoomBackdrop(roomId: RoomId) {
  switch (roomId) {
    case 'grand-foyer':
      return (
        <g>
          {/* Cream Regency Plaster Walls & Checkered Marble Floor */}
          <rect x="0" y="0" width="760" height="172" fill="#F5EFE3" />
          <rect x="0" y="172" width="760" height="88" fill="#E3DACB" />
          {/* Checkered Marble Diamonds */}
          {[40, 140, 240, 340, 440, 540, 640].map((mx, idx) => (
            <polygon
              key={mx}
              points={`${mx},176 ${mx + 50},198 ${mx},222 ${mx - 50},198`}
              fill={idx % 2 === 0 ? '#3A3835' : '#FFFDF8'}
              opacity="0.72"
            />
          ))}
          {/* Fanlight Entrance Doorway */}
          <path
            d="M332 172 V84 A48 48 0 0 1 428 84 V172 Z"
            fill="#CFE3EC"
            stroke="#7A5638"
            strokeWidth="4"
          />
          <line x1="380" y1="36" x2="380" y2="172" stroke="#7A5638" strokeWidth="2.5" />
          <line x1="332" y1="84" x2="428" y2="84" stroke="#7A5638" strokeWidth="3" />
          {/* Sweeping Oak Staircase Right */}
          <path
            d="M540 172 L670 68 H740 V172 Z"
            fill="#8C5A32"
            stroke="#4E3019"
            strokeWidth="2.5"
          />
          {[565, 590, 615, 640].map((bx, i) => (
            <line
              key={bx}
              x1={bx}
              y1={152 - i * 20}
              x2={bx}
              y2={172 - i * 16}
              stroke="#EAD8C0"
              strokeWidth="3"
            />
          ))}
          {/* Crystal Chandelier */}
          <line x1="380" y1="0" x2="380" y2="20" stroke="#C89636" strokeWidth="2.5" />
          <path
            d="M342 26 Q380 48 418 26"
            stroke="#E5B64E"
            strokeWidth="3"
            fill="none"
          />
          {[346, 362, 380, 398, 414].map((cx) => (
            <circle key={cx} cx={cx} cy="22" r="4.5" fill="#FFF7D6" stroke="#D9A74A" />
          ))}
        </g>
      );

    case 'drawing-room':
      return (
        <g>
          {/* Wedgwood Blue Paneled Parlor */}
          <rect x="0" y="0" width="760" height="172" fill="#46758E" />
          {[36, 268, 500].map((px) => (
            <rect
              key={px}
              x={px}
              y="18"
              width="218"
              height="134"
              rx="6"
              stroke="#DCE9F0"
              strokeWidth="2"
              fill="none"
              opacity="0.7"
            />
          ))}
          <rect x="0" y="172" width="760" height="88" fill="#C49A6C" />
          <rect x="90" y="182" width="580" height="62" rx="10" fill="#E8DFCE" stroke="#A64B4B" strokeWidth="2" />
          {/* Gilded Mirror */}
          <rect x="336" y="28" width="88" height="104" rx="44" fill="#D5E7EF" stroke="#E5B249" strokeWidth="5" />
          {/* Mahogany Harpsichord on Left */}
          <rect x="64" y="118" width="128" height="20" rx="3" fill="#6E3F24" stroke="#3F2211" strokeWidth="2" />
          <rect x="72" y="124" width="96" height="6" fill="#FFFDF8" />
          <line x1="80" y1="138" x2="80" y2="174" stroke="#4E2A15" strokeWidth="4" />
          <line x1="176" y1="138" x2="176" y2="174" stroke="#4E2A15" strokeWidth="4" />
          {/* Damask Settee & Silver Tea Service */}
          <rect x="524" y="118" width="154" height="52" rx="14" fill="#FAF2E4" stroke="#C8A878" strokeWidth="2.5" />
          <rect x="342" y="146" width="76" height="8" rx="2" fill="#5A371E" />
          <circle cx="380" cy="140" r="7" fill="#E4E9ED" stroke="#7A8691" strokeWidth="1.5" />
        </g>
      );

    case 'writing-parlor':
      return (
        <g>
          {/* Intimate Powder-Blue Satin Parlor */}
          <rect x="0" y="0" width="760" height="172" fill="#C9DCE8" />
          <rect x="0" y="142" width="760" height="30" fill="#EFE7DA" />
          <rect x="0" y="172" width="760" height="88" fill="#8E633E" />
          {/* Arched Window Left */}
          <path d="M84 142 V54 A40 40 0 0 1 164 54 V142 Z" fill="#FBF2DC" stroke="#FFFDF8" strokeWidth="4" />
          {/* Inlaid Satinwood Secretaire Desk Center */}
          <rect x="296" y="88" width="168" height="84" rx="5" fill="#9E6334" stroke="#533116" strokeWidth="2.5" />
          <rect x="308" y="96" width="144" height="28" fill="#F6EBDC" />
          {/* Goose Quill & Crimson Wax */}
          <path d="M398 94 Q414 68 424 64 Q416 84 402 96 Z" fill="#FFFDF8" stroke="#857D70" />
          <rect x="356" y="116" width="18" height="5" rx="2" fill="#A63D40" />
          {/* Woven Wastebasket beside Desk */}
          <polygon points="480,144 510,144 504,176 486,176" fill="#D5B27E" stroke="#7D5D33" strokeWidth="2" />
        </g>
      );

    case 'oak-library':
      return (
        <g>
          {/* Warm Walnut Bookcases & Rolling Ladder */}
          <rect x="0" y="0" width="760" height="172" fill="#5D3A22" />
          {[28, 178, 464, 604].map((sx) => (
            <g key={sx}>
              <rect x={sx} y="18" width="126" height="152" fill="#462A17" stroke="#2D1A0D" strokeWidth="2" />
              {[44, 76, 108, 140].map((sy, rIdx) => (
                <g key={sy}>
                  <line x1={sx + 4} y1={sy} x2={sx + 122} y2={sy} stroke="#8C5A32" strokeWidth="3" />
                  {[10, 26, 42, 60, 78, 96].map((bx, bIdx) => (
                    <rect
                      key={bx}
                      x={sx + bx}
                      y={sy - 21}
                      width="13"
                      height="20"
                      rx="1.5"
                      fill={
                        (rIdx + bIdx) % 3 === 0
                          ? '#9E3D3A'
                          : (rIdx + bIdx) % 3 === 1
                            ? '#2E6B53'
                            : '#B88635'
                      }
                    />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="172" width="760" height="88" fill="#7A4E2D" />
          <rect x="110" y="184" width="540" height="56" rx="8" fill="#7D3244" stroke="#E5B249" strokeWidth="1.5" />
          {/* Rolling Brass Ladder */}
          <line x1="158" y1="22" x2="132" y2="174" stroke="#D9A74A" strokeWidth="4" />
          <line x1="182" y1="22" x2="156" y2="174" stroke="#D9A74A" strokeWidth="4" />
          {/* Earl's Heavy Mahogany Desk Center */}
          <rect x="302" y="122" width="156" height="56" rx="4" fill="#6E3B1E" stroke="#361B0B" strokeWidth="2.5" />
          <circle cx="380" cy="142" r="4" fill="#F4BE52" />
        </g>
      );

    case 'sunlit-conservatory':
      return (
        <g>
          {/* Glasshouse Sky & Wrought-Iron Arches */}
          <rect x="0" y="0" width="760" height="172" fill="#DDF0F5" />
          {[95, 235, 380, 525, 665].map((gx) => (
            <path
              key={gx}
              d={`M${gx - 70} 172 V64 A70 60 0 0 1 ${gx + 70} 64 V172`}
              stroke="#5C7A72"
              strokeWidth="2.5"
              fill="none"
            />
          ))}
          <rect x="0" y="172" width="760" height="88" fill="#D5CCB8" />
          {/* Tiered Stone Fountain Center */}
          <ellipse cx="380" cy="168" rx="68" ry="16" fill="#9BBEC7" stroke="#7A766E" strokeWidth="3" />
          <rect x="372" y="124" width="16" height="42" fill="#B8B2A6" />
          <ellipse cx="380" cy="126" rx="34" ry="8" fill="#B8D9E2" stroke="#7A766E" strokeWidth="2" />
          {/* Lush Potted Palms, Seville Oranges & White Orchids */}
          {[76, 672].map((px) => (
            <g key={px} transform={`translate(${px}, 142)`}>
              <polygon points="-18,0 18,0 13,32 -13,32" fill="#B65A3A" />
              <circle cx="0" cy="-22" r="28" fill="#3F7056" />
              <circle cx="-10" cy="-26" r="4" fill="#F08C34" />
              <circle cx="12" cy="-18" r="4" fill="#F08C34" />
            </g>
          ))}
          {[208, 552].map((ox) => (
            <g key={ox} transform={`translate(${ox}, 148)`}>
              <rect x="-12" y="4" width="24" height="22" rx="3" fill="#C46A47" />
              <path d="M0 4 Q-10 -24 -4 -40" stroke="#2E6B53" strokeWidth="2.5" fill="none" />
              <circle cx="-6" cy="-38" r="6" fill="#FFFDF8" />
              <circle cx="4" cy="-28" r="5.5" fill="#FFFDF8" />
            </g>
          ))}
        </g>
      );

    case 'grand-ballroom':
      return (
        <g>
          {/* Cream & Gold Regency Ballroom */}
          <rect x="0" y="0" width="760" height="172" fill="#FBF3E2" />
          {/* French Doors to Moonlit Garden */}
          {[140, 340, 540].map((dx) => (
            <path
              key={dx}
              d={`M${dx} 172 V68 A40 40 0 0 1 ${dx + 80} 68 V172 Z`}
              fill="#283F5E"
              stroke="#D9A74A"
              strokeWidth="3.5"
            />
          ))}
          {/* Beeswaxed Parquet Floor */}
          <rect x="0" y="172" width="760" height="88" fill="#D59F59" />
          <line x1="0" y1="196" x2="760" y2="196" stroke="#BA833E" strokeWidth="1.5" />
          <line x1="0" y1="222" x2="760" y2="222" stroke="#BA833E" strokeWidth="1.5" />
          {/* Three Tiered Chandeliers */}
          {[180, 380, 580].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1="0" x2={cx} y2="18" stroke="#C89636" strokeWidth="2" />
              <ellipse cx={cx} cy="24" rx="28" ry="8" fill="#FFF6CF" stroke="#D9A74A" strokeWidth="2" />
            </g>
          ))}
        </g>
      );

    case 'rose-garden':
      return (
        <g>
          {/* Starlit Midsummer Sky & Rose Gazebo */}
          <rect x="0" y="0" width="760" height="172" fill="#233652" />
          <circle cx="630" cy="44" r="20" fill="#FFF6D6" opacity="0.92" />
          {[90, 180, 290, 470, 540, 690].map((sx, idx) => (
            <circle key={sx} cx={sx} cy={26 + (idx % 3) * 18} r="1.8" fill="#FFFDF8" />
          ))}
          {/* Sculpted Yew Hedge & Gravel Walk */}
          <rect x="0" y="138" width="760" height="36" fill="#284F3E" />
          <rect x="0" y="172" width="760" height="88" fill="#C9BFA9" />
          {/* White Limestone Gazebo Center */}
          <polygon points="310,74 380,42 450,74" fill="#EAE4D7" stroke="#9E9585" strokeWidth="2" />
          <rect x="322" y="74" width="10" height="98" fill="#F2EDE2" />
          <rect x="428" y="74" width="10" height="98" fill="#F2EDE2" />
          {/* Climbing Blush Roses & Paper Lanterns */}
          {[130, 165, 590, 625].map((rx) => (
            <g key={rx}>
              <circle cx={rx} cy="142" r="18" fill="#35664E" />
              <circle cx={rx - 6} cy="138" r="5" fill="#E68A9E" />
              <circle cx={rx + 7} cy="145" r="4.5" fill="#FFFDF8" />
            </g>
          ))}
          <circle cx="352" cy="86" r="7" fill="#FFE294" />
          <circle cx="408" cy="86" r="7" fill="#FFE294" />
        </g>
      );

    case 'portrait-gallery':
      return (
        <g>
          {/* Rich Damask Gallery Walls & Seventh Earl's Portrait */}
          <rect x="0" y="0" width="760" height="172" fill="#6E2E3B" />
          <rect x="0" y="172" width="760" height="88" fill="#7D5233" />
          <rect x="0" y="190" width="760" height="44" fill="#9E3B42" stroke="#E5B249" strokeWidth="1.5" />
          {/* Side Ancestral Portraits */}
          {[110, 560].map((px) => (
            <g key={px}>
              <rect x={px} y="38" width="90" height="98" rx="4" fill="#3B4954" stroke="#D9A74A" strokeWidth="5" />
              <circle cx={px + 45} cy="72" r="14" fill="#EAD4BC" />
              <path d={`M${px + 22} 130 Q${px + 45} 92 ${px + 68} 130 Z`} fill="#243B55" />
            </g>
          ))}
          {/* Centerpiece Seventh Earl Oak-Carved Portrait */}
          <rect x="316" y="22" width="128" height="132" rx="6" fill="#3D5A47" stroke="#EAB84B" strokeWidth="7" />
          <circle cx="380" cy="66" r="17" fill="#F0D8BE" />
          <path d="M346 146 Q380 96 414 146 Z" fill="#2A3E52" />
          {/* Tiny Gleaming Oak-Leaf Catch on Right Frame */}
          <circle cx="444" cy="88" r="4.5" fill="#FFF3B0" stroke="#7A5410" strokeWidth="1.2" />
        </g>
      );

    case 'servants-corridor':
      return (
        <g>
          {/* Warm Plaster & Oak Wainscoting Below Stairs */}
          <rect x="0" y="0" width="760" height="116" fill="#EFE7D8" />
          <rect x="0" y="116" width="760" height="56" fill="#8C5D38" />
          <rect x="0" y="172" width="760" height="88" fill="#9E978B" />
          {/* Row of Brass Call-Bells Along Top Beam */}
          <line x1="120" y1="26" x2="640" y2="26" stroke="#5A4A3A" strokeWidth="3" />
          {[170, 275, 380, 485, 590].map((bx) => (
            <g key={bx}>
              <line x1={bx} y1="26" x2={bx} y2="38" stroke="#5A4A3A" strokeWidth="2" />
              <path d={`M${bx - 9} 52 Q${bx} 34 ${bx + 9} 52 Z`} fill="#E8B64C" stroke="#6E4E12" strokeWidth="1.4" />
            </g>
          ))}
          {/* Copper Kettle Hearth & Key Rack */}
          <rect x="320" y="96" width="120" height="76" rx="6" fill="#4A433D" stroke="#6E5A48" strokeWidth="4" />
          <circle cx="380" cy="146" r="14" fill="#C86D3B" stroke="#5A2B12" strokeWidth="1.8" />
          <rect x="540" y="64" width="84" height="32" rx="3" fill="#6E4626" />
        </g>
      );

    case 'village-post':
      return (
        <g>
          {/* Timbered Ashbourne Village Post Office & Pigeonholes */}
          <rect x="0" y="0" width="760" height="172" fill="#F2E6D4" />
          {/* Bottle-Glass Shopfront Window Left */}
          <rect x="58" y="34" width="176" height="106" rx="6" fill="#CFE4EC" stroke="#5D3D24" strokeWidth="4" />
          <line x1="116" y1="34" x2="116" y2="140" stroke="#5D3D24" strokeWidth="2.5" />
          <line x1="174" y1="34" x2="174" y2="140" stroke="#5D3D24" strokeWidth="2.5" />
          <line x1="58" y1="86" x2="234" y2="86" stroke="#5D3D24" strokeWidth="2.5" />
          {/* Wooden Mail Pigeonholes Right */}
          <rect x="468" y="28" width="224" height="114" fill="#7D4E2B" stroke="#462912" strokeWidth="3" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <g key={`${row}-${col}`}>
                <rect
                  x={480 + col * 52}
                  y={38 + row * 34}
                  width="44"
                  height="26"
                  fill="#4E2F18"
                />
                {(row + col) % 2 === 0 && (
                  <rect
                    x={486 + col * 52}
                    y={50 + row * 34}
                    width="30"
                    height="10"
                    rx="1"
                    fill="#FFFDF8"
                  />
                )}
              </g>
            ))
          )}
          <rect x="0" y="172" width="760" height="88" fill="#9E734B" />
          {/* Pine Dispatch Counter & Brass Scale */}
          <rect x="256" y="132" width="236" height="44" rx="4" fill="#8C5A32" stroke="#4A2D16" strokeWidth="2.5" />
          <line x1="374" y1="104" x2="374" y2="132" stroke="#D9A74A" strokeWidth="3" />
          <line x1="354" y1="112" x2="394" y2="112" stroke="#D9A74A" strokeWidth="2.5" />
        </g>
      );
  }
}

export function EstateViewportSvg({
  room,
  npcs,
  items,
  onQuickCommand,
}: EstateViewportSvgProps) {
  const exits = Object.keys(room.exits) as Direction[];

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-oak-strong bg-card shadow-sm">
      <svg
        viewBox="0 0 760 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-auto w-full"
        aria-label={`Illustrated scene of ${room.name}`}
      >
        {renderRoomBackdrop(room.id)}

        {/* Dynamic NPC Regency Silhouette Tokens in Room */}
        {npcs.map((npc, idx) => {
          const spacing = 148;
          const totalWidth = (npcs.length - 1) * spacing;
          const cx = 290 - totalWidth / 2 + idx * spacing;
          const cy = 194;

          return (
            <g
              key={npc.id}
              transform={`translate(${cx}, ${cy})`}
              onClick={() => onQuickCommand?.(`talk to ${npc.shortName}`)}
              className="cursor-pointer transition-opacity hover:opacity-90"
            >
              {/* Cameo Medallion Backing */}
              <circle
                cx="0"
                cy="-18"
                r="28"
                fill="#FFFDF8"
                stroke="#D9A74A"
                strokeWidth="3"
              />
              {/* Bust Silhouette */}
              <circle cx="0" cy="-26" r="9.5" fill={npc.silhouetteColor} />
              <path
                d="M-16 4 Q-12 -14 0 -14 Q12 -14 16 4 Z"
                fill={npc.silhouetteColor}
              />
              {/* Signature Accessory */}
              {npc.accessory === 'tophat' && (
                <g fill="#24221F">
                  <rect x="-11" y="-37" width="22" height="3" rx="1" />
                  <rect x="-7" y="-47" width="14" height="11" rx="1.5" />
                </g>
              )}
              {npc.accessory === 'fan' && (
                <path d="M7 -12 L20 -22 A14 14 0 0 1 22 -6 Z" fill="#E8B249" />
              )}
              {npc.accessory === 'epaulettes' && (
                <>
                  <circle cx="-13" cy="-11" r="3.5" fill="#E8B249" />
                  <circle cx="13" cy="-11" r="3.5" fill="#E8B249" />
                </>
              )}
              {npc.accessory === 'spectacles' && (
                <g stroke="#E8B249" strokeWidth="1.5">
                  <circle cx="-3.5" cy="-26" r="3" />
                  <circle cx="3.5" cy="-26" r="3" />
                </g>
              )}
              {npc.accessory === 'quill' && (
                <path d="M10 -12 L20 -30" stroke="#D98A1C" strokeWidth="2.4" strokeLinecap="round" />
              )}
              {npc.accessory === 'keys' && (
                <circle cx="12" cy="-8" r="4" stroke="#D9A74A" strokeWidth="2" />
              )}

              {/* Nameplate Banner */}
              <rect
                x="-58"
                y="12"
                width="116"
                height="20"
                rx="10"
                fill="#24221F"
                fillOpacity="0.88"
                stroke="#E8B84B"
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="25.5"
                textAnchor="middle"
                fill="#FFFDF8"
                fontSize="10.5"
                fontWeight="800"
                fontFamily="system-ui, sans-serif"
              >
                {npc.shortName}
              </text>
            </g>
          );
        })}

        {/* Dynamic Visible Object Props in Room */}
        {items.map((item, idx) => {
          const ix = 575 + idx * 96;
          const iy = 198;
          return (
            <g
              key={item.id}
              transform={`translate(${ix}, ${iy})`}
              onClick={() =>
                onQuickCommand?.(
                  item.portable
                    ? `take ${item.aliases[0]}`
                    : `examine ${item.aliases[0]}`
                )
              }
              className="cursor-pointer"
            >
              <rect
                x="-42"
                y="-28"
                width="84"
                height="36"
                rx="10"
                fill="#FFF8E6"
                stroke="#D98A1C"
                strokeWidth="2.2"
              />
              {/* Simple Distinct Prop Icon */}
              {item.visualKind === 'book' ? (
                <rect x="-12" y="-20" width="24" height="18" rx="2" fill="#2E6B53" />
              ) : item.visualKind === 'spectacles' ? (
                <g stroke="#6E4932" strokeWidth="2.2">
                  <circle cx="-7" cy="-11" r="6" />
                  <circle cx="7" cy="-11" r="6" />
                  <line x1="-1" y1="-11" x2="1" y2="-11" />
                </g>
              ) : (
                <g>
                  <rect
                    x="-14"
                    y="-19"
                    width="28"
                    height="18"
                    rx="2"
                    fill="#FFFDF8"
                    stroke="#6E4932"
                    strokeWidth="1.6"
                  />
                  <circle cx="0" cy="-10" r="3.5" fill="#A63D40" />
                </g>
              )}

              <rect
                x="-46"
                y="12"
                width="92"
                height="18"
                rx="9"
                fill="#FDF1D6"
                stroke="#D98A1C"
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="24"
                textAnchor="middle"
                fill="#24221F"
                fontSize="9.5"
                fontWeight="800"
                fontFamily="system-ui, sans-serif"
              >
                {item.aliases[0].length > 13
                  ? `${item.aliases[0].slice(0, 12)}…`
                  : item.aliases[0]}
              </text>
            </g>
          );
        })}

        {/* Ornate Gilded Picture-Frame Border */}
        <rect
          x="3"
          y="3"
          width="754"
          height="244"
          rx="20"
          stroke="#D9A74A"
          strokeWidth="3"
          pointerEvents="none"
        />
      </svg>

      {/* Top-Left Room Plaque & Top-Right Exits Ribbon */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-amber-glow/75 bg-ink/85 px-3.5 py-1 text-xs font-bold text-card shadow-sm backdrop-blur-xs">
          {room.name} · <span className="font-normal opacity-85">{room.subtitle}</span>
        </span>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1">
          {exits.map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => onQuickCommand?.(`go ${dir}`)}
              title={`Go ${dir}`}
              className="rounded-full border border-pine/45 bg-card/92 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-pine shadow-2xs transition hover:bg-pine hover:text-white"
            >
              {dir}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
