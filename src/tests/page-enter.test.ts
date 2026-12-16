import { describe, expect, it } from 'vitest';

import { enterSteps } from '@/motion/page-enter';

describe('enterSteps', () => {
  it('counts only the sections on screen', () => {
    const sections = [
      { top: -900, bottom: -10 },
      { top: -10, bottom: 300 },
      { top: 300, bottom: 700 },
      { top: 900, bottom: 1200 },
    ];
    expect(enterSteps(sections, 800)).toEqual([0, 0, 1, 4]);
  });

  it('starts the second section right after the first on a short page', () => {
    const sections = [
      { top: 64, bottom: 700 },
      { top: 700, bottom: 760 },
    ];
    expect(enterSteps(sections, 800)).toEqual([0, 1]);
  });

  it('caps the delay', () => {
    const sections = Array.from({ length: 7 }, (_, index) => ({
      top: index * 100,
      bottom: index * 100 + 100,
    }));
    expect(enterSteps(sections, 800)).toEqual([0, 1, 2, 3, 4, 4, 4]);
  });
});
