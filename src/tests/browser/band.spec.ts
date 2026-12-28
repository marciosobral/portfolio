import { expect, type Page, test } from '@playwright/test';

import { VISIT_STORAGE_KEY } from '@/theme/config';

import { scrollToEnd, skipFirstVisit } from './pages';

const bandHeight = (page: Page) =>
  page
    .locator('header[data-band]')
    .evaluate((band) => band.getBoundingClientRect().height);

test('opens over the whole window only on the first visit', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const heights: number[] = [];
    Object.assign(window, { heights });
    const sample = () => {
      const band = document.querySelector('header[data-band]');
      if (band) heights.push(band.getBoundingClientRect().height);
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  const tallest = () =>
    page.evaluate(() => Math.max(...Reflect.get(window, 'heights')));
  const stepsBetween = (low: number, high: number) =>
    page.evaluate(
      ([from, to]) =>
        Reflect.get(window, 'heights').filter(
          (height: number) => height > from && height < to,
        ).length,
      [low, high] as const,
    );
  const viewport = page.viewportSize()?.height ?? 0;

  await page.goto('/');
  await expect.poll(() => bandHeight(page)).toBe(280);
  expect(await tallest()).toBe(viewport);
  expect(await stepsBetween(280, viewport)).toBeGreaterThan(3);

  await page.reload();
  await expect(page.locator('[data-band-expand]')).toBeVisible();
  expect(await tallest()).toBe(280);
  expect(
    await page.evaluate(
      (key) => sessionStorage.getItem(key),
      VISIT_STORAGE_KEY,
    ),
  ).not.toBeNull();
});

test('a reload in the middle of the page never shows the expand button', async ({
  page,
}) => {
  await skipFirstVisit(page);
  await page.addInitScript(() => {
    const seen = { button: false };
    Object.assign(window, { seen });
    const sample = () => {
      const button = document.querySelector('[data-band-expand]');
      // WebKit can paint the top of the page for a frame before it restores the scroll.
      const scrolled = window.scrollY > 0;
      if (
        scrolled &&
        button &&
        getComputedStyle(button).visibility === 'visible'
      ) {
        seen.button = true;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto('/');
  await scrollToEnd(page);
  await expect(page.locator('[data-band-name]')).toBeVisible();

  await page.reload();
  await expect(page.locator('[data-band-name]')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect(await page.evaluate(() => Reflect.get(window, 'seen'))).toEqual({
    button: false,
  });
});

test('the small name fades out when the next page does not show it', async ({
  page,
}) => {
  await skipFirstVisit(page);
  await page.goto('/privacy');
  const left = page.evaluate(
    () =>
      new Promise<string | null>((resolve) => {
        document.addEventListener('animationend', (event) => {
          if (event.animationName === 'name-leave') resolve(location.pathname);
        });
      }),
  );
  await page.locator('[data-band-name]').click();
  expect(await left).toBe('/');
  await expect(page.locator('[data-band-name]')).toBeHidden();
  await expect(page.locator('[data-band-expand]')).toBeVisible();
});
