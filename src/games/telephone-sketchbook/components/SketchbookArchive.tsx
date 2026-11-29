import { useState } from 'react';
import {
  ArrowLeft,
  BookImage,
  Brush,
  Trash2,
  Users,
} from 'lucide-react';
import { MAX_SAVED_ALBUMS } from '../storage';
import type { SavedSketchbookAlbum } from '../types';
import { ComicStripView } from './ComicStripView';

interface SketchbookArchiveProps {
  albums: SavedSketchbookAlbum[];
  onDeleteAlbum: (id: string) => void;
  onStartNewGame: () => void;
}

export function SketchbookArchive({
  albums,
  onDeleteAlbum,
  onStartNewGame,
}: SketchbookArchiveProps) {
  const [openAlbumId, setOpenAlbumId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openAlbum = openAlbumId
    ? albums.find((a) => a.id === openAlbumId) ?? null
    : null;

  if (openAlbum) {
    return (
      <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenAlbumId(null);
              setConfirmDeleteId(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
          >
            <ArrowLeft className="h-4 w-4 text-coral" />
            <span>Back to Saved Sketchbooks</span>
          </button>

          {confirmDeleteId === openAlbum.id ? (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-rust/30 bg-rust-soft px-3 py-1.5">
              <span className="text-xs font-bold text-rust">Delete album?</span>
              <button
                type="button"
                onClick={() => {
                  onDeleteAlbum(openAlbum.id);
                  setOpenAlbumId(null);
                  setConfirmDeleteId(null);
                }}
                className="min-h-[34px] rounded-xl bg-rust px-3 py-1 text-xs font-bold text-white"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="min-h-[34px] rounded-xl px-2.5 py-1 text-xs font-bold text-ink-muted"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteId(openAlbum.id)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs font-bold text-ink-muted transition hover:border-rust/40 hover:text-rust"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>

        <ComicStripView
          title={openAlbum.title}
          dateLabel={openAlbum.dateLabel}
          players={openAlbum.players}
          steps={openAlbum.steps}
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-coral" />
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
              Saved Local Comic Strips · Up to {MAX_SAVED_ALBUMS} Recent Albums
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Saved Sketchbooks
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Flip back through your funniest family drawing chains saved right on this device.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartNewGame}
            className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-coral px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-coral-hover active:scale-[0.98] sm:self-center"
          >
            <Brush className="h-4 w-4" />
            <span>New Chain</span>
          </button>
        </div>
      </section>

      {albums.length === 0 ? (
        <section className="shelf-card rounded-3xl p-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <BookImage className="h-7 w-7" />
          </div>
          <h3 className="font-serif text-xl font-bold text-ink">
            No Saved Sketchbooks Yet!
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Play a quick round of Telephone Sketchbook and tap{' '}
            <strong>Save to Sketchbook</strong> on the Grand Reveal screen to keep your
            favorite comic strips here.
          </p>
          <button
            type="button"
            onClick={onStartNewGame}
            className="mt-5 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-coral px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-coral-hover active:scale-[0.98]"
          >
            <span>Start First Sketchbook</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {albums.map((album) => {
            const firstDrawing = album.steps.find((s) => s.kind === 'drawing');
            const firstText = album.steps[0]?.text ?? '';
            const lastText = album.steps[album.steps.length - 1]?.text ?? '';

            return (
              <button
                key={album.id}
                type="button"
                onClick={() => setOpenAlbumId(album.id)}
                className="shelf-card shelf-card-interactive flex flex-col overflow-hidden rounded-3xl text-left"
              >
                {firstDrawing?.imageDataUrl && (
                  <div className="border-b border-oak bg-[#FFFDF8] p-3">
                    <img
                      src={firstDrawing.imageDataUrl}
                      alt={album.title}
                      className="h-40 w-full rounded-xl object-contain"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink-soft">
                      <span className="text-coral">
                        {album.steps.length} panels
                      </span>
                      <span>{album.dateLabel}</span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-ink">
                      {album.title}
                    </h3>

                    {firstText && lastText && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                        “{firstText}” → “{lastText}”
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-oak/75 pt-3 text-xs font-semibold text-ink-muted">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Users className="h-3.5 w-3.5 shrink-0 text-coral" />
                      <span className="truncate">{album.players.join(', ')}</span>
                    </span>
                    <span className="shrink-0 font-bold text-coral">
                      View Strip →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
