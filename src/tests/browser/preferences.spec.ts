import { expect, test } from '@playwright/test';

import { skipFirstVisit } from './pages';

test.beforeEach(async ({ page }) => {
  await skipFirstVisit(page);
});

test('the chosen theme stays through pages and reloads', async ({ page }) => {
  const html = page.locator('html');
  await page.goto('/privacy');
  await expect(html).toHaveAttribute('data-mode', 'light');
  await page.locator('[data-theme-toggle]').click();
  await expect(html).toHaveAttribute('data-mode', 'dark');

  await page.locator('[data-band-name]').click();
  await expect(page).toHaveURL('/');
  await expect(html).toHaveAttribute('data-mode', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-mode', 'dark');
});

test('a language switch crossfades in place and is remembered', async ({
  page,
}) => {
  await page.goto('/');
  const change = page.evaluate(
    () =>
      new Promise((resolve) => {
        document.addEventListener('astro:before-swap', (event) => {
          event.viewTransition.ready.then(() =>
            resolve({
              entering: 'pageEnter' in document.documentElement.dataset,
              parts: document
                .getAnimations()
                .map(({ effect }) =>
                  effect instanceof KeyframeEffect
                    ? effect.pseudoElement
                    : null,
                )
                .filter((part) => part?.startsWith('::view-transition-old')),
            }),
          );
        });
      }),
  );
  await page.locator('header a[hreflang="pt-BR"]').click();
  expect(await change).toEqual({
    entering: false,
    parts: expect.arrayContaining(['::view-transition-old(locale-intro)']),
  });
  expect(await change).not.toMatchObject({
    parts: expect.arrayContaining(['::view-transition-old(root)']),
  });
  await expect(page).toHaveURL('/br');

  await page.goto('/');
  await expect(page).toHaveURL('/br');
});

test.describe('language notice', () => {
  test.use({ locale: 'pt-BR' });

  test('does not come back once closed', async ({ page }) => {
    await page.goto('/privacy');
    const notice = page.locator('aside[data-notice]');
    await notice.getByRole('button').click();
    await expect(notice).toHaveCount(0);

    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-first-visit');
    await expect(notice).toHaveCount(0);
  });
});
