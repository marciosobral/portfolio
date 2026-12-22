type BandHeader = EventTarget & Pick<HTMLElement, 'dataset'>;

export function toggleExpanded(header: BandHeader): void {
  if ('expanded' in header.dataset) delete header.dataset.expanded;
  else header.dataset.expanded = '';
}

// The expanded band covers the page, so any sign of wanting the page back closes it.
export function collapseOnLeave(header: BandHeader): () => void {
  const collapse = () => {
    if ('expanded' in header.dataset) toggleExpanded(header);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') collapse();
  };
  const onFocusIn = (event: FocusEvent) => {
    if (!event.composedPath().includes(header)) collapse();
  };

  window.addEventListener('scroll', collapse, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('focusin', onFocusIn);

  return () => {
    window.removeEventListener('scroll', collapse);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('focusin', onFocusIn);
    delete header.dataset.expanded;
  };
}
