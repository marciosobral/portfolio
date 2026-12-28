import {
  hasLocaleChoice,
  saveLocaleChoice,
  suggestedLocale,
  toLocale,
} from '@/i18n/locale-choice';
import type { AppLocale } from '@/i18n/routing';
import { prefersReducedMotion } from '@/motion/reduced-motion';

function openNotice(
  holder: HTMLElement,
  suggested: AppLocale,
  current: AppLocale,
): HTMLElement | null {
  const template = holder.querySelector<HTMLTemplateElement>(
    `template[data-notice-for='${suggested}']`,
  );
  const notice = template?.content.querySelector('aside');
  if (!notice) return null;

  const copy = document.importNode(notice, true);
  copy.querySelector('button')?.addEventListener('click', () => {
    saveLocaleChoice(current);
    if (prefersReducedMotion()) copy.remove();
    else copy.dataset.notice = 'closing';
  });
  copy.addEventListener('animationend', ({ target }) => {
    if (target === copy && copy.dataset.notice === 'closing') copy.remove();
  });
  holder.append(copy);
  return copy;
}

export function mountLanguageNotice(): () => void {
  const holder = document.querySelector<HTMLElement>('[data-notices]');
  const current = toLocale(document.documentElement.lang);
  if (!holder || !current) return () => {};

  const open = holder.querySelector('aside');
  const suggested = hasLocaleChoice()
    ? null
    : suggestedLocale(navigator.languages, current);
  if (!suggested) {
    open?.remove();
    return () => {};
  }

  const notice = open ?? openNotice(holder, suggested, current);
  const link = notice?.querySelector('a');
  const pageLink = document.querySelector<HTMLAnchorElement>(
    `header a[data-locale-link][hreflang='${suggested}']`,
  );
  // The notice stays through the pages, so its link follows the one of the current page.
  if (link && pageLink) link.href = pageLink.href;

  // Moving to the next page would play the opening again.
  return () => {
    if (notice?.dataset.notice === 'open') notice.dataset.notice = 'shown';
  };
}
