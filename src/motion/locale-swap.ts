import { holdReadingPosition } from './reading-anchor';

let switching = false;

function onScreen(element: HTMLElement): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}

// Each section crossfades on its own. Without a name on the root, the rest of the page does not take part.
function nameSections(): () => void {
  const root = document.documentElement;
  const sections = [
    ...document.querySelectorAll<HTMLElement>('[data-swap]'),
  ].filter(onScreen);

  root.style.setProperty('view-transition-name', 'none');
  for (const { style, dataset } of sections) {
    const kind = 'swapLive' in dataset ? 'live' : 'crossfade';
    style.setProperty('view-transition-name', `locale-${dataset.swap}`);
    style.setProperty('view-transition-class', `locale-${kind}`);
  }

  return () => {
    for (const { style } of [root, ...sections]) {
      style.removeProperty('view-transition-name');
      style.removeProperty('view-transition-class');
    }
  };
}

// Only a language switch uses a view transition; the other page changes have their own entrance (page-enter.ts).
export function watchLocaleSwap(): void {
  let clear = () => {};

  document.addEventListener('astro:before-preparation', ({ sourceElement }) => {
    switching = sourceElement?.matches('[data-locale-link]') ?? false;
    if (switching) holdReadingPosition();
  });

  document.addEventListener('astro:after-preparation', () => {
    if (switching) clear = nameSections();
  });

  document.addEventListener('astro:before-swap', ({ viewTransition }) => {
    if (switching) {
      const finish = () => clear();
      viewTransition.finished.then(finish, finish);
      return;
    }
    // Skipping rejects `ready`.
    viewTransition.ready.catch(() => {});
    viewTransition.skipTransition();
  });

  document.addEventListener('astro:after-swap', () => {
    if (switching) clear = nameSections();
  });
}
