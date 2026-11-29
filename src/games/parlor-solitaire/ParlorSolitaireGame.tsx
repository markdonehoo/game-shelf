import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Lightbulb,
  Palette,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Wand2,
  X,
} from 'lucide-react';
import type { GameViewProps } from '../../types/game';
import {
  SOLITAIRE_VARIANTS,
  SUIT_SYMBOLS,
  applyMove,
  canAutoComplete,
  canPlaceOnFoundation,
  canPlaceOnTableau,
  dealNewGame,
  drawFromStock,
  findBestDestinationForSource,
  findBestHint,
  isKlondike,
  isMovableTableauStack,
  performAutoCompleteStep,
} from './engine';
import { loadSolitaireState, saveSolitaireState } from './storage';
import type {
  MoveDestination,
  MoveSource,
  SolitaireGameState,
  SolitaireHint,
  SolitairePersistedState,
  SolitaireVariant,
} from './types';
import { PlayingCardView } from './components/PlayingCardView';

function initActiveGame(persisted: SolitairePersistedState): SolitaireGameState {
  if (
    persisted.activeGame &&
    persisted.activeGame.variant === persisted.activeVariant
  ) {
    return persisted.activeGame;
  }
  const dealIdx = persisted.dealCounters[persisted.activeVariant] ?? 1;
  return dealNewGame(persisted.activeVariant, dealIdx);
}

