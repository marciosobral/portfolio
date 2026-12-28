import { swapFunctions } from 'astro:transitions/client';

function columnOf(doc: Document): { footer: Element; column: Element } | null {
  const footer = doc.querySelector('footer');
  const column = footer?.parentElement;
  return footer && column ? { footer, column } : null;
}

// Moving the footer, even with transition:persist, restarts the hover of the clicked link. Within a language only what is around it changes.
export function swapAroundFooter(next: Document): boolean {
  const from = columnOf(document);
  const to = columnOf(next);
  if (
    !from ||
    !to ||
    document.documentElement.lang !== next.documentElement.lang
  ) {
    return false;
  }

  swapFunctions.deselectScripts(next);
  swapFunctions.swapRootAttributes(next);
  swapFunctions.swapHeadElements(next);
  document.querySelector('.astro-route-announcer')?.remove();
  for (const child of [...from.column.children]) {
    if (child !== from.footer) child.remove();
  }
  from.footer.before(
    ...[...to.column.children].filter((child) => child !== to.footer),
  );
  return true;
}
