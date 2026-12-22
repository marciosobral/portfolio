import { describe, expect, it } from 'vitest';

import {
  activityAt,
  brasiliaHours,
  nthLargest,
  vnoise,
} from '@/components/band/field';
import { smooth } from '@/components/band/math';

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

describe('nthLargest', () => {
  it.each([
    ['distinct values', [3, 9, 1, 7, 5]],
    ['repeated values', [2, 2, 5, 2, 5, 1, 2]],
    ['sorted values', [1, 2, 3, 4, 5, 6]],
    ['equal values', [4, 4, 4, 4]],
    ['one value', [8]],
  ])('matches a full sort with %s', (_, values) => {
    const sorted = values.toSorted((a, b) => b - a);
    for (const [index, value] of sorted.entries()) {
      const buffer = Float64Array.from([...values, 100]);
      expect(nthLargest(buffer, values.length, index)).toBe(value);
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
