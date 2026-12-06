import { describe, expect, it } from 'vitest';

import { bandGeometry } from '@/components/band/geometry';

describe('bandGeometry on desktop (280 to 64)', () => {
  it('is the full band at the top', () => {
    expect(bandGeometry(0, 280, 64)).toEqual({
      height: 280,
      progress: 0,
    });
  });

  it('ignores negative scroll (iOS bounce)', () => {
    expect(bandGeometry(-40, 280, 64)).toEqual(bandGeometry(0, 280, 64));
  });

  it('shrinks at the scroll pace', () => {
    const halfway = bandGeometry(108, 280, 64);
    expect(halfway.height).toBe(172);
    expect(halfway.progress).toBe(0.5);
  });

  it('docks at the compact height and stays there', () => {
    const docked = {
      height: 64,
      progress: 1,
    };
    expect(bandGeometry(216, 280, 64)).toEqual(docked);
    expect(bandGeometry(5000, 280, 64)).toEqual(docked);
  });
});

describe('bandGeometry on mobile (160 to 56)', () => {
  it('is halfway at 52px of scroll', () => {
    const halfway = bandGeometry(52, 160, 56);
    expect(halfway.height).toBe(108);
    expect(halfway.progress).toBe(0.5);
  });

  it('docks at 56', () => {
    const docked = bandGeometry(104, 160, 56);
    expect(docked.height).toBe(56);
    expect(docked.progress).toBe(1);
  });
});
