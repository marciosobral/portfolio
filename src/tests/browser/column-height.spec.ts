import { devices, expect, type Page, test } from '@playwright/test';

import { skipFirstVisit } from './pages';

const WIDTH = 402;
const BARS_SHOWN = { width: WIDTH, height: 668 };
const BARS_HIDDEN = { width: WIDTH, height: 750 };

const nameTop = (page: Page) =>
  page
    .locator('h1')
    .evaluate((name) => Math.round(name.getBoundingClientRect().top));

const columnHeight = (page: Page) =>
  page
    .locator('main')
    .evaluate((main) => main.parentElement?.getBoundingClientRect().height);

test.describe('on a touch screen', () => {
  const { hasTouch, isMobile } = devices['iPhone 15'];
  test.use({ hasTouch, isMobile, viewport: BARS_SHOWN });

  test('the links name stays still when an in-app browser hides its bars', async ({
    page,
  }) => {
    await skipFirstVisit(page);
    await page.goto('/links');
    await expect.poll(() => columnHeight(page)).toBe(BARS_SHOWN.height);
    const top = await nameTop(page);

    await page.setViewportSize(BARS_HIDDEN);
    await expect
      .poll(() => page.evaluate(() => window.innerHeight))
      .toBe(BARS_HIDDEN.height);
    expect(await nameTop(page)).toBe(top);

    await page.setViewportSize(BARS_SHOWN);
    await expect
      .poll(() => page.evaluate(() => window.innerHeight))
      .toBe(BARS_SHOWN.height);
    expect(await nameTop(page)).toBe(top);
  });

  test('the height is kept from one page to the next', async ({ page }) => {
    await skipFirstVisit(page);
    await page.goto('/links');
    const top = await nameTop(page);
    await page.locator('[data-link="portfolio"]').click();
    await expect(page).toHaveURL('/');
    await page.setViewportSize(BARS_HIDDEN);
    await page.goBack();
    await expect(page).toHaveURL('/links');
    await expect(page.locator('html')).not.toHaveAttribute('data-page-enter');
    await expect.poll(() => nameTop(page)).toBe(top);
  });

  test('the links page fills the window again after the screen turns', async ({
    page,
  }) => {
    await skipFirstVisit(page);
    await page.setViewportSize({ width: 750, height: 500 });
    await page.goto('/links');
    await page.setViewportSize(BARS_HIDDEN);
    await expect.poll(() => columnHeight(page)).toBe(BARS_HIDDEN.height);
  });
});

test('the links page follows the height of a desktop window', async ({
  page,
}) => {
  await skipFirstVisit(page);
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto('/links');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect.poll(() => columnHeight(page)).toBe(900);
});
