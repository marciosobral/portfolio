import { emptySample, type InkSample, sampleInk } from './sample';

export type InkLayout = {
  font: string;
  letterSpacing: string;
  fontSize: number;
  x: number;
  baseline: number;
  width: number;
  height: number;
};

const SAMPLE_PADDING = 4;

export function readLayout(
  canvas: HTMLCanvasElement,
  textElement: HTMLElement,
  measureCtx: CanvasRenderingContext2D,
): InkLayout {
  const style = getComputedStyle(textElement);
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const host = canvas.getBoundingClientRect();
  const box = textElement.getBoundingClientRect();
  measureCtx.font = font;
  measureCtx.letterSpacing = style.letterSpacing;
  const metrics = measureCtx.measureText(textElement.textContent ?? '');
  const fontHeight =
    metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
  return {
    font,
    letterSpacing: style.letterSpacing,
    fontSize: Number.parseFloat(style.fontSize),
    x: box.left - host.left,
    baseline:
      box.top -
      host.top +
      (box.height - fontHeight) / 2 +
      metrics.fontBoundingBoxAscent,
    width: host.width,
    height: host.height,
  };
}

export function rasterizeText(
  layout: InkLayout,
  text: string,
  measureCtx: CanvasRenderingContext2D,
  dpr: number,
): InkSample {
  measureCtx.font = layout.font;
  measureCtx.letterSpacing = layout.letterSpacing;
  const metrics = measureCtx.measureText(text);
  const ascent = Math.ceil(metrics.actualBoundingBoxAscent);
  const originX = SAMPLE_PADDING + metrics.actualBoundingBoxLeft;
  const baseline = SAMPLE_PADDING + ascent;
  const width =
    Math.ceil(metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight) +
    SAMPLE_PADDING * 2;
  const height =
    ascent + Math.ceil(metrics.actualBoundingBoxDescent) + SAMPLE_PADDING * 2;

  const raster = document.createElement('canvas');
  raster.width = width;
  raster.height = height;
  const rasterCtx = raster.getContext('2d');
  if (!rasterCtx) return emptySample();
  rasterCtx.font = layout.font;
  rasterCtx.letterSpacing = layout.letterSpacing;
  rasterCtx.fillText(text, originX, baseline);
  return sampleInk({
    data: rasterCtx.getImageData(0, 0, width, height).data,
    width,
    height,
    fontSize: layout.fontSize,
    originX,
    baseline,
    dpr,
  });
}
