import { ALL_SPECIES } from './engine';
import { PlantSvg } from './components/PlantSvg';

interface ArtworkProps {
  className?: string;
}

export function WindowsillBotanistArtwork({ className }: ArtworkProps) {
  const picks = [
    { sp: ALL_SPECIES[0], stage: 'bloom' as const }, // Lavender
    { sp: ALL_SPECIES[1], stage: 'bloom' as const }, // Sunflower
    { sp: ALL_SPECIES[3], stage: 'bloom' as const }, // Rose
    { sp: ALL_SPECIES[11], stage: 'bloom' as const }, // Monstera
  ];

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-b from-[#CFEBF5] via-[#EDF5E4] to-[#E3D4BC] ${className ?? ''}`}
      aria-hidden="true"
    >
      {/* Window Mullions & Sill */}
      <svg
        viewBox="0 0 400 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <circle cx="338" cy="40" r="22" fill="#FDE59A" opacity="0.92" />
        <line x1="134" y1="0" x2="134" y2="160" stroke="#FFFDF8" strokeWidth="4" />
        <line x1="266" y1="0" x2="266" y2="160" stroke="#FFFDF8" strokeWidth="4" />
        <line x1="0" y1="84" x2="400" y2="84" stroke="#FFFDF8" strokeWidth="3.5" />
        <rect x="0" y="156" width="400" height="14" fill="#EFE3CE" stroke="#BCA88B" strokeWidth="1.5" />
        <rect x="0" y="170" width="400" height="30" fill="#DFCEB4" />
      </svg>

      {/* 4 Blooming Terracotta Pots */}
      <div className="relative flex h-full w-full items-end justify-around px-3 pb-2">
        {picks.map(({ sp, stage }) => (
          <PlantSvg
            key={sp.id}
            speciesId={sp.id}
            stage={stage}
            variant={sp.variants[0]}
            animated={false}
            className="h-28 w-24"
          />
        ))}
      </div>
    </div>
  );
}
