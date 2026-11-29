import { ALL_QUILT_PUZZLES } from './engine';
import { QuiltSquareArt } from './components/QuiltSquareArt';

interface ArtworkProps {
  className?: string;
}

export function QuiltGridArtwork({ className }: ArtworkProps) {
  const sampleIds = ['garden-01', 'quilts-01', 'kitchen-01', 'americana-04'];
  const samples = sampleIds
    .map((id) => ALL_QUILT_PUZZLES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8ECEA] via-[#F7F1E4] to-[#EDE3D2] p-3 ${className ?? ''}`}
      aria-hidden="true"
    >
      {/* Subtle stitched sampler background */}
      <div className="flex items-center gap-4">
        {/* Mini stitched 2x2 sampler quilt */}
        <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-dashed border-crimson/45 bg-card p-1.5 shadow-sm -rotate-2">
          {samples.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-[4px] border border-oak"
            >
              <QuiltSquareArt puzzle={p} className="h-12 w-12" />
            </div>
          ))}
        </div>

        {/* Mini Nonogram Clue Preview Card */}
        <div className="hidden sm:flex flex-col rounded-xl border border-oak-strong bg-card p-2 shadow-xs rotate-2">
          <div className="mb-1 flex justify-end gap-1.5 pr-0.5 text-[9px] font-extrabold text-ink-muted">
            <span>2</span>
            <span>4</span>
            <span>3</span>
            <span>4</span>
            <span>2</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex flex-col gap-1 text-right text-[9px] font-extrabold text-ink-muted">
              <span>1 1</span>
              <span>5</span>
              <span>5</span>
              <span>3</span>
              <span>1</span>
            </div>
            <div className="grid grid-cols-5 gap-[2px] rounded bg-oak/60 p-[2px]">
              {[
                0, 1, 0, 1, 0,
                1, 1, 1, 1, 1,
                1, 1, 1, 1, 1,
                0, 1, 1, 1, 0,
                0, 0, 1, 0, 0,
              ].map((filled, idx) => (
                <span
                  key={idx}
                  className={`flex h-3 w-3 items-center justify-center rounded-[2px] text-[7px] font-bold ${
                    filled
                      ? 'bg-crimson text-white'
                      : 'bg-card text-ink-soft/60'
                  }`}
                >
                  {filled ? '' : '×'}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
