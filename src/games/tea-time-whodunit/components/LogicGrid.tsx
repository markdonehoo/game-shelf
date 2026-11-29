import { useState } from 'react';
import {
  Check,
  Eraser,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  getCategoryItems,
  makeCellKey,
} from '../engine';
import type { CategoryKey, GridMarks, WhodunitCase } from '../types';

interface LogicGridProps {
  mystery: WhodunitCase;
  marks: GridMarks;
  autoCross: boolean;
  canUndo: boolean;
  mistakeKeys: string[];
  highlightedKey: string | null;
  disabled?: boolean;
  onCellTap: (
    rowCat: CategoryKey,
    rowId: string,
    colCat: CategoryKey,
    colId: string
  ) => void;
  onToggleAutoCross: () => void;
  onUndo: () => void;
  onClearGrid: () => void;
  onCheckMarks: () => void;
  onRequestNudge: () => void;
}

export function LogicGrid({
  mystery,
  marks,
  autoCross,
  canUndo,
  mistakeKeys,
  highlightedKey,
  disabled = false,
  onCellTap,
  onToggleAutoCross,
  onUndo,
  onClearGrid,
  onCheckMarks,
  onRequestNudge,
}: LogicGridProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [hoveredPair, setHoveredPair] = useState<{
    rowKey: string;
    colKey: string;
  } | null>(null);

  const hasMotive = Boolean(mystery.motives && mystery.motives.length > 0);
  const mistakeSet = new Set(mistakeKeys);

  // Classic Murdle staircase layout:
  // 3 categories: Top = [location, object]; Rows = [suspect (2 blocks), object (1 block)]
  // 4 categories: Top = [location, object, motive]; Rows = [suspect (3 blocks), motive (2 blocks), object (1 block)]
  const colGroups: CategoryKey[] = hasMotive
    ? ['location', 'object', 'motive']
    : ['location', 'object'];

  const rowBands: Array<{ rowCat: CategoryKey; activeColGroups: CategoryKey[] }> =
    hasMotive
      ? [
          { rowCat: 'suspect', activeColGroups: ['location', 'object', 'motive'] },
          { rowCat: 'motive', activeColGroups: ['location', 'object'] },
          { rowCat: 'object', activeColGroups: ['location'] },
        ]
      : [
          { rowCat: 'suspect', activeColGroups: ['location', 'object'] },
          { rowCat: 'object', activeColGroups: ['location'] },
        ];

  const colWidthClass = hasMotive
    ? 'w-[58px] min-w-[54px] sm:w-[64px]'
    : mystery.suspects.length === 3
      ? 'w-[76px] min-w-[66px] sm:w-[86px]'
      : 'w-[64px] min-w-[58px] sm:w-[72px]';

  const cellHeightClass = hasMotive ? 'h-[48px] sm:h-[52px]' : 'h-[52px] sm:h-[56px]';

  return (
    <section className="shelf-card overflow-hidden rounded-3xl">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-oak bg-card-warm/80 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-base font-bold text-ink sm:text-lg">
            Deduction Grid
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-oak bg-card px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
            <span className="font-bold text-rust">1× ✗</span>
            <span>·</span>
            <span className="font-bold text-teal-deep">2× ✓</span>
            <span>·</span>
            <span>3× Clear</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Auto-Cross helper toggle */}
          <button
            type="button"
            onClick={onToggleAutoCross}
            aria-pressed={autoCross}
            title="Automatically cross out other cells in the same subgrid row & column when you mark ✓"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
              autoCross
                ? 'border-teal-deep/35 bg-teal-soft text-teal-deep'
                : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Auto-✗: {autoCross ? 'On' : 'Off'}</span>
          </button>

          {/* Undo */}
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo || disabled}
            className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
              canUndo && !disabled
                ? 'border-oak bg-card text-ink hover:border-oak-strong hover:bg-linen'
                : 'cursor-not-allowed border-oak/60 bg-linen/60 text-ink-soft'
            }`}
            title="Undo last grid mark"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          {/* Check Marks */}
          <button
            type="button"
            onClick={onCheckMarks}
            disabled={disabled}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-navy-deep transition hover:border-oak-strong hover:bg-navy-soft/50 active:scale-95 disabled:opacity-50"
            title="Check whether any of your current marks contradict the clues"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Check</span>
          </button>

          {/* Gentle Nudge */}
          <button
            type="button"
            onClick={onRequestNudge}
            disabled={disabled}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-honey/35 bg-amber-soft/75 px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-amber-soft active:scale-95 disabled:opacity-50"
            title="Reveal one helpful deduction"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-honey" />
            <span>Nudge</span>
          </button>

          {/* Clear Grid */}
          {confirmClear ? (
            <div className="inline-flex items-center gap-1 rounded-xl border border-rust/30 bg-rust-soft px-2 py-1">
              <button
                type="button"
                onClick={() => {
                  onClearGrid();
                  setConfirmClear(false);
                }}
                className="min-h-[32px] rounded-lg bg-rust px-2.5 py-1 text-xs font-bold text-white"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[32px] rounded-lg px-2 py-1 text-xs font-bold text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={disabled || Object.keys(marks).length === 0}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-oak bg-card px-2.5 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
              title="Reset all marks on this grid"
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Staircase Logic Grid */}
      <div className="cozy-scroll overflow-x-auto p-3 sm:p-5">
        <table className="mx-auto border-collapse select-none">
          <thead>
            {/* Category Group Banner Row */}
            <tr>
              <th className="sticky left-0 z-20 bg-card p-1" aria-hidden="true" />
              {colGroups.map((colCat, gIdx) => {
                const items = getCategoryItems(mystery, colCat);
                return (
                  <th
                    key={colCat}
                    colSpan={items.length}
                    className={`border-b-2 border-plum-deep/40 bg-plum-soft/75 px-2 py-1.5 text-center font-serif text-xs font-bold uppercase tracking-wider text-plum-deep ${
                      gIdx < colGroups.length - 1 ? 'border-r-2 border-r-plum-deep/40' : ''
                    } ${gIdx === 0 ? 'rounded-tl-xl' : ''} ${
                      gIdx === colGroups.length - 1 ? 'rounded-tr-xl' : ''
                    }`}
                  >
                    {CATEGORY_LABELS[colCat]}
                  </th>
                );
              })}
            </tr>

            {/* Individual Column Headers (Icon + Short Label) */}
            <tr>
              <th className="sticky left-0 z-20 border-b-2 border-r-2 border-plum-deep/40 bg-card p-2 text-left align-bottom text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                Tap Cells
              </th>
              {colGroups.map((colCat, gIdx) => {
                const items = getCategoryItems(mystery, colCat);
                return items.map((item, cIdx) => {
                  const colKey = `${colCat}:${item.id}`;
                  const isColHighlighted = hoveredPair?.colKey === colKey;
                  const isGroupEnd =
                    cIdx === items.length - 1 && gIdx < colGroups.length - 1;
                  return (
                    <th
                      key={colKey}
                      scope="col"
                      className={`border-b-2 border-plum-deep/40 px-1 py-2 align-bottom transition ${colWidthClass} ${
                        isGroupEnd
                          ? 'border-r-2 border-r-plum-deep/40'
                          : 'border-r border-r-oak/75'
                      } ${isColHighlighted ? 'bg-plum-soft/80' : 'bg-linen/55'}`}
                    >
                      <div className="flex flex-col items-center justify-end gap-1">
                        <span className="text-lg leading-none" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="text-center text-[11px] font-bold leading-tight text-ink">
                          {item.name}
                        </span>
                      </div>
                    </th>
                  );
                });
              })}
            </tr>
          </thead>

          <tbody>
            {rowBands.map((band, bandIdx) => {
              const rowItems = getCategoryItems(mystery, band.rowCat);
              return rowItems.map((rowItem, rIdx) => {
                const rowKey = `${band.rowCat}:${rowItem.id}`;
                const isRowHighlighted = hoveredPair?.rowKey === rowKey;
                const isBandEnd = rIdx === rowItems.length - 1;

                return (
                  <tr key={rowKey}>
                    {/* Sticky Row Label */}
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 min-w-[134px] max-w-[162px] border-r-2 border-r-plum-deep/40 px-2.5 py-1.5 text-left transition sm:min-w-[152px] ${
                        isBandEnd
                          ? 'border-b-2 border-b-plum-deep/40'
                          : 'border-b border-b-oak/75'
                      } ${isRowHighlighted ? 'bg-plum-soft/85' : 'bg-card'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 text-base leading-none" aria-hidden="true">
                          {rowItem.icon}
                        </span>
                        <div className="min-w-0">
                          {rIdx === 0 && (
                            <div className="text-[9px] font-extrabold uppercase tracking-wider text-plum-deep/75">
                              {CATEGORY_LABELS[band.rowCat]}
                            </div>
                          )}
                          <div className="truncate text-xs font-bold text-ink sm:text-[13px]">
                            {rowItem.name}
                          </div>
                        </div>
                      </div>
                    </th>

                    {/* Active Subgrids in This Staircase Band */}
                    {colGroups.map((colCat, gIdx) => {
                      const colItems = getCategoryItems(mystery, colCat);
                      const isActiveBlock = band.activeColGroups.includes(colCat);

                      if (!isActiveBlock) {
                        // Staircase empty corner (only render once per empty block)
                        return colItems.map((cItem) => (
                          <td
                            key={`empty-${bandIdx}-${rIdx}-${colCat}-${cItem.id}`}
                            className="bg-transparent"
                            aria-hidden="true"
                          />
                        ));
                      }

                      return colItems.map((colItem, cIdx) => {
                        const cellKey = makeCellKey(
                          band.rowCat,
                          rowItem.id,
                          colCat,
                          colItem.id
                        );
                        const mark = marks[cellKey];
                        const isMistake = mistakeSet.has(cellKey);
                        const isNudged = highlightedKey === cellKey;
                        const isGroupEnd =
                          cIdx === colItems.length - 1 &&
                          gIdx < band.activeColGroups.length - 1;
                        const isLastActiveCol =
                          cIdx === colItems.length - 1 &&
                          gIdx === band.activeColGroups.length - 1;

                        const colKey = `${colCat}:${colItem.id}`;
                        const isCrosshair =
                          hoveredPair?.rowKey === rowKey ||
                          hoveredPair?.colKey === colKey;

                        return (
                          <td
                            key={cellKey}
                            className={`p-0 ${
                              isBandEnd
                                ? 'border-b-2 border-b-plum-deep/40'
                                : 'border-b border-b-oak/75'
                            } ${
                              isGroupEnd || isLastActiveCol
                                ? 'border-r-2 border-r-plum-deep/40'
                                : 'border-r border-r-oak/75'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() =>
                                onCellTap(band.rowCat, rowItem.id, colCat, colItem.id)
                              }
                              onMouseEnter={() => setHoveredPair({ rowKey, colKey })}
                              onMouseLeave={() => setHoveredPair(null)}
                              onFocus={() => setHoveredPair({ rowKey, colKey })}
                              onBlur={() => setHoveredPair(null)}
                              aria-label={`${rowItem.name} and ${colItem.name}: ${
                                mark === 'yes'
                                  ? 'Confirmed match'
                                  : mark === 'no'
                                    ? 'Eliminated'
                                    : 'Blank'
                              }`}
                              className={`flex w-full items-center justify-center transition active:scale-90 ${cellHeightClass} ${
                                isMistake
                                  ? 'bg-amber-soft ring-2 ring-inset ring-amber-honey'
                                  : isNudged
                                    ? 'animate-gentle-pop bg-teal-soft ring-2 ring-inset ring-teal-deep'
                                    : mark === 'yes'
                                      ? 'bg-teal-soft/90 text-teal-deep hover:bg-teal-soft'
                                      : mark === 'no'
                                        ? 'bg-rust-soft/45 text-rust/75 hover:bg-rust-soft/70'
                                        : isCrosshair
                                          ? 'bg-plum-soft/35 hover:bg-plum-soft/55'
                                          : 'bg-card hover:bg-linen/70'
                              }`}
                            >
                              {mark === 'yes' && (
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-deep text-white shadow-2xs">
                                  <Check className="h-5 w-5 stroke-[3]" />
                                </span>
                              )}
                              {mark === 'no' && (
                                <X className="h-5 w-5 stroke-[2.6]" />
                              )}
                            </button>
                          </td>
                        );
                      });
                    })}
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
