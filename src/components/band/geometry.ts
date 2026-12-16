export function bandProgress(
  scrollY: number,
  full: number,
  min: number,
): number {
  return Math.min(1, Math.max(0, scrollY) / (full - min));
}
