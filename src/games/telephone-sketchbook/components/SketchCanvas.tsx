import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Eraser, RotateCcw, Trash2 } from 'lucide-react';

export interface SketchCanvasHandle {
  exportCompressedImage: () => string;
  clear: () => void;
}

interface SketchCanvasProps {
  onStrokeCountChange: (count: number) => void;
}

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  color: string;
  size: number;
  isEraser: boolean;
  points: Point[];
}

const CANVAS_W = 800;
const CANVAS_H = 600;
const EXPORT_W = 640;
const EXPORT_H = 480;
const PAPER_BG = '#FFFDF8';

const PALETTE: readonly { hex: string; name: string }[] = [
  { hex: '#24221F', name: 'Charcoal Ink' },
  { hex: '#C85046', name: 'Crimson' },
  { hex: '#D98A1C', name: 'Warm Amber' },
  { hex: '#E5B82E', name: 'Honey Gold' },
  { hex: '#2E6B53', name: 'Forest Pine' },
  { hex: '#1E6B69', name: 'Ocean Teal' },
  { hex: '#243B55', name: 'Royal Navy' },
  { hex: '#7A4266', name: 'Cozy Plum' },
];

const BRUSH_SIZES: readonly { id: 'fine' | 'medium' | 'thick'; label: string; px: number; dot: number }[] = [
  { id: 'fine', label: 'Fine', px: 3.5, dot: 7 },
  { id: 'medium', label: 'Medium', px: 8, dot: 12 },
  { id: 'thick', label: 'Thick', px: 16, dot: 18 },
];

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.isEraser ? PAPER_BG : stroke.color;
  ctx.fillStyle = stroke.isEraser ? PAPER_BG : stroke.color;
  ctx.lineWidth = stroke.isEraser ? stroke.size * 2.1 : stroke.size;

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);

  // Smooth quadratic Bezier midpoint curve for fluid ink & stylus feel
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }

  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

