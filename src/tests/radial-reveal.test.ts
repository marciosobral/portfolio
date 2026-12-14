import { describe, expect, it } from 'vitest';

import { radialRevealVars } from '@/theme/radial-reveal';

const viewport = { width: 300, height: 400 };

describe('radialRevealVars', () => {
  it('reaches the farthest corner from the origin', () => {
    expect(radialRevealVars({ x: 0, y: 0 }, viewport)).toEqual({
      '--radial-reveal-x': '0px',
      '--radial-reveal-y': '0px',
      '--radial-reveal-radius': '500px',
    });
  });

  it('clamps an origin outside the viewport', () => {
    expect(radialRevealVars({ x: -50, y: 900 }, viewport)).toEqual({
      '--radial-reveal-x': '0px',
      '--radial-reveal-y': '400px',
      '--radial-reveal-radius': '500px',
    });
  });
});