export function ParlorSolitaireGame(_props: GameViewProps) {
  const [persisted, setPersisted] = useState<SolitairePersistedState>(() =>
    loadSolitaireState()
  );
  const [game, setGame] = useState<SolitaireGameState>(() =>
    initActiveGame(loadSolitaireState())
  );
  const [undoStack, setUndoStack] = useState<SolitaireGameState[]>([]);
  const [hint, setHint] = useState<SolitaireHint | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [shakingCardId, setShakingCardId] = useState<string | null>(null);
  const [dragSource, setDragSource] = useState<MoveSource | null>(null);
  const [dragOverDest, setDragOverDest] = useState<string | null>(null);
  const [isAutoCompleting, setIsAutoCompleting] = useState(false);

  const countedWinRef = useRef<string | null>(
    game.won ? `${game.variant}-${game.seed}` : null
  );

  // Persist activeGame & preferences smoothly whenever game updates
  const syncPersist = useCallback(
    (
      nextGame: SolitaireGameState,
      updater?: (prev: SolitairePersistedState) => Partial<SolitairePersistedState>
    ) => {
      setPersisted((prev) => {
        const extra = updater ? updater(prev) : {};
        const winKey = `${nextGame.variant}-${nextGame.seed}`;
        let nextWins = extra.wins ?? prev.wins;

        if (nextGame.won && countedWinRef.current !== winKey) {
          countedWinRef.current = winKey;
          nextWins = {
            ...nextWins,
            [nextGame.variant]: (nextWins[nextGame.variant] ?? 0) + 1,
          };
        }

        const nextState: SolitairePersistedState = {
          ...prev,
          ...extra,
          activeVariant: nextGame.variant,
          wins: nextWins,
          activeGame: nextGame,
        };
        saveSolitaireState(nextState);
        return nextState;
      });
    },
    []
  );

  const commitMove = useCallback(
    (nextGame: SolitaireGameState, pushUndo = true) => {
      if (pushUndo) {
        setUndoStack((prev) => [...prev.slice(-150), game]);
      }
      setGame(nextGame);
      setHint(null);
      setNotice(null);
      syncPersist(nextGame);
    },
    [game, syncPersist]
  );

  const triggerShake = (cardId: string) => {
    setShakingCardId(null);
    window.requestAnimationFrame(() => {
      setShakingCardId(cardId);
      window.setTimeout(() => setShakingCardId(null), 360);
    });
  };

  // Auto-Complete smooth animation cascade
  useEffect(() => {
    if (!isAutoCompleting) return;
    if (game.won) {
      setIsAutoCompleting(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const stepped = performAutoCompleteStep(game);
      if (stepped) {
        commitMove(stepped, false);
      } else {
        setIsAutoCompleting(false);
      }
    }, 95);

    return () => window.clearTimeout(timer);
  }, [isAutoCompleting, game, commitMove]);

  const handleSwitchVariant = (variant: SolitaireVariant) => {
    setIsAutoCompleting(false);
    setHint(null);
    setNotice(null);
    setUndoStack([]);
    const dealIdx = persisted.dealCounters[variant] ?? 1;
    const fresh = dealNewGame(variant, dealIdx);
    countedWinRef.current = null;
    setGame(fresh);
    syncPersist(fresh);
  };

  const handleNewDeal = () => {
    setIsAutoCompleting(false);
    setHint(null);
    setNotice(null);
    setUndoStack([]);
    const nextDealIdx = (persisted.dealCounters[game.variant] ?? 1) + 1;
    const fresh = dealNewGame(game.variant, nextDealIdx);
    countedWinRef.current = null;
    setGame(fresh);
    syncPersist(fresh, (prev) => ({
      dealCounters: {
        ...prev.dealCounters,
        [game.variant]: nextDealIdx,
      },
    }));
  };

  const handleReplayDeal = () => {
    setIsAutoCompleting(false);
    setHint(null);
    setNotice(null);
    setUndoStack([]);
    const replayed = dealNewGame(game.variant, game.dealIndex, game.seed);
    countedWinRef.current = null;
    setGame(replayed);
    syncPersist(replayed);
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || isAutoCompleting) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setHint(null);
    setNotice(null);
    setGame(previous);
    syncPersist(previous);
  };

  const handleToggleFourColor = () => {
    setPersisted((prev) => {
      const next = { ...prev, fourColorDeck: !prev.fourColorDeck };
      saveSolitaireState(next);
      return next;
    });
  };

  const handleHint = () => {
    const suggestion = findBestHint(game);
    if (!suggestion) {
      setHint(null);
      setNotice('No obvious moves left — try Undo or deal a fresh hand!');
      return;
    }
    setHint(suggestion);
    setNotice(suggestion.message);
  };

  const handleTapStock = () => {
    if (isAutoCompleting || game.won) return;
    const { nextState, notice: stockNotice } = drawFromStock(game);
    if (stockNotice) {
      setNotice(stockNotice);
      return;
    }
    if (nextState) {
      commitMove(nextState, true);
    }
  };

  const handleOneTapSource = (source: MoveSource, cardId: string) => {
    if (isAutoCompleting || game.won) return;
    const bestDest = findBestDestinationForSource(game, source);
    if (!bestDest) {
      triggerShake(cardId);
      return;
    }
    const next = applyMove(game, source, bestDest);
    if (next) {
      commitMove(next, true);
    } else {
      triggerShake(cardId);
    }
  };

  const handleDropOnDestination = (dest: MoveDestination) => {
    setDragOverDest(null);
    if (!dragSource || isAutoCompleting || game.won) {
      setDragSource(null);
      return;
    }
    const next = applyMove(game, dragSource, dest);
    setDragSource(null);
    if (next) {
      commitMove(next, true);
    }
  };

  const isValidDropTarget = useCallback(
    (dest: MoveDestination): boolean => {
      if (!dragSource) return false;
      let lead = null;
      let stackLen = 1;
      if (dragSource.pile === 'waste') {
        lead = game.waste[game.waste.length - 1] ?? null;
      } else if (
        dragSource.colIndex !== undefined &&
        dragSource.cardIndex !== undefined
      ) {
        if (dest.pile === 'tableau' && dest.index === dragSource.colIndex) {
          return false;
        }
        const col = game.tableau[dragSource.colIndex];
        lead = col?.[dragSource.cardIndex] ?? null;
        stackLen = col ? col.length - dragSource.cardIndex : 0;
      }
      if (!lead) return false;

      if (dest.pile === 'foundation') {
        return stackLen === 1 && canPlaceOnFoundation(game, lead, dest.index);
      }
      return canPlaceOnTableau(game, lead, dest.index);
    },
    [dragSource, game]
  );

  const klondikeMode = isKlondike(game.variant);
  const showAutoComplete = useMemo(
    () => !isAutoCompleting && canAutoComplete(game),
    [game, isAutoCompleting]
  );

  const currentVariantMeta =
    SOLITAIRE_VARIANTS.find((v) => v.id === game.variant) ??
    SOLITAIRE_VARIANTS[0];

  const klondikeVariants = SOLITAIRE_VARIANTS.filter(
    (v) => v.family === 'klondike'
  );
  const spiderVariants = SOLITAIRE_VARIANTS.filter((v) => v.family === 'spider');

  // Visible waste cards in Klondike (fan up to 3 in Draw 3, show top 1 in Draw 1)
  const visibleWaste = klondikeMode
    ? game.variant === 'klondike-3'
      ? game.waste.slice(-3)
      : game.waste.slice(-1)
    : [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-3 pb-10 pt-4 sm:px-6 sm:pt-6">
      {/* Clean Mode Switcher & Controls Bar */}
      <section className="shelf-card flex flex-col gap-3 rounded-3xl p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Klondike & Spider Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-2xl border border-oak bg-linen p-1">
              <span className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-ink-soft">
                Klondike
              </span>
              {klondikeVariants.map((v) => {
                const active = game.variant === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSwitchVariant(v.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                      active
                        ? 'bg-emerald text-white shadow-2xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {v.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1 rounded-2xl border border-oak bg-linen p-1">
              <span className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-ink-soft">
                Spider
              </span>
              {spiderVariants.map((v) => {
                const active = game.variant === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSwitchVariant(v.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                      active
                        ? 'bg-emerald text-white shadow-2xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {v.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Color Deck Toggle & Win Counter */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFourColor}
              aria-pressed={persisted.fourColorDeck}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                persisted.fourColorDeck
                  ? 'border-emerald bg-emerald-soft text-emerald'
                  : 'border-oak bg-card text-ink-muted hover:border-oak-strong'
              }`}
              title="Toggle high-contrast 4-Color Deck (blue diamonds, green clubs)"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>4-Color Deck: {persisted.fourColorDeck ? 'On' : 'Off'}</span>
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-oak bg-linen px-3 py-2 text-xs font-bold text-ink-muted">
              <Trophy className="h-3.5 w-3.5 text-amber-honey" />
              <span>Wins: {persisted.wins[game.variant] ?? 0}</span>
            </span>
          </div>
        </div>

        {/* Action Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-oak/75 pt-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
            <span className="font-serif text-sm font-bold text-ink">
              {currentVariantMeta.label}
            </span>
            <span>·</span>
            <span>Deal #{game.dealIndex}</span>
            <span>·</span>
            <span>{game.moves} moves</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {showAutoComplete && (
              <button
                type="button"
                onClick={() => setIsAutoCompleting(true)}
                className="animate-gentle-pop inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-honey px-4 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-honey/90 active:scale-95"
              >
                <Wand2 className="h-4 w-4" />
                <span>Auto-Complete</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0 || isAutoCompleting}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3.5 py-1.5 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-linen active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={handleHint}
              disabled={game.won || isAutoCompleting}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-amber-honey/35 bg-amber-soft/80 px-3.5 py-1.5 text-xs font-bold text-ink transition hover:bg-amber-soft active:scale-95 disabled:opacity-40"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-honey" />
              <span>Hint</span>
            </button>

            <button
              type="button"
              onClick={handleReplayDeal}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink active:scale-95"
              title="Restart this exact same deal from the beginning"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Replay Deal</span>
            </button>

            <button
              type="button"
              onClick={handleNewDeal}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-hover active:scale-95"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>New Deal</span>
            </button>
          </div>
        </div>
      </section>

      {/* Optional Gentle Hint / Rule Notice Banner */}
      {notice && !game.won && (
        <div
          role="status"
          className="animate-fade-up flex items-center justify-between gap-3 rounded-2xl border border-amber-honey/35 bg-amber-soft/85 px-4 py-2.5 text-sm font-bold text-ink"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 shrink-0 text-amber-honey" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setHint(null);
            }}
            aria-label="Dismiss hint"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Victory Banner */}
      {game.won && (
        <section
          role="status"
          className="animate-gentle-pop shelf-card flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-amber-honey/55 bg-amber-soft/80 p-5 sm:flex-row sm:p-6"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-emerald text-amber-glow shadow-sm">
              <Sparkles className="h-7 w-7" />
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald">
                Hand Complete!
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink">
                Bravo! You cleared Deal #{game.dealIndex}!
              </h2>
              <p className="text-sm text-ink-muted">
                Completed in {game.moves} moves · {persisted.wins[game.variant]} total{' '}
                {currentVariantMeta.label} wins.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNewDeal}
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-emerald px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-emerald-hover active:scale-[0.98]"
          >
            <Shuffle className="h-5 w-5" />
            <span>Deal Next Hand</span>
          </button>
        </section>
      )}

      {/* COZY PARLOR FELT CARD TABLE */}
      <section
        className="relative flex-1 overflow-x-auto rounded-3xl border-4 border-[#9D7248] p-3 shadow-lg sm:p-5"
        style={{
          backgroundColor: '#1E5647',
          backgroundImage:
            'radial-gradient(ellipse at 50% 20%, rgba(244, 190, 82, 0.12), transparent 65%)',
        }}
      >
        {klondikeMode ? (
          /* ================= KLONDIKE TABLE (7 COLUMNS) ================= */
          <div className="mx-auto flex min-w-[540px] max-w-5xl flex-col gap-5 sm:gap-6">
            {/* Top Row: Stock + Waste (left) | 4 Foundations (right) */}
            <div className="grid grid-cols-7 gap-2 sm:gap-3.5">
              {/* Stock Pile */}
              <div className="relative">
                <button
                  type="button"
                  onClick={handleTapStock}
                  aria-label={
                    game.stock.length > 0
                      ? `Draw from deck (${game.stock.length} cards left)`
                      : 'Recycle waste pile into deck'
                  }
                  className={`relative block aspect-[5/7] w-full rounded-xl transition active:scale-95 ${
                    hint?.source.pile === 'stock' ? 'ps-hint-pulse' : ''
                  }`}
                >
                  {game.stock.length > 0 ? (
                    <>
                      <PlayingCardView
                        card={{ ...game.stock[game.stock.length - 1], faceUp: false }}
                        fourColorDeck={persisted.fourColorDeck}
                      />
                      <span className="absolute bottom-1.5 right-1.5 rounded-full bg-navy-deep/90 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-xs">
                        {game.stock.length}
                      </span>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/35 bg-black/15 text-white/80 hover:bg-black/25">
                      <RefreshCw className="h-6 w-6" />
                      <span className="mt-1 text-[10px] font-bold uppercase tracking-wider">
                        {game.waste.length > 0 ? 'Recycle' : 'Empty'}
                      </span>
                    </div>
                  )}
                </button>
              </div>

              {/* Waste Pile (spans 2 slots cleanly so Draw 3 fans nicely!) */}
              <div className="relative col-span-2">
                {visibleWaste.length === 0 ? (
                  <div className="aspect-[5/7] w-[calc(50%-0.25rem)] rounded-xl border-2 border-dashed border-white/20 bg-black/10" />
                ) : (
                  <div className="relative flex h-full items-start">
                    {visibleWaste.map((card, idx) => {
                      const isTopWaste = idx === visibleWaste.length - 1;
                      const isHintSrc = isTopWaste && hint?.source.pile === 'waste';
                      return (
                        <div
                          key={card.id}
                          style={{
                            marginLeft: idx === 0 ? '0' : '-34%',
                            zIndex: idx + 1,
                          }}
                          className="w-[52%] max-w-[126px]"
                        >
                          <PlayingCardView
                            card={card}
                            fourColorDeck={persisted.fourColorDeck}
                            playable={isTopWaste && !game.won}
                            draggable={isTopWaste && !game.won}
                            isHintSource={isHintSrc}
                            isShaking={shakingCardId === card.id}
                            onClick={
                              isTopWaste
                                ? () => handleOneTapSource({ pile: 'waste' }, card.id)
                                : undefined
                            }
                            onDragStart={
                              isTopWaste
                                ? (e) => {
                                    e.dataTransfer.effectAllowed = 'move';
                                    setDragSource({ pile: 'waste' });
                                  }
                                : undefined
                            }
                            onDragEnd={() => {
                              setDragSource(null);
                              setDragOverDest(null);
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4 Klondike Foundations */}
              {game.foundations.map((pile, fIdx) => {
                const topCard = pile[pile.length - 1] ?? null;
                const dest: MoveDestination = { pile: 'foundation', index: fIdx };
                const destKey = `f-${fIdx}`;
                const canDrop = isValidDropTarget(dest);
                const isHintDest =
                  hint?.destination?.pile === 'foundation' &&
                  hint.destination.index === fIdx;

                return (
                  <div
                    key={destKey}
                    onDragOver={(e) => {
                      if (canDrop) {
                        e.preventDefault();
                        setDragOverDest(destKey);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverDest === destKey) setDragOverDest(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnDestination(dest);
                    }}
                    className={`relative aspect-[5/7] w-full rounded-xl transition ${
                      dragOverDest === destKey
                        ? 'ring-4 ring-amber-glow'
                        : isHintDest
                          ? 'ps-hint-pulse'
                          : ''
                    }`}
                  >
                    {topCard ? (
                      <PlayingCardView
                        card={topCard}
                        fourColorDeck={persisted.fourColorDeck}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 bg-black/15 font-serif text-2xl font-bold text-white/35">
                        A
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 7 Klondike Tableau Columns */}
            <div className="grid min-h-[380px] grid-cols-7 items-start gap-2 sm:gap-3.5">
              {game.tableau.map((col, colIdx) => {
                const dest: MoveDestination = { pile: 'tableau', index: colIdx };
                const destKey = `t-${colIdx}`;
                const canDrop = isValidDropTarget(dest);
                const isHintDest =
                  hint?.destination?.pile === 'tableau' &&
                  hint.destination.index === colIdx;

                return (
                  <div
                    key={destKey}
                    onDragOver={(e) => {
                      if (canDrop) {
                        e.preventDefault();
                        setDragOverDest(destKey);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverDest === destKey) setDragOverDest(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnDestination(dest);
                    }}
                    className={`relative min-h-[140px] rounded-xl transition ${
                      dragOverDest === destKey ? 'ring-3 ring-amber-glow' : ''
                    }`}
                  >
                    {col.length === 0 ? (
                      <div
                        className={`flex aspect-[5/7] w-full items-center justify-center rounded-xl border-2 border-dashed border-white/25 bg-black/10 font-serif text-xl font-bold text-white/30 ${
                          isHintDest ? 'ps-hint-pulse border-amber-glow' : ''
                        }`}
                      >
                        K
                      </div>
                    ) : (
                      <div className="relative flex flex-col">
                        {col.map((card, cardIdx) => {
                          const movable =
                            !game.won &&
                            isMovableTableauStack(game, colIdx, cardIdx);
                          const isHintSrc =
                            hint?.source.pile === 'tableau' &&
                            hint.source.colIndex === colIdx &&
                            hint.source.cardIndex === cardIdx;
                          const isTopOfHintDest =
                            isHintDest && cardIdx === col.length - 1;

                          // Clean overlap margins: tight for face-down, roomy for face-up so rank/suit stay crisp!
                          const prevCard = cardIdx > 0 ? col[cardIdx - 1] : null;
                          const marginTop =
                            cardIdx === 0
                              ? '0px'
                              : prevCard && !prevCard.faceUp
                                ? '-114%'
                                : col.length > 10
                                  ? '-102%'
                                  : '-92%';

                          return (
                            <div
                              key={card.id}
                              style={{ marginTop, zIndex: cardIdx + 1 }}
                              className="relative"
                            >
                              <PlayingCardView
                                card={card}
                                fourColorDeck={persisted.fourColorDeck}
                                playable={movable}
                                draggable={movable}
                                isHintSource={isHintSrc}
                                isHintTarget={isTopOfHintDest}
                                isShaking={shakingCardId === card.id}
                                onClick={
                                  movable
                                    ? () =>
                                        handleOneTapSource(
                                          {
                                            pile: 'tableau',
                                            colIndex: colIdx,
                                            cardIndex: cardIdx,
                                          },
                                          card.id
                                        )
                                    : undefined
                                }
                                onDragStart={
                                  movable
                                    ? (e) => {
                                        e.dataTransfer.effectAllowed = 'move';
                                        setDragSource({
                                          pile: 'tableau',
                                          colIndex: colIdx,
                                          cardIndex: cardIdx,
                                        });
                                      }
                                    : undefined
                                }
                                onDragEnd={() => {
                                  setDragSource(null);
                                  setDragOverDest(null);
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ================= SPIDER TABLE (10 COLUMNS) ================= */
          <div className="mx-auto flex min-w-[660px] max-w-6xl flex-col gap-5">
            {/* Top Row: Stock Deals Pile (left) | 8 Completed Suit Foundations (right) */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTapStock}
                  disabled={game.stock.length === 0}
                  aria-label={`Deal next row of 10 cards (${Math.ceil(game.stock.length / 10)} deals remaining)`}
                  className={`relative w-[68px] sm:w-[82px] rounded-lg transition active:scale-95 disabled:opacity-45 ${
                    hint?.source.pile === 'stock' ? 'ps-hint-pulse' : ''
                  }`}
                >
                  {game.stock.length > 0 ? (
                    <>
                      <PlayingCardView
                        card={{ ...game.stock[game.stock.length - 1], faceUp: false }}
                        fourColorDeck={persisted.fourColorDeck}
                        compact
                      />
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-deep px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                        {Math.ceil(game.stock.length / 10)} deals
                      </span>
                    </>
                  ) : (
                    <div className="flex aspect-[5/7] w-full items-center justify-center rounded-lg border-2 border-dashed border-white/25 bg-black/10 text-[10px] font-bold uppercase text-white/45">
                      Empty
                    </div>
                  )}
                </button>
                <div className="hidden text-xs font-semibold text-white/80 sm:block">
                  <div>Tap deck to deal 10 cards</div>
                  <div className="text-white/55">
                    Build K → A of the same suit to clear a run
                  </div>
                </div>
              </div>

              {/* 8 Completed K->A Run Slots */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {Array.from({ length: 8 }, (_, idx) => {
                  const run = game.foundations[idx];
                  const topSuit = run?.[0]?.suit;
                  return (
                    <div
                      key={idx}
                      className="flex aspect-[5/7] w-[42px] items-center justify-center rounded-lg border border-dashed border-white/30 bg-black/15 sm:w-[54px]"
                    >
                      {run && topSuit ? (
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-[#CFC4B0] bg-[#FFFDF8] shadow-sm">
                          <span className="text-xs font-black text-emerald">K→A</span>
                          <span className="text-lg leading-none text-ink">
                            {SUIT_SYMBOLS[topSuit]}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold text-white/30">
                          {idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 10 Spider Tableau Columns */}
            <div className="grid min-h-[420px] grid-cols-10 items-start gap-1.5 sm:gap-2">
              {game.tableau.map((col, colIdx) => {
                const dest: MoveDestination = { pile: 'tableau', index: colIdx };
                const destKey = `sp-t-${colIdx}`;
                const canDrop = isValidDropTarget(dest);
                const isHintDest =
                  hint?.destination?.pile === 'tableau' &&
                  hint.destination.index === colIdx;

                return (
                  <div
                    key={destKey}
                    onDragOver={(e) => {
                      if (canDrop) {
                        e.preventDefault();
                        setDragOverDest(destKey);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverDest === destKey) setDragOverDest(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnDestination(dest);
                    }}
                    className={`relative min-h-[120px] rounded-lg transition ${
                      dragOverDest === destKey ? 'ring-3 ring-amber-glow' : ''
                    }`}
                  >
                    {col.length === 0 ? (
                      <div
                        className={`flex aspect-[5/7] w-full items-center justify-center rounded-lg border-2 border-dashed border-white/25 bg-black/10 text-xs font-bold text-white/30 ${
                          isHintDest ? 'ps-hint-pulse border-amber-glow' : ''
                        }`}
                      >
                        •
                      </div>
                    ) : (
                      <div className="relative flex flex-col">
                        {col.map((card, cardIdx) => {
                          const movable =
                            !game.won &&
                            isMovableTableauStack(game, colIdx, cardIdx);
                          const isHintSrc =
                            hint?.source.pile === 'tableau' &&
                            hint.source.colIndex === colIdx &&
                            hint.source.cardIndex === cardIdx;
                          const isTopOfHintDest =
                            isHintDest && cardIdx === col.length - 1;

                          const prevCard = cardIdx > 0 ? col[cardIdx - 1] : null;
                          const marginTop =
                            cardIdx === 0
                              ? '0px'
                              : prevCard && !prevCard.faceUp
                                ? '-122%'
                                : col.length > 13
                                  ? '-108%'
                                  : '-96%';

                          return (
                            <div
                              key={card.id}
                              style={{ marginTop, zIndex: cardIdx + 1 }}
                              className="relative"
                            >
                              <PlayingCardView
                                card={card}
                                fourColorDeck={persisted.fourColorDeck}
                                compact
                                playable={movable}
                                draggable={movable}
                                isHintSource={isHintSrc}
                                isHintTarget={isTopOfHintDest}
                                isShaking={shakingCardId === card.id}
                                onClick={
                                  movable
                                    ? () =>
                                        handleOneTapSource(
                                          {
                                            pile: 'tableau',
                                            colIndex: colIdx,
                                            cardIndex: cardIdx,
                                          },
                                          card.id
                                        )
                                    : undefined
                                }
                                onDragStart={
                                  movable
                                    ? (e) => {
                                        e.dataTransfer.effectAllowed = 'move';
                                        setDragSource({
                                          pile: 'tableau',
                                          colIndex: colIdx,
                                          cardIndex: cardIdx,
                                        });
                                      }
                                    : undefined
                                }
                                onDragEnd={() => {
                                  setDragSource(null);
                                  setDragOverDest(null);
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Cozy Footer Tip */}
      <p className="text-center text-xs font-medium text-ink-soft">
        One-Tap Smart Move: tap any playable card or stack to send it automatically to its best
        legal spot—or drag &amp; drop onto any specific column.
      </p>
    </main>
  );
}
