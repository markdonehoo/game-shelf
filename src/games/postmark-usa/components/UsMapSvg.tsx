import { useState } from 'react';
import {
  CALLOUT_CODE_SET,
  NORTHEAST_CALLOUTS,
  STATE_BY_CODE,
  US_STATES,
} from '../engine';

interface UsMapSvgProps {
  /** Currently selected state waiting for confirmation */
  selectedCode: string | null;
  /** States guessed incorrectly in this round */
  wrongCodes: readonly string[];
  /** Solved/revealed target state code once round finishes */
  solvedCode: string | null;
  /** Optional set of states already stamped in the Passport (for subtle tint or passport overview) */
  stampedCodes?: ReadonlySet<string>;
  /** Whether to render as an interactive guessing map or a Passport overview map */
  mode?: 'play' | 'passport';
  /** Whether to show 2-letter abbreviations on all 42 non-callout states */
  showAllLabels?: boolean;
  /** Disabled while round is over */
  disabled?: boolean;
  onSelectState?: (code: string) => void;
}

const CALLOUT_X = 968;
const CALLOUT_W = 94;
const CALLOUT_H = 34;

export function UsMapSvg({
  selectedCode,
  wrongCodes,
  solvedCode,
  stampedCodes,
  mode = 'play',
  showAllLabels = false,
  disabled = false,
  onSelectState,
}: UsMapSvgProps) {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const wrongSet = new Set(wrongCodes);

  const handleStateActivate = (code: string) => {
    if (disabled || !onSelectState) return;
    if (mode === 'play' && wrongSet.has(code)) return;
    onSelectState(code);
  };

  const getStateColors = (code: string) => {
    const isSolved = solvedCode === code;
    const isSelected = selectedCode === code;
    const isWrong = wrongSet.has(code);
    const isHovered = !disabled && hoveredCode === code && !isWrong;
    const isStamped = Boolean(stampedCodes?.has(code));

    if (mode === 'passport') {
      if (isSelected) {
        return {
          fill: '#F4BE52',
          stroke: '#B65A3A',
          strokeWidth: 2.2,
          textFill: '#24221F',
        };
      }
      if (isStamped) {
        return {
          fill: isHovered ? '#245542' : '#2E6B53',
          stroke: '#FFFDF8',
          strokeWidth: 1.3,
          textFill: '#FFFDF8',
        };
      }
      return {
        fill: isHovered ? '#F3ECDF' : '#FAF5EA',
        stroke: '#C5BBA8',
        strokeWidth: 1.15,
        textFill: '#857D70',
      };
    }

    // Play mode colors
    if (isSolved) {
      return {
        fill: '#2E6B53',
        stroke: '#FFFDF8',
        strokeWidth: 2.2,
        textFill: '#FFFDF8',
      };
    }
    if (isSelected) {
      return {
        fill: '#F4BE52',
        stroke: '#B65A3A',
        strokeWidth: 2.4,
        textFill: '#24221F',
      };
    }
    if (isWrong) {
      return {
        fill: '#DDD6C8',
        stroke: '#BEB5A4',
        strokeWidth: 1.1,
        textFill: '#8A8275',
      };
    }
    if (isHovered) {
      return {
        fill: '#FBE8BF',
        stroke: '#D98A1C',
        strokeWidth: 1.9,
        textFill: '#24221F',
      };
    }
    return {
      fill: '#FFFDF7',
      stroke: '#8EA497',
      strokeWidth: 1.25,
      textFill: '#4D5C53',
    };
  };

  const solvedState = solvedCode ? STATE_BY_CODE[solvedCode] : null;
  const selectedState = selectedCode ? STATE_BY_CODE[selectedCode] : null;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-oak/80 bg-[#EAF2EE]">
      <svg
        viewBox="0 0 1076 616"
        role="img"
        aria-label="Interactive map of all 50 United States"
        className="block h-auto w-full select-none"
      >
        {/* Soft vintage atlas ocean/linen backdrop */}
        <rect width="1076" height="616" fill="#EAF2EE" />

        {/* Subtle Alaska & Hawaii bottom-left inset frames */}
        <g aria-hidden="true">
          <rect
            x="10"
            y="420"
            width="206"
            height="182"
            rx="14"
            fill="#E1ECE6"
            stroke="#B4C9BD"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x="24"
            y="590"
            fill="#5C7568"
            fontSize="12"
            fontWeight="800"
            letterSpacing="0.14em"
          >
            ALASKA
          </text>

          <rect
            x="224"
            y="482"
            width="136"
            height="120"
            rx="14"
            fill="#E1ECE6"
            stroke="#B4C9BD"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x="238"
            y="590"
            fill="#5C7568"
            fontSize="12"
            fontWeight="800"
            letterSpacing="0.14em"
          >
            HAWAII
          </text>
        </g>

        {/* All 50 State Polygons */}
        <g>
          {US_STATES.map((state) => {
            const colors = getStateColors(state.code);
            const isWrong = mode === 'play' && wrongSet.has(state.code);
            const isClickable = !disabled && Boolean(onSelectState) && !isWrong;

            return (
              <path
                key={state.code}
                d={state.d}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={colors.strokeWidth}
                strokeLinejoin="round"
                onMouseEnter={() => setHoveredCode(state.code)}
                onMouseLeave={() => setHoveredCode(null)}
                onClick={() => handleStateActivate(state.code)}
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                aria-label={
                  isWrong
                    ? `${state.name}, already ruled out`
                    : `${state.name}${selectedCode === state.code ? ', selected' : ''}`
                }
                onKeyDown={(e) => {
                  if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleStateActivate(state.code);
                  }
                }}
                className={`transition-colors duration-150 focus:outline-none ${
                  isClickable ? 'cursor-pointer' : 'cursor-default'
                }`}
              />
            );
          })}
        </g>

        {/* Optional / Contextual State Abbreviation Labels on Non-Callout States */}
        <g className="pointer-events-none" aria-hidden="true">
          {US_STATES.map((state) => {
            if (CALLOUT_CODE_SET.has(state.code)) return null;
            const isSolved = solvedCode === state.code;
            const isSelected = selectedCode === state.code;
            const isWrong = wrongSet.has(state.code);
            const isStamped = Boolean(stampedCodes?.has(state.code));

            const shouldShowLabel =
              showAllLabels ||
              isSolved ||
              isSelected ||
              isWrong ||
              (mode === 'passport' && isStamped);

            if (!shouldShowLabel) return null;

            const colors = getStateColors(state.code);
            return (
              <text
                key={`lbl-${state.code}`}
                x={state.cx}
                y={state.cy + 4}
                textAnchor="middle"
                fill={colors.textFill}
                fontSize={state.code === 'HI' ? '12' : '13'}
                fontWeight="800"
                letterSpacing="0.04em"
              >
                {state.code}
              </text>
            );
          })}
        </g>

        {/* Northeast Side Callout Pills & Leader Lines for Effortless Touch Play */}
        <g>
          {/* Subtle header label for callout column */}
          <text
            x={CALLOUT_X + CALLOUT_W / 2}
            y="64"
            textAnchor="middle"
            fill="#536C5F"
            fontSize="11.5"
            fontWeight="800"
            letterSpacing="0.1em"
          >
            NORTHEAST
          </text>

          {NORTHEAST_CALLOUTS.map(({ code, y }) => {
            const state = STATE_BY_CODE[code];
            if (!state) return null;
            const colors = getStateColors(code);
            const isWrong = mode === 'play' && wrongSet.has(code);
            const isSelected = selectedCode === code;
            const isSolved = solvedCode === code;
            const isHovered = !disabled && hoveredCode === code && !isWrong;
            const isClickable = !disabled && Boolean(onSelectState) && !isWrong;

            const pillCenterY = y + CALLOUT_H / 2;
            const elbowX = CALLOUT_X - 16;

            return (
              <g
                key={`callout-${code}`}
                onMouseEnter={() => setHoveredCode(code)}
                onMouseLeave={() => setHoveredCode(null)}
                onClick={() => handleStateActivate(code)}
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                aria-label={`Select ${state.name} (${code})`}
                onKeyDown={(e) => {
                  if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleStateActivate(code);
                  }
                }}
                className={isClickable ? 'cursor-pointer focus:outline-none' : 'cursor-default'}
              >
                {/* Crisp elbow leader line linking callout pill to state */}
                <polyline
                  points={`${state.cx},${state.cy} ${elbowX},${pillCenterY} ${CALLOUT_X},${pillCenterY}`}
                  fill="none"
                  stroke={
                    isSolved
                      ? '#2E6B53'
                      : isSelected
                        ? '#B65A3A'
                        : isHovered
                          ? '#D98A1C'
                          : '#7C9486'
                  }
                  strokeWidth={isSelected || isSolved || isHovered ? 2.2 : 1.3}
                  strokeDasharray={isSelected || isSolved ? undefined : '3 2'}
                />
                <circle
                  cx={state.cx}
                  cy={state.cy}
                  r={isSelected || isSolved ? 4 : 2.6}
                  fill={
                    isSolved ? '#2E6B53' : isSelected ? '#B65A3A' : '#5C7568'
                  }
                />

                {/* Generous touchable callout pill */}
                <rect
                  x={CALLOUT_X}
                  y={y}
                  width={CALLOUT_W}
                  height={CALLOUT_H}
                  rx="10"
                  fill={colors.fill}
                  stroke={
                    isSolved
                      ? '#245542'
                      : isSelected
                        ? '#B65A3A'
                        : isHovered
                          ? '#D98A1C'
                          : isWrong
                            ? '#BEB5A4'
                            : '#8EA497'
                  }
                  strokeWidth={isSelected || isSolved || isHovered ? 2.4 : 1.6}
                />
                <text
                  x={CALLOUT_X + CALLOUT_W / 2}
                  y={pillCenterY + 5}
                  textAnchor="middle"
                  fill={colors.textFill}
                  fontSize="14.5"
                  fontWeight="800"
                  letterSpacing="0.06em"
                >
                  {code}
                </text>
              </g>
            );
          })}
        </g>

        {/* Decorative Pin on Selected State (Play mode, before confirmation) */}
        {mode === 'play' && selectedState && !solvedCode && (
          <g
            transform={`translate(${selectedState.cx}, ${selectedState.cy})`}
            className="pointer-events-none"
            aria-hidden="true"
          >
            <circle
              r="11"
              fill="#B65A3A"
              fillOpacity="0.22"
              stroke="#B65A3A"
              strokeWidth="2"
            />
            <circle r="4.5" fill="#B65A3A" stroke="#FFFDF8" strokeWidth="1.5" />
          </g>
        )}

        {/* Celebratory Postmark Pin on Solved State */}
        {mode === 'play' && solvedState && (
          <g
            transform={`translate(${solvedState.cx}, ${solvedState.cy - 8})`}
            className="pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0 10 C-10 -2 -13 -9 -13 -15 A13 13 0 1 1 13 -15 C13 -9 10 -2 0 10 Z"
              fill="#D98A1C"
              stroke="#FFFDF8"
              strokeWidth="2.5"
            />
            <circle cx="0" cy="-15" r="4.5" fill="#FFFDF8" />
          </g>
        )}
      </svg>
    </div>
  );
}
