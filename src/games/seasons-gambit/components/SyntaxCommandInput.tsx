import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  CornerDownLeft,
  HelpCircle,
} from 'lucide-react';
import { parsePlayerCommand, tokenizeForHighlight } from '../parser';
import type {
  Direction,
  ParserContext,
  StoryItemDef,
  StoryNpcDef,
} from '../types';

interface SyntaxCommandInputProps {
  context: ParserContext;
  roomNpcs: readonly StoryNpcDef[];
  roomItems: readonly StoryItemDef[];
  disabled?: boolean;
  onSubmitCommand: (cmd: string) => void;
}

const SAMPLE_VERBS = [
  { cmd: 'look', desc: 'Survey the room & exits' },
  { cmd: 'examine [target]', desc: 'Inspect a guest, letter, or desk' },
  { cmd: 'talk to [guest]', desc: 'Polite parlor conversation' },
  { cmd: 'flatter [guest]', desc: 'Roll 2d6 + Charm to win favor' },
  { cmd: 'persuade [guest]', desc: 'Roll 2d6 + Wit to convince or bargain' },
  { cmd: 'bluff [guest]', desc: 'Roll 2d6 + Composure to confront or feint' },
  { cmd: 'eavesdrop', desc: 'Roll 2d6 + Observation for secrets' },
  { cmd: 'write letter to [guest]', desc: 'Send a strategic Regency note' },
  { cmd: 'take [item] / read [item]', desc: 'Collect & study physical clues' },
  { cmd: 'give [item] to [guest]', desc: 'Present letters, music, or proof' },
  { cmd: 'dance', desc: 'Take the ballroom floor' },
  { cmd: 'help', desc: 'Contextual hint for your current objective' },
];

