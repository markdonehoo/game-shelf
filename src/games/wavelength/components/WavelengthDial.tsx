import { useCallback, useId, useRef, useState } from 'react';
import {
  WEDGE_RADII,
  clampSpectrumValue,
  valueToNeedleRotation,
  valueToSemicircleDeg,
} from '../engine';
import type { HitTier } from '../types';

interface WavelengthDialProps {
  /** Hidden target center position on 0..100 scale */
  target: number;
  /** Guesser's current needle position on 0..100 scale */
  needleValue: number;
  /** Whether the semicircular privacy curtain is smoothly opened to show the target */
  curtainOpen: boolean;
  /** Whether the guesser needle is visible */
  showNeedle: boolean;
  /** Whether the user can drag/tap/keyboard-adjust the needle */
  interactive: boolean;
  /** Callback when needle position changes */
  onChangeNeedle?: (value: number) => void;
  /** Optional reveal celebration tier once curtain has opened */
  revealedTier?: HitTier | null;
  /** Left & right labels for accessible slider announcements */
  leftLabel: string;
  rightLabel: string;
  /** Text displayed on the closed privacy shutter */
  closedCaption?: string;
}

const VIEW_W = 560;
const VIEW_H = 328;
const CX = 280;
const CY = 278;
const R_HOUSING = 236;
const R_DIAL = 216;
const R_INNER_ARC = 156;
const NEEDLE_LENGTH = 204;

function polarToCartesian(cx: number, cy: number, radius: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy - radius * Math.sin(rad),
  };
}

/**
 * Builds an SVG pie-slice path on the upper semicircle from startVal to endVal (0..100).
 */
