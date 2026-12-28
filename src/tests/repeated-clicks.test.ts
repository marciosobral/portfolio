import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { leadsToOwnPage, watchRepeatedClicks } from '@/motion/repeated-clicks';

const home = new URL('https://example.com/');
const privacy = new URL('/privacy', home);

describe('leadsToOwnPage', () => {
  it.each([
    ['/privacy', true],
    ['/privacy#email', false],
    ['/privacy?from=footer', false],
    ['/', false],
    ['/pt-br/privacidade', false],
    ['https://other.com/privacy', false],
  ])('%s from /privacy: %s', (href, expected) => {
    expect(leadsToOwnPage(new URL(href, home), privacy)).toBe(expected);
  });
});

describe('watchRepeatedClicks', () => {
  class FakeElement extends EventTarget {
    constructor(readonly link: URL) {
      super();
    }
    closest = () => this.link;
  }

  let page = new EventTarget();
  const scrollTo = vi.fn();

  function click(link: URL, keys = {}): boolean {
    const event = Object.assign(new Event('click', { cancelable: true }), keys);
    Object.defineProperty(event, 'target', { value: new FakeElement(link) });
    page.dispatchEvent(event);
    return event.defaultPrevented;
  }

  function startLoading(to: URL): AbortController {
    const controller = new AbortController();
    const { signal } = controller;
    page.dispatchEvent(
      Object.assign(new Event('astro:before-preparation'), { to, signal }),
    );
    return controller;
  }

  beforeEach(() => {
    page = new EventTarget();
    scrollTo.mockClear();
    vi.stubGlobal('Element', FakeElement);
    vi.stubGlobal('document', page);
    vi.stubGlobal('window', { location: home, scrollTo });
    watchRepeatedClicks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('goes to the top instead of opening the same page again', () => {
    expect(click(home)).toBe(true);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  });

  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'])(
    'leaves a click with %s to the browser',
    (key) => {
      expect(click(home, { [key]: true })).toBe(false);
      startLoading(privacy);
      expect(click(privacy, { [key]: true })).toBe(false);
      expect(scrollTo).not.toHaveBeenCalled();
    },
  );

  it('lets a page that is still loading arrive', () => {
    expect(click(privacy)).toBe(false);
    startLoading(privacy);
    expect(click(privacy)).toBe(true);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('opens the page again once the load was given up', () => {
    startLoading(privacy).abort();
    expect(click(privacy)).toBe(false);
  });

  it('opens the page again after it was visited and left', () => {
    startLoading(privacy);
    page.dispatchEvent(new Event('astro:after-swap'));
    expect(click(privacy)).toBe(false);
  });
});
