import { COZY_PALETTES } from './engine';
import { PetIllustration } from './components/PetIllustration';

interface ArtworkProps {
  className?: string;
}

export function PocketMenagerieArtwork({ className }: ArtworkProps) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-b from-[#DCEEF4] via-[#EBF5E6] to-[#C8DFB9] ${className ?? ''}`}
      aria-hidden="true"
    >
      {/* Sunlit clouds & meadow hill */}
      <svg
        viewBox="0 0 400 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <circle cx="344" cy="40" r="24" fill="#FBE5A2" opacity="0.9" />
        <ellipse cx="76" cy="42" rx="34" ry="13" fill="#FFFDF8" opacity="0.85" />
        <ellipse cx="96" cy="36" rx="22" ry="11" fill="#FFFDF8" opacity="0.9" />
        <path
          d="M0 142 Q120 112 220 136 T400 128 L400 200 L0 200 Z"
          fill="#B6D3A3"
        />
        <path
          d="M0 162 Q150 140 280 158 T400 150 L400 200 L0 200 Z"
          fill="#99BF84"
        />
      </svg>

      {/* Cozy Trio of Hybrid Critters */}
      <div className="relative flex h-full w-full items-end justify-center gap-0 pb-1">
        <PetIllustration
          species="monkey-duck"
          stage="child"
          palette={COZY_PALETTES[1]}
          pattern="solid"
          mood="happy"
          animated={false}
          className="-mr-4 h-28 w-28"
        />
        <PetIllustration
          species="kitty-saur"
          stage="adult"
          palette={COZY_PALETTES[2]}
          pattern="splotches"
          mood="idle"
          animated={false}
          className="z-10 h-32 w-32"
        />
        <PetIllustration
          species="pony-fox"
          stage="baby"
          palette={COZY_PALETTES[4]}
          pattern="mittens"
          mood="happy"
          animated={false}
          className="-ml-4 h-28 w-28"
        />
      </div>
    </div>
  );
}
