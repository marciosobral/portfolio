import { bandGeometry } from './geometry';

type BandParts = {
  header: HTMLElement;
  panel: HTMLElement;
  canvas: HTMLElement;
  tools: HTMLElement;
  title: HTMLElement | null;
};

const readPx = (name: string): number =>
  Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(name),
  );

// Styles are written directly so React does not re-render on every frame.
export function followScroll({
  header,
  panel,
  canvas,
  tools,
  title,
}: BandParts): () => void {
  let frame = 0;

  const apply = () => {
    frame = 0;
    const geometry = bandGeometry(
      window.scrollY,
      readPx('--band-full'),
      readPx('--band-min'),
    );
    header.style.height = `${geometry.height}px`;
    panel.style.transform = `translateY(${geometry.fieldOffset}px)`;
    canvas.style.setProperty('mask-image', geometry.mask);
    canvas.style.setProperty('-webkit-mask-image', geometry.mask);
    tools.style.top = `${geometry.toolsTop}px`;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(apply);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  apply();

  const min = readPx('--band-min');
  const observer = title
    ? new IntersectionObserver(
        ([entry]) => {
          const gone =
            entry !== undefined &&
            !entry.isIntersecting &&
            entry.boundingClientRect.top < min;
          header.dataset.brand = gone ? 'on' : 'off';
        },
        { rootMargin: `-${min}px 0px 0px 0px` },
      )
    : null;
  if (observer && title) observer.observe(title);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    observer?.disconnect();
  };
}
