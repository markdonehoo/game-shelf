import type { GameDefinition } from '../../types/game';

export function WavelengthArtwork({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="280" height="140" rx="16" fill="#E3F0EF" />
      {/* Cozy semicircle dial */}
      <path
        d="M52 114 A88 88 0 0 1 228 114"
        fill="#FFFDF8"
        stroke="#B8D4D2"
        strokeWidth="3"
      />
      {/* Target wedges */}
      <path d="M140 114 L106 33 A88 88 0 0 1 174 33 Z" fill="#8CC5C2" opacity="0.42" />
      <path d="M140 114 L120 28 A88 88 0 0 1 160 28 Z" fill="#2A8481" opacity="0.55" />
      <path d="M140 114 L132 26 A88 88 0 0 1 148 26 Z" fill="#D98A1C" opacity="0.92" />
      {/* Dial ticks */}
      <path
        d="M52 114 A88 88 0 0 1 228 114"
        stroke="#1E6B69"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Needle */}
      <line
        x1="140"
        y1="114"
        x2="165"
        y2="46"
        stroke="#243B55"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="140" cy="114" r="11" fill="#243B55" />
      <circle cx="140" cy="114" r="5" fill="#F4BE52" />
      {/* End-cap spectrum hints */}
      <circle cx="32" cy="108" r="7" fill="#1E6B69" opacity="0.35" />
      <circle cx="248" cy="108" r="7" fill="#D98A1C" opacity="0.45" />
    </svg>
  );
}

export const wavelengthGame: GameDefinition = {
  id: 'wavelength',
  title: 'Wavelength',
  subtitle: 'Intuition & Hidden Scales',
  description:
    'Read between the lines on a cozy wooden dial. Tune into subtle clues between two opposites—solo or pass-and-play.',
  status: 'coming-soon',
  accent: 'teal',
  tags: ['Pass & Play', 'Intuition', 'No Timer'],
  Artwork: WavelengthArtwork,
};
