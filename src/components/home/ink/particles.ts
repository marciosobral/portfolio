import type { InkSample } from './sample';

export type Particle = {
  homeX: number;
  homeY: number;
  edgeStart: number;
  edgeEnd: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  heat: number;
  startAt: number;
  stiffness: number;
};

export type Pointer = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  inside: boolean;
};

type Origin = { x: number; baseline: number; fontSize: number };

export const NOT_STARTED = Number.POSITIVE_INFINITY;
export const DOT_FADE_MS = 400;

const STIFFNESS = 0.05;
const STIFFNESS_SPREAD = 0.3;
const ENTRANCE_WAVE_MS = 400;
const ENTRANCE_JITTER_MS = 200;
const PUSH_RADIUS = 90;
const MIN_PUSH_SPEED = 0.5;
const PUSH = 0.55;
const JITTER = 1.5;
const HEAT_SPEED = 8;
const DAMPING = 0.8;
const COOLING = 0.975;
const SETTLE_DISTANCE = 0.05;
const POINTER_DECAY = 0.5;

export function createParticles(
  sample: InkSample,
  started: boolean,
): Particle[] {
  return Array.from({ length: sample.homes.length / 2 }, (_, i) => ({
    homeX: sample.homes[i * 2] ?? 0,
    homeY: sample.homes[i * 2 + 1] ?? 0,
    edgeStart: sample.edgeOffsets[i] ?? 0,
    edgeEnd: sample.edgeOffsets[i + 1] ?? 0,
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    heat: 0,
    startAt: started ? 0 : NOT_STARTED,
    // Each dot gets its own spring, so the name settles like a wave instead of as one block.
    stiffness:
      STIFFNESS * (1 - STIFFNESS_SPREAD + Math.random() * STIFFNESS_SPREAD * 2),
  }));
}

/** Moves every target to the current text origin; dots in flight keep their offset from the target. */
export function retarget(particles: Particle[], origin: Origin) {
  for (const p of particles) {
    const targetX = origin.x + p.homeX * origin.fontSize;
    const targetY = origin.baseline + p.homeY * origin.fontSize;
    const resting =
      p.startAt === NOT_STARTED || (p.x === p.targetX && p.y === p.targetY);
    p.x = resting ? targetX : p.x + targetX - p.targetX;
    p.y = resting ? targetY : p.y + targetY - p.targetY;
    p.targetX = targetX;
    p.targetY = targetY;
  }
}

/** Scatters the dots and starts them left to right, so the name forms as a wave. */
export function playEntrance(
  particles: Particle[],
  width: number,
  height: number,
  now: number,
) {
  for (const p of particles) {
    p.x = Math.random() * width;
    p.y = Math.random() * height;
    p.vx = 0;
    p.vy = 0;
    p.startAt =
      now +
      (p.targetX / width) * ENTRANCE_WAVE_MS +
      Math.random() * ENTRANCE_JITTER_MS;
  }
}

export function settleAll(particles: Particle[]) {
  for (const p of particles) {
    p.x = p.targetX;
    p.y = p.targetY;
    p.vx = 0;
    p.vy = 0;
    p.heat = 0;
    p.startAt = 0;
  }
}

function push(p: Particle, pointer: Pointer, speed: number) {
  const distance = Math.hypot(p.x - pointer.x, p.y - pointer.y);
  if (distance >= PUSH_RADIUS) return;
  const force = (1 - distance / PUSH_RADIUS) ** 2;
  p.vx += pointer.vx * force * PUSH + (Math.random() - 0.5) * force * JITTER;
  p.vy += pointer.vy * force * PUSH + (Math.random() - 0.5) * force * JITTER;
  p.heat = Math.max(p.heat, Math.sqrt(force) * Math.min(1, speed / HEAT_SPEED));
}

/** Advances one frame and reports whether anything still moves, so the loop can sleep when idle. */
export function stepPhysics(
  particles: Particle[],
  pointer: Pointer,
  now: number,
): boolean {
  const speed = Math.hypot(pointer.vx, pointer.vy);
  const pushing = pointer.inside && speed > MIN_PUSH_SPEED;
  let busy = pushing;
  for (const p of particles) {
    if (p.startAt === NOT_STARTED) continue;
    if (p.startAt > now || now - p.startAt < DOT_FADE_MS) busy = true;
    if (p.startAt > now) continue;
    if (pushing) push(p, pointer, speed);
    p.vx = (p.vx + (p.targetX - p.x) * p.stiffness) * DAMPING;
    p.vy = (p.vy + (p.targetY - p.y) * p.stiffness) * DAMPING;
    p.x += p.vx;
    p.y += p.vy;
    p.heat *= COOLING;
    const settled =
      Math.abs(p.x - p.targetX) + Math.abs(p.y - p.targetY) < SETTLE_DISTANCE &&
      Math.abs(p.vx) + Math.abs(p.vy) < SETTLE_DISTANCE;
    if (!settled) {
      busy = true;
      continue;
    }
    p.x = p.targetX;
    p.y = p.targetY;
    p.vx = 0;
    p.vy = 0;
  }
  pointer.vx *= POINTER_DECAY;
  pointer.vy *= POINTER_DECAY;
  return busy;
}
