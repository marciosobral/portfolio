import type { InkLayout } from './layout';
import { DOT_FADE_MS, NOT_STARTED, type Particle } from './particles';

export type Rgb = readonly [number, number, number];

type InkFrame = {
  ctx: CanvasRenderingContext2D;
  textLayer: HTMLCanvasElement;
  layout: InkLayout;
  particles: Particle[];
  edgePoints: Float32Array;
  dotSpacingEm: number;
  inkRgb: Rgb;
  now: number;
};

const TRAIL_RGB: Rgb = [255, 107, 94];
const ALPHA_STEPS = 4;
const HEAT_STEPS = 6;
const HOLE_RADIUS = 0.75;
const DOT_RADIUS = 0.42;
const DOT_GROWTH = 0.36;
const OFFSET_RANGE = 2;
const OPEN_AT = 0.2;
const SHOW_AT = 0.05;

export function drawTextLayer(
  target: HTMLCanvasElement,
  source: HTMLCanvasElement,
  layout: InkLayout,
  text: string,
  color: string,
  dpr: number,
) {
  target.width = source.width;
  target.height = source.height;
  const ctx = target.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = layout.font;
  ctx.letterSpacing = layout.letterSpacing;
  ctx.fillStyle = color;
  ctx.fillText(text, layout.x, layout.baseline);
}

function addCircle(path: Path2D, x: number, y: number, radius: number) {
  path.moveTo(x + radius, y);
  path.arc(x, y, radius, 0, Math.PI * 2);
}

function mixRgb(from: Rgb, to: Rgb, amount: number): string {
  return from
    .map((channel, i) =>
      Math.round(channel + ((to[i] ?? channel) - channel) * amount),
    )
    .join(',');
}

/** Draws the real text, cutting a hole for each dot that is away from its place and drawing the dot instead. */
export function drawInk({
  ctx,
  textLayer,
  layout,
  particles,
  edgePoints,
  dotSpacingEm,
  inkRgb,
  now,
}: InkFrame) {
  const { width, height, fontSize, x: originX, baseline } = layout;
  ctx.clearRect(0, 0, width, height);
  const holes = new Path2D();
  const dots = Array.from(
    { length: HEAT_STEPS * ALPHA_STEPS },
    () => new Path2D(),
  );
  const dotSpacing = dotSpacingEm * fontSize;
  const holeRadius = dotSpacing * HOLE_RADIUS;
  for (const p of particles) {
    const started = p.startAt !== NOT_STARTED && p.startAt <= now;
    const offset = started
      ? Math.min(1, Math.hypot(p.x - p.targetX, p.y - p.targetY) / OFFSET_RANGE)
      : 1;
    const fadeIn = started ? Math.min(1, (now - p.startAt) / DOT_FADE_MS) : 0;
    if (Math.max(offset, 1 - fadeIn) <= OPEN_AT) continue;
    addCircle(holes, p.targetX, p.targetY, holeRadius);
    for (let e = p.edgeStart; e < p.edgeEnd; e += 2) {
      addCircle(
        holes,
        originX + (edgePoints[e] ?? 0) * fontSize,
        baseline + (edgePoints[e + 1] ?? 0) * fontSize,
        holeRadius,
      );
    }
    if (!started || fadeIn <= SHOW_AT) continue;
    // A dot grows as it nears its place so it fills its own hole instead of leaving a ring around it.
    const dotRadius = dotSpacing * (DOT_RADIUS + DOT_GROWTH * (1 - offset));
    const heatStep = Math.min(HEAT_STEPS - 1, Math.floor(p.heat * HEAT_STEPS));
    const alphaStep = Math.min(
      ALPHA_STEPS - 1,
      Math.floor(fadeIn * ALPHA_STEPS),
    );
    const path = dots[heatStep * ALPHA_STEPS + alphaStep];
    if (path) addCircle(path, p.x, p.y, dotRadius);
  }
  ctx.drawImage(textLayer, 0, 0, width, height);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  ctx.fill(holes);
  ctx.globalCompositeOperation = 'source-over';
  dots.forEach((path, i) => {
    const heatMix = Math.floor(i / ALPHA_STEPS) / (HEAT_STEPS - 1);
    const alpha = ((i % ALPHA_STEPS) + 1) / ALPHA_STEPS;
    ctx.fillStyle = `rgba(${mixRgb(inkRgb, TRAIL_RGB, heatMix)},${alpha})`;
    ctx.fill(path);
  });
}
