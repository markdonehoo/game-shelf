import { PACK_LABEL_MAP } from '../engine';
import type { CryptogramQuote, PostcardTheme } from '../types';

interface VintagePostcardProps {
  entry: CryptogramQuote;
  solvedDateLabel: string;
  compact?: boolean;
}

const THEME_CONFIG: Record<
  PostcardTheme,
  {
    bg: string;
    border: string;
    innerFrame: string;
    accentText: string;
    stampBg: string;
    stampInk: string;
    stampPrice: string;
    stampLabel: string;
    postmarkColor: string;
  }
> = {
  airmail: {
    bg: 'bg-[#FFFDF7]',
    border: 'border-[#C9B39B]',
    innerFrame: 'border-[#243B55]/25',
    accentText: 'text-navy-deep',
    stampBg: '#B65A3A',
    stampInk: '#FFFDF8',
    stampPrice: '6¢',
    stampLabel: 'AIR MAIL',
    postmarkColor: '#243B55',
  },
  botanical: {
    bg: 'bg-[#FBFDF7]',
    border: 'border-[#B9CEBE]',
    innerFrame: 'border-teal-deep/25',
    accentText: 'text-teal-deep',
    stampBg: '#1E6B69',
    stampInk: '#FFFDF8',
    stampPrice: '5¢',
    stampLabel: 'BOTANICA',
    postmarkColor: '#1E6B69',
  },
  maritime: {
    bg: 'bg-[#F8FBFE]',
    border: 'border-[#B5C6D9]',
    innerFrame: 'border-navy-deep/25',
    accentText: 'text-navy-deep',
    stampBg: '#243B55',
    stampInk: '#FFFDF8',
    stampPrice: '8¢',
    stampLabel: 'HARBOR',
    postmarkColor: '#243B55',
  },
  autumn: {
    bg: 'bg-[#FFFBF2]',
    border: 'border-[#DEC29B]',
    innerFrame: 'border-amber-honey/35',
    accentText: 'text-amber-honey',
    stampBg: '#C4751B',
    stampInk: '#FFFDF8',
    stampPrice: '4¢',
    stampLabel: 'AUTUMN',
    postmarkColor: '#8A5216',
  },
};

