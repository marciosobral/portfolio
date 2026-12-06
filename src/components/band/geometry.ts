type BandGeometry = {
  height: number;
  fieldOffset: number;
  progress: number;
  mask: string;
};

export function bandGeometry(
  scrollY: number,
  full: number,
  min: number,
): BandGeometry {
  const height = Math.max(min, full - Math.max(0, scrollY));
  const progress = (full - height) / (full - min);
  return {
    height,
    fieldOffset: (height - full) / 2,
    progress,
    mask: `linear-gradient(to right, rgba(0,0,0,${1 - progress}) 0 160px, #000 320px)`,
  };
}
