import { describe, expect, it } from 'vitest';

import { bandGeometry } from '@/components/band/geometry';

const fullMask = 'linear-gradient(to right, rgba(0,0,0,1) 0 160px, #000 320px)';
const dockedMask =
  'linear-gradient(to right, rgba(0,0,0,0) 0 160px, #000 320px)';

describe('bandGeometry on desktop (280 to 64)', () => {
  it('is the full band at the top', () => {
    expect(bandGeometry(0, 280, 64)).toEqual({
      height: 280,
      fieldOffset: 0,
      progress: 0,
      toolsTop: 24,
      mask: fullMask,
    });
  });

  it('ignores negative scroll (iOS bounce)', () => {
    expect(bandGeometry(-40, 280, 64)).toEqual(bandGeometry(0, 280, 64));
  });

  it('shrinks at the scroll pace and moves the field at half speed', () => {
    const halfway = bandGeometry(108, 280, 64);
    expect(halfway.height).toBe(172);
    expect(halfway.fieldOffset).toBe(-54);
    expect(halfway.progress).toBe(0.5);
    expect(halfway.toolsTop).toBe(21);
  });

  it('docks at the compact height and stays there', () => {
    const docked = {
      height: 64,
      fieldOffset: -108,
      progress: 1,
      toolsTop: 18,
      mask: dockedMask,
    };
    expect(bandGeometry(216, 280, 64)).toEqual(docked);
    expect(bandGeometry(5000, 280, 64)).toEqual(docked);
  });
});

describe('bandGeometry on mobile (160 to 56)', () => {
  it('starts with the tools 24px from the top', () => {
    expect(bandGeometry(0, 160, 56).toolsTop).toBe(24);
  });

  it('is halfway at 52px of scroll', () => {
    const halfway = bandGeometry(52, 160, 56);
    expect(halfway.height).toBe(108);
    expect(halfway.fieldOffset).toBe(-26);
    expect(halfway.toolsTop).toBe(19);
  });

  it('docks at 56 with the tools centered', () => {
    const docked = bandGeometry(104, 160, 56);
    expect(docked.height).toBe(56);
    expect(docked.fieldOffset).toBe(-52);
    expect(docked.toolsTop).toBe(14);
  });
});
