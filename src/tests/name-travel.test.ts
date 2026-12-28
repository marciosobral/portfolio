import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Place = { left: number; top: number };

const onHome = { left: 192, top: 328 };
const onLinks = { left: 194, top: 513 };
const underBand = { left: 192, top: -200 };

class FakeName {
  color = 'white';
  animate = vi.fn(() => ({
    playState,
    cancel: () => {
      this.color = 'white';
    },
  }));
  parentElement = { dataset: {} };
  constructor(readonly place: Place) {}
  getClientRects = () => [this.place];
  getBoundingClientRect = () => this.place;
}

let shown: FakeName[] = [];
let pageEnter = true;
let reduced = false;
let playState = 'finished';
let paint = () => {};

async function visit(place?: Place, colorOnScreen = 'white') {
  const { carryName } = await import('@/motion/name-travel');
  const name = place && new FakeName(place);
  shown = name ? [name] : [];
  // @ts-expect-error a DOM is not worth it: the header is only observed
  const leave = carryName({});
  if (name) name.color = colorOnScreen;
  paint();
  leave();
  return name?.animate;
}

beforeEach(() => {
  pageEnter = true;
  reduced = false;
  playState = 'finished';
  vi.resetModules();
  vi.stubGlobal('document', {
    documentElement: {
      get dataset() {
        return pageEnter ? { pageEnter: '' } : {};
      },
    },
    querySelectorAll: () => shown,
  });
  vi.stubGlobal('window', {
    innerHeight: 800,
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: reduced }),
  });
  vi.stubGlobal('getComputedStyle', ({ color }: { color?: string }) => ({
    color,
    getPropertyValue: (name: string) => (name === '--band-min' ? '64px' : ''),
  }));
  vi.stubGlobal('requestAnimationFrame', (travel: () => void) => travel());
  vi.stubGlobal('cancelAnimationFrame', () => {});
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

describe('carryName', () => {
  it('moves the name from where the previous page showed it', async () => {
    await visit(onLinks);
    const animate = await visit(onHome);
    expect(animate).toHaveBeenCalledWith(
      [{ offset: 0, translate: '2px 185px', color: 'white' }],
      expect.anything(),
    );
  });

  it('continues from the color on screen when it leaves halfway', async () => {
    await visit(onLinks);
    playState = 'running';
    await visit(onHome, 'gray');
    const animate = await visit(onLinks);
    expect(animate).toHaveBeenCalledWith(
      [expect.objectContaining({ color: 'gray' })],
      expect.anything(),
    );
  });

  it('forgets the name after a page without one', async () => {
    await visit(onLinks);
    await visit();
    expect(await visit(onHome)).not.toHaveBeenCalled();
  });

  it.each([
    ['from', underBand, onLinks],
    ['to', onLinks, underBand],
  ])('leaves a name scrolled out of view alone: %s', async (_, from, to) => {
    await visit(from);
    expect(await visit(to)).not.toHaveBeenCalled();
  });

  it('does not move on a language switch or a swipe back', async () => {
    await visit(onLinks);
    pageEnter = false;
    expect(await visit(onHome)).not.toHaveBeenCalled();
  });

  it('does not move when the visitor asked for less motion', async () => {
    await visit(onLinks);
    reduced = true;
    expect(await visit(onHome)).not.toHaveBeenCalled();
  });
});
