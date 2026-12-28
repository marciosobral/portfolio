import {
  drawShape,
  type Glyph,
  hasLeft,
  poseShape,
  rasterize,
  type Shape,
  type ShapeCell,
  type Tint,
} from './glyph';
import { hash, smooth } from './math';

const CELL = 14;
const FXP = 0.0085;
const FYP = 0.008;
const DRIFT = 0.28;
const MORPH = 0.09;
const THRESHOLDS = [0.66, 0.69, 0.74, 0.79] as const;
const BODY_WIDTHS = [0, 5, 7, 10] as const;
const WHITE = '#ffffff';
const WHITE_LEVELS = [
  WHITE,
  'rgba(255, 255, 255, 0.5)',
  'rgba(255, 255, 255, 0.75)',
  WHITE,
] as const;
const WICK = 'rgba(255, 255, 255, 0.65)';
const FADED_ALPHA = 0.55;
const TARGET_COVER = 0.2;
const COVER_EASE = 0.06;
const SLOPE_DT = 0.6;
const ORDER_ON = 0.84;
const ORDER_POINTER = { grow: 0.3, hold: 0.3, release: 1.2, lift: 0.12 };
const PAIR = {
  every: [2.5, 3.5],
  maxActive: 2,
  gap: [130, 260],
  rx: [42, 82],
  shape: [0.55, 1.1],
  emerge: 0.6,
  approach: 1.8,
  hold: 1.6,
  release: 1.6,
  lift: 0.32,
  clear: 0.9,
} as const;
const PAIR_LIFE = PAIR.emerge + PAIR.approach + PAIR.hold + PAIR.release;
const TINTS = {
  1: [204, 216, 0],
  2: [255, 107, 94],
} as const satisfies Record<1 | 2, readonly [number, number, number]>;
const WHITE_STEPS = 8;
const TEXT_GAP = 34;
const SHAPE_FIT = { height: 0.76, width: 0.62 } as const;
const FRAME_MS = 1000 / 30;

type Range = readonly [number, number];
type Point = { x: number; y: number };
type Half = { rx: number; ry: number };
type Reach = { core: number; wide: number };
type Source = {
  grow: number;
  hold: number;
  release: number;
  lift: number;
  x: number;
  y: number;
  t: number;
  r: number;
};
type Glow = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  env: number;
  lift: number;
};
type Pair = {
  a: Point;
  b: Point;
  mid: Point;
  cos: number;
  sin: number;
  ha: Half;
  hb: Half;
  aFirst: boolean;
  t: number;
};
type View = {
  w: number;
  h: number;
  cell: number;
  fx: number;
  fy: number;
  cols: number;
  rows: number;
  originX: number;
  heightAboveText: number;
};
type PairState = {
  p: Pair;
  ca: Point;
  cb: Point;
  apart: number;
  complete: number;
  appear: number;
  liftB: number;
  overlapIn: number;
  call: number;
  len: number;
};
type Layer = { wicks: number[]; bodies: Map<string, number[]> };
type Run = { level: number; color: string; layer: Layer; start: number };

export type FieldHandle = {
  show(glyph: Glyph | null): void;
  destroy(): void;
};

type Snapshot = {
  ft: number;
  nextPair: number;
  pairs: Pair[];
  sources: Source[];
  shapes: Shape[];
};

// Each page brings its own band; the next field resumes from here.
let snapshot: Snapshot | null = null;

const PERM = (() => {
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(hash(i, 7) * (i + 1));
    const swap = p[i] ?? 0;
    p[i] = p[j] ?? 0;
    p[j] = swap;
  }
  const out = new Uint8Array(512);
  for (let i = 0; i < 512; i++) out[i] = p[i & 255] ?? 0;
  return out;
})();

const lattice = (x: number, y: number): number =>
  (PERM[((PERM[x & 255] ?? 0) + (y & 255)) & 511] ?? 0) / 255;

