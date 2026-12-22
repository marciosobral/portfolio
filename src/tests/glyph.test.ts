import { describe, expect, it } from 'vitest';

import {
  drawShape,
  fitEdges,
  hasLeft,
  poseShape,
  presence,
  type Shape,
  type ShapeCell,
} from '@/components/band/glyph';

const size = 10;
const center = { col: 20, row: 20 };

function solidShape(gone: number | null = null): Shape {
  return {
    glyph: {},
    cover: { size, cells: new Float32Array(size * size).fill(1) },
    center,
    born: 0,
    gone,
  };
}

function cellAt(shape: Shape, i: number, j: number, now: number): ShapeCell {
  const cell: ShapeCell = { level: -1, tint: 0, order: 0, clear: 0 };
  drawShape(poseShape(shape, now), i, j, cell);
  return cell;
}

describe('presence', () => {
  it('appears, stays and leaves', () => {
    expect(presence(solidShape(), 0)).toBe(0);
    expect(presence(solidShape(), 5)).toBe(1);
    expect(presence(solidShape(5), 5)).toBe(1);
    expect(presence(solidShape(5), 6)).toBe(0);
  });

  it('is over only after leaving', () => {
    expect(hasLeft(solidShape(), 99)).toBe(false);
    expect(hasLeft(solidShape(5), 5.1)).toBe(false);
    expect(hasLeft(solidShape(5), 6)).toBe(true);
  });
});

describe('drawShape', () => {
  it('joins a yellow left half and a coral right half', () => {
    const shape = solidShape();
    expect(cellAt(shape, 15, 20, 5)).toMatchObject({ level: 3, tint: 1 });
    expect(cellAt(shape, 24, 20, 5)).toMatchObject({ level: 3, tint: 2 });
  });

  it('starts with the halves apart', () => {
    const wide = 40;
    const shape = {
      ...solidShape(),
      cover: { size: wide, cells: new Float32Array(wide * wide).fill(1) },
    };
    const whileSliding = 0.24;
    const tints = [17, 18, 21, 22].map((i) => {
      const { level, tint } = cellAt(shape, i, 20, whileSliding);
      return level < 0 ? null : tint;
    });
    expect(tints).toEqual([1, null, null, 2]);
  });

  it('paints nothing outside the glyph but still clears the field around it', () => {
    const cell = cellAt(solidShape(), 14, 20, 5);
    expect(cell.level).toBe(-1);
    expect(cell.clear).toBeGreaterThan(0);
    expect(cellAt(solidShape(), 35, 20, 5).clear).toBe(0);
  });

  it('leaves the cell alone before it is born', () => {
    expect(cellAt(solidShape(), 20, 20, 0)).toEqual({
      level: -1,
      tint: 0,
      order: 0,
      clear: 0,
    });
  });
});

describe('fitEdges', () => {
  const edges = [2, 6, 10, 14, 18, 22];
  const sizes = Array.from({ length: 26 }, (_, n) => 10 + n * 2);

  it.each(sizes)('keeps equal stems equal and inside %i cells', (size) => {
    const unitAt = fitEdges(edges, size);
    const units = Array.from({ length: size }, (_, cell) => unitAt(cell + 0.5));
    const between = (start: number, end: number) =>
      units.filter((unit) => unit !== null && unit > start && unit < end)
        .length;
    expect(between(2, 6)).toBeGreaterThan(0);
    expect(between(10, 14)).toBe(between(2, 6));
    expect(between(18, 22)).toBe(between(2, 6));
  });

  it('leaves the cells around the drawing empty', () => {
    const unitAt = fitEdges(edges, 42);
    expect(unitAt(0.5)).toBeNull();
    expect(unitAt(41.5)).toBeNull();
  });
});
