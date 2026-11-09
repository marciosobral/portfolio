import { describe, expect, it } from 'vitest';

import { localizedPathname } from '@/i18n/paths';

describe('localizedPathname', () => {
  it.each([
    ['/', 'en-US', '/'],
    ['/', 'pt-BR', '/br'],
    ['/privacy', 'en-US', '/privacy'],
    ['/privacy', 'pt-BR', '/br/privacidade'],
    ['/maintenance', 'en-US', '/maintenance'],
    ['/maintenance', 'pt-BR', '/br/manutencao'],
  ] as const)('%s in %s is %s', (href, locale, expected) => {
    expect(localizedPathname(href, locale)).toBe(expected);
  });
});
