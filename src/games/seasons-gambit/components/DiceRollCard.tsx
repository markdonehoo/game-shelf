import type { DiceRollOutcome } from '../types';

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[18, 18]],
  2: [
    [10, 10],
    [26, 26],
  ],
  3: [
    [10, 10],
    [18, 18],
    [26, 26],
  ],
  4: [
    [10, 10],
    [26, 10],
    [10, 26],
    [26, 26],
  ],
  5: [
    [10, 10],
    [26, 10],
    [18, 18],
    [10, 26],
    [26, 26],
  ],
  6: [
    [10, 9],
    [26, 9],
    [10, 18],
    [26, 18],
    [10, 27],
    [26, 27],
  ],
};

function DieFaceSvg({ value }: { value: number }) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-9 w-9 shrink-0 drop-shadow-2xs"
      aria-label={`Die showing ${value}`}
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="7"
        fill="#FFFDF8"
        stroke="#4A3525"
        strokeWidth="2"
      />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="2.8"
          fill={value === 6 || value === 1 ? '#A63D40' : '#24221F'}
        />
      ))}
    </svg>
  );
}

export function DiceRollCard({ roll }: { roll: DiceRollOutcome }) {
  const tierStyles =
    roll.tier === 'triumph'
      ? 'border-emerald/45 bg-emerald-soft/75 text-emerald'
      : roll.tier === 'mixed'
        ? 'border-amber-honey/55 bg-amber-soft/80 text-ink'
        : 'border-burgundy/35 bg-burgundy-soft/75 text-burgundy';

  const tierTitle =
    roll.tier === 'triumph'
      ? '10+ Triumph!'
      : roll.tier === 'mixed'
        ? '7–9 Mixed Success'
        : '6 or Less · Social Misstep';

  const statName =
    roll.stat[0].toUpperCase() + roll.stat.slice(1);

  return (
    <div
      className={`animate-gentle-pop my-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-xs ${tierStyles}`}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <DieFaceSvg value={roll.die1} />
          <DieFaceSvg value={roll.die2} />
        </div>
        <div>
          <div className="font-extrabold uppercase tracking-wider">
            {tierTitle}
          </div>
          <div className="text-[11px] font-semibold text-ink-muted">
            {roll.actionLabel}: 2d6 ({roll.die1}+{roll.die2}) + {statName} (
            {roll.modifier >= 0 ? `+${roll.modifier}` : roll.modifier}) ={' '}
            <strong className="text-ink">{roll.total}</strong>
          </div>
        </div>
      </div>

      <span className="rounded-xl bg-card/85 px-2.5 py-1 font-serif text-sm font-extrabold text-ink shadow-2xs">
        Total {roll.total}
      </span>
    </div>
  );
}
