import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const footer = { toggleAttribute: vi.fn() };
let see = (_onScreen: boolean) => {};

async function visit(onScreen: boolean) {
  const { letFooterIn } = await import('@/motion/footer-enter');
  const leave = letFooterIn();
  see(onScreen);
  leave();
}

beforeEach(() => {
  vi.resetModules();
  footer.toggleAttribute.mockClear();
  vi.stubGlobal('document', { querySelector: () => footer });
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(onChange: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => onChange([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('letFooterIn', () => {
  it.each([
    ['still when the previous page showed it', true, false],
    ['entering when it was out of view', false, true],
  ])('leaves the footer %s', async (_, onScreen, arriving) => {
    await visit(onScreen);
    await visit(true);
    expect(footer.toggleAttribute).toHaveBeenLastCalledWith(
      'data-arriving',
      arriving,
    );
  });
});
