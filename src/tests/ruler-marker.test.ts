import { describe, expect, it } from 'vitest';

import { nearestStop } from '@/components/home/ruler-marker';

describe('nearestStop', () => {
  it('splits the ruler into one range per stop', () => {
    expect(nearestStop(0, 610, 3)).toBe(0);
    expect(nearestStop(300, 610, 3)).toBe(1);
    expect(nearestStop(609, 610, 3)).toBe(2);
  });

  it('stays on the ruler at its edges', () => {
    expect(nearestStop(-4, 610, 3)).toBe(0);
    expect(nearestStop(610, 610, 3)).toBe(2);
  });
});
