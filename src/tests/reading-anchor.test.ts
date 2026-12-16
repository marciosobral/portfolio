import { describe, expect, it } from 'vitest';

import { pickAnchor } from '@/motion/reading-anchor';

describe('pickAnchor', () => {
  it('picks the first section that starts below the compact band', () => {
    expect(pickAnchor([-500, -20, 300, 700], 64, 800)).toBe(2);
  });

  it('falls back to the section that covers the screen', () => {
    expect(pickAnchor([-500, -20, 900], 64, 800)).toBe(1);
  });

  it('finds nothing on an empty page', () => {
    expect(pickAnchor([], 64, 800)).toBe(-1);
  });
});
