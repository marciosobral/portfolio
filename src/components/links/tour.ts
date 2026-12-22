const START_MS = 1400;
const SHOW_MS = 1900;
const PAUSE_MS = 1100;

export function playTour<Stop>(
  stops: readonly Stop[],
  show: (stop: Stop | null) => void,
): () => void {
  let timer: ReturnType<typeof setTimeout>;

  const visit = (remaining: readonly Stop[]) => {
    const [stop, ...next] = remaining;
    if (stop === undefined) return;
    show(stop);
    timer = setTimeout(() => {
      show(null);
      timer = setTimeout(() => visit(next), PAUSE_MS);
    }, SHOW_MS);
  };
  timer = setTimeout(() => visit(stops), START_MS);

  return () => clearTimeout(timer);
}
