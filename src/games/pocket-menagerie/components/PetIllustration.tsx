import { useId } from 'react';
import type {
  AdultKeepsake,
  CoatPattern,
  GrowthStage,
  HybridSpecies,
  PetPalette,
} from '../types';

export type PetMoodVisual =
  | 'idle'
  | 'happy'
  | 'eating'
  | 'drinking'
  | 'sleeping';

interface PetIllustrationProps {
  species: HybridSpecies;
  stage: GrowthStage;
  palette: PetPalette;
  pattern: CoatPattern;
  keepsake?: AdultKeepsake;
  eggTaps?: number;
  mood?: PetMoodVisual;
  animated?: boolean;
  className?: string;
}

const STROKE = '#3C322A';

function PatternDefs({
  uid,
  palette,
  pattern,
}: {
  uid: string;
  palette: PetPalette;
  pattern: CoatPattern;
}) {
  return (
    <defs>
      {/* Solid fill (flat primary) */}
      <pattern
        id={`${uid}-coat`}
        width="40"
        height="40"
        patternUnits="userSpaceOnUse"
      >
        <rect width="40" height="40" fill={palette.primary} />
        {pattern === 'stripes' && (
          <g fill={palette.secondary} opacity="0.88">
            <path d="M-4 6 Q10 2 22 8 T44 6 L44 13 Q30 17 18 11 T-4 13 Z" />
            <path d="M-4 26 Q10 22 22 28 T44 26 L44 33 Q30 37 18 31 T-4 33 Z" />
          </g>
        )}
        {pattern === 'splotches' && (
          <g fill={palette.secondary} opacity="0.9">
            <ellipse cx="11" cy="12" rx="9" ry="6.5" transform="rotate(-18 11 12)" />
            <ellipse cx="32" cy="30" rx="8.5" ry="6" transform="rotate(24 32 30)" />
            <circle cx="33" cy="8" r="4.2" />
            <circle cx="6" cy="34" r="3.8" />
          </g>
        )}
        {pattern === 'giraffe' && (
          <g fill={palette.secondary} opacity="0.88">
            <rect x="4" y="4" width="11" height="10" rx="3.5" transform="rotate(10 9 9)" />
            <rect x="21" y="6" width="13" height="11" rx="4" transform="rotate(-8 27 11)" />
            <rect x="12" y="21" width="12" height="11" rx="3.5" transform="rotate(6 18 26)" />
            <rect x="28" y="23" width="9" height="10" rx="3" transform="rotate(-12 32 28)" />
            <rect x="1" y="25" width="7" height="9" rx="3" />
          </g>
        )}
      </pattern>

      <linearGradient id={`${uid}-egg-shine`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
        <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="100%" stopColor="#3C322A" stopOpacity="0.1" />
      </linearGradient>
    </defs>
  );
}

function EyesAndCheeks({
  cxLeft,
  cxRight,
  cy,
  eyeRadius,
  mood,
  animated,
}: {
  cxLeft: number;
  cxRight: number;
  cy: number;
  eyeRadius: number;
  mood: PetMoodVisual;
  animated: boolean;
}) {
  const isSleeping = mood === 'sleeping';
  const isHappy = mood === 'happy' || mood === 'eating' || mood === 'drinking';

  return (
    <g>
      {/* Rosy cheeks */}
      <ellipse
        cx={cxLeft - eyeRadius * 1.1}
        cy={cy + eyeRadius * 1.15}
        rx={eyeRadius * 1.15}
        ry={eyeRadius * 0.65}
        fill="#E98F89"
        opacity="0.42"
      />
      <ellipse
        cx={cxRight + eyeRadius * 1.1}
        cy={cy + eyeRadius * 1.15}
        rx={eyeRadius * 1.15}
        ry={eyeRadius * 0.65}
        fill="#E98F89"
        opacity="0.42"
      />

      {isSleeping ? (
        <g stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path
            d={`M ${cxLeft - eyeRadius} ${cy} Q ${cxLeft} ${cy + eyeRadius * 0.9} ${cxLeft + eyeRadius} ${cy}`}
          />
          <path
            d={`M ${cxRight - eyeRadius} ${cy} Q ${cxRight} ${cy + eyeRadius * 0.9} ${cxRight + eyeRadius} ${cy}`}
          />
        </g>
      ) : isHappy ? (
        <g stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path
            d={`M ${cxLeft - eyeRadius} ${cy + 1} Q ${cxLeft} ${cy - eyeRadius * 1.1} ${cxLeft + eyeRadius} ${cy + 1}`}
          />
          <path
            d={`M ${cxRight - eyeRadius} ${cy + 1} Q ${cxRight} ${cy - eyeRadius * 1.1} ${cxRight + eyeRadius} ${cy + 1}`}
          />
        </g>
      ) : (
        <g className={animated ? 'pm-blink' : ''}>
          <circle cx={cxLeft} cy={cy} r={eyeRadius} fill={STROKE} />
          <circle
            cx={cxLeft - eyeRadius * 0.32}
            cy={cy - eyeRadius * 0.32}
            r={eyeRadius * 0.36}
            fill="#FFFFFF"
          />
          <circle cx={cxRight} cy={cy} r={eyeRadius} fill={STROKE} />
          <circle
            cx={cxRight - eyeRadius * 0.32}
            cy={cy - eyeRadius * 0.32}
            r={eyeRadius * 0.36}
            fill="#FFFFFF"
          />
        </g>
      )}
    </g>
  );
}

export function PetIllustration({
  species,
  stage,
  palette,
  pattern,
  keepsake,
  eggTaps = 0,
  mood = 'idle',
  animated = true,
  className = 'h-48 w-48',
}: PetIllustrationProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const coatFill = `url(#${uid}-coat)`;
  const isMittens = pattern === 'mittens';
  const isBaby = stage === 'baby';
  const isChild = stage === 'child';
  const isAdult = stage === 'adult';
  const isSleeping = mood === 'sleeping';

  // Cozy stage scaling (Baby is rounder/smaller, Child medium, Adult full-sized)
  const stageTransform = isBaby
    ? 'translate(110 132) scale(0.78) translate(-110 -122)'
    : isChild
      ? 'translate(110 124) scale(0.91) translate(-110 -120)'
      : 'translate(110 116) scale(1) translate(-110 -116)';

  const eyeR = isBaby ? 7.2 : isChild ? 6.2 : 5.6;

  // ---------- EGG STAGE ----------
  if (stage === 'egg') {
    return (
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Cozy patterned egg"
      >
        <PatternDefs uid={uid} palette={palette} pattern={pattern} />
        {/* Soft ground shadow */}
        <ellipse cx="110" cy="184" rx="56" ry="12" fill="#3C322A" opacity="0.12" />

        {/* Woven meadow nest */}
        <path
          d="M52 162 Q110 198 168 162 Q158 148 110 152 Q62 148 52 162 Z"
          fill="#C79F6B"
          stroke={STROKE}
          strokeWidth="2.4"
        />
        <path
          d="M62 166 Q110 186 158 166"
          stroke="#9B7443"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M72 174 Q110 190 148 174"
          stroke="#9B7443"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Animated cozy egg */}
        <g className={animated ? 'pm-breathe' : ''}>
          <clipPath id={`${uid}-egg-clip`}>
            <path d="M110 56 C144 56 158 106 156 138 C154 166 135 178 110 178 C85 178 66 166 64 138 C62 106 76 56 110 56 Z" />
          </clipPath>

          {/* Base egg with pattern hint */}
          <g clipPath={`url(#${uid}-egg-clip)`}>
            <rect x="55" y="50" width="110" height="135" fill={coatFill} />
            {pattern === 'solid' && (
              <path
                d="M58 128 Q110 144 162 128 L162 152 Q110 168 58 152 Z"
                fill={palette.secondary}
                opacity="0.55"
              />
            )}
            {pattern === 'mittens' && (
              <>
                <rect
                  x="55"
                  y="50"
                  width="110"
                  height="34"
                  fill={palette.secondary}
                  opacity="0.85"
                />
                <rect
                  x="55"
                  y="148"
                  width="110"
                  height="36"
                  fill={palette.secondary}
                  opacity="0.85"
                />
              </>
            )}
            <rect
              x="55"
              y="50"
              width="110"
              height="135"
              fill={`url(#${uid}-egg-shine)`}
            />
          </g>

          {/* Egg outline */}
          <path
            d="M110 56 C144 56 158 106 156 138 C154 166 135 178 110 178 C85 178 66 166 64 138 C62 106 76 56 110 56 Z"
            stroke={STROKE}
            strokeWidth="3"
          />

          {/* Highlight glint */}
          <ellipse
            cx="91"
            cy="92"
            rx="7"
            ry="15"
            transform="rotate(18 91 92)"
            fill="#FFFFFF"
            opacity="0.5"
          />

          {/* Progressive tap crack lines */}
          {eggTaps >= 1 && (
            <path
              d="M92 108 L103 116 L98 126 L112 132"
              stroke={STROKE}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {eggTaps >= 2 && (
            <path
              d="M112 132 L126 122 L134 131 L145 123"
              stroke={STROKE}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Little meadow daisy on nest rim */}
        <g transform="translate(154 163)">
          <circle cx="0" cy="-5" r="3.4" fill="#FFFDF8" />
          <circle cx="5" cy="0" r="3.4" fill="#FFFDF8" />
          <circle cx="0" cy="5" r="3.4" fill="#FFFDF8" />
          <circle cx="-5" cy="0" r="3.4" fill="#FFFDF8" />
          <circle cx="0" cy="0" r="3" fill="#F4BE52" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${stage} ${species}`}
    >
      <PatternDefs uid={uid} palette={palette} pattern={pattern} />

      {/* Ground Shadow */}
      <ellipse
        cx="110"
        cy="188"
        rx={isBaby ? 44 : isChild ? 52 : 60}
        ry="11"
        fill="#3C322A"
        opacity="0.13"
      />

      <g className={animated ? 'pm-breathe' : ''}>
        <g transform={stageTransform}>
          {/* ================= 1. MONKEY-DUCK ================= */}
          {species === 'monkey-duck' && (
            <g>
              {/* Curly Monkey Tail */}
              <g className={animated && !isSleeping ? 'pm-tail-wag' : ''}>
                <path
                  d={
                    isBaby
                      ? 'M148 148 C174 148 178 122 162 118 C152 116 150 128 158 130'
                      : 'M148 148 C186 146 196 108 176 96 C160 88 150 106 164 114 C172 118 176 110 171 105'
                  }
                  stroke={isMittens ? palette.secondary : palette.primary}
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d={
                    isBaby
                      ? 'M148 148 C174 148 178 122 162 118 C152 116 150 128 158 130'
                      : 'M148 148 C186 146 196 108 176 96 C160 88 150 106 164 114 C172 118 176 110 171 105'
                  }
                  stroke={STROKE}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* Webbed Duck Feet */}
              <g>
                <path
                  d="M78 168 L62 182 Q74 185 82 180 Q90 185 96 180 L92 168 Z"
                  fill={isMittens ? palette.secondary : palette.accent}
                  stroke={STROKE}
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M126 168 L120 180 Q128 185 136 180 Q144 185 156 182 L140 168 Z"
                  fill={isMittens ? palette.secondary : palette.accent}
                  stroke={STROKE}
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
              </g>

              {/* Plump Body */}
              <ellipse
                cx="110"
                cy="136"
                rx="44"
                ry="38"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
              />
              {/* Soft Belly Patch */}
              <ellipse cx="110" cy="142" rx="26" ry="24" fill={palette.belly} opacity="0.92" />

              {/* Cute Wing-Arms */}
              <ellipse
                cx="68"
                cy="134"
                rx="13"
                ry="20"
                transform="rotate(24 68 134)"
                fill={isMittens ? palette.secondary : coatFill}
                stroke={STROKE}
                strokeWidth="2.6"
              />
              <ellipse
                cx="152"
                cy="134"
                rx="13"
                ry="20"
                transform="rotate(-24 152 134)"
                fill={isMittens ? palette.secondary : coatFill}
                stroke={STROKE}
                strokeWidth="2.6"
              />

              {/* Round Monkey Ears */}
              <circle
                cx="66"
                cy="80"
                r={isBaby ? 15 : 17}
                fill={isMittens ? palette.secondary : palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
              />
              <circle cx="66" cy="80" r="9" fill={palette.belly} />
              <circle
                cx="154"
                cy="80"
                r={isBaby ? 15 : 17}
                fill={isMittens ? palette.secondary : palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
              />
              <circle cx="154" cy="80" r="9" fill={palette.belly} />

              {/* Head */}
              <circle
                cx="110"
                cy="82"
                r="40"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
              />
              {/* Face Mask */}
              <ellipse cx="110" cy="88" rx="31" ry="26" fill={palette.belly} opacity="0.88" />

              {/* Head Feather Tuft (grows with stage!) */}
              <path
                d={
                  isAdult
                    ? 'M106 43 C100 22 114 22 111 41 C118 20 132 28 117 44'
                    : isChild
                      ? 'M108 43 C103 26 117 26 113 43'
                      : 'M110 43 C108 32 116 32 113 43'
                }
                fill={palette.secondary}
                stroke={STROKE}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Adult Cozy Scarf Flourish */}
              {isAdult && (
                <path
                  d="M79 114 Q110 126 141 114 Q138 125 110 130 Q82 125 79 114 Z"
                  fill={palette.accent}
                  stroke={STROKE}
                  strokeWidth="2.2"
                />
              )}

              {/* Eyes */}
              <EyesAndCheeks
                cxLeft={94}
                cxRight={126}
                cy={78}
                eyeRadius={eyeR}
                mood={mood}
                animated={animated}
              />

              {/* Adorable Duck Bill */}
              <path
                d="M90 92 C90 84 130 84 130 92 C133 102 122 108 110 108 C98 108 87 102 90 92 Z"
                fill={palette.accent}
                stroke={STROKE}
                strokeWidth="2.6"
              />
              <path
                d={
                  mood === 'eating'
                    ? 'M98 97 Q110 104 122 97'
                    : 'M96 96 Q110 101 124 96'
                }
                stroke={STROKE}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* ================= 2. KITTY-SAUR ================= */}
          {species === 'kitty-saur' && (
            <g>
              {/* Plump Dino Tail with Back Plates */}
              <g className={animated && !isSleeping ? 'pm-tail-wag' : ''}>
                <path
                  d={
                    isBaby
                      ? 'M144 150 Q174 152 178 134 Q166 132 146 136 Z'
                      : 'M140 158 Q182 158 194 128 Q176 126 142 132 Z'
                  }
                  fill={isMittens ? palette.secondary : coatFill}
                  stroke={STROKE}
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                {/* Cute Dino Tail/Back Plates */}
                <path
                  d="M153 128 Q160 116 168 126"
                  fill={palette.accent}
                  stroke={STROKE}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {!isBaby && (
                  <>
                    <path
                      d="M168 124 Q177 113 183 124"
                      fill={palette.accent}
                      stroke={STROKE}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M140 112 Q153 102 155 118"
                      fill={palette.accent}
                      stroke={STROKE}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                  </>
                )}
                {isAdult && (
                  <path
                    d="M135 92 Q149 84 148 98"
                    fill={palette.accent}
                    stroke={STROKE}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                )}
              </g>

              {/* Dino-Kitty Body */}
              <ellipse
                cx="106"
                cy="140"
                rx="43"
                ry="36"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
              />
              <ellipse cx="104" cy="144" rx="25" ry="24" fill={palette.belly} opacity="0.92" />

              {/* Dino Belly Stripes */}
              <path d="M88 138 Q104 142 120 138" stroke={palette.secondary} strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
              <path d="M86 149 Q104 153 122 149" stroke={palette.secondary} strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />

              {/* Cozy Dino-Cat Feet */}
              <ellipse
                cx="82"
                cy="173"
                rx="16"
                ry="11"
                fill={isMittens ? palette.secondary : palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
              />
              <ellipse
                cx="128"
                cy="173"
                rx="16"
                ry="11"
                fill={isMittens ? palette.secondary : palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
              />

              {/* Stubby Front Paws */}
              <ellipse
                cx="76"
                cy="138"
                rx="11"
                ry="14"
                transform="rotate(20 76 138)"
                fill={isMittens ? palette.secondary : coatFill}
                stroke={STROKE}
                strokeWidth="2.6"
              />
              <ellipse
                cx="134"
                cy="138"
                rx="11"
                ry="14"
                transform="rotate(-20 134 138)"
                fill={isMittens ? palette.secondary : coatFill}
                stroke={STROKE}
                strokeWidth="2.6"
              />

              {/* Pointed Cat Ears */}
              <path
                d="M72 68 L64 34 L95 54 Z"
                fill={isMittens ? palette.secondary : palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path d="M74 62 L70 43 L87 54 Z" fill="#F2B8B5" opacity="0.75" />

              <path
                d="M140 68 L148 34 L117 54 Z"
                fill={isMittens ? palette.secondary : palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path d="M138 62 L142 43 L125 54 Z" fill="#F2B8B5" opacity="0.75" />

              {/* Adult Tiny Crest Plate between ears */}
              {isAdult && (
                <path
                  d="M98 48 Q106 32 114 48 Z"
                  fill={palette.accent}
                  stroke={STROKE}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              )}

              {/* Cat Head */}
              <ellipse
                cx="106"
                cy="84"
                rx="42"
                ry="36"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
              />

              {/* Eyes */}
              <EyesAndCheeks
                cxLeft={90}
                cxRight={122}
                cy={82}
                eyeRadius={eyeR}
                mood={mood}
                animated={animated}
              />

              {/* Cat Nose & ":3" Smile */}
              <polygon
                points="102,91 110,91 106,96"
                fill="#E08B87"
                stroke={STROKE}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M96 99 Q101 104 106 98 Q111 104 116 99"
                stroke={STROKE}
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />

              {/* Whiskers */}
              <g stroke={STROKE} strokeWidth="2" strokeLinecap="round" opacity="0.75">
                <line x1="56" y1="86" x2="73" y2="89" />
                <line x1="54" y1="95" x2="73" y2="95" />
                <line x1="156" y1="86" x2="139" y2="89" />
                <line x1="158" y1="95" x2="139" y2="95" />
              </g>
            </g>
          )}

          {/* ================= 3. SHEEP-AROO ================= */}
          {species === 'sheep-aroo' && (
            <g>
              {/* Kangaroo Balance Tail */}
              <g className={animated && !isSleeping ? 'pm-tail-wag' : ''}>
                <path
                  d="M142 158 Q178 164 188 142 Q178 134 146 142 Z"
                  fill={isMittens ? palette.secondary : palette.primary}
                  stroke={STROKE}
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
              </g>

              {/* Bouncy Kangaroo Hind Legs & Long Feet */}
              <path
                d="M76 154 C64 166 60 179 68 182 L94 182 C98 182 98 174 90 172 L92 158 Z"
                fill={isMittens ? palette.secondary : palette.accent}
                stroke={STROKE}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M138 154 C150 166 154 179 146 182 L120 182 C116 182 116 174 124 172 L122 158 Z"
                fill={isMittens ? palette.secondary : palette.accent}
                stroke={STROKE}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />

              {/* Fluffy Cloud-Wool Body */}
              <path
                d="M74 114 C60 116 58 138 68 148 C62 162 80 174 96 168 C106 176 122 174 130 166 C146 172 160 158 152 144 C162 134 156 112 140 112 C132 100 88 100 74 114 Z"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Cozy Kangaroo Pouch Accent */}
              <path
                d="M90 142 Q110 152 130 142 Q126 162 110 162 Q94 162 90 142 Z"
                fill={palette.belly}
                stroke={STROKE}
                strokeWidth="2.2"
              />

              {/* Long Expressive Kangaroo Ears */}
              <g>
                <ellipse
                  cx="84"
                  cy={isBaby ? 48 : 40}
                  rx="11"
                  ry={isBaby ? 24 : 30}
                  transform="rotate(-18 84 44)"
                  fill={isMittens ? palette.secondary : palette.primary}
                  stroke={STROKE}
                  strokeWidth="2.8"
                />
                <ellipse
                  cx="84"
                  cy={isBaby ? 50 : 42}
                  rx="5.5"
                  ry={isBaby ? 14 : 18}
                  transform="rotate(-18 84 44)"
                  fill="#F2B8B5"
                  opacity="0.75"
                />

                <ellipse
                  cx="136"
                  cy={isBaby ? 48 : 40}
                  rx="11"
                  ry={isBaby ? 24 : 30}
                  transform="rotate(18 136 44)"
                  fill={isMittens ? palette.secondary : palette.primary}
                  stroke={STROKE}
                  strokeWidth="2.8"
                />
                <ellipse
                  cx="136"
                  cy={isBaby ? 50 : 42}
                  rx="5.5"
                  ry={isBaby ? 14 : 18}
                  transform="rotate(18 136 44)"
                  fill="#F2B8B5"
                  opacity="0.75"
                />
              </g>

              {/* Sweet Sheep Face */}
              <ellipse
                cx="110"
                cy="90"
                rx="34"
                ry="30"
                fill={palette.belly}
                stroke={STROKE}
                strokeWidth="3"
              />

              {/* Fluffy Wool Crown on Top of Head */}
              <path
                d="M82 70 C82 54 98 54 103 62 C109 51 124 54 125 64 C136 60 143 72 135 80 Q110 74 82 70 Z"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />

              {/* Adult Meadow Flower Flourish */}
              {isAdult && (
                <g transform="translate(136 64)">
                  <circle cx="0" cy="-5" r="4" fill="#FFFDF8" stroke={STROKE} strokeWidth="1.2" />
                  <circle cx="5" cy="0" r="4" fill="#FFFDF8" stroke={STROKE} strokeWidth="1.2" />
                  <circle cx="0" cy="5" r="4" fill="#FFFDF8" stroke={STROKE} strokeWidth="1.2" />
                  <circle cx="-5" cy="0" r="4" fill="#FFFDF8" stroke={STROKE} strokeWidth="1.2" />
                  <circle cx="0" cy="0" r="3.4" fill="#F4BE52" />
                </g>
              )}

              {/* Eyes */}
              <EyesAndCheeks
                cxLeft={96}
                cxRight={124}
                cy={88}
                eyeRadius={eyeR}
                mood={mood}
                animated={animated}
              />

              {/* Gentle Sheep-Roo Snout */}
              <path
                d="M105 97 L110 101 L115 97"
                stroke={STROKE}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M110 101 L110 106 M103 107 Q110 111 117 107"
                stroke={STROKE}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* ================= 4. PONY-FOX ================= */}
          {species === 'pony-fox' && (
            <g>
              {/* Big Plush Bushy Fox Tail */}
              <g className={animated && !isSleeping ? 'pm-tail-wag' : ''}>
                <path
                  d={
                    isBaby
                      ? 'M140 148 C176 144 186 114 166 104 C150 98 144 122 140 132 Z'
                      : 'M138 152 C192 152 204 102 178 82 C156 68 142 104 140 128 Z'
                  }
                  fill={coatFill}
                  stroke={STROKE}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                {/* Fluffy Contrasting Tail Tip */}
                <path
                  d={
                    isBaby
                      ? 'M166 104 C178 110 180 124 170 130 C162 122 158 112 166 104 Z'
                      : 'M178 82 C192 92 194 112 178 122 C168 112 164 96 178 82 Z'
                  }
                  fill={isMittens ? palette.secondary : palette.belly}
                  stroke={STROKE}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </g>

              {/* Slender Pony Legs & Neat Little Hooves */}
              {[76, 95, 118, 134].map((lx) => (
                <g key={lx}>
                  <rect
                    x={lx - 6}
                    y="150"
                    width="12"
                    height="26"
                    rx="6"
                    fill={isMittens ? palette.secondary : palette.primary}
                    stroke={STROKE}
                    strokeWidth="2.5"
                  />
                  <rect
                    x={lx - 6}
                    y="170"
                    width="12"
                    height="10"
                    rx="4"
                    fill="#4A3F38"
                    stroke={STROKE}
                    strokeWidth="2.2"
                  />
                </g>
              ))}

              {/* Pony-Fox Body */}
              <ellipse
                cx="106"
                cy="138"
                rx="42"
                ry="30"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
              />
              {/* Fluffy Fox Chest Ruff */}
              <path
                d="M78 116 Q100 144 124 118 Q112 132 102 136 Q92 132 78 116 Z"
                fill={palette.belly}
                stroke={STROKE}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />

              {/* Tall Pointed Fox Ears */}
              <path
                d="M74 66 L60 28 L94 52 Z"
                fill={palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {isMittens && (
                <path d="M67 47 L60 28 L77 40 Z" fill={palette.secondary} />
              )}
              <path d="M75 60 L68 38 L87 52 Z" fill={palette.belly} opacity="0.85" />

              <path
                d="M132 66 L146 28 L112 52 Z"
                fill={palette.primary}
                stroke={STROKE}
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {isMittens && (
                <path d="M139 47 L146 28 L129 40 Z" fill={palette.secondary} />
              )}
              <path d="M131 60 L138 38 L119 52 Z" fill={palette.belly} opacity="0.85" />

              {/* Head */}
              <path
                d="M66 84 C66 56 140 56 140 84 C140 104 120 118 103 118 C86 118 66 104 66 84 Z"
                fill={coatFill}
                stroke={STROKE}
                strokeWidth="3"
              />
              {/* Fox Cheek Fur */}
              <path
                d="M70 92 Q103 102 136 92 C133 108 118 117 103 117 C88 117 73 108 70 92 Z"
                fill={palette.belly}
                opacity="0.92"
              />

              {/* Cozy Pony Forelock Mane */}
              <path
                d={
                  isAdult
                    ? 'M86 58 Q104 34 122 58 Q112 64 103 70 Q94 64 86 58 Z'
                    : 'M92 58 Q103 42 114 58 Q103 66 92 58 Z'
                }
                fill={palette.secondary}
                stroke={STROKE}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Adult Golden Star Ribbon Flourish */}
              {isAdult && (
                <polygon
                  points="103,46 105.5,51.5 111.5,52 107,56 108.5,62 103,58.8 97.5,62 99,56 94.5,52 100.5,51.5"
                  fill="#F4BE52"
                  stroke={STROKE}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              )}

              {/* Eyes */}
              <EyesAndCheeks
                cxLeft={88}
                cxRight={118}
                cy={84}
                eyeRadius={eyeR}
                mood={mood}
                animated={animated}
              />

              {/* Cute Fox Nose & Smile */}
              <ellipse cx="103" cy="96" rx="5.5" ry="4" fill={STROKE} />
              <path
                d="M95 103 Q103 109 111 103"
                stroke={STROKE}
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* ===== CARE-SHAPED ADULT KEEPSAKE ACCESSORY ===== */}
          {isAdult && keepsake === 'kerchief' && (
            <path
              d="M80 113 Q108 124 136 113 L114 134 Q108 138 102 134 Z"
              fill="#C85046"
              stroke={STROKE}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          )}
          {isAdult && keepsake === 'satchel' && (
            <g>
              <line
                x1="80"
                y1="112"
                x2="132"
                y2="156"
                stroke="#8C5A32"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <rect
                x="122"
                y="144"
                width="18"
                height="15"
                rx="4"
                fill="#A86B3E"
                stroke={STROKE}
                strokeWidth="2"
              />
              <circle cx="131" cy="151" r="2.2" fill="#F4BE52" />
            </g>
          )}
          {isAdult && keepsake === 'medallion' && (
            <g>
              <path
                d="M84 114 Q108 124 132 114"
                stroke="#3E4A7B"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <circle
                cx="108"
                cy="126"
                r="7.5"
                fill="#F4BE52"
                stroke={STROKE}
                strokeWidth="1.8"
              />
            </g>
          )}
          {isAdult && keepsake === 'flower-crown' && (
            <g transform="translate(108, 49)">
              {[-14, 0, 14].map((fx, fi) => (
                <g key={fx} transform={`translate(${fx}, ${fi === 1 ? -3 : 0})`}>
                  <circle
                    cx="0"
                    cy="0"
                    r="5.5"
                    fill={fi === 1 ? '#F6DCE1' : '#FFFDF8'}
                    stroke={STROKE}
                    strokeWidth="1.3"
                  />
                  <circle cx="0" cy="0" r="2.3" fill="#F4BE52" />
                </g>
              ))}
            </g>
          )}
        </g>
      </g>

      {/* Gentle Floating Zzz when sleeping */}
      {isSleeping && (
        <g
          fontFamily="Georgia, serif"
          fontWeight="700"
          fill="#FFFDF8"
          opacity="0.9"
          className={animated ? 'pm-zzz' : ''}
        >
          <text x="158" y="64" fontSize="16">
            Z
          </text>
          <text x="172" y="46" fontSize="13">
            z
          </text>
          <text x="184" y="32" fontSize="10">
            z
          </text>
        </g>
      )}
    </svg>
  );
}
