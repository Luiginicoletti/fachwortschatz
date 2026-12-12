import { createRng } from "../canvas-utils";

// All indices wrap, including the four neighbors of a bilinear sample.
export function wrap(x: number, n: number) {
  return x - Math.floor(x / n) * n;
}

export function createField(cols: number, rows: number, frequency: number) {
  const psi = new Float32Array(cols * rows);
  const u = new Float32Array(psi.length);
  const v = new Float32Array(psi.length);
  const random = createRng(112);
  // A seeded sum of periodic modes. Integer wave numbers keep the seams smooth.
  for (let k = 0; k < 16; k++) {
    const angle = random() * 2 * Math.PI;
    const scale = frequency * (0.5 + random() * 1.4);
    const dx =
      (Math.round((Math.cos(angle) * scale * cols) / rows) * 2 * Math.PI) /
      cols;
    const dy = (Math.round(Math.sin(angle) * scale) * 2 * Math.PI) / rows;
    const phase = random() * 2 * Math.PI;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        psi[y * cols + x] +=
          Math.cos(x * dx + y * dy + phase) / (scale * scale);
      }
    }
  }

  // Rotated centered differences commute, so discrete divergence cancels.
  let energy = 0;
  for (let i = 0; i < psi.length; i++) {
    const x = i % cols;
    u[i] = psi[wrap(i + cols, psi.length)] - psi[wrap(i - cols, psi.length)];
    v[i] =
      psi[x ? i - 1 : i + cols - 1] -
      psi[x === cols - 1 ? i - cols + 1 : i + 1];
    energy += u[i] ** 2 + v[i] ** 2;
  }
  // One global factor preserves the divergence, unlike normalizing each cell.
  const factor = (rows * 0.26) / Math.sqrt(energy / psi.length);
  for (let i = 0; i < psi.length; i++) {
    u[i] *= factor;
    v[i] *= factor;
  }

  function sample(values: Float32Array, x: number, y: number) {
    const ix = Math.floor(x),
      iy = Math.floor(y);
    const left = wrap(ix, cols),
      top = wrap(iy, rows) * cols;
    const right = left === cols - 1 ? 0 : left + 1;
    const bottom = top + cols === psi.length ? 0 : top + cols;
    const fx = x - ix,
      fy = y - iy;
    return (
      (values[top + left] * (1 - fx) + values[top + right] * fx) * (1 - fy) +
      (values[bottom + left] * (1 - fx) + values[bottom + right] * fx) * fy
    );
  }

  return { u, v, sample };
}
