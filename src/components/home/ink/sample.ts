export type InkSample = {
  homes: Float32Array;
  edgeOffsets: Int32Array;
  edgePoints: Float32Array;
  spacing: number;
};

type SampleInput = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  fontSize: number;
  originX: number;
  baseline: number;
  dpr: number;
};

const SOLID_ALPHA = 100;
const INK_ALPHA = 127;
const NEIGHBOURS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
] as const;

export function emptySample(): InkSample {
  return {
    homes: new Float32Array(0),
    edgeOffsets: new Int32Array(1),
    edgePoints: new Float32Array(0),
    spacing: 1,
  };
}

/** Homes are in font-size units from the text origin; faint edge cells ride with a neighbouring particle. */
export function sampleInk({
  data,
  width,
  height,
  fontSize,
  originX,
  baseline,
  dpr,
}: SampleInput): InkSample {
  const alphaAt = (x: number, y: number) => data[(y * width + x) * 4 + 3] ?? 0;

  let area = 0;
  let outline = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      if (alphaAt(x, y) <= INK_ALPHA) continue;
      area++;
      if (
        alphaAt(x - 1, y) <= INK_ALPHA ||
        alphaAt(x + 1, y) <= INK_ALPHA ||
        alphaAt(x, y - 1) <= INK_ALPHA ||
        alphaAt(x, y + 1) <= INK_ALPHA
      ) {
        outline++;
      }
    }
  }
  const thickness = outline ? (2 * area) / outline : 4;
  const idealSpacing = Math.min(3, Math.max(1, thickness / 4));
  const spacing = Math.max(1, Math.round(idealSpacing * dpr)) / dpr;

  const cols = Math.ceil(width / spacing);
  const rows = Math.ceil(height / spacing);
  const particleAtCell = new Int32Array(cols * rows).fill(-1);
  const homes: number[] = [];
  const edgeCells: number[] = [];
  for (let row = 0; row < rows; row++) {
    const top = row * spacing;
    for (let col = 0; col < cols; col++) {
      const left = col * spacing;
      let strongest = 0;
      for (
        let py = Math.floor(top);
        py < Math.min(height, Math.floor(top + spacing));
        py++
      ) {
        for (
          let px = Math.floor(left);
          px < Math.min(width, Math.floor(left + spacing));
          px++
        ) {
          strongest = Math.max(strongest, alphaAt(px, py));
        }
      }
      if (strongest === 0) continue;
      const homeX = (left + spacing / 2 - originX) / fontSize;
      const homeY = (top + spacing / 2 - baseline) / fontSize;
      if (strongest <= SOLID_ALPHA) {
        edgeCells.push(col, row, homeX, homeY);
        continue;
      }
      particleAtCell[row * cols + col] = homes.length / 2;
      homes.push(homeX, homeY);
    }
  }

  const count = homes.length / 2;
  const edgesByParticle: number[][] = Array.from({ length: count }, () => []);
  for (let i = 0; i < edgeCells.length; i += 4) {
    const col = edgeCells[i] ?? 0;
    const row = edgeCells[i + 1] ?? 0;
    for (const [dx, dy] of NEIGHBOURS) {
      const nextCol = col + dx;
      const nextRow = row + dy;
      if (nextCol < 0 || nextRow < 0 || nextCol >= cols || nextRow >= rows) {
        continue;
      }
      const particle = particleAtCell[nextRow * cols + nextCol] ?? -1;
      if (particle === -1) continue;
      edgesByParticle[particle]?.push(
        edgeCells[i + 2] ?? 0,
        edgeCells[i + 3] ?? 0,
      );
      break;
    }
  }

  const edgeOffsets = new Int32Array(count + 1);
  let total = 0;
  edgesByParticle.forEach((cells, i) => {
    edgeOffsets[i] = total;
    total += cells.length;
  });
  edgeOffsets[count] = total;
  const edgePoints = new Float32Array(total);
  edgesByParticle.forEach((cells, i) => {
    edgePoints.set(cells, edgeOffsets[i]);
  });

  return { homes: new Float32Array(homes), edgeOffsets, edgePoints, spacing };
}
