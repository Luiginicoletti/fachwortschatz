import { clamp, createRng, drawTechnicalGrid } from "../canvas-utils";
import { createField, wrap } from "./field";

export type Mode = "advection" | "curl-noise" | "particle-system";
export type Settings = {
  rate: number;
  gravity: number;
  speed: number;
  frequency: number;
  warm: boolean;
  vectors: boolean;
};
type Context = CanvasRenderingContext2D;

function buffer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  return ctx;
}

function fountain(width: number, height: number, settings: Settings) {
  const random = createRng(76);
  const pool = Array.from({ length: 1600 }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    age: 0,
    size: 0,
  }));
  let slot = 0,
    carry = 0,
    active = 0;
  let sourceX = width / 2,
    sourceY = height * 0.86;
  function emit(count: number) {
    for (let i = 0; i < count; i++) {
      const p = pool[slot];
      slot = (slot + 1) % pool.length;
      p.x = sourceX;
      p.y = sourceY;
      p.vx = (random() - 0.5) * width * 0.82;
      p.vy = -(0.58 + random() * 0.62) * height;
      p.life = 0.95 + random() * 1.25;
      p.age = 0;
      p.size = 0.7 + random() ** 3 * 2;
    }
  }

  function step(dt: number) {
    carry += settings.rate * dt;
    emit(Math.floor(carry));
    carry -= Math.floor(carry);
    for (const p of pool) {
      if (p.age >= p.life) continue;
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt + (settings.gravity * dt * dt) / 2;
      p.vy += settings.gravity * dt;
    }
  }

  function draw(ctx: Context) {
    drawTechnicalGrid(ctx, width, height);
    ctx.save();
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
    active = 0;
    for (const p of pool) {
      if (p.age >= p.life) continue;
      active++;
      const age = p.age / p.life;
      ctx.strokeStyle =
        age < 0.23 ? "#ffdf95" : age < 0.55 ? "#ff9941" : "#ed5340";
      ctx.globalAlpha = 1 - age;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      const shutter = Math.min(0.027, p.age);
      ctx.lineTo(p.x - p.vx * shutter, p.y - p.vy * shutter);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "#e2eafa";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sourceX, sourceY, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 90; i++) step(1 / 60);
  return {
    step,
    draw,
    inject(x: number, y: number) {
      sourceX = x;
      sourceY = y;
      emit(38);
    },
    info: (en: boolean) => [
      { label: en ? "Alive" : "Vivas", value: String(active) },
    ],
  };
}

function tracers(width: number, height: number, settings: Settings) {
  const random = createRng(138);
  const rows = 72,
    cols = Math.round((width / height) * rows);
  const { u, v, sample } = createField(cols, rows, settings.frequency);
  const paths = buffer(width, height);
  const dots = Array.from(
    { length: Math.floor((width * height) / 140) },
    () => ({
      x: random() * cols,
      y: random() * rows,
      life: random() * 4,
      marked: false,
    }),
  );
  let slot = 0;
  function inject(x: number, y: number) {
    for (let i = 0; i < 110; i++) {
      const p = dots[slot];
      slot = (slot + 1) % dots.length;
      p.x = (x / width) * cols + (random() - 0.5) * 5;
      p.y = (y / height) * rows + (random() - 0.5) * 5;
      p.life = 3;
      p.marked = true;
    }
  }
  function step(dt: number) {
    dt *= settings.speed;
    paths.globalCompositeOperation = "destination-out";
    paths.fillStyle = "rgba(0,0,0," + (1 - Math.exp(-dt * 3.4)) + ")";
    paths.fillRect(0, 0, width, height);
    paths.globalCompositeOperation = "source-over";
    const ordinary = new Path2D(),
      marked = new Path2D();
    for (const p of dots) {
      p.life -= dt;
      if (p.life <= 0) {
        p.x = random() * cols;
        p.y = random() * rows;
        p.life = 2 + 3 * random();
        p.marked = false;
      }
      // Midpoint integration limits drift across tight turns.
      const mx = p.x + (sample(u, p.x, p.y) * dt) / 2;
      const my = p.y + (sample(v, p.x, p.y) * dt) / 2;
      const path = p.marked ? marked : ordinary;
      path.moveTo((p.x / cols) * width, (p.y / rows) * height);
      p.x += sample(u, mx, my) * dt;
      p.y += sample(v, mx, my) * dt;
      path.lineTo((p.x / cols) * width, (p.y / rows) * height);
      p.x = wrap(p.x, cols);
      p.y = wrap(p.y, rows);
    }
    paths.strokeStyle = "#58c6fb";
    paths.stroke(ordinary);
    paths.strokeStyle = "#ffbf56";
    paths.stroke(marked);
  }
  function draw(ctx: Context) {
    drawTechnicalGrid(ctx, width, height);
    ctx.drawImage(paths.canvas, 0, 0);
    for (const p of dots) {
      ctx.fillStyle = p.marked ? "#ffd280" : "#b1e7ff";
      ctx.fillRect((p.x / cols) * width, (p.y / rows) * height, 1.55, 1.55);
    }
    if (!settings.vectors) return;
    ctx.beginPath();
    for (let x = 22; x < width; x += 44) {
      for (let y = 22; y < height; y += 44) {
        const a = sample(u, (x * cols) / width, (y * rows) / height);
        const b = sample(v, (x * cols) / width, (y * rows) / height);
        const length = Math.hypot(a, b);
        if (length < 1) continue;
        const dx = a / length,
          dy = b / length;
        const size = clamp(length * 0.9, 6, 23);
        const tx = x + (dx * size) / 2,
          ty = y + (dy * size) / 2;
        ctx.moveTo(x - (dx * size) / 2, y - (dy * size) / 2);
        ctx.lineTo(tx, ty);
        ctx.lineTo(tx - dx * 4 + dy * 3, ty - dy * 4 - dx * 3);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - dx * 4 - dy * 3, ty - dy * 4 + dx * 3);
      }
    }
    ctx.strokeStyle = "#ffffffaa";
    ctx.stroke();
  }
  inject(width * 0.42, height * 0.48);
  for (let i = 0; i < 24; i++) step(1 / 30);
  return {
    draw,
    step,
    inject,
    info: (en: boolean) => [
      { label: en ? "Tracers" : "Traçadores", value: String(dots.length) },
    ],
  };
}

