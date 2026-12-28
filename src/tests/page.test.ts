import { describe, expect, it } from 'vitest';

import { getPage } from '@/i18n/page';

describe('getPage', () => {
  it.each([
    ['/', 'en-US', '/'],
    ['/index.html', 'en-US', '/'],
    ['/br', 'pt-BR', '/'],
    ['/br.html', 'pt-BR', '/'],
    ['/privacy.html', 'en-US', '/privacy'],
    ['/br/privacidade.html', 'pt-BR', '/privacy'],
    ['/404.html', 'en-US', null],
    ['/br/404', 'pt-BR', null],
  ])('reads %s as %s %s', (pathname, locale, page) => {
    const url = new URL(pathname, 'https://www.marciosobral.com');
    expect(getPage(url)).toMatchObject({ locale, page });
  });
});
