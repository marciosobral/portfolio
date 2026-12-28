import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { swapAroundFooter } from '@/motion/keep-footer';

vi.mock('astro:transitions/client', () => ({
  swapFunctions: {
    deselectScripts: vi.fn(),
    swapRootAttributes: vi.fn(),
    swapHeadElements: vi.fn(),
  },
}));

class FakeElement {
  parentElement: FakeElement | null = null;
  children: FakeElement[] = [];
  constructor(
    readonly name: string,
    children: FakeElement[] = [],
  ) {
    for (const child of children) {
      child.parentElement = this;
      this.children.push(child);
    }
  }
  contains(other: FakeElement | null): boolean {
    return (
      other === this || this.children.some((child) => child.contains(other))
    );
  }
  remove() {
    const siblings = this.parentElement?.children;
    siblings?.splice(siblings.indexOf(this), 1);
    this.parentElement = null;
  }
  before(...added: FakeElement[]) {
    const parent = this.parentElement;
    if (!parent) return;
    for (const element of added) {
      element.remove();
      element.parentElement = parent;
      parent.children.splice(parent.children.indexOf(this), 0, element);
    }
  }
}

function page(lang: string, names: string[], hasFooter = true) {
  const footer = new FakeElement('footer');
  const content = names.map((name) => new FakeElement(name));
  const column = new FakeElement(
    'column',
    hasFooter ? [...content, footer] : content,
  );
  return {
    documentElement: { lang },
    column,
    footer,
    activeElement: null,
    querySelector: (selector: string) =>
      selector === 'footer' && hasFooter ? footer : null,
  };
}

let current = page('en-US', []);

function visit(next: ReturnType<typeof page>): boolean {
  // @ts-expect-error a DOM is not worth it for the few methods used here
  return swapAroundFooter(next);
}

beforeEach(() => {
  current = page('en-US', ['band', 'spacer', 'main']);
  vi.stubGlobal('document', current);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('swapAroundFooter', () => {
  it('replaces the page around the same footer, in order', () => {
    expect(visit(page('en-US', ['link band', 'links']))).toBe(true);
    expect(current.column.children.map(({ name }) => name)).toEqual([
      'link band',
      'links',
      'footer',
    ]);
    expect(current.column.children.at(-1)).toBe(current.footer);
  });

  it.each([
    ['the language changes', page('pt-BR', ['band', 'main'])],
    ['the next page has no footer', page('en-US', ['main'], false)],
  ])('leaves the page to Astro when %s', (_, next) => {
    expect(visit(next)).toBe(false);
    expect(current.column.children).toHaveLength(4);
  });
});
