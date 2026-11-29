import { TrainWindowSvg } from './components/TrainWindowSvg';

interface ArtworkProps {
  className?: string;
}

export function ScenicExpressArtwork({ className }: ArtworkProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#5A3A26] ${className ?? ''}`}
      aria-hidden="true"
    >
      <TrainWindowSvg
        routeId="new-england"
        stationName="Woodstock Covered Bridge"
        mile={96}
        animated={false}
        className="h-full w-full rounded-none border-0 shadow-none"
      />
    </div>
  );
}
