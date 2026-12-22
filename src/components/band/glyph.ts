import { hash, smooth } from './math';

const GRID = 24;
const MARGIN = 1.5;
const WIDEST = 20;
const STROKE_WIDTH = 2;
const SAMPLES = 8;
const EDGE_DETAIL = 4;
const APPEAR = 0.24;
const MEET = 0.42;
const FLASH = 0.7;
const LEAVE = 0.32;

// Solid drawings on a 24-unit grid: an outline would be thinner than a bar of the band.
export type Glyph = {
  fill?: string;
  stroke?: string;
  cut?: { path: string; width: number };
  edges?: { x: readonly number[]; y: readonly number[] };
};

export type Tint = 0 | 1 | 2;
export type Cover = { size: number; cells: Float32Array };
export type Shape = {
  glyph: Glyph;
  cover: Cover;
  center: { col: number; row: number };
  born: number;
  gone: number | null;
};
type Pose = {
  cover: Cover;
  presence: number;
  gap: number;
  flash: number;
  col: number;
  row: number;
};
export type ShapeCell = {
  level: number;
  tint: Tint;
  order: number;
  clear: number;
};

// Gives every stretch between two edges a whole number of cells, like font hinting: a stem of 4.2 cells would end in a thin bar on one side only.
export function fitEdges(
  edges: readonly number[],
  size: number,
): (cell: number) => number | null {
  const stretches = edges.slice(1).map((end, n) => {
    const start = edges[n] ?? end;
    return { start, end, cells: Math.floor(((end - start) * size) / WIDEST) };
  });
  const total = stretches.reduce((sum, { cells }) => sum + cells, 0);
  const margin = Math.floor((size - total) / 2);

  return (cell) => {
    let left = cell - margin;
    for (const { start, end, cells } of stretches) {
      if (left < 0) return null;
      if (left < cells) return start + (left / cells) * (end - start);
      left -= cells;
    }
    return null;
  };
}

export function rasterize(glyph: Glyph, size: number): Cover {
  const cells = new Float32Array(size * size);
  const samples = size * SAMPLES;
  const side = samples * (glyph.edges ? EDGE_DETAIL : 1);
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { size, cells };

  ctx.scale(side / (GRID - MARGIN * 2), side / (GRID - MARGIN * 2));
  ctx.translate(-MARGIN, -MARGIN);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (glyph.fill) ctx.fill(new Path2D(glyph.fill));
  if (glyph.stroke) {
    ctx.lineWidth = STROKE_WIDTH;
    ctx.stroke(new Path2D(glyph.stroke));
  }
  if (glyph.cut) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = glyph.cut.width;
    ctx.stroke(new Path2D(glyph.cut.path));
  }

  const { data } = ctx.getImageData(0, 0, side, side);
  const source = (edges: readonly number[] | undefined) => {
    const unitAt = edges && fitEdges(edges, size);
    return Array.from({ length: samples }, (_, pixel) => {
      if (!unitAt) return pixel;
      const unit = unitAt((pixel + 0.5) / SAMPLES);
      if (unit === null) return -1;
      return Math.floor(((unit - MARGIN) / (GRID - MARGIN * 2)) * side);
    });
  };
  const columns = source(glyph.edges?.x);
  const lines = source(glyph.edges?.y);
  for (let y = 0; y < samples; y++) {
    for (let x = 0; x < samples; x++) {
      const k = Math.floor(y / SAMPLES) * size + Math.floor(x / SAMPLES);
      const column = columns[x] ?? -1;
      const line = lines[y] ?? -1;
      if (column < 0 || line < 0) continue;
      const alpha = (data[(line * side + column) * 4 + 3] ?? 0) / 255;
      cells[k] = (cells[k] ?? 0) + alpha / (SAMPLES * SAMPLES);
    }
  }
  return { size, cells };
}

export function hasLeft(shape: Shape, now: number): boolean {
  return shape.gone !== null && now - shape.gone > LEAVE;
}

export function presence(shape: Shape, now: number): number {
  const appear = smooth(0, APPEAR, now - shape.born);
  if (shape.gone === null) return appear;
  return appear * (1 - smooth(0, LEAVE, now - shape.gone));
}

// The two halves slide in, meet in the middle with a flash, and part again.
export function poseShape(shape: Shape, now: number): Pose {
  const { size } = shape.cover;
  const age = now - shape.born;
  const meet = 1 - (1 - Math.min(1, age / MEET)) ** 3;
  const part = shape.gone === null ? 0 : smooth(0, LEAVE, now - shape.gone);
  return {
    cover: shape.cover,
    presence: presence(shape, now),
    gap: Math.round((1 - meet) * size * 0.55 + part * size * 0.3),
    flash:
      smooth(MEET * 0.6, MEET, age) * (1 - smooth(MEET, MEET + FLASH, age)),
    ...shape.center,
  };
}

export function drawShape(
  pose: Pose,
  i: number,
  j: number,
  out: ShapeCell,
): void {
  const { presence, gap, flash, col, row } = pose;
  if (presence <= 0) return;

  const { size, cells } = pose.cover;
  const half = size / 2;
  const distance = Math.hypot(i + 0.5 - col, j + 0.5 - row) / size;
  out.clear = Math.max(out.clear, presence * (1 - smooth(0.55, 0.8, distance)));

  const y = Math.floor(j - row + half);
  if (y < 0 || y >= size) return;
  const x = Math.floor(i - col + half);
  const left = x + gap;
  const right = x - gap;
  const fromLeft = left >= 0 && left < half ? (cells[y * size + left] ?? 0) : 0;
  const fromRight =
    right >= half && right < size ? (cells[y * size + right] ?? 0) : 0;
  const cover = Math.max(fromLeft, fromRight);
  // The cells switch on one by one instead of fading together.
  if (cover < 0.28 || hash(i + 31, j + 17) > presence * 1.02) return;

  const isLeft = fromLeft >= fromRight;
  const seam = Math.exp(
    -((((isLeft ? left : right) + 0.5 - half) / (size * 0.16)) ** 2),
  );
  out.level = cover > 0.72 ? 3 : cover > 0.48 ? 2 : 1;
  out.tint = isLeft ? 1 : 2;
  out.order = Math.min(1, seam * (0.55 + 0.6 * flash) + flash * 0.35);
}
