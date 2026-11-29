import type { GameDefinition } from '../../types/game';

export function ChronoLineArtwork({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="280" height="140" rx="16" fill="#E6EDF5" />
      {/* Horizontal timeline rail */}
      <line
        x1="28"
        y1="78"
        x2="252"
        y2="78"
        stroke="#243B55"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.3"
      />
      {/* Card 1 */}
      <rect x="34" y="24" width="60" height="38" rx="8" fill="#FFFDF8" stroke="#BAC9DC" strokeWidth="2" />
      <rect x="44" y="34" width="32" height="6" rx="3" fill="#243B55" opacity="0.7" />
      <rect x="44" y="46" width="40" height="5" rx="2.5" fill="#90A4BE" />
      <line x1="64" y1="62" x2="64" y2="78" stroke="#243B55" strokeWidth="2.5" />
      <circle cx="64" cy="78" r="7" fill="#243B55" />

      {/* Card 2 (highlighted) */}
      <rect x="110" y="92" width="64" height="36" rx="8" fill="#FFFDF8" stroke="#D98A1C" strokeWidth="2.5" />
      <rect x="120" y="102" width="36" height="6" rx="3" fill="#D98A1C" />
      <rect x="120" y="113" width="44" height="5" rx="2.5" fill="#BDAE96" />
      <line x1="142" y1="78" x2="142" y2="92" stroke="#D98A1C" strokeWidth="2.5" />
      <circle cx="142" cy="78" r="8" fill="#D98A1C" />
      <circle cx="142" cy="78" r="3.5" fill="#FFFDF8" />

      {/* Card 3 */}
      <rect x="186" y="24" width="60" height="38" rx="8" fill="#FFFDF8" stroke="#BAC9DC" strokeWidth="2" />
      <rect x="196" y="34" width="34" height="6" rx="3" fill="#1E6B69" opacity="0.85" />
      <rect x="196" y="46" width="40" height="5" rx="2.5" fill="#90A4BE" />
      <line x1="216" y1="62" x2="216" y2="78" stroke="#1E6B69" strokeWidth="2.5" />
      <circle cx="216" cy="78" r="7" fill="#1E6B69" />
    </svg>
  );
}

export const chronoLineGame: GameDefinition = {
  id: 'chrono-line-us-history',
  title: 'Chrono-Line: US History',
  subtitle: 'Historical Card Sorting',
  description:
    'Place pivotal American milestones—from the moon landing to the transcontinental railroad—into their true chronological order.',
  status: 'coming-soon',
  accent: 'navy',
  tags: ['History', 'Solo', 'Relaxed'],
  Artwork: ChronoLineArtwork,
};
