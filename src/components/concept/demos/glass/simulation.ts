// Adapted from Arquivo Jogável, client/glass-drops.js. Front pane only.
// Positions and radii in CSS pixels, time in seconds, volume proportional to r³.
export const CAPACITY = 320;
const CELL = 32;
const WET = 10;
const MAX_RADIUS = 26;

function lattice(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// Smooth value noise: the glass is unevenly clean, so drops stall and swerve.
function noise(x: number, y: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y);
  const fx = x - xi,
    fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx),
    uy = fy * fy * (3 - 2 * fy);
  const a = lattice(xi, yi),
    b = lattice(xi + 1, yi),
    c = lattice(xi, yi + 1),
    d = lattice(xi + 1, yi + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function createGlassDrops(
  width: number,
  height: number,
  random = Math.random,
) {
  const max = width < 500 ? 160 : CAPACITY;
  const x = new Float32Array(max),
    y = new Float32Array(max),
    r = new Float32Array(max),
    vx = new Float32Array(max),
    vy = new Float32Array(max),
    age = new Float32Array(max),
    seed = new Float32Array(max),
    pin = new Float32Array(max),
    wobble = new Float32Array(max),
    trail = new Float32Array(max),
    gap = new Float32Array(max),
    fresh = new Uint8Array(max),
    next = new Int32Array(max);
  let count = 0;
  let moving = 0;
  let wetClock = 0;
  const cols = Math.ceil(width / CELL) + 1;
  const rows = Math.ceil(height / CELL) + 1;
  const heads = new Int32Array(cols * rows);
  const wetCols = Math.ceil(width / WET) + 1;
  const wetRows = Math.ceil(height / WET) + 1;
  const wet = new Float32Array(wetCols * wetRows);

  function wetAt(px: number, py: number) {
    const cx = Math.floor(px / WET),
      cy = Math.floor(py / WET);
    if (cx < 0 || cy < 0 || cx >= wetCols || cy >= wetRows) return 0;
    return wet[cy * wetCols + cx];
  }
  function soak(px: number, py: number) {
    const cx = Math.floor(px / WET),
      cy = Math.floor(py / WET);
    if (cx < 0 || cy < 0 || cx >= wetCols || cy >= wetRows) return;
    wet[cy * wetCols + cx] = 1;
  }

  function add(
    px: number,
    py: number,
    radius: number,
    speed = 0,
    isImpact = false,
  ) {
    if (!(radius > 0.35)) return -1;
    let i = count;
    if (count < max) count++;
    else {
      // Only an explicit impact may displace a bead, never a trail mid-step.
      if (!isImpact) return -1;
      i = 0;
      for (let j = 1; j < count; j++) if (r[j] < r[i]) i = j;
    }
    x[i] = px;
    y[i] = py;
    r[i] = Math.min(MAX_RADIUS, radius);
    vx[i] = 0;
    vy[i] = speed;
    age[i] = isImpact ? 0 : 0.5;
    seed[i] = random();
    pin[i] = 0.9 + 0.2 * random();
    wobble[i] = 0;
    trail[i] = 0;
    gap[i] = random();
    fresh[i] = 1;
    return i;
  }

  // A droplet striking glass flattens, recoils, and throws a ring of satellites.
  function impact(px: number, py: number, radius: number, speed = 0) {
    const i = add(px, py, radius, Math.min(260, Math.max(0, speed)), true);
    if (i < 0) return;
    wobble[i] = Math.min(1, 0.35 + radius * 0.06);
    if (radius < 2.2) return;
    let volume = r[i] ** 3;
    const satellites = Math.min(
      9,
      Math.floor(radius * (0.35 + 0.75 * random())),
    );
    for (let k = 0; k < satellites; k++) {
      const turn = random() * Math.PI * 2;
      const reach = radius * (1.7 + 3.4 * random() ** 1.6);
      // The splat is carried along the pane by the incoming velocity.
      const j = add(
        px + Math.cos(turn) * reach,
        py + Math.sin(turn) * reach + speed * 0.012 * random(),
        radius * (0.1 + 0.22 * random()),
      );
      if (j >= 0) volume -= r[j] ** 3;
    }
    r[i] = Math.cbrt(volume);
  }

  function merge(a: number, b: number) {
    const big = r[a] >= r[b] ? a : b,
      small = big === a ? b : a;
    const vb = r[big] ** 3,
      vs = r[small] ** 3,
      v = vb + vs,
      share = vs / v;
    x[big] += (x[small] - x[big]) * share;
    y[big] += (y[small] - y[big]) * share;
    // Momentum is conserved.
    vy[big] = (vy[big] * vb + vy[small] * vs) / v;
    vx[big] = (vx[big] * vb + vx[small] * vs) / v;
    r[big] = Math.min(MAX_RADIUS, Math.cbrt(v));
    wobble[big] = Math.min(1, wobble[big] + 2.2 * Math.sqrt(share));
    r[small] = 0;
    return big;
  }

  function hash() {
    heads.fill(-1);
    for (let i = 0; i < count; i++) {
      if (!(r[i] > 0)) continue;
      const cx = Math.min(cols - 1, Math.max(0, Math.floor(x[i] / CELL)));
      const cy = Math.min(rows - 1, Math.max(0, Math.floor(y[i] / CELL)));
      const cell = cy * cols + cx;
      next[i] = heads[cell];
      heads[cell] = i;
    }
  }

  function gather(i: number) {
    const reach = r[i] + MAX_RADIUS;
    const x0 = Math.max(0, Math.floor((x[i] - reach) / CELL)),
      x1 = Math.min(cols - 1, Math.floor((x[i] + reach) / CELL)),
      y0 = Math.max(0, Math.floor((y[i] - reach) / CELL)),
      y1 = Math.min(rows - 1, Math.floor((y[i] + reach) / CELL));
    for (let cy = y0; cy <= y1; cy++)
      for (let cx = x0; cx <= x1; cx++)
        for (let j = heads[cy * cols + cx]; j >= 0; j = next[j]) {
          if (j === i || !(r[j] > 0) || !(r[i] > 0)) continue;
          const dx = x[j] - x[i],
            dy = y[j] - y[i];
          const touch = (r[i] + r[j]) * 0.9;
          if (dx * dx + dy * dy >= touch * touch) continue;
          if (merge(i, j) !== i) return;
        }
  }

  function step(dt: number, stick: number) {
    wetClock += dt;
    if (wetClock > 0.12) {
      const keep = Math.exp(-wetClock / 5.5);
      for (let i = 0; i < wet.length; i++) wet[i] *= keep;
      wetClock = 0;
    }
    const crowd = count / max;
    const dry = 0.085 * (1 + 4 * crowd * crowd);
    const settle = Math.exp(-dt * 6.5);
    hash();
    moving = 0;
    for (let i = 0; i < count; i++) {
      let radius = r[i];
      if (!(radius > 0)) continue;
      age[i] += dt;
      wobble[i] *= settle;
      // Small beads have more surface for their volume and vanish first.
      radius -= dry * dt * (radius < 2.4 ? 1.9 : radius > 7 ? 0.5 : 1);
      if (radius < 0.5) {
        r[i] = 0;
        continue;
      }
      r[i] = radius;
      const px = x[i],
        py = y[i];
      const grip = 0.76 + 0.56 * noise(px * 0.052, py * 0.068);
      const critical =
        stick * pin[i] * grip * (1 - 0.5 * wetAt(px, py + radius * 1.25));
      let speed = vy[i];
      if (radius > critical || speed > 5) {
        const drive =
          (radius * radius - critical * critical) / (stick * pin[i]) ** 2;
        const terminal = Math.max(0, Math.min(860, 250 * drive));
        speed +=
          (terminal - speed) * (1 - Math.exp(-dt * (drive > 0 ? 3.4 : 10)));
        if (speed < 2.5 && drive <= 0) speed = 0;
      } else speed *= Math.exp(-dt * 14);
      vy[i] = speed;

      if (speed > 0.6) {
        moving++;
        const wander = noise(px * 0.019 + seed[i] * 9, py * 0.015) - 0.5;
        const lane =
          wetAt(px + radius, py + radius * 1.3) -
          wetAt(px - radius, py + radius * 1.3);
        vx[i] +=
          ((wander * 1.25 + lane * 0.85) * speed * 0.5 - vx[i]) *
          (1 - Math.exp(-dt * 6));
        x[i] = px + vx[i] * dt;
        const fall = speed * dt;
        y[i] = py + fall;
        soak(x[i], y[i]);
        trail[i] += fall;
        if (
          trail[i] > Math.max(2.4, radius * (0.7 + 1.1 * gap[i])) &&
          radius > 2.3
        ) {
          trail[i] = 0;
          gap[i] = random();
          const bead = Math.min(
            2.7,
            Math.max(0.72, radius * (0.1 + 0.2 * random() ** 2)),
          );
          const stretch = Math.min(1.5, speed / 300) * 1.9;
          const j = add(
            x[i] + (random() - 0.5) * radius * 0.6,
            y[i] - radius * (1.18 + stretch) - bead,
            bead,
          );
          if (j >= 0) {
            fresh[j] = 0;
            r[i] = Math.cbrt(Math.max(0.2, radius ** 3 - bead ** 3));
          }
        }
        if (
          y[i] - radius > height ||
          x[i] + radius < 0 ||
          x[i] - radius > width
        ) {
          r[i] = 0;
          continue;
        }
        gather(i);
      } else if (fresh[i]) gather(i);
      fresh[i] = 0;
    }
    // Compact the pool; order carries no meaning.
    for (let i = count - 1; i >= 0; i--) {
      if (r[i] > 0) continue;
      const last = --count;
      if (i === last) continue;
      x[i] = x[last];
      y[i] = y[last];
      r[i] = r[last];
      vx[i] = vx[last];
      vy[i] = vy[last];
      age[i] = age[last];
      seed[i] = seed[last];
      pin[i] = pin[last];
      wobble[i] = wobble[last];
      trail[i] = trail[last];
      gap[i] = gap[last];
      fresh[i] = fresh[last];
    }
  }

  // Eight floats per drop: centre, radius, tail | seed, pane squash, wobble, opacity.
  function write(out: Float32Array) {
    let n = 0;
    for (let i = 0; i < count; i++) {
      const radius = r[i];
      if (!(radius > 0)) continue;
      const o = n * 8;
      const t = age[i];
      // The splat spreads on contact and recoils to its resting cap.
      const land = 1 + 0.42 * Math.exp(-t * 16) * Math.cos(t * 30);
      out[o] = x[i];
      out[o + 1] = y[i];
      out[o + 2] = radius * land;
      out[o + 3] = Math.min(1.5, vy[i] / 300);
      out[o + 4] = seed[i];
      out[o + 5] = 1;
      out[o + 6] = wobble[i] * Math.sin(t * 34 + seed[i] * 40);
      out[o + 7] = Math.min(1, (radius - 0.5) / 0.7);
      n++;
    }
    return n;
  }

  return {
    add,
    impact,
    step,
    write,
    get count() {
      return count;
    },
    get moving() {
      return moving;
    },
  };
}
