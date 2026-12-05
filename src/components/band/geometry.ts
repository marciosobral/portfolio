const TOOLS_HEIGHT = 28;
const TOOLS_TOP = 24;

export type BandGeometry = {
  height: number;
  fieldOffset: number;
  progress: number;
  toolsTop: number;
  mask: string;
};

export function bandGeometry(
  scrollY: number,
  full: number,
  min: number,
): BandGeometry {
  const height = Math.max(min, full - Math.max(0, scrollY));
  const progress = (full - height) / (full - min);
  const centered = (min - TOOLS_HEIGHT) / 2;
  return {
    height,
    fieldOffset: (height - full) / 2,
    progress,
    toolsTop: centered + (1 - progress) * (TOOLS_TOP - centered),
    mask: `linear-gradient(to right, rgba(0,0,0,${1 - progress}) 0 160px, #000 320px)`,
  };
}
