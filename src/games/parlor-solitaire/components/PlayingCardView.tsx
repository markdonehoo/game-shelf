import { SUIT_SYMBOLS, rankLabel } from '../engine';
import type { PlayingCard, Suit } from '../types';

interface PlayingCardViewProps {
  card: PlayingCard;
  fourColorDeck: boolean;
  /** Compact density used in 10-column Spider Solitaire */
  compact?: boolean;
  playable?: boolean;
  isHintSource?: boolean;
  isHintTarget?: boolean;
  isShaking?: boolean;
  draggable?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd?: () => void;
}

export function getSuitColorHex(suit: Suit, fourColorDeck: boolean): string {
  if (fourColorDeck) {
    if (suit === 'hearts') return '#C42B2B';
    if (suit === 'diamonds') return '#1D5EA8'; // Crisp high-contrast royal blue
    if (suit === 'clubs') return '#1D7549'; // Rich high-contrast emerald green
    return '#1E2228'; // Deep charcoal black spades
  }
  return suit === 'hearts' || suit === 'diamonds' ? '#C42B2B' : '#1E2228';
}

export function PlayingCardView({
  card,
  fourColorDeck,
  compact = false,
  playable = false,
  isHintSource = false,
  isHintTarget = false,
  isShaking = false,
  draggable = false,
  onClick,
  onDragStart,
  onDragEnd,
}: PlayingCardViewProps) {
  if (!card.faceUp) {
    return (
      <div
        aria-label="Face-down playing card"
        className={`relative aspect-[5/7] w-full overflow-hidden rounded-xl border border-[#C9BEA8] bg-[#FFFDF8] p-[3px] shadow-sm select-none ${
          compact ? 'rounded-lg p-[2px]' : 'rounded-xl p-[3px]'
        }`}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[7px] border border-[#F4BE52]/40 bg-[#243B55]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(244,190,82,0.11) 0px, rgba(244,190,82,0.11) 2px, transparent 2px, transparent 8px), repeating-linear-gradient(-45deg, rgba(244,190,82,0.11) 0px, rgba(244,190,82,0.11) 2px, transparent 2px, transparent 8px)',
          }}
        >
          <div className="h-5 w-5 rotate-45 rounded-[3px] border border-[#F4BE52]/65 bg-[#F4BE52]/20" />
        </div>
      </div>
    );
  }

  const suitColor = getSuitColorHex(card.suit, fourColorDeck);
  const symbol = SUIT_SYMBOLS[card.suit];
  const label = rankLabel(card.rank);
  const isFaceCard = card.rank >= 11 || card.rank === 1;

  return (
    <div
      role={playable ? 'button' : undefined}
      tabIndex={playable ? 0 : undefined}
      draggable={draggable}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => {
        if (playable && onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }
      }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      aria-label={`${label} of ${card.suit}`}
      className={`relative aspect-[5/7] w-full overflow-hidden border bg-[#FFFDF8] shadow-md transition-transform select-none focus:outline-none focus-visible:ring-3 focus-visible:ring-amber-glow ${
        compact ? 'rounded-lg' : 'rounded-xl'
      } ${
        isHintSource
          ? 'ps-hint-pulse border-amber-honey'
          : isHintTarget
            ? 'ps-hint-pulse border-teal-deep'
            : 'border-[#CFC4B0]'
      } ${isShaking ? 'animate-gentle-shake' : ''} ${
        playable
          ? 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]'
          : 'cursor-default'
      }`}
    >
      {/* Top bar: oversized, high-contrast corner index (stays crystal clear in stacked columns!) */}
      <div
        className={`flex items-center justify-between leading-none ${
          compact ? 'px-1.5 pt-1' : 'px-2 pt-1.5 sm:px-2.5 sm:pt-2'
        }`}
        style={{ color: suitColor }}
      >
        <span
          className={`font-sans font-black tracking-tight ${
            compact
              ? 'text-sm sm:text-base md:text-lg'
              : 'text-base sm:text-xl md:text-2xl'
          }`}
        >
          {label}
        </span>
        <span
          className={`leading-none ${
            compact
              ? 'text-sm sm:text-base md:text-lg'
              : 'text-base sm:text-xl md:text-2xl'
          }`}
        >
          {symbol}
        </span>
      </div>

      {/* Large center suit pip / royal crest */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center pt-4"
        style={{ color: suitColor }}
        aria-hidden="true"
      >
        {isFaceCard ? (
          <div className="flex flex-col items-center">
            <span
              className={`font-serif font-bold leading-none opacity-90 ${
                compact
                  ? 'text-xl sm:text-2xl md:text-3xl'
                  : 'text-3xl sm:text-4xl md:text-5xl'
              }`}
            >
              {symbol}
            </span>
          </div>
        ) : (
          <span
            className={`leading-none opacity-85 ${
              compact
                ? 'text-xl sm:text-2xl md:text-3xl'
                : 'text-3xl sm:text-4xl md:text-5xl'
            }`}
          >
            {symbol}
          </span>
        )}
      </div>

      {/* Subtle inverted bottom-right corner index on larger cards */}
      {!compact && (
        <div
          className="pointer-events-none absolute bottom-1 right-1.5 hidden rotate-180 items-center gap-0.5 leading-none opacity-75 sm:flex"
          style={{ color: suitColor }}
          aria-hidden="true"
        >
          <span className="font-sans text-xs font-extrabold">{label}</span>
          <span className="text-xs">{symbol}</span>
        </div>
      )}
    </div>
  );
}
