import { Plus, Sparkles } from 'lucide-react';
import { getSpeciesById, type PollinatedPair } from '../engine';
import {
  MOISTURE_LABELS,
  STAGE_LABELS,
  type CareActionType,
  type PottedPlant,
  type WindowBackdrop,
} from '../types';
import { PlantSvg } from './PlantSvg';

interface WindowsillSceneProps {
  pots: (PottedPlant | null)[];
  selectedPotIndex: number;
  backdrop: WindowBackdrop;
  honeybeePairs: PollinatedPair[];
  activeCareEffect: { potIndex: number; type: CareActionType } | null;
  onSelectPot: (index: number) => void;
  onPlantInEmptyPot: (index: number) => void;
  onHarvestHybrid: (pair: PollinatedPair) => void;
}

export function WindowsillScene({
  pots,
  selectedPotIndex,
  backdrop,
  honeybeePairs,
  activeCareEffect,
  onSelectPot,
  onPlantInEmptyPot,
  onHarvestHybrid,
}: WindowsillSceneProps) {
  const skyColors: Record<WindowBackdrop, [string, string]> = {
    'morning-sun': ['#CFEBF5', '#F8F4DF'],
    'gentle-rain': ['#B8CAD6', '#DCE5EA'],
    'golden-hour': ['#F2B880', '#FCE5B4'],
    'starry-night': ['#1E2C47', '#35486B'],
  };
  const [skyTop, skyBot] = skyColors[backdrop];
  const isNight = backdrop === 'starry-night';

  return (
    <div className="relative overflow-hidden rounded-3xl border border-oak bg-card shadow-sm">
      <div className="relative">
        <svg
          viewBox="0 0 760 290"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block h-auto w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wb-sky" x1="0" y1="0" x2="0" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={skyTop} />
              <stop offset="100%" stopColor={skyBot} />
            </linearGradient>
          </defs>

          <rect width="760" height="290" fill={isNight ? '#EAE1D2' : '#F6EFE2'} />
          <rect x="44" y="16" width="672" height="206" rx="8" fill="url(#wb-sky)" />

          {backdrop === 'morning-sun' && (
            <g>
              <circle cx="628" cy="64" r="28" fill="#FDE59A" opacity="0.95" />
              <circle cx="628" cy="64" r="46" fill="#FDE59A" opacity="0.25" />
              <g fill="#FFFDF8" opacity="0.85">
                <ellipse cx="184" cy="62" rx="46" ry="15" />
                <ellipse cx="212" cy="54" rx="30" ry="14" />
                <ellipse cx="430" cy="76" rx="38" ry="13" />
              </g>
              <polygon points="540,16 680,16 480,222 350,222" fill="#FFFDF4" opacity="0.18" />
              <path d="M44 180 Q210 146 410 174 T716 166 V222 H44 Z" fill="#A9C896" />
              <path d="M44 198 Q290 178 520 196 T716 190 V222 H44 Z" fill="#8FB37C" />
            </g>
          )}

          {backdrop === 'gentle-rain' && (
            <g>
              <g fill="#EBF0F4" opacity="0.85">
                <ellipse cx="195" cy="54" rx="58" ry="18" />
                <ellipse cx="240" cy="48" rx="42" ry="16" />
                <ellipse cx="520" cy="62" rx="62" ry="18" />
                <ellipse cx="566" cy="56" rx="40" ry="15" />
              </g>
              <g stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
                {[110, 175, 240, 310, 385, 455, 530, 600, 665].map((rx, i) => (
                  <g key={rx}>
                    <line x1={rx} y1={72 + (i % 3) * 14} x2={rx - 10} y2={92 + (i % 3) * 14} />
                    <line x1={rx - 22} y1={126 + (i % 2) * 18} x2={rx - 32} y2={146 + (i % 2) * 18} />
                  </g>
                ))}
              </g>
              <path d="M44 184 Q240 160 460 180 T716 172 V222 H44 Z" fill="#89A896" />
            </g>
          )}

          {backdrop === 'golden-hour' && (
            <g>
              <circle cx="380" cy="148" r="40" fill="#FFE6A3" opacity="0.92" />
              <circle cx="380" cy="148" r="68" fill="#FFD384" opacity="0.28" />
              <g fill="#FFEAD1" opacity="0.72">
                <ellipse cx="180" cy="70" rx="54" ry="14" />
                <ellipse cx="575" cy="78" rx="52" ry="13" />
              </g>
              <path d="M44 178 Q220 150 410 176 T716 166 V222 H44 Z" fill="#9E9768" />
              <path d="M44 198 Q290 182 540 198 T716 192 V222 H44 Z" fill="#7D7B52" />
            </g>
          )}

          {backdrop === 'starry-night' && (
            <g>
              <circle cx="614" cy="64" r="22" fill="#FBE5A2" />
              <circle cx="624" cy="58" r="18.5" fill="#1E2C47" />
              {[
                [122, 48],
                [198, 72],
                [275, 42],
                [356, 66],
                [438, 44],
                [512, 74],
                [664, 96],
                [160, 110],
                [478, 114],
              ].map(([sx, sy], i) => (
                <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 2.4 : 1.7} fill="#FFFDF5" opacity="0.88" />
              ))}
              <path d="M44 182 Q240 158 460 178 T716 172 V222 H44 Z" fill="#2A3E3F" />
            </g>
          )}

          <line x1="268" y1="16" x2="268" y2="222" stroke="#FFFDF8" strokeWidth="6" />
          <line x1="492" y1="16" x2="492" y2="222" stroke="#FFFDF8" strokeWidth="6" />
          <line x1="44" y1="118" x2="716" y2="118" stroke="#FFFDF8" strokeWidth="5" />
          <rect x="44" y="16" width="672" height="206" rx="8" stroke="#D9CCB6" strokeWidth="6" />

          <path d="M0 0 H74 Q58 96 42 154 Q24 192 0 222 Z" fill="#EFE4D1" stroke="#C8B69A" strokeWidth="1.5" />
          <path d="M760 0 H686 Q702 96 718 154 Q736 192 760 222 Z" fill="#EFE4D1" stroke="#C8B69A" strokeWidth="1.5" />

          <rect x="14" y="218" width="732" height="20" rx="5" fill="#EFE3CE" stroke="#BCA88B" strokeWidth="2" />
          <rect x="26" y="238" width="708" height="52" fill="#E3D4BC" />
          <line x1="26" y1="240" x2="734" y2="240" stroke="#C5B091" strokeWidth="2" />
        </svg>

        {/* Floating Honeybee Cross-Pollination Badges Between Compatible Blooming Pots */}
        {honeybeePairs.map((pair) => {
          const leftPct = ((pair.leftIndex + 1) / 4) * 100;
          return (
            <button
              key={`${pair.leftIndex}-${pair.rightIndex}`}
              type="button"
              onClick={() => onHarvestHybrid(pair)}
              style={{ left: `${leftPct}%` }}
              className="pm-breathe absolute top-10 z-30 -translate-x-1/2 inline-flex items-center gap-1 rounded-full border-2 border-amber-honey bg-amber-soft px-3 py-1.5 text-xs font-extrabold text-ink shadow-md transition hover:scale-105 active:scale-95"
            >
              <span>🐝</span>
              <span>Harvest Hybrid Seed!</span>
            </button>
          );
        })}

        {/* 4 Interactive Terracotta Pots */}
        <div className="absolute inset-x-4 bottom-1.5 grid grid-cols-4 items-end gap-1 sm:inset-x-10 sm:bottom-2.5 sm:gap-3">
          {pots.map((plant, idx) => {
            const isSelected = idx === selectedPotIndex;
            const species = plant ? getSpeciesById(plant.speciesId) : null;
            const careFx =
              activeCareEffect && activeCareEffect.potIndex === idx
                ? activeCareEffect.type
                : null;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onSelectPot(idx);
                  if (!plant) onPlantInEmptyPot(idx);
                }}
                aria-label={
                  plant && species
                    ? `Pot ${idx + 1}: ${species.name}, ${STAGE_LABELS[plant.stage]}, ${MOISTURE_LABELS[plant.moisture]}`
                    : `Pot ${idx + 1}: Empty terracotta pot, tap to plant a seed`
                }
                className={`group relative flex flex-col items-center justify-end rounded-2xl px-1 pb-1 pt-2 transition focus:outline-none ${
                  isSelected
                    ? 'bg-card/50 ring-2 ring-amber-glow shadow-xs backdrop-blur-[1px]'
                    : 'hover:bg-card/25'
                }`}
              >
                {/* Hands-On Leaf Task Indicator */}
                {plant?.leafTask && (
                  <span className="animate-gentle-pop absolute right-1 top-1 z-20 inline-flex items-center gap-0.5 rounded-full bg-amber-glow px-1.5 py-0.5 text-[9px] font-extrabold text-ink shadow-2xs">
                    <Sparkles className="h-2.5 w-2.5" />
                    {plant.leafTask === 'dusty' ? 'Polish' : 'Prune'}
                  </span>
                )}

                {careFx && (
                  <div
                    aria-hidden="true"
                    className="pm-float-up pointer-events-none absolute left-1/2 top-2 z-20 flex gap-1 text-xl sm:text-2xl"
                  >
                    {careFx === 'water' && '💧💦'}
                    {careFx === 'mist' && '🫧✨'}
                    {careFx === 'sunlight' && '☀️✨'}
                    {careFx === 'music' && '🎵🎶'}
                    {careFx === 'leaf' && '🌿✨'}
                  </div>
                )}

                {plant ? (
                  <div className={careFx === 'sunlight' || careFx === 'leaf' ? 'pm-wiggle' : ''}>
                    <PlantSvg
                      speciesId={plant.speciesId}
                      stage={plant.stage}
                      variant={plant.variant}
                      className="h-24 w-24 sm:h-36 sm:w-36 md:h-40 md:w-40"
                    />
                  </div>
                ) : (
                  <div className="relative flex flex-col items-center">
                    <span className="mb-1 inline-flex items-center gap-0.5 rounded-full border border-dashed border-sage/60 bg-card/90 px-2 py-0.5 text-[10px] font-bold text-sage shadow-2xs transition group-hover:bg-sage group-hover:text-white">
                      <Plus className="h-3 w-3" />
                      <span className="hidden sm:inline">Plant</span>
                    </span>
                    <svg
                      viewBox="0 0 140 72"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-14 w-24 sm:h-20 sm:w-36"
                    >
                      <ellipse cx="70" cy="64" rx="34" ry="6" fill="#3A3229" opacity="0.16" />
                      <ellipse cx="70" cy="18" rx="28" ry="7" fill="#5B4230" stroke="#3A3229" strokeWidth="1.6" />
                      <path
                        d="M44 22 H96 L89 62 C88.5 64 86.5 65 84 65 H56 C53.5 65 51.5 64 51 62 L44 22 Z"
                        fill="#C9704D"
                        stroke="#3A3229"
                        strokeWidth="2"
                      />
                      <rect x="38" y="13" width="64" height="12" rx="4" fill="#D67C58" stroke="#3A3229" strokeWidth="2" />
                    </svg>
                  </div>
                )}

                <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1">
                  <span
                    className={`max-w-full truncate rounded-full px-2 py-0.5 text-[10px] font-bold sm:text-xs ${
                      isSelected
                        ? 'bg-sage text-white shadow-2xs'
                        : 'bg-card/88 text-ink'
                    }`}
                  >
                    {plant && species
                      ? species.name.split(' ').slice(-1)[0]
                      : `Pot ${idx + 1}`}
                  </span>
                  {plant && (
                    <span
                      className={`hidden sm:inline-block rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                        plant.moisture === 'dewy'
                          ? 'bg-teal-soft text-teal-deep'
                          : plant.moisture === 'damp'
                            ? 'bg-sage-soft text-sage'
                            : 'bg-amber-soft text-amber-honey'
                      }`}
                    >
                      {plant.moisture}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
