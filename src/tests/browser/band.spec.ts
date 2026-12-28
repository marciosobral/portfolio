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
    const moved: string[] = [];
    Object.assign(window, { heights, moved });
    document.addEventListener('transitionrun', (event) => {
      moved.push(event.propertyName);
    });
    const measure = () => {
      const band = document.querySelector('header[data-band]');
      if (band) heights.push(band.getBoundingClientRect().height);
    };
    const sample = () => {
      measure();
      requestAnimationFrame(sample);
    };
    // A busy WebKit can draw no frame at all while the band is open.
    document.addEventListener('readystatechange', measure);
    requestAnimationFrame(sample);
  });
  const tallest = () =>
    page.evaluate(() => Math.max(...Reflect.get(window, 'heights')));
  const viewport = page.viewportSize()?.height ?? 0;

  await page.goto('/');
  await expect.poll(() => bandHeight(page)).toBe(280);
  expect(await tallest()).toBe(viewport);
  expect(await page.evaluate(() => Reflect.get(window, 'moved'))).toContain(
    '--band-open',
  );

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
  // Asked right after the change: a slow machine can miss the event of an animation this short.
  await page.evaluate(() => {
    document.addEventListener('astro:after-swap', () => {
      const running = document
        .getAnimations()
        .map((animation) => Reflect.get(animation, 'animationName'));
      Object.assign(window, { running });
    });
  });
  await page.locator('[data-band-name]').click();
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => Reflect.get(window, 'running'))).toContain(
    'name-leave',
  );
  await expect(page.locator('[data-band-name]')).toBeHidden();
  await expect(page.locator('[data-band-expand]')).toBeVisible();
});
