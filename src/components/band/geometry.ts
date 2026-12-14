type BandGeometry = {
  height: number;
  progress: number;
};

export function bandGeometry(
  scrollY: number,
  full: number,
  min: number,
): BandGeometry {
  const height = Math.max(min, full - Math.max(0, scrollY));
  return { height, progress: (full - height) / (full - min) };
}
