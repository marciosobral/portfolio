import { type InkLayout, rasterizeText, readLayout } from './layout';
import {
  createParticles,
  type Particle,
  type Pointer,
  playEntrance,
  retarget,
  settleAll,
  stepPhysics,
} from './particles';
import { drawInk, drawTextLayer, type Rgb } from './render';
import { emptySample } from './sample';

export type InkHandle = { destroy(): void };

const ENTER_VISIBILITY = 0.4;
const RESAMPLE_RATIO = 1.3;
const MAX_DPR = 2;

const currentDpr = () => Math.min(window.devicePixelRatio || 1, MAX_DPR);

/** Draws the element's text as ink particles; with reduced motion or no canvas letter spacing the DOM text stays. */
export function createInk(
  canvas: HTMLCanvasElement,
  textElement: HTMLElement,
): InkHandle {
  const ctx = canvas.getContext('2d');
  const measureCtx = document.createElement('canvas').getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (
    !ctx ||
    !measureCtx ||
    !('letterSpacing' in ctx) ||
    reduceMotion.matches
  ) {
    return { destroy() {} };
  }
  return runInk({ canvas, textElement, ctx, measureCtx, reduceMotion });
}

type InkParts = {
  canvas: HTMLCanvasElement;
  textElement: HTMLElement;
  ctx: CanvasRenderingContext2D;
  measureCtx: CanvasRenderingContext2D;
  reduceMotion: MediaQueryList;
};

function runInk({
  canvas,
  textElement,
  ctx,
  measureCtx,
  reduceMotion,
}: InkParts): InkHandle {
  const text = textElement.textContent ?? '';
  const textLayer = document.createElement('canvas');
  const pointer: Pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  let dpr = 1;
  let layout: InkLayout | null = null;
  let sampledFontSize = 0;
  let particles: Particle[] = [];
  let edgePoints = emptySample().edgePoints;
  let dotSpacingEm = 0;
  let inkRgb: Rgb = [0, 0, 0];
  let inkColor = '';
  let textLayerDirty = true;
  let laidOut = false;
  let visible = false;
  let visibleShare = 0;
  let hasEntered = false;
  let destroyed = false;
  let frameId = 0;
  let resolution: MediaQueryList | null = null;

  function readColor() {
    inkColor = getComputedStyle(textElement).color;
    const [r = 0, g = 0, b = 0] = (inkColor.match(/\d+(\.\d+)?/g) ?? []).map(
      Number,
    );
    inkRgb = [r, g, b];
    textLayerDirty = true;
  }

  // Resamples only on a large font size change or a new pixel density; otherwise it just moves the targets.
  function relayout() {
    const next = readLayout(canvas, textElement, measureCtx);
    const nextDpr = currentDpr();
    const scale = sampledFontSize ? next.fontSize / sampledFontSize : 0;
    const resample =
      !sampledFontSize ||
      nextDpr !== dpr ||
      Math.max(scale, 1 / scale) > RESAMPLE_RATIO;
    dpr = nextDpr;
    if (resample) {
      const sample = rasterizeText(next, text, measureCtx, dpr);
      particles = createParticles(sample, hasEntered);
      edgePoints = sample.edgePoints;
      dotSpacingEm = sample.spacing / next.fontSize;
      sampledFontSize = next.fontSize;
    }
    layout = next;
    canvas.width = Math.round(next.width * dpr);
    canvas.height = Math.round(next.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    retarget(particles, next);
    textLayerDirty = true;
  }

  function render(now: number) {
    if (!layout || !canvas.width || !canvas.height) return;
    if (textLayerDirty) {
      drawTextLayer(textLayer, canvas, layout, text, inkColor, dpr);
      textLayerDirty = false;
    }
    drawInk({
      ctx,
      textLayer,
      layout,
      particles,
      edgePoints,
      dotSpacingEm,
      inkRgb,
      now,
    });
  }

  function tick(now: number) {
    frameId = 0;
    if (!visible || destroyed) return;
    const busy = stepPhysics(particles, pointer, now);
    render(now);
    if (busy) frameId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (frameId || !laidOut || !visible || destroyed) return;
    frameId = requestAnimationFrame(tick);
  }

  function enterWhenSeen() {
    if (hasEntered || !laidOut || !visible || visibleShare < ENTER_VISIBILITY)
      return;
    hasEntered = true;
    playEntrance(
      particles,
      layout?.width || 1,
      layout?.height || 1,
      performance.now(),
    );
  }

  function refresh() {
    if (!laidOut || !canvas.clientWidth || !canvas.clientHeight) return;
    relayout();
    render(performance.now());
    requestTick();
  }

  function onPointerMove(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    pointer.vx = pointer.inside ? x - pointer.x : 0;
    pointer.vy = pointer.inside ? y - pointer.y : 0;
    pointer.x = x;
    pointer.y = y;
    pointer.inside = true;
    requestTick();
  }

  function onPointerEnd() {
    pointer.inside = false;
  }

  function onThemeChange() {
    readColor();
    render(performance.now());
    requestTick();
  }

  function onMotionChange() {
    if (!reduceMotion.matches) return;
    hasEntered = true;
    settleAll(particles);
    render(performance.now());
  }

  // `resolution` only matches the density it was created for, so it is replaced after every change.
  function watchResolution() {
    resolution?.removeEventListener('change', onResolutionChange);
    resolution = window.matchMedia(`(resolution: ${currentDpr()}dppx)`);
    resolution.addEventListener('change', onResolutionChange);
  }

  function onResolutionChange() {
    watchResolution();
    refresh();
  }

  function start() {
    if (destroyed) return;
    relayout();
    laidOut = true;
    textElement.style.visibility = 'hidden';
    enterWhenSeen();
    render(performance.now());
    requestTick();
  }

  const resizeObserver = new ResizeObserver(refresh);
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      visible = entry?.isIntersecting ?? false;
      visibleShare = entry?.intersectionRatio ?? 0;
      enterWhenSeen();
      requestTick();
    },
    { threshold: [0, ENTER_VISIBILITY] },
  );
  const themeObserver = new MutationObserver(onThemeChange);

  readColor();
  const style = getComputedStyle(textElement);
  const keepDomText = () => undefined;
  document.fonts
    .load(`${style.fontWeight} 100px ${style.fontFamily}`)
    .then(start, keepDomText);

  resizeObserver.observe(canvas);
  intersectionObserver.observe(canvas);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode', 'data-theme'],
  });
  watchResolution();
  systemDark.addEventListener('change', onThemeChange);
  reduceMotion.addEventListener('change', onMotionChange);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerEnd);
  canvas.addEventListener('pointercancel', onPointerEnd);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      resolution?.removeEventListener('change', onResolutionChange);
      systemDark.removeEventListener('change', onThemeChange);
      reduceMotion.removeEventListener('change', onMotionChange);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerEnd);
      canvas.removeEventListener('pointercancel', onPointerEnd);
      textElement.style.visibility = '';
    },
  };
}
