import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { glyphs } from '@/components/links/glyphs';
import { mountLinkIcon } from '@/components/links/link-icon';

class FakeLink extends EventTarget {
  dataset = { link: 'portfolio' };
  toggleAttribute() {}
}

let link = new FakeLink();

beforeEach(() => {
  link = new FakeLink();
  vi.stubGlobal('document', { querySelectorAll: () => [link] });
  vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function pointerEnter(): Event {
  return Object.assign(new Event('pointerenter'), { pointerType: 'mouse' });
}

it('draws the link under the mouse', () => {
  const show = vi.fn();
  mountLinkIcon(show);
  link.dispatchEvent(pointerEnter());
  expect(show).toHaveBeenLastCalledWith(glyphs.portfolio);
});

// Chromium blurs a focused link when the page change removes it.
it('does not draw the followed link again when the page leaves', () => {
  const show = vi.fn();
  const leave = mountLinkIcon(show);
  link.dispatchEvent(pointerEnter());
  leave();
  show.mockClear();
  link.dispatchEvent(new Event('blur'));
  expect(show).not.toHaveBeenCalledWith(glyphs.portfolio);
});
