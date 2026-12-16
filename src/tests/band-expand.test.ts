import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { collapseOnLeave, toggleExpanded } from '@/components/band/expand';

class FakeHeader extends EventTarget {
  dataset: DOMStringMap = {};
}

const keydown = (key: string) => Object.assign(new Event('keydown'), { key });

const focusin = (...path: EventTarget[]) =>
  Object.assign(new Event('focusin'), { composedPath: () => path });

describe('expanded band', () => {
  let header: FakeHeader;
  let page: EventTarget;
  let stop: () => void;

  beforeEach(() => {
    header = new FakeHeader();
    page = new EventTarget();
    vi.stubGlobal('window', page);
    stop = collapseOnLeave(header);
    toggleExpanded(header);
  });

  afterEach(() => {
    stop();
    vi.unstubAllGlobals();
  });

  const expanded = () => 'expanded' in header.dataset;

  it('opens and closes with the button', () => {
    expect(expanded()).toBe(true);
    toggleExpanded(header);
    expect(expanded()).toBe(false);
  });

  it('closes on Escape and ignores other keys', () => {
    page.dispatchEvent(keydown('Tab'));
    expect(expanded()).toBe(true);
    page.dispatchEvent(keydown('Escape'));
    expect(expanded()).toBe(false);
  });

  it('closes when the page scrolls', () => {
    page.dispatchEvent(new Event('scroll'));
    expect(expanded()).toBe(false);
  });

  it('closes only when the focus leaves the band', () => {
    page.dispatchEvent(focusin(new EventTarget(), header, page));
    expect(expanded()).toBe(true);
    page.dispatchEvent(focusin(new EventTarget(), page));
    expect(expanded()).toBe(false);
  });

  it('is closed when the page comes back', () => {
    stop();
    expect(header.dataset).toEqual({});
  });
});
