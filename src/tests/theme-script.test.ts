import { describe, expect, it } from 'vitest';

import { themeScript } from '@/theme/script';

type Scenario = {
  stored?: string | null;
  prefersDark?: boolean;
  storageBlocked?: boolean;
  visited?: boolean;
};

function run({
  stored = null,
  prefersDark = false,
  storageBlocked = false,
  visited = false,
}: Scenario) {
  const attributes = new Map<string, string>();
  const style: { colorScheme?: string } = {};
  const session = new Map<string, string>(visited ? [['visited', '1']] : []);

  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) =>
        attributes.set(name, value),
      style,
    },
  };
  const localStorage = {
    getItem: () => {
      if (storageBlocked) throw new Error('blocked');
      return stored;
    },
  };
  const sessionStorage = {
    getItem: (key: string) => {
      if (storageBlocked) throw new Error('blocked');
      return session.get(key) ?? null;
    },
    setItem: (key: string, value: string) => session.set(key, value),
  };
  const matchMedia = () => ({ matches: prefersDark });

  new Function(
    'document',
    'localStorage',
    'sessionStorage',
    'matchMedia',
    themeScript,
  )(document, localStorage, sessionStorage, matchMedia);

  return { attributes, style, session };
}

describe('theme script', () => {
  it('uses the saved mode', () => {
    const { attributes, style } = run({ stored: 'dark', prefersDark: false });
    expect(attributes.get('data-mode')).toBe('dark');
    expect(style.colorScheme).toBe('dark');
  });

  it('follows a dark system when nothing is saved', () => {
    expect(run({ prefersDark: true }).attributes.get('data-mode')).toBe('dark');
  });

  it('follows a light system when nothing is saved', () => {
    expect(run({ prefersDark: false }).attributes.get('data-mode')).toBe(
      'light',
    );
  });

  it('ignores an invalid saved value', () => {
    expect(
      run({ stored: 'sepia', prefersDark: true }).attributes.get('data-mode'),
    ).toBe('dark');
  });

  it('still sets a mode when storage is blocked', () => {
    const { attributes } = run({ storageBlocked: true, prefersDark: true });
    expect(attributes.get('data-mode')).toBe('dark');
    expect(attributes.get('data-theme')).toBe('flexoki');
  });

  it('marks only the first visit of the session', () => {
    expect(run({}).attributes.has('data-first-visit')).toBe(true);
    expect(run({ visited: true }).attributes.has('data-first-visit')).toBe(
      false,
    );
  });
});