function buildWedgePath(
  cx: number,
  cy: number,
  radius: number,
  startVal: number,
  endVal: number
): string {
  const startDeg = valueToSemicircleDeg(startVal);
  const endDeg = valueToSemicircleDeg(endVal);
  const startPt = polarToCartesian(cx, cy, radius, startDeg);
  const endPt = polarToCartesian(cx, cy, radius, endDeg);
  return [
    `M ${cx} ${cy}`,
    `L ${startPt.x.toFixed(2)} ${startPt.y.toFixed(2)}`,
    `A ${radius} ${radius} 0 0 1 ${endPt.x.toFixed(2)} ${endPt.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

const TICK_VALUES = Array.from({ length: 21 }, (_, idx) => idx * 5);

export function WavelengthDial({
  target,
  needleValue,
  curtainOpen,
  showNeedle,
  interactive,
  onChangeNeedle,
  revealedTier = null,
  leftLabel,
  rightLabel,
  closedCaption = 'Target Hidden',
}: WavelengthDialProps) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const ids = {
    clip: `wl-dial-clip-${uid}`,
    woodRim: `wl-wood-rim-${uid}`,
    faceBg: `wl-face-bg-${uid}`,
    shutterGrad: `wl-shutter-grad-${uid}`,
    bullseyeGrad: `wl-bullseye-grad-${uid}`,
    softShadow: `wl-soft-shadow-${uid}`,
    needleShadow: `wl-needle-shadow-${uid}`,
  };

  const computeValueFromPointer = useCallback(
    (clientX: number, clientY: number): number | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
      const svgY = ((clientY - rect.top) / rect.height) * VIEW_H;

      const dx = svgX - CX;
      const dy = CY - svgY; // positive upward

      // If pointer drops slightly below the dial baseline, snap cleanly to left or right edge
      if (dy <= 0) {
        return dx < 0 ? 0 : 100;
      }

      const angleRad = Math.atan2(dy, dx); // 0 at right, PI at left
      const rawValue = ((Math.PI - angleRad) / Math.PI) * 100;
      const clamped = clampSpectrumValue(rawValue);
      return Math.round(clamped * 2) / 2;
    },
    []
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !onChangeNeedle) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const next = computeValueFromPointer(e.clientX, e.clientY);
    if (next !== null) {
      onChangeNeedle(next);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !isDragging || !onChangeNeedle) return;
    e.preventDefault();
    const next = computeValueFromPointer(e.clientX, e.clientY);
    if (next !== null) {
      onChangeNeedle(next);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (!interactive || !onChangeNeedle) return;
    const step = e.shiftKey ? 1 : 3;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChangeNeedle(clampSpectrumValue(needleValue - step));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChangeNeedle(clampSpectrumValue(needleValue + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChangeNeedle(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChangeNeedle(100);
    }
  };

  // Precompute wedge paths (clipped to semicircle so edges stay crisp)
  const warmPath = buildWedgePath(
    CX,
    CY,
    R_DIAL,
    target - WEDGE_RADII.warm,
    target + WEDGE_RADII.warm
  );
  const closePath = buildWedgePath(
    CX,
    CY,
    R_DIAL,
    target - WEDGE_RADII.close,
    target + WEDGE_RADII.close
  );
  const bullseyePath = buildWedgePath(
    CX,
    CY,
    R_DIAL,
    target - WEDGE_RADII.bullseye,
    target + WEDGE_RADII.bullseye
  );

  // Center star indicator on bullseye wedge
  const bullseyeStarPos = polarToCartesian(
    CX,
    CY,
    R_DIAL - 28,
    valueToSemicircleDeg(target)
  );
  const closeLeftDot = polarToCartesian(
    CX,
    CY,
    R_DIAL - 28,
    valueToSemicircleDeg(target - (WEDGE_RADII.bullseye + WEDGE_RADII.close) / 2)
  );
  const closeRightDot = polarToCartesian(
    CX,
    CY,
    R_DIAL - 28,
    valueToSemicircleDeg(target + (WEDGE_RADII.bullseye + WEDGE_RADII.close) / 2)
  );

  const needleDeg = valueToNeedleRotation(needleValue);
  const needleTipPos = polarToCartesian(
    CX,
    CY,
    NEEDLE_LENGTH,
    valueToSemicircleDeg(needleValue)
  );

  const isHitGlow =
    revealedTier === 'bullseye' ||
    revealedTier === 'close' ||
    revealedTier === 'warm';

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role={interactive ? 'slider' : 'img'}
        tabIndex={interactive ? 0 : undefined}
        aria-label={
          interactive
            ? `Wavelength dial between ${leftLabel} and ${rightLabel}`
            : `Wavelength dial showing spectrum between ${leftLabel} and ${rightLabel}`
        }
        aria-valuemin={interactive ? 0 : undefined}
        aria-valuemax={interactive ? 100 : undefined}
        aria-valuenow={interactive ? Math.round(needleValue) : undefined}
        aria-valuetext={
          interactive
            ? `${Math.round(needleValue)} percent from ${leftLabel} toward ${rightLabel}`
            : undefined
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onKeyDown={handleKeyDown}
        className={`h-auto w-full overflow-visible select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-deep/40 rounded-3xl ${
          interactive
            ? isDragging
              ? 'cursor-grabbing touch-none'
              : 'cursor-grab touch-none'
            : ''
        }`}
      >
        <defs>
          {/* Semicircle clip for dial face, target wedges, and privacy shutter */}
          <clipPath id={ids.clip}>
            <path
              d={`M ${CX - R_DIAL} ${CY} A ${R_DIAL} ${R_DIAL} 0 0 1 ${CX + R_DIAL} ${CY} Z`}
            />
          </clipPath>

          {/* Warm wooden outer housing gradient */}
          <linearGradient id={ids.woodRim} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D8C2A2" />
            <stop offset="65%" stopColor="#B89368" />
            <stop offset="100%" stopColor="#946D45" />
          </linearGradient>

          {/* Cozy linen dial face gradient */}
          <radialGradient id={ids.faceBg} cx="50%" cy="100%" r="92%">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="75%" stopColor="#FAF4E8" />
            <stop offset="100%" stopColor="#F0E6D4" />
          </radialGradient>

          {/* Privacy shutter teal-linen gradient */}
          <linearGradient id={ids.shutterGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#267976" />
            <stop offset="100%" stopColor="#1A5A58" />
          </linearGradient>

          {/* Subtle golden bullseye gradient */}
          <linearGradient id={ids.bullseyeGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F4BE52" />
            <stop offset="100%" stopColor="#D98A1C" />
          </linearGradient>

          {/* Soft drop shadow for wooden wheel & needle */}
          <filter id={ids.softShadow} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#2C2115" floodOpacity="0.14" />
          </filter>
          <filter id={ids.needleShadow} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#182738" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Outer tactile wooden semicircular bezel */}
        <path
          d={`M ${CX - R_HOUSING} ${CY} A ${R_HOUSING} ${R_HOUSING} 0 0 1 ${CX + R_HOUSING} ${CY} Z`}
          fill={`url(#${ids.woodRim})`}
          stroke="#8A643F"
          strokeWidth="2.5"
          filter={`url(#${ids.softShadow})`}
        />

        {/* Subtle brass inner highlight ring */}
        <path
          d={`M ${CX - (R_DIAL + 4)} ${CY} A ${R_DIAL + 4} ${R_DIAL + 4} 0 0 1 ${CX + (R_DIAL + 4)} ${CY}`}
          fill="none"
          stroke="#F4E6CE"
          strokeWidth="2.5"
          opacity="0.7"
        />

        {/* Recessed cream dial face */}
        <path
          d={`M ${CX - R_DIAL} ${CY} A ${R_DIAL} ${R_DIAL} 0 0 1 ${CX + R_DIAL} ${CY} Z`}
          fill={`url(#${ids.faceBg})`}
        />

        {/* Subtle concentric decorative guide arcs on the dial face */}
        <path
          d={`M ${CX - R_INNER_ARC} ${CY} A ${R_INNER_ARC} ${R_INNER_ARC} 0 0 1 ${CX + R_INNER_ARC} ${CY}`}
          fill="none"
          stroke="#E4D9C5"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <path
          d={`M ${CX - 92} ${CY} A 92 92 0 0 1 ${CX + 92} ${CY}`}
          fill="none"
          stroke="#EAE1D0"
          strokeWidth="1.25"
        />

        {/* Clipped interior: Target wedges + Two-leaf animated Privacy Shutter */}
        <g clipPath={`url(#${ids.clip})`}>
          {/* Target Wedges (only visually seen when shutter opens) */}
          <g aria-hidden={!curtainOpen}>
            {/* Warm outer zone */}
            <path d={warmPath} fill="#90C7C4" fillOpacity="0.62" />
            {/* Close middle zone */}
            <path d={closePath} fill="#1E6B69" fillOpacity="0.88" />
            {/* Bullseye center zone */}
            <path d={bullseyePath} fill={`url(#${ids.bullseyeGrad})`} />

            {/* Crisp separator lines between zones */}
            <path d={warmPath} fill="none" stroke="#539390" strokeWidth="1.5" opacity="0.6" />
            <path d={closePath} fill="none" stroke="#155351" strokeWidth="1.5" opacity="0.7" />
            <path d={bullseyePath} fill="none" stroke="#FFF6DF" strokeWidth="1.75" opacity="0.85" />

            {/* Subtle visual markers on the target zones */}
            <circle cx={closeLeftDot.x} cy={closeLeftDot.y} r="4.5" fill="#E0F1F0" opacity="0.9" />
            <circle cx={closeRightDot.x} cy={closeRightDot.y} r="4.5" fill="#E0F1F0" opacity="0.9" />

            {/* Bullseye star glyph */}
            <g transform={`translate(${bullseyeStarPos.x.toFixed(1)}, ${bullseyeStarPos.y.toFixed(1)})`}>
              <circle r="11" fill="#FFFDF8" opacity="0.92" />
              <path
                d="M0 -6.8 L1.8 -2.1 L6.8 -2.1 L2.8 1.0 L4.3 5.8 L0 2.9 L-4.3 5.8 L-2.8 1.0 L-6.8 -2.1 L-1.8 -2.1 Z"
                fill="#D98A1C"
              />
            </g>

            {/* Bullseye / Hit celebratory radiance burst */}
            {curtainOpen && revealedTier === 'bullseye' && (
              <circle
                cx={bullseyeStarPos.x}
                cy={bullseyeStarPos.y}
                r="20"
                fill="none"
                stroke="#F4BE52"
                strokeWidth="3"
                className="wl-bullseye-pulse"
              />
            )}
          </g>

          {/* Animated Two-Leaf Privacy Shutter */}
          {/* Left Shutter Leaf */}
          <g
            className="wl-shutter-leaf"
            style={{
              transformBox: 'view-box',
              transformOrigin: `${CX}px ${CY}px`,
              transform: curtainOpen ? 'rotate(-96deg)' : 'rotate(0deg)',
            }}
          >
            <path
              d={`M ${CX} ${CY} L ${CX - (R_DIAL + 4)} ${CY} A ${R_DIAL + 4} ${R_DIAL + 4} 0 0 1 ${CX} ${CY - (R_DIAL + 4)} Z`}
              fill={`url(#${ids.shutterGrad})`}
            />
            {/* Decorative recessed ribs */}
            <path
              d={`M ${CX - 168} ${CY} A 168 168 0 0 1 ${CX} ${CY - 168}`}
              fill="none"
              stroke="#E0F1F0"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              opacity="0.28"
            />
            <path
              d={`M ${CX - 110} ${CY} A 110 110 0 0 1 ${CX} ${CY - 110}`}
              fill="none"
              stroke="#E0F1F0"
              strokeWidth="1.25"
              opacity="0.22"
            />
            {/* Brass inner seam edge */}
            <line
              x1={CX}
              y1={CY}
              x2={CX}
              y2={CY - R_DIAL}
              stroke="#E4CFA9"
              strokeWidth="3"
              opacity="0.72"
            />
          </g>

          {/* Right Shutter Leaf */}
          <g
            className="wl-shutter-leaf"
            style={{
              transformBox: 'view-box',
              transformOrigin: `${CX}px ${CY}px`,
              transform: curtainOpen ? 'rotate(96deg)' : 'rotate(0deg)',
            }}
          >
            <path
              d={`M ${CX} ${CY} L ${CX} ${CY - (R_DIAL + 4)} A ${R_DIAL + 4} ${R_DIAL + 4} 0 0 1 ${CX + (R_DIAL + 4)} ${CY} Z`}
              fill={`url(#${ids.shutterGrad})`}
            />
            <path
              d={`M ${CX} ${CY - 168} A 168 168 0 0 1 ${CX + 168} ${CY}`}
              fill="none"
              stroke="#E0F1F0"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              opacity="0.28"
            />
            <path
              d={`M ${CX} ${CY - 110} A 110 110 0 0 1 ${CX + 110} ${CY}`}
              fill="none"
              stroke="#E0F1F0"
              strokeWidth="1.25"
              opacity="0.22"
            />
            <line
              x1={CX}
              y1={CY}
              x2={CX}
              y2={CY - R_DIAL}
              stroke="#E4CFA9"
              strokeWidth="3"
              opacity="0.72"
            />
          </g>

          {/* Gentle caption badge when curtain is closed */}
          <g
            className="wl-shutter-caption"
            style={{ opacity: curtainOpen ? 0 : 1 }}
            aria-hidden={curtainOpen}
          >
            <rect
              x={CX - 86}
              y={CY - 118}
              width="172"
              height="36"
              rx="18"
              fill="#123E3D"
              fillOpacity="0.68"
              stroke="#8CC5C2"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <text
              x={CX}
              y={CY - 95}
              textAnchor="middle"
              fill="#FAF5EA"
              fontSize="13.5"
              fontWeight="700"
              letterSpacing="0.06em"
              style={{ textTransform: 'uppercase' }}
            >
              {closedCaption}
            </text>
          </g>
        </g>

        {/* Outer scale tick marks along the dial perimeter */}
        <g aria-hidden="true">
          {TICK_VALUES.map((tickVal) => {
            const isMajor = tickVal % 25 === 0;
            const deg = valueToSemicircleDeg(tickVal);
            const innerR = isMajor ? R_DIAL - 10 : R_DIAL - 5;
            const outerR = R_DIAL + 1;
            const p1 = polarToCartesian(CX, CY, innerR, deg);
            const p2 = polarToCartesian(CX, CY, outerR, deg);
            return (
              <line
                key={tickVal}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={curtainOpen ? '#243B55' : '#FAF5EA'}
                strokeWidth={isMajor ? 2.5 : 1.5}
                strokeLinecap="round"
                opacity={isMajor ? 0.65 : 0.35}
              />
            );
          })}
        </g>

        {/* Inner rim border */}
        <path
          d={`M ${CX - R_DIAL} ${CY} A ${R_DIAL} ${R_DIAL} 0 0 1 ${CX + R_DIAL} ${CY}`}
          fill="none"
          stroke="#7E5C3A"
          strokeWidth="3"
        />

        {/* Wooden tabletop base bar */}
        <rect
          x={CX - R_HOUSING - 8}
          y={CY - 3}
          width={(R_HOUSING + 8) * 2}
          height="26"
          rx="13"
          fill={`url(#${ids.woodRim})`}
          stroke="#7E5C3A"
          strokeWidth="2.5"
        />
        {/* Left & right color dots on base echoing spectrum poles */}
        <circle cx={CX - R_DIAL + 10} cy={CY + 10} r="5.5" fill="#1E6B69" stroke="#FFFDF8" strokeWidth="1.5" />
        <circle cx={CX + R_DIAL - 10} cy={CY + 10} r="5.5" fill="#D98A1C" stroke="#FFFDF8" strokeWidth="1.5" />

        {/* Guesser Needle (rendered above shutter & base) */}
        {showNeedle && (
          <g filter={`url(#${ids.needleShadow})`}>
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: `${CX}px ${CY}px`,
                transform: `rotate(${needleDeg.toFixed(2)}deg)`,
                transition: isDragging
                  ? 'none'
                  : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Tapered crimson-navy pointer blade */}
              <path
                d={`M ${CX - 6} ${CY} L ${CX - 2.4} ${CY - NEEDLE_LENGTH + 10} L ${CX} ${CY - NEEDLE_LENGTH - 6} L ${CX + 2.4} ${CY - NEEDLE_LENGTH + 10} L ${CX + 6} ${CY} Z`}
                fill={revealedTier === 'bullseye' ? '#B94A3E' : '#243B55'}
                stroke="#FFFDF8"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              {/* Subtle warm accent stripe down needle center */}
              <line
                x1={CX}
                y1={CY - 22}
                x2={CX}
                y2={CY - NEEDLE_LENGTH + 22}
                stroke="#F4BE52"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.9"
              />
            </g>

            {/* Draggable ergonomic thumb handle near needle tip when interactive */}
            {interactive && (
              <g>
                {isDragging && (
                  <circle
                    cx={needleTipPos.x}
                    cy={needleTipPos.y}
                    r="28"
                    fill="#F4BE52"
                    opacity="0.28"
                  />
                )}
                <circle
                  cx={needleTipPos.x}
                  cy={needleTipPos.y}
                  r={isDragging ? 19 : 16.5}
                  fill="#243B55"
                  stroke="#FFFDF8"
                  strokeWidth="3.5"
                />
                <circle
                  cx={needleTipPos.x}
                  cy={needleTipPos.y}
                  r="6"
                  fill="#F4BE52"
                />
              </g>
            )}

            {/* Revealed marker ring at needle tip */}
            {!interactive && curtainOpen && isHitGlow && (
              <circle
                cx={needleTipPos.x}
                cy={needleTipPos.y}
                r="10"
                fill="#FFFDF8"
                stroke={revealedTier === 'bullseye' ? '#D98A1C' : '#1E6B69'}
                strokeWidth="3.5"
              />
            )}
          </g>
        )}

        {/* Brass & Navy Center Pivot Hub */}
        <circle
          cx={CX}
          cy={CY}
          r="21"
          fill="#243B55"
          stroke="#FFFDF8"
          strokeWidth="3"
        />
        <circle cx={CX} cy={CY} r="11" fill="#F4BE52" />
        <circle cx={CX} cy={CY} r="4.5" fill="#243B55" />
      </svg>
    </div>
  );
}
