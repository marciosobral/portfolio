import { describe, expect, it } from 'vitest';

import { toMs } from '@/motion/timing';

describe('toMs', () => {
  it('reads both units, since the minifier rewrites ms as s', () => {
    expect(toMs('500ms')).toBe(500);
    expect(toMs(' .5s')).toBe(500);
  });
});