export const SketchCanvas = forwardRef<SketchCanvasHandle, SketchCanvasProps>(
  function SketchCanvas({ onStrokeCountChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const strokesRef = useRef<Stroke[]>([]);
    const activeStrokeRef = useRef<Stroke | null>(null);
    const activePointerIdRef = useRef<number | null>(null);

    const [color, setColor] = useState<string>(PALETTE[0].hex);
    const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1].px);
    const [isEraser, setIsEraser] = useState(false);
    const [strokeCount, setStrokeCount] = useState(0);
    const [confirmClear, setConfirmClear] = useState(false);

    const redrawAll = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = PAPER_BG;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      for (const stroke of strokesRef.current) {
        drawStroke(ctx, stroke);
      }
      if (activeStrokeRef.current) {
        drawStroke(ctx, activeStrokeRef.current);
      }
    }, []);

    useEffect(() => {
      redrawAll();
    }, [redrawAll]);

    useEffect(() => {
      onStrokeCountChange(strokeCount);
    }, [strokeCount, onStrokeCountChange]);

    useImperativeHandle(
      ref,
      () => ({
        exportCompressedImage: () => {
          const src = canvasRef.current;
          if (!src) return '';
          const off = document.createElement('canvas');
          off.width = EXPORT_W;
          off.height = EXPORT_H;
          const ctx = off.getContext('2d');
          if (!ctx) return src.toDataURL('image/jpeg', 0.72);

          ctx.fillStyle = PAPER_BG;
          ctx.fillRect(0, 0, EXPORT_W, EXPORT_H);
          ctx.drawImage(src, 0, 0, EXPORT_W, EXPORT_H);
          return off.toDataURL('image/jpeg', 0.72);
        },
        clear: () => {
          strokesRef.current = [];
          activeStrokeRef.current = null;
          setStrokeCount(0);
          setConfirmClear(false);
          redrawAll();
        },
      }),
      [redrawAll]
    );

    const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
        y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
      };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (activePointerIdRef.current !== null) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      activePointerIdRef.current = e.pointerId;
      setConfirmClear(false);

      // Automatically honor Surface Pen barrel/tail eraser (buttons === 32)
      const penTailEraser = e.pointerType === 'pen' && e.buttons === 32;
      const pt = getCanvasPoint(e);

      activeStrokeRef.current = {
        color,
        size: brushSize,
        isEraser: isEraser || penTailEraser,
        points: [pt],
      };

      redrawAll();
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (activePointerIdRef.current !== e.pointerId || !activeStrokeRef.current) {
        return;
      }
      e.preventDefault();

      // Use coalesced events when available for ultra-crisp Surface Pen & touch curves
      const nativeEvent = e.nativeEvent as PointerEvent;
      const coalesced =
        typeof nativeEvent.getCoalescedEvents === 'function'
          ? nativeEvent.getCoalescedEvents()
          : null;

      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();

      if (coalesced && coalesced.length > 0) {
        for (const ev of coalesced) {
          activeStrokeRef.current.points.push({
            x: ((ev.clientX - rect.left) / rect.width) * CANVAS_W,
            y: ((ev.clientY - rect.top) / rect.height) * CANVAS_H,
          });
        }
      } else {
        activeStrokeRef.current.points.push(getCanvasPoint(e));
      }

      redrawAll();
    };

    const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      activePointerIdRef.current = null;

      if (activeStrokeRef.current) {
        strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
        activeStrokeRef.current = null;
        setStrokeCount(strokesRef.current.length);
        redrawAll();
      }
    };

    const handleUndo = () => {
      if (strokesRef.current.length === 0) return;
      strokesRef.current = strokesRef.current.slice(0, -1);
      setStrokeCount(strokesRef.current.length);
      setConfirmClear(false);
      redrawAll();
    };

    const handleClear = () => {
      strokesRef.current = [];
      activeStrokeRef.current = null;
      setStrokeCount(0);
      setConfirmClear(false);
      redrawAll();
    };

    return (
      <div className="flex flex-col gap-3">
        {/* Clean Uncluttered Sketchbook Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-oak bg-card-warm/85 px-3.5 py-2.5 sm:px-4">
          {/* 8 Warm/Classic Colors */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Ink colors"
          >
            {PALETTE.map((swatch) => {
              const selected = !isEraser && color === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => {
                    setColor(swatch.hex);
                    setIsEraser(false);
                  }}
                  aria-label={swatch.name}
                  aria-pressed={selected}
                  title={swatch.name}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition active:scale-90 sm:h-10 sm:w-10 ${
                    selected
                      ? 'scale-110 border-ink ring-2 ring-amber-glow'
                      : 'border-white shadow-2xs hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          {/* 3 Brush Sizes + Eraser + Undo + Clear */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Brush sizes */}
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-oak bg-card p-1"
              role="group"
              aria-label="Brush size"
            >
              {BRUSH_SIZES.map((b) => {
                const selected = brushSize === b.px;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBrushSize(b.px)}
                    aria-label={`${b.label} brush`}
                    aria-pressed={selected}
                    title={`${b.label} brush`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                      selected
                        ? 'bg-coral-soft ring-1 ring-coral/40'
                        : 'hover:bg-linen'
                    }`}
                  >
                    <span
                      className="rounded-full"
                      style={{
                        width: `${b.dot}px`,
                        height: `${b.dot}px`,
                        backgroundColor: isEraser ? '#857D70' : color,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Eraser */}
            <button
              type="button"
              onClick={() => setIsEraser((prev) => !prev)}
              aria-pressed={isEraser}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                isEraser
                  ? 'border-coral bg-coral text-white shadow-2xs'
                  : 'border-oak bg-card text-ink-muted hover:border-oak-strong hover:text-ink'
              }`}
              title="Eraser (Surface Pen tail eraser also works automatically)"
            >
              <Eraser className="h-4 w-4" />
              <span className="hidden sm:inline">Eraser</span>
            </button>

            {/* Undo */}
            <button
              type="button"
              onClick={handleUndo}
              disabled={strokeCount === 0}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-oak bg-card px-3 py-1.5 text-xs font-bold text-ink transition hover:border-oak-strong hover:bg-linen active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              title="Undo last stroke"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Undo</span>
            </button>

            {/* Clear Canvas */}
            {confirmClear ? (
              <div className="inline-flex items-center gap-1 rounded-xl border border-rust/30 bg-rust-soft px-2 py-1">
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[34px] rounded-lg bg-rust px-2.5 py-1 text-xs font-bold text-white"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold text-ink-muted"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (strokeCount <= 2) {
                    handleClear();
                  } else {
                    setConfirmClear(true);
                  }
                }}
                disabled={strokeCount === 0}
                className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-oak bg-linen px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:border-oak-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                title="Clear canvas"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden md:inline">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* High-Contrast Tactile Sketching Canvas */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-oak-strong bg-[#FFFDF8] shadow-inner">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className={`block aspect-[4/3] w-full touch-none select-none ${
              isEraser ? 'cursor-cell' : 'cursor-crosshair'
            }`}
          />

          {strokeCount === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="rounded-full border border-oak bg-linen/85 px-4 py-1.5 text-xs font-bold text-ink-soft">
                Draw here with a finger, Surface Pen, or mouse
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
);
