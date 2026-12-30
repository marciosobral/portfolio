import { mountBand } from '@/components/band/mount';
import { mountRuler } from '@/components/home/ruler-marker';
import { mountColumnHeight } from '@/components/layout/column-height';
import { mountLanguageNotice } from '@/components/layout/language-notice';
import { mountLinkIcon } from '@/components/links/link-icon';
import { mountLocaleLinks, watchLocaleLinks } from '@/i18n/locale-links';
import { letFooterIn } from '@/motion/footer-enter';
import { swapAroundFooter } from '@/motion/keep-footer';
import { watchLocaleSwap } from '@/motion/locale-swap';
import { markPageEnter } from '@/motion/page-enter';
import { watchRepeatedClicks } from '@/motion/repeated-clicks';
import { carryTheme, watchTheme } from '@/theme/theme';

let leaves: Array<() => void> = [];

// After a swap this runs in the same task as the page change, so everything is in place before the first paint.
function enterPage(): void {
  // First, because the others measure the page.
  const leaveColumnHeight = mountColumnHeight();
  const leaveEntrance = markPageEnter();
  const leaveFooter = letFooterIn();
  const band = mountBand();
  mountRuler();
  mountLocaleLinks();
  leaves = [
    leaveColumnHeight,
    leaveEntrance,
    leaveFooter,
    mountLinkIcon((glyph) => band?.show(glyph)),
    mountLanguageNotice(),
    () => band?.leave(),
  ];
}

document.addEventListener('astro:before-swap', (event) => {
  const { newDocument, swap } = event;
  for (const leave of leaves) leave();
  carryTheme(newDocument.documentElement);
  event.swap = () => {
    if (!swapAroundFooter(newDocument)) swap();
  };
});
document.addEventListener('astro:after-swap', enterPage);

watchTheme();
watchLocaleLinks();
watchRepeatedClicks();
// Last, because it looks for the sections on screen after enterPage restores the scroll.
watchLocaleSwap();
enterPage();
