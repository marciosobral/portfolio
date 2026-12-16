import { describe, expect, it } from 'vitest';

import { bandProgress } from '@/components/band/geometry';

describe('bandProgress', () => {
  it('is the full band at the top', () => {
    expect(bandProgress(0, 280, 64)).toBe(0);
  });

  it('ignores negative scroll (iOS bounce)', () => {
    expect(bandProgress(-40, 280, 64)).toBe(0);
  });

  it.each([
    ['desktop (280 to 64)', 108, 280, 64],
    ['mobile (160 to 56)', 52, 160, 56],
  ])('shrinks at the scroll pace on %s', (_, scrollY, full, min) => {
    expect(bandProgress(scrollY, full, min)).toBe(0.5);
  });

  it('docks at the compact height and stays there', () => {
    expect(bandProgress(216, 280, 64)).toBe(1);
    expect(bandProgress(5000, 280, 64)).toBe(1);
  });
});
