import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { getBoardsByPack } from '../engine';
import {
  PACK_META,
  PACK_ORDER,
  type BoardProgress,
  type ConnectionsBoard,
  type ConnectionsPackId,
} from '../types';

interface PackBrowserModalProps {
  currentBoardId: string;
  initialPack: ConnectionsPackId;
  completedIds: string[];
  inProgressByBoardId: Record<string, BoardProgress>;
  onSelectBoard: (board: ConnectionsBoard) => void;
  onClose: () => void;
}

export function PackBrowserModal({
  currentBoardId,
  initialPack,
  completedIds,
  inProgressByBoardId,
  onSelectBoard,
  onClose,
}: PackBrowserModalProps) {
  const [tab, setTab] = useState<ConnectionsPackId>(initialPack);
  const completedSet = new Set(completedIds);
  const boards = getBoardsByPack(tab);
  const packMeta = PACK_META[tab];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Connections board"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-oak bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-oak bg-card-warm px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              Connections Packs
            </h2>
            <p className="text-sm text-ink-muted">
              44 curated 4×4 boards across 4 themed collections.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pack browser"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-oak bg-card text-ink-muted transition hover:bg-linen hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pack Tabs */}
        <div className="grid grid-cols-2 gap-2 border-b border-oak bg-linen/60 px-5 py-3 sm:grid-cols-4">
          {PACK_ORDER.map((packId) => {
            const active = tab === packId;
            const packBoards = getBoardsByPack(packId);
            const solvedInPack = packBoards.filter((b) =>
              completedSet.has(b.id)
            ).length;

            return (
              <button
                key={packId}
                type="button"
                onClick={() => setTab(packId)}
                className={`flex min-h-[50px] flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-orchid text-white shadow-xs'
                    : 'border border-oak bg-card text-ink-muted hover:text-ink'
                }`}
              >
                <span>{PACK_META[packId].shortLabel}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? 'text-white/80' : 'text-ink-soft'
                  }`}
                >
                  {solvedInPack}/{packBoards.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Boards Grid */}
        <div className="cozy-scroll flex-1 overflow-y-auto px-6 py-5">
          <div className="mb-4 rounded-2xl border border-orchid/20 bg-orchid-soft/65 px-4 py-3">
            <div className="text-sm font-bold text-orchid">
              {packMeta.label}
            </div>
            <div className="text-xs text-ink-muted">{packMeta.description}</div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {boards.map((board) => {
              const isSolved = completedSet.has(board.id);
              const isCurrent = board.id === currentBoardId;
              const prog = inProgressByBoardId[board.id];
              const groupsFound = prog?.solvedDifficulties.length ?? 0;

              return (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => onSelectBoard(board)}
                  className={`flex min-h-[72px] items-center justify-between gap-3 rounded-2xl border p-4 text-left transition active:scale-[0.98] ${
                    isCurrent
                      ? 'border-orchid bg-orchid-soft ring-2 ring-orchid/25'
                      : isSolved
                        ? 'border-emerald/35 bg-emerald-soft/55 hover:border-emerald/60'
                        : 'border-oak bg-card hover:border-orchid/50 hover:bg-card-warm'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">
                        #{board.number}
                      </span>
                      <span className="font-serif text-base font-bold text-ink">
                        {board.title}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-ink-muted">
                      {isSolved
                        ? 'Completed'
                        : prog?.status === 'revealed'
                          ? 'Revealed · Tap to replay'
                          : groupsFound > 0
                            ? `In progress · ${groupsFound}/4 groups found`
                            : '16 words · 4 categories'}
                    </div>
                  </div>

                  {isSolved ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald" />
                  ) : isCurrent ? (
                    <span className="rounded-full bg-orchid px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Playing
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
