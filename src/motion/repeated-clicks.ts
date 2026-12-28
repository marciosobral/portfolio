type Address = Pick<URL, 'origin' | 'pathname' | 'search' | 'hash'>;

export function leadsToOwnPage(link: Address, current: Address): boolean {
  return (
    link.origin === current.origin &&
    link.pathname === current.pathname &&
    link.search === current.search &&
    link.hash === ''
  );
}

// The Astro router starts over on every click: it would replace the page with itself and play the entrance again, or cancel a page that is still loading.
export function watchRepeatedClicks(): void {
  let loading: { to: URL; signal: AbortSignal } | null = null;

  document.addEventListener('astro:before-preparation', ({ to, signal }) => {
    loading = { to, signal };
  });
  document.addEventListener('astro:after-swap', () => {
    loading = null;
  });

  document.addEventListener(
    'click',
    (event) => {
      const { target, metaKey, ctrlKey, shiftKey, altKey } = event;
      if (metaKey || ctrlKey || shiftKey || altKey) return;
      if (!(target instanceof Element)) return;
      const link = target.closest('a');
      if (!link) return;

      if (loading?.to.href === link.href && !loading.signal.aborted) {
        event.preventDefault();
      } else if (leadsToOwnPage(link, window.location)) {
        event.preventDefault();
        window.scrollTo({ top: 0 });
      }
    },
    // The router listens on the same element and leaves prevented clicks alone.
    { capture: true },
  );
}