function ink(width: number, height: number, settings: Settings) {
  const rows = 128,
    cols = Math.round((width / height) * rows);
  const { u, v, sample } = createField(cols, rows, 1.65);
  const image = buffer(cols, rows);
  const pixels = image.createImageData(cols, rows);
  let blue = new Float32Array(u.length),
    gold = new Float32Array(u.length);
  let nextBlue = new Float32Array(u.length),
    nextGold = new Float32Array(u.length);

  function dab(x: number, y: number, warm: boolean, radius: number) {
    const dye = warm ? gold : blue;
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const index =
          wrap(Math.round(y) + j, rows) * cols + wrap(Math.round(x) + i, cols);
        const density = Math.max(0, 1 - (i * i + j * j) / (radius * radius));
        dye[index] = Math.max(dye[index], density * density);
      }
    }
  }

  function step(dt: number) {
    // Trace each destination back through the velocity field. Read only the old dye.
    dt *= settings.speed;
    for (let i = 0; i < u.length; i++) {
      const x = i % cols,
        y = Math.floor(i / cols);
      const mx = x - (u[i] * dt) / 2,
        my = y - (v[i] * dt) / 2;
      const ox = x - sample(u, mx, my) * dt,
        oy = y - sample(v, mx, my) * dt;
      nextBlue[i] = sample(blue, ox, oy);
      nextGold[i] = sample(gold, ox, oy);
    }
    [blue, nextBlue] = [nextBlue, blue];
    [gold, nextGold] = [nextGold, gold];
  }

  function draw(ctx: Context) {
    for (let i = 0; i < blue.length; i++) {
      const a = Math.sqrt(blue[i]),
        b = Math.sqrt(gold[i]);
      pixels.data[4 * i] = 8 + 46 * a + 255 * b;
      pixels.data[4 * i + 1] = 14 + 184 * a + 145 * b;
      pixels.data[4 * i + 2] = 25 + 232 * a + 45 * b;
      pixels.data[4 * i + 3] = 255;
    }
    image.putImageData(pixels, 0, 0);
    ctx.drawImage(image.canvas, 0, 0, width, height);
  }
  for (let i = 0; i < cols; i += 4) {
    dab(i, rows * 0.35 + 12 * Math.sin(i / 26), false, 13);
    dab(i, rows * 0.65 + 10 * Math.cos(i / 32), true, 11);
  }
  for (let i = 0; i < 25; i++) step(1 / 30);
  return {
    draw,
    step,
    inject: (x: number, y: number) =>
      dab((x * cols) / width, (y * rows) / height, settings.warm, 15),
    info: (en: boolean) => [
      { label: en ? "Grid" : "Grade", value: cols + " × " + rows },
    ],
  };
}

export const simulations = {
  "particle-system": fountain,
  "curl-noise": tracers,
  advection: ink,
};
