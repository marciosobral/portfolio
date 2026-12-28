import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { followScroll } from '@/components/band/follow-scroll';

const bandMin = 64;

let page = new EventTarget();
let titleBottom = 0;

function open() {
  const header = {
    dataset: { brand: undefined, brandMoved: undefined },
    style: { setProperty() {} },
  };
  const title = { getBoundingClientRect: () => ({ bottom: titleBottom }) };
  // @ts-expect-error a DOM is not worth it for the few properties used here
  followScroll({ header, title });
  return header.dataset;
}

function scrollTitleTo(bottom: number): void {
  titleBottom = bottom;
  page.dispatchEvent(new Event('scroll'));
}

beforeEach(() => {
  page = Object.assign(new EventTarget(), { scrollY: 0 });
  vi.stubGlobal('window', page);
  vi.stubGlobal('document', { documentElement: {} });
  vi.stubGlobal('getComputedStyle', () => ({
    getPropertyValue: () => `${bandMin}px`,
  }));
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => {
    run();
    return 0;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('followScroll', () => {
  it.each([
    ['the expand button while the title is on screen', bandMin + 1, 'off'],
    ['the name once the title is under the band', bandMin, 'on'],
  ])('opens with %s, without moving', (_, bottom, brand) => {
    titleBottom = bottom;
    expect(open()).toEqual({ brand, brandMoved: undefined });
  });

  it('moves when the scroll changes it', () => {
    titleBottom = 300;
    const dataset = open();
    scrollTitleTo(200);
    expect(dataset.brandMoved).toBeUndefined();
    scrollTitleTo(0);
    expect(dataset).toEqual({ brand: 'on', brandMoved: '' });
  });
});
