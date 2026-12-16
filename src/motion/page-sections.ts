export function pageSections(): HTMLElement[] {
  // Next keeps visited pages in the DOM, hidden; only the current one has boxes.
  return [...document.querySelectorAll<HTMLElement>('main > *, footer')].filter(
    (section) => section.getClientRects().length > 0,
  );
}
