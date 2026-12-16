export function readPx(property: `--${string}`): number {
  return Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(property),
  );
}
