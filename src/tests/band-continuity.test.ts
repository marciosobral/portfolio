import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const home = { '--band-shown': '280px', '--band-wide': '0' };
const compact = { '--band-shown': '64px', '--band-wide': '0' };

type Look = Record<string, string>;

class FakeHeader {
  animate = vi.fn(() => ({ cancel() {} }));
  toggleAttribute = vi.fn();
  constructor(
    readonly look: Look,
    readonly dataset: { brand?: string } = {},
  ) {}
}

let reduced = false;
let paint = () => {};

async function mount(look: Look, brand?: string) {
  const { continueFromPrevious } = await import('@/components/band/continuity');
  const header = new FakeHeader(look, { brand });
  // @ts-expect-error a DOM is not worth it for the one method used here
  const leave = continueFromPrevious(header);
  return { ...header, leave };
}

beforeEach(() => {
  reduced = false;
  vi.resetModules();
  vi.stubGlobal('document', { documentElement: new FakeHeader({}) });
  vi.stubGlobal('window', {
    addEventListener() {},
    matchMedia: () => ({ matches: reduced }),
  });
  vi.stubGlobal('getComputedStyle', ({ look }: FakeHeader) => ({
    getPropertyValue: (name: string) => look[name] ?? '0',
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(onResize: () => void) {
        paint = onResize;
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('continueFromPrevious', () => {
  it('leaves the first band alone', async () => {
    const { animate } = await mount(home);
    expect(animate).not.toHaveBeenCalled();
  });

  it.each([
    ['shorter', home, compact],
    ['taller', compact, home],
  ])('starts a %s band as the previous one looked', async (_, from, to) => {
    const { leave } = await mount(from);
    paint();
    leave();
    const { animate } = await mount(to);
    expect(animate).toHaveBeenCalledWith(
      [expect.objectContaining({ offset: 0, ...from })],
      expect.anything(),
    );
  });

  it('does not move when the visitor asked for less motion', async () => {
    const { leave } = await mount(home);
    paint();
    leave();
    reduced = true;
    const { animate } = await mount(compact);
    expect(animate).not.toHaveBeenCalled();
  });

  it.each([
    ['keeps', 'on', true],
    ['lets in', 'off', false],
    ['lets in', undefined, false],
  ])('%s the brand when the previous one was %s', async (_, brand, kept) => {
    const { leave } = await mount(home, brand);
    paint();
    leave();
    const { toggleAttribute } = await mount(compact, 'on');
    expect(toggleAttribute).toHaveBeenCalledWith('data-brand-kept', kept);
  });
});
