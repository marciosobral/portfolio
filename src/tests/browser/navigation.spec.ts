import { expect, test } from '@playwright/test';

import { scrollToEnd, skipFirstVisit } from './pages';

test.beforeEach(async ({ page }) => {
  await skipFirstVisit(page);
});

test('repeated clicks open a slow page once', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    Object.assign(window, { swaps: 0 });
    document.addEventListener('astro:after-swap', () => {
      Object.assign(window, { swaps: Reflect.get(window, 'swaps') + 1 });
    });
  });
  await page.route('**/privacy', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    // The router may have cancelled this load, which is what the test is about.
    await route.continue().catch(() => {});
  });
  await scrollToEnd(page);

  const link = page.locator('footer a[href="/privacy"]');
  await expect(async () => {
    await link.dispatchEvent('click');
    await expect(page).toHaveURL('/privacy', { timeout: 100 });
  }).toPass({ intervals: [0], timeout: 3000 });
  for (let click = 0; click < 5; click++) await link.dispatchEvent('click');

  await expect(page.locator('html')).not.toHaveAttribute('data-page-enter');
  expect(await page.evaluate(() => Reflect.get(window, 'swaps'))).toBe(1);
});

test('a page enters, except after the swipe that already showed it', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', {
      value: true,
    });
  });
  await page.goto('/');
  await scrollToEnd(page);
  await page.locator('footer a[href="/privacy"]').click();
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-page-enter');
  await expect(html).not.toHaveAttribute('data-page-enter');

  const entering = page.evaluate(
    () =>
      new Promise((resolve) => {
        document.addEventListener('astro:page-load', () =>
          resolve('pageEnter' in document.documentElement.dataset),
        );
      }),
  );
  await page.goBack();
  expect(await entering).toBe(false);
  await expect(page).toHaveURL('/');
});

test('the keyboard starts at the top after a link of the footer', async ({
  page,
}) => {
  await skipFirstVisit(page);
  await page.goto('/');
  await page.locator('footer a[href="/privacy"]').press('Enter');
  await expect(page).toHaveURL('/privacy');

  await page.keyboard.press('Tab');
  await expect(page.locator('header[data-band] :focus')).toBeVisible();
});
