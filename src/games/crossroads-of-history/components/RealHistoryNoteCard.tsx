import { useState } from 'react';
import { ChevronDown, ChevronUp, Landmark } from 'lucide-react';
import type { HistoryNote } from '../types';

interface RealHistoryNoteCardProps {
  note: HistoryNote;
}

export function RealHistoryNoteCard({ note }: RealHistoryNoteCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="my-5 overflow-hidden rounded-2xl border border-bronze/30 bg-bronze-soft/75 transition">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-bronze-soft"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bronze text-white">
            <Landmark className="h-3.5 w-3.5" />
          </span>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-bronze">
              Real History Note
            </span>
            <div className="font-serif text-sm font-bold text-ink">
              {note.title}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-bronze">
          <span>{expanded ? 'Hide' : 'Read'}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="animate-fade-up border-t border-bronze/20 bg-card/85 px-4 py-3.5 text-sm leading-relaxed text-ink-muted">
          {note.fact}
        </div>
      )}
    </div>
  );
}
