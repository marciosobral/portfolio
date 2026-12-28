import type { Page } from '@playwright/test';

import { VISIT_STORAGE_KEY } from '@/theme/config';

// The band opens on the first visit of a session, which most tests do not want in the way.
export async function skipFirstVisit(page: Page): Promise<void> {
  await page.addInitScript(
    (key) => sessionStorage.setItem(key, '1'),
    VISIT_STORAGE_KEY,
  );
}

export async function scrollToEnd(page: Page): Promise<void> {
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
}
