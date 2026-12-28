import { expect, type Page, test } from '@playwright/test';

import { skipFirstVisit } from './pages';

// Coral pixels in the middle of the band, where the icons are drawn.
const iconPixels = (page: Page) =>
  page.locator('header canvas').evaluate((canvas) => {
    if (!(canvas instanceof HTMLCanvasElement)) return null;
    const { width, height } = canvas;
    const pixels = canvas
      .getContext('2d')
      ?.getImageData(width * 0.4, 0, width * 0.2, height).data;
    if (!pixels) return null;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const [red = 0, green = 0, , alpha = 0] = pixels.subarray(i, i + 4);
      if (alpha > 0 && red - green > 60) count++;
    }
    return count;
  });

test('the icon of a followed link leaves the band', async ({ page }) => {
  await skipFirstVisit(page);
  // The field draws its own coral shapes too: this keeps them on the right side.
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await page.goto('/links');
  const link = page.locator('[data-link="portfolio"]');
  await link.hover();
  await expect.poll(() => iconPixels(page)).toBeGreaterThan(500);

  await link.click();
  await expect(page).toHaveURL('/');
  // The new band starts empty, so an icon that stays only shows up later.
  await expect(page.locator('html')).not.toHaveAttribute('data-page-enter');
  await expect.poll(() => iconPixels(page)).toBe(0);
});
