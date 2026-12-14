export type TransitionOrigin = {
  x: number;
  y: number;
};

type Viewport = {
  width: number;
  height: number;
};

export function radialRevealVars(
  origin: TransitionOrigin,
  viewport: Viewport,
): Record<string, string> {
  const x = Math.min(Math.max(origin.x, 0), viewport.width);
  const y = Math.min(Math.max(origin.y, 0), viewport.height);
  const radius = Math.max(
    Math.hypot(x, y),
    Math.hypot(viewport.width - x, y),
    Math.hypot(x, viewport.height - y),
    Math.hypot(viewport.width - x, viewport.height - y),
  );

  return {
    '--radial-reveal-x': `${x}px`,
    '--radial-reveal-y': `${y}px`,
    '--radial-reveal-radius': `${radius}px`,
  };
}
