import { Fragment, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  Landmark,
  Plus,
} from 'lucide-react';
import { getSlotRangeLabel } from '../engine';
import type { PlacedEvent } from '../types';

interface TimelineBoardProps {
  timeline: PlacedEvent[];
  /** True while the player is actively choosing a slot for the Active Card */
  canPlace: boolean;
  /** ID of the most recently placed card to animate and auto-scroll into view */
  newlyPlacedId: string | null;
  /** Currently inspected card ID (when player taps an older card to read its fun fact) */
  inspectedId: string | null;
  /** Whether the user is currently dragging the Active Card */
  isDraggingActiveCard: boolean;
  /** Called when the player taps or drops onto slotIndex (0..timeline.length) */
  onPlaceAtSlot: (slotIndex: number) => void;
  /** Called when the player taps a placed card to read its fun fact */
  onInspectEvent: (event: PlacedEvent) => void;
}

export function TimelineBoard({
  timeline,
  canPlace,
  newlyPlacedId,
  inspectedId,
  isDraggingActiveCard,
  onPlaceAtSlot,
  onInspectEvent,
}: TimelineBoardProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  // Smoothly scroll the newly placed card right into center view when placed
  useEffect(() => {
    if (!newlyPlacedId) return;
    const node = cardRefs.current[newlyPlacedId];
    if (node) {
      const raf = window.requestAnimationFrame(() => {
        node.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      });
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [newlyPlacedId, timeline.length]);

  const scrollByAmount = (dx: number) => {
    scrollContainerRef.current?.scrollBy({ left: dx, behavior: 'smooth' });
  };

  const scrollToEdge = (edge: 'start' | 'end') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      left: edge === 'start' ? 0 : el.scrollWidth,
      behavior: 'smooth',
    });
  };

  const earliestYear = timeline[0]?.year;
  const latestYear = timeline[timeline.length - 1]?.year;

  const renderSlot = (slotIndex: number) => {
    if (!canPlace) {
      // Compact timeline rail connector during reveal/review
      if (slotIndex === 0 || slotIndex === timeline.length) {
        return <div key={`spacer-${slotIndex}`} className="w-3 shrink-0 sm:w-5" />;
      }
      return (
        <div
          key={`conn-${slotIndex}`}
          className="flex w-6 shrink-0 items-center justify-center sm:w-8"
          aria-hidden="true"
        >
          <div className="h-1 w-full rounded-full bg-navy-deep/25" />
        </div>
      );
    }

    const rangeLabel = getSlotRangeLabel(timeline, slotIndex);
    const isDropHighlight = dragOverSlot === slotIndex;

    return (
      <button
        key={`slot-${slotIndex}`}
        type="button"
        onClick={() => onPlaceAtSlot(slotIndex)}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (dragOverSlot !== slotIndex) setDragOverSlot(slotIndex);
        }}
        onDragLeave={() => {
          if (dragOverSlot === slotIndex) setDragOverSlot(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragOverSlot(null);
          onPlaceAtSlot(slotIndex);
        }}
        aria-label={`Place card here (${rangeLabel})`}
        className={`group relative z-10 flex min-h-[168px] w-[96px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-2 py-3 text-center transition active:scale-[0.97] sm:w-[108px] ${
          isDropHighlight
            ? 'scale-[1.04] border-amber-honey bg-amber-soft shadow-md'
            : isDraggingActiveCard
              ? 'border-navy-deep/55 bg-navy-soft/70 hover:border-amber-honey hover:bg-amber-soft/80'
              : 'border-navy-deep/35 bg-card/85 hover:border-navy-deep hover:bg-navy-soft/75'
        }`}
      >
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full shadow-2xs transition ${
            isDropHighlight
              ? 'bg-amber-honey text-white scale-110'
              : 'bg-navy-deep text-white group-hover:scale-105 group-hover:bg-teal-deep'
          }`}
        >
          <Plus className="h-5 w-5 stroke-[2.75]" />
        </span>

        <span className="text-xs font-extrabold leading-tight text-navy-deep">
          Place Here
        </span>

        <span className="rounded-full border border-oak bg-linen/90 px-2 py-0.5 text-[11px] font-bold text-ink-muted">
          {rangeLabel}
        </span>
      </button>
    );
  };

  return (
    <section className="shelf-card overflow-hidden rounded-3xl">
      {/* Timeline Header & Touch Scroll Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-oak bg-card-warm/70 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-base font-bold text-ink sm:text-lg">
            Your Timeline
          </span>
          <span className="rounded-full border border-navy-deep/20 bg-navy-soft px-2.5 py-0.5 text-xs font-bold text-navy-deep">
            {timeline.length} {timeline.length === 1 ? 'card' : 'cards'}
          </span>
          {earliestYear !== undefined && latestYear !== undefined && (
            <span className="text-xs font-semibold text-ink-muted">
              {earliestYear === latestYear
                ? `${earliestYear}`
                : `${earliestYear} – ${latestYear}`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {timeline.length >= 5 && (
            <>
              <button
                type="button"
                onClick={() => scrollToEdge('start')}
                className="hidden min-h-[40px] rounded-xl border border-oak bg-card px-2.5 py-1 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink sm:inline-flex sm:items-center"
              >
                Earliest
              </button>
              <button
                type="button"
                onClick={() => scrollToEdge('end')}
                className="hidden min-h-[40px] rounded-xl border border-oak bg-card px-2.5 py-1 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink sm:inline-flex sm:items-center"
              >
                Latest
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => scrollByAmount(-280)}
            aria-label="Scroll timeline left"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-oak bg-card text-ink transition hover:border-oak-strong hover:bg-linen active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(280)}
            aria-label="Scroll timeline right"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-oak bg-card text-ink transition hover:border-oak-strong hover:bg-linen active:scale-95"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Track */}
      <div
        ref={scrollContainerRef}
        className="cozy-scroll relative overflow-x-auto px-4 pb-6 pt-5 sm:px-6"
      >
        <div className="relative inline-flex min-w-full items-stretch justify-start gap-2.5 sm:gap-3">
          {/* Continuous subtle horizontal timeline rail behind all items */}
          <div
            className="pointer-events-none absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-navy-deep/15"
            aria-hidden="true"
          />

          {/* Leading slot (Before earliest card) */}
          {renderSlot(0)}

          {timeline.map((event, idx) => {
            const isNewest = event.id === newlyPlacedId;
            const isInspected = event.id === inspectedId;

            const statusBadge =
              event.placedStatus === 'starter'
                ? {
                    pill: 'bg-navy-deep text-white',
                    border: 'border-navy-deep/35',
                    icon: <Landmark className="h-3.5 w-3.5" />,
                    label: 'Anchor',
                  }
                : event.placedStatus === 'correct'
                  ? {
                      pill: 'bg-teal-deep text-white',
                      border: 'border-teal-deep/45',
                      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
                      label: 'Spot On',
                    }
                  : {
                      pill: 'bg-amber-honey text-white',
                      border: 'border-amber-honey/50',
                      icon: <Compass className="h-3.5 w-3.5" />,
                      label: 'Snapped',
                    };

            return (
              <Fragment key={event.id}>
                <button
                  ref={(el) => {
                    cardRefs.current[event.id] = el;
                  }}
                  type="button"
                  onClick={() => onInspectEvent(event)}
                  className={`relative z-10 flex min-h-[168px] w-[184px] shrink-0 flex-col justify-between rounded-2xl border-2 bg-card p-3.5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] sm:w-[202px] sm:p-4 ${
                    isNewest ? 'cl-card-flip ring-4 ring-amber-glow/55' : ''
                  } ${
                    isInspected
                      ? 'border-navy-deep ring-2 ring-navy-deep/25'
                      : statusBadge.border
                  }`}
                >
                  {/* Year Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 font-serif text-lg font-bold tracking-tight ${statusBadge.pill}`}
                    >
                      {statusBadge.icon}
                      {event.year}
                    </span>

                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-linen text-ink-soft"
                      title="Tap to read fun fact"
                      aria-hidden="true"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Event Title */}
                  <h4 className="my-2.5 font-serif text-sm font-bold leading-snug text-ink sm:text-[15px]">
                    {event.title}
                  </h4>

                  {/* Footer Category + Optional Co-Op Player Tag */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-oak/70 pt-2">
                    <span className="rounded-full bg-linen px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                      {event.category}
                    </span>
                    {event.placedBy && (
                      <span className="truncate text-[11px] font-bold text-navy-deep/80">
                        {event.placedBy}
                      </span>
                    )}
                  </div>
                </button>

                {/* Slot immediately after this card */}
                {renderSlot(idx + 1)}
              </Fragment>
            );
          })}
        </div>
      </div>

      {/* Gentle Helper Footer */}
      <div className="border-t border-oak/70 bg-linen/50 px-4 py-2 text-center text-xs font-medium text-ink-soft sm:px-6">
        {canPlace
          ? 'Swipe horizontally to explore the timeline · Tap any “+ Place Here” slot (or drag the card above) · Tap any placed card to read its story'
          : 'Tap any card on the timeline to revisit its historical fun fact'}
      </div>
    </section>
  );
}
