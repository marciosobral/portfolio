let onScreen = false;

// The footer stays mounted between pages, so it only enters when the previous page had it out of view.
export function letFooterIn(): () => void {
  const footer = document.querySelector('footer');
  if (!footer) return () => {};
  footer.toggleAttribute('data-arriving', !onScreen);

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? false;
  });
  observer.observe(footer);
  return () => observer.disconnect();
}
