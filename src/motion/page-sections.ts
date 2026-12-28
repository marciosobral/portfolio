export function pageSections(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('main > *, footer')];
}
