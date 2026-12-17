// iPhone Safari paints the status bar with the color of the fixed or sticky element at the top. Every page and language mounts its own band, and Safari shows the page background until it reads the new one. This element stays through both, outside React because a language switch remounts the whole body.
export function keepTopTint(): void {
  if (document.querySelector('[data-top-tint]')) return;

  const tint = document.createElement('div');
  tint.dataset.topTint = '';
  tint.ariaHidden = 'true';
  document.body.append(tint);
}
