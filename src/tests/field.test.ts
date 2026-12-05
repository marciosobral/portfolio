import { describe, expect, it } from 'vitest';

import {
  activityAt,
  brasiliaHours,
  smooth,
  vnoise,
} from '@/components/band/field';

describe('smooth', () => {
  it('clamps below and above the edges', () => {
    expect(smooth(0, 1, -1)).toBe(0);
    expect(smooth(0, 1, 2)).toBe(1);
  });

  it('is 0.5 halfway and never decreases', () => {
    expect(smooth(0, 1, 0.5)).toBe(0.5);
    const values = Array.from({ length: 21 }, (_, n) => smooth(0, 1, n / 20));
    for (let n = 1; n < values.length; n++) {
      expect(values[n]).toBeGreaterThanOrEqual(values[n - 1] ?? 0);
    }
  });
});

describe('vnoise', () => {
  it('is deterministic', () => {
    expect(vnoise(1.3, 2.7)).toBe(vnoise(1.3, 2.7));
  });

  it('stays between 0 and 1', () => {
    for (let x = -5; x <= 5; x += 0.37) {
      for (let y = -5; y <= 5; y += 0.41) {
        const value = vnoise(x, y);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('activityAt', () => {
  it('is calm overnight and fully awake in the afternoon', () => {
    expect(activityAt(3)).toBeCloseTo(0.3, 5);
    expect(activityAt(15)).toBeCloseTo(1, 5);
    expect(activityAt(23.5)).toBeCloseTo(0.3, 5);
  });
});

describe('brasiliaHours', () => {
  it('reads the time in São Paulo (UTC-3)', () => {
    expect(brasiliaHours(new Date('2026-12-05T18:30:00Z'))).toBe(15.5);
    expect(brasiliaHours(new Date('2026-12-05T02:00:00Z'))).toBe(23);
  });
});