export function SyntaxCommandInput({
  context,
  roomNpcs,
  roomItems,
  disabled = false,
  onSubmitCommand,
}: SyntaxCommandInputProps) {
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [guideOpen, setGuideOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const mirrorRef = useRef<HTMLDivElement | null>(null);

  const spans = useMemo(
    () => tokenizeForHighlight(value, context),
    [context, value]
  );

  const parsed = useMemo(
    () => parsePlayerCommand(value, context),
    [context, value]
  );

  const syncScroll = useCallback(() => {
    if (inputRef.current && mirrorRef.current) {
      mirrorRef.current.scrollLeft = inputRef.current.scrollLeft;
    }
  }, []);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = value.trim();
      if (!trimmed || disabled) return;
      onSubmitCommand(trimmed);
      setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
      setHistoryIdx(-1);
      setValue('');
      if (mirrorRef.current) mirrorRef.current.scrollLeft = 0;
      inputRef.current?.focus();
    },
    [disabled, onSubmitCommand, value]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowUp') {
        if (history.length === 0) return;
        e.preventDefault();
        const nextIdx = Math.min(history.length - 1, historyIdx + 1);
        setHistoryIdx(nextIdx);
        setValue(history[nextIdx]);
      } else if (e.key === 'ArrowDown') {
        if (historyIdx <= 0) {
          if (historyIdx === 0) {
            e.preventDefault();
            setHistoryIdx(-1);
            setValue('');
          }
          return;
        }
        e.preventDefault();
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setValue(history[nextIdx]);
      }
    },
    [history, historyIdx]
  );

  const insertOrRunChip = (chipCommand: string, runImmediately: boolean) => {
    if (disabled) return;
    if (runImmediately) {
      onSubmitCommand(chipCommand);
      setHistory((prev) => [chipCommand, ...prev.slice(0, 29)]);
      setHistoryIdx(-1);
      setValue('');
    } else {
      setValue(chipCommand);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="rounded-3xl border-2 border-oak-strong bg-card p-3.5 shadow-xs sm:p-4">
      {/* Syntax-Colored Prompt Bar */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex min-h-[50px] flex-1 items-center overflow-hidden rounded-2xl border-2 border-oak bg-card-warm/55 px-3.5 focus-within:border-wedgwood focus-within:bg-card">
          <span
            aria-hidden="true"
            className="mr-2 select-none font-mono text-base font-extrabold text-wedgwood"
          >
            &gt;
          </span>

          {/* Overlaid Mirror + Input Container */}
          <div className="relative flex-1 overflow-hidden">
            {/* Syntax-Highlighted Backdrop Mirror (identical monospace metrics) */}
            <div
              ref={mirrorRef}
              aria-hidden="true"
              className="pointer-events-none w-full overflow-hidden whitespace-pre py-2.5 font-mono text-base font-semibold tracking-normal"
            >
              {value.length === 0 ? (
                <span className="text-ink-soft/65">
                  look, talk to..., flatter..., go north, help
                </span>
              ) : (
                spans.map((sp, idx) => {
                  const colorClass =
                    sp.kind === 'verb'
                      ? 'text-teal-deep'
                      : sp.kind === 'entity'
                        ? 'text-amber-honey underline decoration-amber-glow/80 underline-offset-4'
                        : sp.kind === 'direction'
                          ? 'text-pine'
                          : sp.kind === 'connector'
                            ? 'text-ink-muted'
                            : 'text-ink-soft/80';
                  return (
                    <span key={idx} className={colorClass}>
                      {sp.text}
                    </span>
                  );
                })
              )}
            </div>

            {/* Actual Interactive Input (Transparent Text, Crisp Ink Caret) */}
            <input
              ref={inputRef}
              type="text"
              value={value}
              disabled={disabled}
              onChange={(e) => {
                setValue(e.target.value);
                syncScroll();
              }}
              onScroll={syncScroll}
              onKeyUp={syncScroll}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Type your Regency adventure command"
              className="absolute inset-0 w-full bg-transparent py-2.5 font-mono text-base font-semibold tracking-normal text-transparent caret-ink focus:outline-none"
            />
          </div>

          {/* Non-Intrusive Live Parser Readiness Pill */}
          {value.trim().length > 0 && (
            <div className="ml-2 shrink-0">
              {parsed.isReady ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald/35 bg-emerald-soft px-2.5 py-0.5 text-[11px] font-extrabold text-emerald">
                  <Check className="h-3 w-3 stroke-[2.8]" />
                  Ready
                </span>
              ) : parsed.needsTarget ? (
                <span className="inline-flex items-center rounded-full border border-amber-honey/45 bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-ink-muted">
                  + Target…
                </span>
              ) : null}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-wedgwood px-5 py-2.5 text-sm font-bold text-white shadow-2xs transition hover:bg-wedgwood-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Enter</span>
          <CornerDownLeft className="h-4 w-4" />
        </button>
      </form>

      {/* Surface Touch Assistance Chips + Command Guide Toggle */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Valid Exits (Forest Green) */}
          {context.validDirections.map((dir: Direction) => (
            <button
              key={dir}
              type="button"
              disabled={disabled}
              onClick={() => insertOrRunChip(`go ${dir}`, true)}
              className="min-h-[28px] rounded-full border border-pine/35 bg-pine-soft/75 px-2.5 py-0.5 text-[11px] font-extrabold text-pine transition hover:bg-pine hover:text-white"
            >
              go {dir}
            </button>
          ))}

          {/* Present NPCs (Warm Amber — fills "talk to ..." or click to run) */}
          {roomNpcs.map((npc) => (
            <button
              key={npc.id}
              type="button"
              disabled={disabled}
              onClick={() => insertOrRunChip(`talk to ${npc.shortName}`, false)}
              className="min-h-[28px] rounded-full border border-amber-honey/45 bg-amber-soft/80 px-2.5 py-0.5 text-[11px] font-bold text-ink transition hover:bg-amber-glow/55"
            >
              {npc.shortName}
            </button>
          ))}

          {/* Visible Room Items */}
          {roomItems.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() =>
                insertOrRunChip(
                  item.portable
                    ? `take ${item.aliases[0]}`
                    : `examine ${item.aliases[0]}`,
                  false
                )
              }
              className="min-h-[28px] rounded-full border border-oak-strong bg-linen px-2.5 py-0.5 text-[11px] font-bold text-ink-muted transition hover:border-amber-honey hover:text-ink"
            >
              {item.aliases[0]}
            </button>
          ))}

          <button
            type="button"
            disabled={disabled}
            onClick={() => insertOrRunChip('help', true)}
            className="min-h-[28px] rounded-full border border-wedgwood/30 bg-wedgwood-soft px-2.5 py-0.5 text-[11px] font-bold text-wedgwood transition hover:bg-wedgwood hover:text-white"
          >
            hint
          </button>
        </div>

        <button
          type="button"
          onClick={() => setGuideOpen((o) => !o)}
          className="inline-flex min-h-[28px] items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold text-ink-muted transition hover:bg-linen hover:text-ink"
        >
          <HelpCircle className="h-3.5 w-3.5 text-wedgwood" />
          <span>Command Guide</span>
          {guideOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Collapsible Command Guide & Color Legend */}
      {guideOpen && (
        <div className="animate-fade-up mt-3 rounded-2xl border border-oak bg-linen/65 p-3.5 text-xs">
          <div className="mb-2.5 flex flex-wrap items-center gap-3 border-b border-oak/70 pb-2 font-mono text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <Compass className="h-3.5 w-3.5 text-wedgwood" />
              Live Syntax Legend:
            </span>
            <span className="text-teal-deep">■ Verb</span>
            <span className="text-amber-honey underline">■ Guest / Item</span>
            <span className="text-pine">■ Valid Exit</span>
            <span className="text-ink-soft">■ Unrecognized</span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_VERBS.map((v) => (
              <button
                key={v.cmd}
                type="button"
                onClick={() => {
                  const base = v.cmd.split(' [')[0].split(' /')[0];
                  setValue(`${base} `);
                  inputRef.current?.focus();
                }}
                className="flex flex-col rounded-xl border border-oak/80 bg-card px-2.5 py-1.5 text-left transition hover:border-wedgwood"
              >
                <span className="font-mono text-[11px] font-bold text-teal-deep">
                  {v.cmd}
                </span>
                <span className="text-[11px] text-ink-muted">{v.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