function StampIllustration({ theme }: { theme: PostcardTheme }) {
  const cfg = THEME_CONFIG[theme];
  return (
    <svg
      viewBox="0 0 88 106"
      className="h-[82px] w-[68px] shrink-0 sm:h-[96px] sm:w-[80px]"
      aria-hidden="true"
    >
      {/* Perforated outer stamp frame */}
      <rect
        x="3"
        y="3"
        width="82"
        height="100"
        rx="5"
        fill="#FFFDF8"
        stroke={cfg.stampBg}
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
      <rect x="10" y="10" width="68" height="66" rx="4" fill={cfg.stampBg} />

      {/* Custom motif per postcard theme */}
      {theme === 'airmail' && (
        <g>
          {/* Vintage winged airmail envelope / biplane */}
          <path
            d="M22 46 L44 30 L66 46 L44 52 Z"
            fill={cfg.stampInk}
            opacity="0.95"
          />
          <path
            d="M32 54 L44 48 L56 54 L44 62 Z"
            fill="#F4BE52"
            opacity="0.95"
          />
          <circle cx="44" cy="24" r="3.5" fill="#F4BE52" />
        </g>
      )}

      {theme === 'botanical' && (
        <g>
          {/* Pressed botanical sprig */}
          <path
            d="M44 66 C44 48 44 36 44 22"
            stroke="#F4BE52"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M44 52 C32 48 26 40 28 32 C37 34 42 41 44 52 Z"
            fill={cfg.stampInk}
          />
          <path
            d="M44 45 C56 41 62 33 60 25 C51 27 46 34 44 45 Z"
            fill={cfg.stampInk}
          />
          <circle cx="44" cy="22" r="5" fill="#F4BE52" />
        </g>
      )}

      {theme === 'maritime' && (
        <g>
          {/* Coastal lighthouse & gentle wave */}
          <path d="M38 60 L41 30 L47 30 L50 60 Z" fill={cfg.stampInk} />
          <rect x="40" y="24" width="8" height="6" rx="1.5" fill="#F4BE52" />
          <path d="M38 24 L44 18 L50 24 Z" fill={cfg.stampInk} />
          <path
            d="M22 64 Q33 58 44 64 T66 64"
            stroke="#8CC5C2"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {theme === 'autumn' && (
        <g>
          {/* Stylized golden autumn leaf */}
          <path
            d="M44 20 L49 32 L61 29 L54 41 L64 47 L51 52 L53 60 L44 55 L35 60 L37 52 L24 47 L34 41 L27 29 L39 32 Z"
            fill={cfg.stampInk}
          />
          <line
            x1="44"
            y1="54"
            x2="44"
            y2="67"
            stroke="#F4BE52"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Denomination & label */}
      <text
        x="14"
        y="92"
        fill={cfg.stampBg}
        fontSize="11"
        fontWeight="800"
      >
        {cfg.stampPrice}
      </text>
      <text
        x="76"
        y="92"
        textAnchor="end"
        fill={cfg.stampBg}
        fontSize="8.5"
        fontWeight="800"
        letterSpacing="0.06em"
      >
        {cfg.stampLabel}
      </text>
    </svg>
  );
}

function PostmarkSeal({
  dateLabel,
  color,
}: {
  dateLabel: string;
  color: string;
}) {
  return (
    <svg
      viewBox="0 0 132 76"
      className="h-[60px] w-[108px] shrink-0 opacity-75 sm:h-[68px] sm:w-[122px]"
      aria-hidden="true"
    >
      {/* Wavy postal cancellation lines */}
      <path
        d="M4 22 Q16 16 28 22 T52 22"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M4 34 Q16 28 28 34 T52 34"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M4 46 Q16 40 28 46 T52 46"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M4 58 Q16 52 28 58 T52 58"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />

      {/* Circular postmark stamp */}
      <circle
        cx="90"
        cy="38"
        r="32"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
      />
      <circle
        cx="90"
        cy="38"
        r="26"
        fill="none"
        stroke={color}
        strokeWidth="1"
        strokeDasharray="3 2"
      />
      <text
        x="90"
        y="29"
        textAnchor="middle"
        fill={color}
        fontSize="6.5"
        fontWeight="800"
        letterSpacing="0.08em"
      >
        GAME SHELF
      </text>
      <text
        x="90"
        y="41"
        textAnchor="middle"
        fill={color}
        fontSize="7.4"
        fontWeight="800"
      >
        {dateLabel}
      </text>
      <text
        x="90"
        y="52"
        textAnchor="middle"
        fill={color}
        fontSize="6"
        fontWeight="700"
        letterSpacing="0.1em"
      >
        POSTMARKED
      </text>
    </svg>
  );
}

export function VintagePostcard({
  entry,
  solvedDateLabel,
  compact = false,
}: VintagePostcardProps) {
  const cfg = THEME_CONFIG[entry.postcardTheme];

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border-2 shadow-md ${cfg.bg} ${cfg.border}`}
    >
      {/* Decorative top border motif */}
      {entry.postcardTheme === 'airmail' ? (
        <div
          className="h-3 w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, #B65A3A 0px, #B65A3A 14px, #FFFDF7 14px, #FFFDF7 22px, #243B55 22px, #243B55 36px, #FFFDF7 36px, #FFFDF7 44px)',
          }}
          aria-hidden="true"
        />
      ) : entry.postcardTheme === 'botanical' ? (
        <div className="h-2.5 w-full bg-gradient-to-r from-teal-deep via-[#6FA89E] to-teal-deep" />
      ) : entry.postcardTheme === 'maritime' ? (
        <div className="h-2.5 w-full bg-gradient-to-r from-navy-deep via-[#5B83A8] to-navy-deep" />
      ) : (
        <div className="h-2.5 w-full bg-gradient-to-r from-amber-honey via-[#E6A946] to-[#B65A3A]" />
      )}

      <div className={compact ? 'p-4 sm:p-5' : 'p-5 sm:p-8'}>
        <div
          className={`rounded-2xl border border-dashed ${cfg.innerFrame} ${
            compact ? 'p-4' : 'p-5 sm:p-7'
          }`}
        >
          {/* Header: Postcard Title + Postmark + Stamp */}
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div
                className={`text-[11px] font-extrabold uppercase tracking-[0.18em] ${cfg.accentText}`}
              >
                Post Card · {PACK_LABEL_MAP[entry.pack]}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-ink-soft">
                Solved {solvedDateLabel}
              </div>
            </div>

            {!compact && (
              <div className="flex shrink-0 items-center gap-1">
                <div className="hidden sm:block">
                  <PostmarkSeal
                    dateLabel={solvedDateLabel}
                    color={cfg.postmarkColor}
                  />
                </div>
                <StampIllustration theme={entry.postcardTheme} />
              </div>
            )}
          </div>

          {/* Decoded Quote */}
          <blockquote
            className={`font-serif italic leading-relaxed text-ink ${
              compact
                ? 'line-clamp-3 text-base font-semibold'
                : 'my-4 text-xl font-semibold sm:text-2xl'
            }`}
          >
            “{entry.quote}”
          </blockquote>

          {/* Author & Source Attribution */}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-oak/75 pt-3">
            <div>
              <div className="font-serif text-base font-bold text-ink sm:text-lg">
                — {entry.author}
              </div>
              <div className="text-xs font-medium text-ink-muted">
                {entry.yearOrSource}
              </div>
            </div>

            {!compact && (
              <div className="sm:hidden">
                <span className="rounded-full border border-oak bg-linen px-3 py-1 text-[11px] font-bold text-ink-muted">
                  Postmarked {solvedDateLabel}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Matching bottom airmail accent if airmail theme */}
      {entry.postcardTheme === 'airmail' && (
        <div
          className="h-2 w-full opacity-85"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, #243B55 0px, #243B55 14px, #FFFDF7 14px, #FFFDF7 22px, #B65A3A 22px, #B65A3A 36px, #FFFDF7 36px, #FFFDF7 44px)',
          }}
          aria-hidden="true"
        />
      )}
    </article>
  );
}
