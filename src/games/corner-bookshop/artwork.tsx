import { BookshopScene } from './components/BookshopScene';

interface ArtworkProps {
  className?: string;
}

export function CornerBookshopArtwork({ className }: ArtworkProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#F8F1E3] ${className ?? ''}`}
      aria-hidden="true"
    >
      <BookshopScene
        purchasedUpgrades={[
          'fireplace',
          'fairy-lights',
          'window-cushions',
          'flower-vase',
          'shop-cat',
          'tea-kettle',
        ]}
        day={1}
        visitorCountLabel="Open"
        className="h-full w-full rounded-none border-0 shadow-none"
      />
    </div>
  );
}
