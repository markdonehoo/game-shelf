import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Feather,
  Trash2,
  Users,
} from 'lucide-react';
import type { SavedStory } from '../types';
import { StorybookPage } from './StorybookPage';

interface StorybookArchiveProps {
  savedStories: SavedStory[];
  onRenameStory: (storyId: string, newTitle: string) => void;
  onDeleteStory: (storyId: string) => void;
  onStartNewStory: () => void;
}

export function StorybookArchive({
  savedStories,
  onRenameStory,
  onDeleteStory,
  onStartNewStory,
}: StorybookArchiveProps) {
  const [openStoryId, setOpenStoryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openStory = openStoryId
    ? savedStories.find((s) => s.id === openStoryId) ?? null
    : null;

  if (openStory) {
    return (
      <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenStoryId(null);
              setConfirmDeleteId(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2 text-xs font-bold text-ink shadow-2xs transition hover:border-oak-strong hover:bg-card-warm active:scale-95"
          >
            <ArrowLeft className="h-4 w-4 text-sepia" />
            <span>Back to Saved Stories</span>
          </button>

          {confirmDeleteId === openStory.id ? (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-rust/30 bg-rust-soft px-3 py-1.5">
              <span className="text-xs font-bold text-rust">Remove story?</span>
              <button
                type="button"
                onClick={() => {
                  onDeleteStory(openStory.id);
                  setOpenStoryId(null);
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
              onClick={() => setConfirmDeleteId(openStory.id)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-oak bg-card px-3.5 py-2 text-xs font-bold text-ink-muted transition hover:border-rust/40 hover:text-rust"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>

        <StorybookPage
          title={openStory.title}
          genre={openStory.genre}
          dateLabel={openStory.dateLabel}
          players={openStory.players}
          lines={openStory.lines}
          onChangeTitle={(nextTitle) => onRenameStory(openStory.id, nextTitle)}
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-6">
      <section className="shelf-card overflow-hidden rounded-3xl">
        <div className="h-2 w-full bg-sepia" />
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-sepia">
              Family Keepsake Archive
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Saved Stories
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Every tale saved to your Storybook stays right here on this device to re-read and
              laugh over anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartNewStory}
            className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-sepia px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sepia-hover active:scale-[0.98] sm:self-center"
          >
            <Feather className="h-4 w-4" />
            <span>Write New Story</span>
          </button>
        </div>
      </section>

      {savedStories.length === 0 ? (
        <section className="shelf-card rounded-3xl p-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sepia-soft text-sepia">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="font-serif text-xl font-bold text-ink">
            Your Storybook Shelf Is Ready!
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Finish a Folding Story with family or friends, give it a funny title, and tap{' '}
            <strong>Save to Storybook</strong> to preserve it here forever.
          </p>
          <button
            type="button"
            onClick={onStartNewStory}
            className="mt-5 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-sepia px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-sepia-hover active:scale-[0.98]"
          >
            <span>Start Your First Story</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {savedStories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setOpenStoryId(story.id)}
              className="shelf-card shelf-card-interactive flex flex-col justify-between overflow-hidden rounded-3xl text-left"
            >
              <div className="h-1.5 w-full bg-sepia/80" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold text-ink-soft">
                    <span className="text-sepia">
                      {story.genre ?? 'Family Story'}
                    </span>
                    <span>{story.dateLabel}</span>
                  </div>

                  <h3 className="font-serif text-xl font-bold leading-snug text-ink">
                    {story.title}
                  </h3>

                  {story.lines[0] && (
                    <p className="mt-2 line-clamp-2 font-serif text-sm italic leading-relaxed text-ink-muted">
                      “{story.lines[0].text}”
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-oak/75 pt-3 text-xs font-semibold text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Users className="h-3.5 w-3.5 shrink-0 text-sepia" />
                    <span className="truncate">{story.players.join(', ')}</span>
                  </span>
                  <span className="shrink-0 font-bold text-sepia">
                    Read ({story.lines.length} lines) →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
