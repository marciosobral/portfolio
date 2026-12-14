import { describe, expect, it } from 'vitest';

import {
  createParticles,
  NOT_STARTED,
  type Pointer,
  playEntrance,
  retarget,
  stepPhysics,
} from '@/components/home/ink/particles';
import { sampleInk } from '@/components/home/ink/sample';

function squareImage(size: number, start: number, end: number, edgeAlpha = 0) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inside = x >= start && x < end && y >= start && y < end;
      const edge = x === end && y >= start && y < end;
      data[(y * size + x) * 4 + 3] = inside ? 255 : edge ? edgeAlpha : 0;
    }
  }
  return data;
}

const square = (edgeAlpha = 0, dpr = 1) =>
  sampleInk({
    data: squareImage(40, 10, 30, edgeAlpha),
    width: 40,
    height: 40,
    fontSize: 20,
    originX: 10,
    baseline: 30,
    dpr,
  });

const still = (): Pointer => ({ x: 0, y: 0, vx: 0, vy: 0, inside: false });

describe('sampleInk', () => {
  it('places homes only inside the ink, relative to the origin in font-size units', () => {
    const { homes } = square();
    expect(homes.length).toBeGreaterThan(0);
    for (let i = 0; i < homes.length; i += 2) {
      const x = (homes[i] ?? 0) * 20 + 10;
      const y = (homes[i + 1] ?? 0) * 20 + 30;
      expect(x).toBeGreaterThanOrEqual(10);
      expect(x).toBeLessThanOrEqual(30);
      expect(y).toBeGreaterThanOrEqual(10);
      expect(y).toBeLessThanOrEqual(30);
    }
  });

  it('snaps the dot spacing to whole device pixels', () => {
    expect((square(0, 2).spacing * 2) % 1).toBe(0);
  });

  it('hands faint edge cells to a neighbouring particle', () => {
    const { homes, edgeOffsets, edgePoints } = square(60);
    const count = homes.length / 2;
    expect(edgeOffsets.length).toBe(count + 1);
    expect(edgeOffsets[count]).toBe(edgePoints.length);
    expect(edgePoints.length).toBeGreaterThan(0);
  });

  it('returns nothing for an empty image', () => {
    const result = sampleInk({
      data: new Uint8ClampedArray(16 * 16 * 4),
      width: 16,
      height: 16,
      fontSize: 10,
      originX: 0,
      baseline: 0,
      dpr: 1,
    });
    expect(result.homes.length).toBe(0);
    expect(result.edgePoints.length).toBe(0);
  });
});

describe('particles', () => {
  const origin = { x: 100, baseline: 50, fontSize: 20 };

  it('waits off stage until the entrance plays', () => {
    const particles = createParticles(square(), false);
    retarget(particles, origin);
    expect(particles.every((p) => p.startAt === NOT_STARTED)).toBe(true);
    expect(stepPhysics(particles, still(), 1000)).toBe(false);
  });

  it('puts every target at the origin plus its home', () => {
    const particles = createParticles(square(), true);
    retarget(particles, origin);
    for (const p of particles) {
      expect(p.targetX).toBeCloseTo(origin.x + p.homeX * origin.fontSize);
      expect(p.targetY).toBeCloseTo(
        origin.baseline + p.homeY * origin.fontSize,
      );
    }
  });

  it('starts the entrance left to right and settles every dot on its target', () => {
    const particles = createParticles(square(), false);
    retarget(particles, origin);
    playEntrance(particles, 400, 200, 0);
    const byX = [...particles].sort((a, b) => a.targetX - b.targetX);
    const first = byX[0];
    const last = byX[byX.length - 1];
    expect(first && last && first.startAt < last.startAt + 200).toBe(true);

    let now = 0;
    while (stepPhysics(particles, still(), now) && now < 20_000) now += 16;
    expect(now).toBeLessThan(20_000);
    for (const p of particles) {
      expect(p.x).toBe(p.targetX);
      expect(p.y).toBe(p.targetY);
    }
  });

  it('only pushes dots near a moving pointer', () => {
    const particles = createParticles(square(), true);
    retarget(particles, origin);
    const near = particles[0];
    if (!near) throw new Error('expected particles');
    const pointer: Pointer = {
      x: near.x,
      y: near.y,
      vx: 20,
      vy: 0,
      inside: true,
    };
    stepPhysics(particles, pointer, 0);
    expect(near.x).not.toBe(near.targetX);
    expect(near.heat).toBeGreaterThan(0);
  });
});
