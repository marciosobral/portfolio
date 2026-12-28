import { prefersReducedMotion } from '@/motion/reduced-motion';
import { enterTiming } from '@/motion/timing';

export function nearestStop(x: number, width: number, stops: number): number {
  return Math.min(stops - 1, Math.max(0, Math.floor((x / width) * stops)));
}

export function moveMarker(ruler: HTMLElement, stop: number): void {
  const current = ruler.style.getPropertyValue('--stop') || '0';
  if (current === `${stop}` || prefersReducedMotion()) return;

  // Starts from the wave still on screen, so a quick change of stop does not cut it.
  const wave = getComputedStyle(ruler).getPropertyValue('--ruler-wave');
  ruler.style.setProperty('--stop', `${stop}`);
  ruler.animate(
    { '--ruler-wave': [wave, '1', '0'], offset: [0, 0.45, 1] },
    { duration: enterTiming().duration },
  );
}

export function mountRuler(): void {
  const ruler = document.querySelector<HTMLElement>('[data-ruler]');
  if (!ruler) return;
  const stops = Number(ruler.dataset.ruler);

  ruler.addEventListener('pointermove', ({ pointerType, clientX }) => {
    if (pointerType !== 'mouse') return;
    const { left, width } = ruler.getBoundingClientRect();
    moveMarker(ruler, nearestStop(clientX - left, width, stops));
  });
  ruler.addEventListener('pointerleave', () => moveMarker(ruler, 0));
}