export function vnoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = lattice(xi, yi);
  const b = lattice(xi + 1, yi);
  const c = lattice(xi, yi + 1);
  const d = lattice(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const between = ([a, b]: Range): number => a + Math.random() * (b - a);

export function activityAt(hours: number): number {
  return 0.3 + 0.7 * smooth(5.5, 8.5, hours) * (1 - smooth(19.5, 23, hours));
}

const brasiliaTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function brasiliaHours(date: Date): number {
  let hours = 0;
  let minutes = 0;
  for (const part of brasiliaTime.formatToParts(date)) {
    if (part.type === 'hour') hours = Number(part.value);
    if (part.type === 'minute') minutes = Number(part.value);
  }
  return hours + minutes / 60;
}

const mixWhite = (rgb: readonly number[], w: number): string =>
  `rgb(${rgb.map((c) => Math.round(c + (255 - c) * w)).join(', ')})`;

const toTint = (value: number): Tint => {
  if (value === 1) return 1;
  if (value === 2) return 2;
  return 0;
};

// Squared distance to a mass, on its own shape and on a wider one; exp(-distance) is its strength there.
function reach(
  tx: number,
  ty: number,
  c: Point,
  h: Half,
  p: Pair,
  out: Reach,
): void {
  const dx = (tx - c.x) / FXP;
  const dy = (ty - c.y) / FYP;
  const u = (dx * p.cos + dy * p.sin) / h.rx;
  const v = (-dx * p.sin + dy * p.cos) / h.ry;
  out.core = u * u + v * v;
  out.wide = (u / 1.7) ** 2 + (v / 1.9) ** 2;
}

// Quickselect: reorders the values and returns the one that sorting from high to low would put at the index.
export function nthLargest(
  values: Float64Array,
  length: number,
  index: number,
): number {
  let low = 0;
  let high = length - 1;
  while (low < high) {
    const pivot = values[(low + high) >> 1] ?? 0;
    let left = low;
    let right = high;
    while (left <= right) {
      while ((values[left] ?? 0) > pivot) left++;
      while ((values[right] ?? 0) < pivot) right--;
      if (left > right) break;
      const swap = values[left] ?? 0;
      values[left++] = values[right] ?? 0;
      values[right--] = swap;
    }
    if (index <= right) high = right;
    else if (index >= left) low = left;
    else break;
  }
  return values[index] ?? 0;
}

function bodyColor(level: number, o: number, tint: Tint): string {
  if (tint) {
    return mixWhite(
      TINTS[tint],
      Math.round(smooth(0.1, 0.9, o) * WHITE_STEPS) / WHITE_STEPS,
    );
  }
  if (o > 0.55) return WHITE;
  return WHITE_LEVELS[level] ?? WHITE;
}

export function createField(
  canvas: HTMLCanvasElement,
  panel: HTMLElement,
  options: { pairs: boolean },
): FieldHandle {
  const context = canvas.getContext('2d');
  if (!context) return { show() {}, destroy() {} };
  const ctx = context;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let frame = 0;
  let visible = true;
  let last = 0;
  const resume = snapshot;
  snapshot = null;
  let ft = resume?.ft ?? 8;
  let activity = 1;
  let balance = 0;
  let heights = new Float32Array(0);
  let orders = new Float32Array(0);
  let tints = new Uint8Array(0);
  let sample = new Float64Array(0);
  const nearA: Reach = { core: 0, wide: 0 };
  const nearB: Reach = { core: 0, wide: 0 };
  const start: Reach = { core: 0, wide: 0 };
  const history: Array<{ t: number; heights: Float32Array }> = [];
  const sources: Source[] = resume?.sources ?? [];
  const pairs: Pair[] = options.pairs ? (resume?.pairs ?? []) : [];
  let nextPair = resume?.nextPair ?? ft + 0.2;
  let pointerLift = 0;
  let pairAdd = 0;
  let pairOrder = 0;
  let pairCall = 0;
  let pairClear = 0;
  let pairTint: Tint = 0;
  const shapes: Shape[] = resume?.shapes ?? [];
  const shapeCell: ShapeCell = { level: -1, tint: 0, order: 0, clear: 0 };
  let shapePresence = 0;
  const text = panel.closest('header')?.querySelector('[data-band-text]');
  let lastMark: { i: number; j: number; t: number } | null = null;

  function measure(): View {
    const rect = panel.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const cell = CELL / dpr;
    const textTop = text
      ? text.getBoundingClientRect().top - rect.top
      : Infinity;
    const bleed = getComputedStyle(panel).getPropertyValue('--band-bleed');
    return {
      w: rect.width,
      h: rect.height,
      cell,
      fx: FXP * cell,
      fy: FYP * cell,
      cols: Math.ceil(canvas.width / CELL),
      rows: Math.ceil(canvas.height / CELL),
      heightAboveText: Math.min(rect.height, textTop - TEXT_GAP),
      // Keeps the terrain in place while the panel grows to the left.
      originX: -(Number.parseFloat(bleed) || 0) * FXP,
    };
  }

  let view = measure();

  const terrainX = (t: number): number => t * DRIFT + view.originX;

  function updateActivity() {
    activity = activityAt(brasiliaHours(new Date()));
  }

  function raw(i: number, j: number, t: number): number {
    const x = i * view.fx + terrainX(t);
    const y = j * view.fy;
    const big = vnoise(x * 0.45 + 70, y * 0.45 + t * MORPH * 0.5 + 5);
    const mid = vnoise(x, y + t * MORPH);
    const small = vnoise(
      x * 2.1 + t * DRIFT * 0.6 + 40,
      y * 2.1 - t * MORPH * 1.5 + 11,
    );
    const size = 0.6 * smooth(0.35, 0.75, vnoise(x * 0.18 + 200, y * 0.18 + 9));
    const large = big * 0.7 + mid * 0.3 - 0.06;
    const fine = mid * 0.55 + small * 0.45;
    return fine + (large - fine) * size;
  }

  function findMasses(): [Point, Point] {
    const spots: Array<Point & { h: number }> = [];
    for (let n = 0; n < 70; n++) {
      const x = view.w * (0.25 + Math.random() * 0.7);
      const y = view.heightAboveText * (0.08 + Math.random() * 0.84);
      spots.push({ x, y, h: raw(x / view.cell, y / view.cell, ft) });
    }
    spots.sort((a, b) => b.h - a.h);
    const top = spots.slice(0, 14);
    let best: { a: Point; b: Point; score: number } | null = null;
    for (const [n, first] of top.entries()) {
      for (const second of top.slice(n + 1)) {
        const d = Math.hypot(first.x - second.x, first.y - second.y);
        if (d < PAIR.gap[0] || d > PAIR.gap[1]) continue;
        const score = first.h + second.h;
        if (!best || score > best.score) best = { a: first, b: second, score };
      }
    }
    if (best) return [best.a, best.b];
    const angle = Math.random() * Math.PI;
    const d = between(PAIR.gap) / 2;
    const cx = view.w * (0.45 + Math.random() * 0.35);
    const cy = view.heightAboveText * (0.2 + Math.random() * 0.6);
    return [
      { x: cx - Math.cos(angle) * d, y: cy - Math.sin(angle) * d },
      { x: cx + Math.cos(angle) * d, y: cy + Math.sin(angle) * d },
    ];
  }

  function spawnPair() {
    nextPair = ft + between(PAIR.every) / Math.max(0.4, activity);
    if (pairs.length >= PAIR.maxActive) return;
    const [m1, m2] = findMasses();
    const toTerrain = (m: Point): Point => ({
      x: m.x * FXP + terrainX(ft),
      y: m.y * FYP,
    });
    const a = toTerrain(m1);
    const b = toTerrain(m2);
    const axis = Math.atan2(m2.y - m1.y, m2.x - m1.x);
    const base = between(PAIR.rx);
    const ratio = 0.65 + Math.random() * 0.7;
    const half = (r: number): Half => ({ rx: r, ry: r * between(PAIR.shape) });
    pairs.push({
      a,
      b,
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      cos: Math.cos(axis),
      sin: Math.sin(axis),
      ha: half(base),
      hb: half(base * ratio),
      aFirst: Math.random() < 0.5,
      t: ft,
    });
  }

  function pairStates(t: number): PairState[] {
    const { emerge: E, approach: A, hold: H, release: R } = PAIR;
    const states: PairState[] = [];
    for (const p of pairs) {
      const age = t - p.t;
      if (age < 0 || age > PAIR_LIFE) continue;
      const a = age - E;
      const meet = smooth(0, A, a);
      const apart = smooth(A + H, A + H + R, a);
      const k = meet * 0.7 - apart * 0.3;
      const ca = {
        x: p.a.x + (p.mid.x - p.a.x) * k,
        y: p.a.y + (p.mid.y - p.a.y) * k,
      };
      const cb = {
        x: p.b.x + (p.mid.x - p.b.x) * k,
        y: p.b.y + (p.mid.y - p.b.y) * k,
      };
      const complete =
        smooth(A - 0.4, A + 0.4, a) * (1 - smooth(A + H, A + H + 0.9, a));
      states.push({
        p,
        ca,
        cb,
        apart,
        complete,
        appear: smooth(0, E, age) * (1 - smooth(A + H + R * 0.3, A + H + R, a)),
        liftB: PAIR.lift * (0.6 + 0.4 * complete),
        overlapIn: smooth(A * 0.5, A, a),
        call: smooth(A * 0.2, A * 0.4, a) * (1 - smooth(A * 0.8, A + 0.1, a)),
        len: Math.hypot((cb.x - ca.x) / FXP, (cb.y - ca.y) / FYP),
      });
    }
    return states;
  }

  function integrate(i: number, j: number, t: number, states: PairState[]) {
    pairAdd = 0;
    pairOrder = 0;
    pairCall = 0;
    pairClear = 0;
    pairTint = 0;
    if (!states.length) return;
    const tx = i * view.fx + terrainX(t);
    const ty = j * view.fy;
    for (const s of states) {
      const { p, ca, cb } = s;
      reach(tx, ty, ca, p.ha, p, nearA);
      reach(tx, ty, cb, p.hb, p, nearB);
      const ga = Math.exp(-nearA.core);
      const gb = Math.exp(-nearB.core);
      const add = s.appear * Math.max(PAIR.lift * ga, s.liftB * gb);
      if (add > pairAdd) {
        pairAdd = add;
        const fromA = PAIR.lift * ga >= s.liftB * gb;
        pairTint = add > 0.04 ? (fromA === p.aFirst ? 1 : 2) : 0;
      }
      reach(tx, ty, p.a, p.ha, p, start);
      let nearest = Math.min(nearA.wide, nearB.wide, start.core / 2);
      reach(tx, ty, p.b, p.hb, p, start);
      nearest = Math.min(nearest, start.core / 2);
      const clear = PAIR.clear * s.appear * Math.exp(-nearest);
      if (clear > pairClear) pairClear = clear;
      const overlap =
        smooth(0.1, 0.35, Math.min(ga, gb)) * s.overlapIn * (1 - s.apart);
      const o = Math.max(
        overlap,
        s.complete * smooth(0.25, 0.6, Math.max(ga, gb)),
      );
      if (o > pairOrder) pairOrder = o;
      if (s.call > 0) {
        const mx = (tx - ca.x) / FXP;
        const my = (ty - ca.y) / FYP;
        const along = mx * p.cos + my * p.sin;
        const across = -mx * p.sin + my * p.cos;
        if (
          Math.abs(across) < view.cell * 0.6 &&
          along > p.ha.rx * 0.5 &&
          along < s.len - p.hb.rx * 0.5 &&
          s.call > pairCall
        ) {
          pairCall = s.call;
        }
      }
    }
  }

  function glowsAt(t: number): Glow[] {
    const glows: Glow[] = [];
    for (const s of sources) {
      const age = t - s.t;
      if (age < 0) continue;
      const env =
        smooth(0, s.grow, age) *
        (1 - smooth(s.grow + s.hold, s.grow + s.hold + s.release, age));
      if (env <= 0) continue;
      glows.push({
        x: s.x,
        y: s.y,
        rx: s.r * FXP,
        ry: s.r * FYP,
        env,
        lift: s.lift,
      });
    }
    return glows;
  }

  function order(
    i: number,
    j: number,
    t: number,
    states: PairState[],
    glows: Glow[],
  ): number {
    let best = 0;
    pointerLift = 0;
    const tx = i * view.fx + terrainX(t);
    const ty = j * view.fy;
    for (const s of glows) {
      const dx = (tx - s.x) / s.rx;
      if (dx >= 1 || dx <= -1) continue;
      const d = Math.hypot(dx, (ty - s.y) / s.ry);
      if (d >= 1) continue;
      const o = s.env * (1 - smooth(0.35, 1, d));
      if (o > best) best = o;
      if (s.lift) pointerLift = Math.max(pointerLift, s.lift * o);
    }
    integrate(i, j, t, states);
    return Math.max(best, pairOrder);
  }

  function heightAt(i: number, j: number, t: number, o: number): number {
    const quiet = THRESHOLDS[0] + balance - 0.12;
    const alone = 1 - shapePresence;
    const clear = pairClear * alone;
    let r =
      raw(i, j, t) * (1 - clear) +
      quiet * clear +
      pointerLift +
      pairAdd * alone;
    if (pairCall > 0.5 && shapePresence < 0.3)
      r = Math.max(r, THRESHOLDS[1] + balance + 0.01);
    if (o <= 0) return r;
    const tidy = r > THRESHOLDS[0] + balance - 0.02 ? ORDER_ON : r - 0.08;
    return r + (tidy - r) * o;
  }

  function paint(layer: Layer, alpha: number) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = WICK;
    ctx.beginPath();
    for (let k = 0; k < layer.wicks.length; k += 4) {
      ctx.rect(
        layer.wicks[k] ?? 0,
        layer.wicks[k + 1] ?? 0,
        layer.wicks[k + 2] ?? 0,
        layer.wicks[k + 3] ?? 0,
      );
    }
    ctx.fill();
    for (const [color, list] of layer.bodies) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let k = 0; k < list.length; k += 4) {
        ctx.rect(
          list[k] ?? 0,
          list[k + 1] ?? 0,
          list[k + 2] ?? 0,
          list[k + 3] ?? 0,
        );
      }
      ctx.fill();
    }
  }

  function draw(t: number) {
    const { cols, rows } = view;
    const clock = performance.now() / 1000;
    for (let n = shapes.length - 1; n >= 0; n--) {
      const shape = shapes[n];
      if (shape && hasLeft(shape, clock)) shapes.splice(n, 1);
    }
    const poses = shapes.map((shape) => poseShape(shape, clock));
    shapePresence = Math.max(0, ...poses.map((pose) => pose.presence));
    const current = pairStates(t);
    const glows = glowsAt(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (heights.length !== cols * rows) {
      heights = new Float32Array(cols * rows);
      orders = new Float32Array(cols * rows);
      tints = new Uint8Array(cols * rows);
      sample = new Float64Array(cols * rows);
      history.length = 0;
    }
    let sampled = 0;
    for (let j = 0; j < rows; j++) {
      const ty = j * view.fy;
      const rowGlows = glows.filter((s) => Math.abs(ty - s.y) < s.ry);
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        const o = order(i, j, t, current, rowGlows);
        orders[k] = o;
        tints[k] = pairTint;
        const height = heightAt(i, j, t, o);
        heights[k] = height;
        if ((i + j) % 3 === 0 && o < 0.5) sample[sampled++] = height;
      }
    }
    if (sampled) {
      const target = TARGET_COVER * (0.55 + 0.45 * activity);
      const cutoff = nthLargest(
        sample,
        sampled,
        Math.min(sampled - 1, Math.floor(sampled * target)),
      );
      balance += (cutoff - THRESHOLDS[0] - balance) * COVER_EASE;
    }

    const target = t - SLOPE_DT;
    while (history.length > 1 && (history[1]?.t ?? Infinity) <= target) {
      history.shift();
    }
    const oldest = history[0];
    const next = history[1];
    let past: Float32Array | undefined;
    if (oldest && oldest.t <= target) {
      past =
        next && next.t - target < target - oldest.t
          ? next.heights
          : oldest.heights;
    }

    const fresh: Layer = { wicks: [], bodies: new Map() };
    const faded: Layer = { wicks: [], bodies: new Map() };

    for (let i = 0; i < cols; i++) {
      const cx = Math.round((i + 0.5) * CELL);
      let wickStart = -1;
      let wickLayer = fresh;
      let run: Run | null = null;
      for (let j = 0; j <= rows; j++) {
        let level = -1;
        let layer: Layer | null = null;
        let o = 0;
        let tint: Tint = 0;
        if (j < rows) {
          const k = j * cols + i;
          o = orders[k] ?? 0;
          tint = toTint(tints[k] ?? 0);
          shapeCell.level = -1;
          shapeCell.clear = 0;
          for (const pose of poses) drawShape(pose, i, j, shapeCell);
          if (shapePresence > 0.5) tint = 0;
          const now = heights[k] ?? 0;
          const e =
            now +
            (hash(i, j) - 0.5) * 0.03 * (1 - o) -
            balance * (1 - o) -
            shapeCell.clear * 0.4;
          for (let l = THRESHOLDS.length - 1; l >= 0; l--) {
            if (e >= (THRESHOLDS[l] ?? 1)) {
              level = l;
              break;
            }
          }
          if (level >= 0) {
            const before = past?.[k];
            layer =
              before === undefined || now >= before || o > 0.5 || tint
                ? fresh
                : faded;
          }
          if (shapeCell.level >= 0) {
            level = shapeCell.level;
            tint = shapeCell.tint;
            o = shapeCell.order;
            layer = fresh;
          }
        }
        if (layer && wickStart < 0) {
          wickStart = j;
          wickLayer = layer;
        }
        if ((!layer || layer !== wickLayer) && wickStart >= 0) {
          wickLayer.wicks.push(
            cx,
            wickStart * CELL + 2,
            1,
            (j - wickStart) * CELL - 4,
          );
          wickStart = layer ? j : -1;
          if (layer) wickLayer = layer;
        }
        const color = level > 0 && layer ? bodyColor(level, o, tint) : null;
        const open =
          run !== null &&
          run.level === level &&
          run.color === color &&
          run.layer === layer &&
          j - run.start < 4;
        if (run && !open) {
          const bw = BODY_WIDTHS[run.level] ?? 0;
          let list = run.layer.bodies.get(run.color);
          if (!list) {
            list = [];
            run.layer.bodies.set(run.color, list);
          }
          list.push(
            cx - Math.floor(bw / 2),
            run.start * CELL + 1,
            bw,
            (j - run.start) * CELL - 2,
          );
          run = null;
        }
        if (color && layer && !run) run = { level, color, layer, start: j };
      }
    }

    history.push({ t, heights: heights.slice() });
    paint(fresh, 1);
    paint(faded, FADED_ALPHA);
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    frame = 0;
    if (reduceMotion.matches) {
      draw(ft);
      return;
    }
    if (last && now - last < FRAME_MS - 2) {
      wake();
      return;
    }
    const dt = last ? Math.min(64, now - last) / 1000 : 0.016;
    last = now;
    ft += dt * (0.45 + 0.55 * activity);
    // Pairs would fill the 64px compact strip.
    if (options.pairs && ft >= nextPair) spawnPair();
    for (let n = pairs.length - 1; n >= 0; n--) {
      const p = pairs[n];
      if (p && ft - p.t > PAIR_LIFE) pairs.splice(n, 1);
    }
    while (sources.length) {
      const s = sources[0];
      if (!s || ft - s.t <= s.grow + s.hold + s.release) break;
      sources.shift();
    }
    draw(ft);
    wake();
  }

  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }

  function onPointerMove(event: PointerEvent) {
    if (reduceMotion.matches) return;
    const rect = panel.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    const i = x / view.cell;
    const j = y / view.cell;
    const moved = lastMark ? Math.hypot(i - lastMark.i, j - lastMark.j) : 0;
    if (lastMark && moved < 1.5) return;
    const speed = lastMark ? moved / Math.max(0.016, ft - lastMark.t) : 0;
    lastMark = { i, j, t: ft };
    const pace = Math.min(1, speed / 120);
    sources.push({
      ...ORDER_POINTER,
      x: i * view.fx + terrainX(ft),
      y: j * view.fy,
      t: ft,
      r: 28 + pace * 24 + Math.random() * 6,
    });
    if (sources.length > 80) sources.splice(0, sources.length - 80);
  }

  const onMotionChange = () => {
    if (reduceMotion.matches) shapes.length = 0;
    wake();
  };

  function placeGlyph(glyph: Glyph): Pick<Shape, 'cover' | 'center'> | null {
    const rows = view.heightAboveText / view.cell;
    const fitting = Math.min(
      rows * SHAPE_FIT.height,
      view.cols * SHAPE_FIT.width,
    );
    const size = 2 * Math.round(fitting / 2);
    if (size <= 0) return null;
    return {
      cover: rasterize(glyph, size),
      center: { col: view.cols / 2, row: rows / 2 },
    };
  }

  const currentShape = () => shapes.find((shape) => shape.gone === null);

  // Resizing clears the canvas, so redraw before the next paint.
  const resizeObserver = new ResizeObserver(() => {
    view = measure();
    const shape = currentShape();
    if (shape) Object.assign(shape, placeGlyph(shape.glyph));
    draw(ft);
    wake();
  });
  resizeObserver.observe(panel);
  if (text) resizeObserver.observe(text);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) {
      last = performance.now();
      wake();
    }
  });
  intersectionObserver.observe(panel);

  window.addEventListener('pointermove', onPointerMove);
  reduceMotion.addEventListener('change', onMotionChange);
  updateActivity();
  const activityTimer = window.setInterval(updateActivity, 15_000);
  draw(ft);
  wake();

  return {
    show(glyph) {
      if (reduceMotion.matches) return;
      const now = performance.now() / 1000;
      const current = currentShape();
      if (current?.glyph === glyph) return;
      if (current) current.gone = now;
      if (!glyph) return;
      const place = placeGlyph(glyph);
      if (!place) return;
      shapes.push({ glyph, ...place, born: now, gone: null });
      wake();
    },
    destroy() {
      const shape = currentShape();
      if (shape) shape.gone = performance.now() / 1000;
      snapshot = {
        ft,
        nextPair,
        pairs: options.pairs ? pairs : (resume?.pairs ?? []),
        sources,
        shapes,
      };
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      reduceMotion.removeEventListener('change', onMotionChange);
      window.clearInterval(activityTimer);
    },
  };
}
