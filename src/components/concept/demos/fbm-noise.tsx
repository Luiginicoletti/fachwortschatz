"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createRng,
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSegmented, DemoSlider } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

const GRADIENTS_2D: readonly [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [Math.SQRT1_2, Math.SQRT1_2],
  [-Math.SQRT1_2, Math.SQRT1_2],
  [Math.SQRT1_2, -Math.SQRT1_2],
  [-Math.SQRT1_2, -Math.SQRT1_2],
];

function buildPermutation(seed: number): Uint8Array {
  const rng = createRng(seed);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  return perm;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function perlin2D(x: number, y: number, perm: Uint8Array): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);

  const u = fade(xf);
  const v = fade(yf);

  const aa = perm[perm[xi] + yi] & 7;
  const ab = perm[perm[xi] + yi + 1] & 7;
  const ba = perm[perm[xi + 1] + yi] & 7;
  const bb = perm[perm[xi + 1] + yi + 1] & 7;

  const gaa = GRADIENTS_2D[aa];
  const gab = GRADIENTS_2D[ab];
  const gba = GRADIENTS_2D[ba];
  const gbb = GRADIENTS_2D[bb];

  const x1 = lerp(
    gaa[0] * xf + gaa[1] * yf,
    gba[0] * (xf - 1) + gba[1] * yf,
    u,
  );
  const x2 = lerp(
    gab[0] * xf + gab[1] * (yf - 1),
    gbb[0] * (xf - 1) + gbb[1] * (yf - 1),
    u,
  );

  return lerp(x1, x2, v);
}

function sampleFbm(
  x: number,
  y: number,
  octaves: number,
  persistence: number,
  lacunarity: number,
  perm: Uint8Array,
): number {
  let amplitude = 1;
  let frequency = 1;
  let sum = 0;
  let maxAmp = 0;

  for (let o = 0; o < octaves; o++) {
    sum += perlin2D(x * frequency, y * frequency, perm) * amplitude;
    maxAmp += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  // Normaliza aproximadamente para [0, 1]
  return Math.min(1, Math.max(0, (sum / maxAmp) * 0.65 + 0.5));
}

const LEVELS = [0.22, 0.30, 0.38, 0.46, 0.54, 0.62, 0.70, 0.78];

export function FbmNoiseDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [octaves, setOctaves] = useState(4);
  const [persistence, setPersistence] = useState(0.5);
  const [lacunarityStr, setLacunarityStr] = useState<"1.8" | "2.0" | "2.4">("2.0");

  const offsetRef = useRef({ x: 0, y: 0 });
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastTelemetryRef = useRef(0);

  const perm = useMemo(() => buildPermutation(4219 + resetSignal * 173), [resetSignal]);
  const lacunarity = Number(lacunarityStr);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDPICanvas(canvas, size);
    if (!ctx) return;

    const gridCols = Math.max(54, Math.min(96, Math.floor(size.width / 7)));
    const gridRows = Math.max(30, Math.min(54, Math.floor(size.height / 7)));
    const cellW = size.width / (gridCols - 1);
    const cellH = size.height / (gridRows - 1);

    const field = new Float32Array(gridCols * gridRows);
    const scale = 0.042;
    const ox = offsetRef.current.x;
    const oy = offsetRef.current.y;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement("canvas");
    }
    const off = offscreenRef.current;
    if (off.width !== gridCols || off.height !== gridRows) {
      off.width = gridCols;
      off.height = gridRows;
    }
    const offCtx = off.getContext("2d");
    if (!offCtx) return;

    const img = offCtx.createImageData(gridCols, gridRows);
    const data = img.data;

    for (let gy = 0; gy < gridRows; gy++) {
      for (let gx = 0; gx < gridCols; gx++) {
        const h = sampleFbm(
          gx * scale + ox,
          gy * scale + oy,
          octaves,
          persistence,
          lacunarity,
          perm,
        );
        const idx = gy * gridCols + gx;
        field[idx] = h;

        // Mapa de elevação grafite escuro (#090A0D -> #1F2633) sem saturação artificial
        const pIdx = idx * 4;
        data[pIdx] = Math.round(9 + h * 26);
        data[pIdx + 1] = Math.round(10 + h * 31);
        data[pIdx + 2] = Math.round(13 + h * 42);
        data[pIdx + 3] = 255;
      }
    }

    offCtx.putImageData(img, 0, 0);

    // Fundo topográfico suavizado
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, size.width, size.height);

    // Grid técnico sutil sobre o mapa
    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 36; x < size.width; x += 36) {
      const px = Math.floor(x) + 0.5;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, size.height);
    }
    for (let y = 36; y < size.height; y += 36) {
      const py = Math.floor(y) + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(size.width, py);
    }
    ctx.stroke();

    // Curvas de nível (Marching Squares real em alta resolução vetorial)
    for (let li = 0; li < LEVELS.length; li++) {
      const iso = LEVELS[li];
      const isMajor = li === 3 || li === 5;
      const isPeak = li >= 6;

      ctx.beginPath();
      ctx.lineWidth = isMajor ? 1.35 : 1;
      ctx.strokeStyle = isPeak
        ? "rgba(56, 185, 126, 0.58)"
        : isMajor
          ? "rgba(107, 164, 255, 0.62)"
          : "rgba(241, 243, 247, 0.16)";

      for (let gy = 0; gy < gridRows - 1; gy++) {
        for (let gx = 0; gx < gridCols - 1; gx++) {
          const tl = field[gy * gridCols + gx];
          const tr = field[gy * gridCols + gx + 1];
          const br = field[(gy + 1) * gridCols + gx + 1];
          const bl = field[(gy + 1) * gridCols + gx];

          let mask = 0;
          if (tl >= iso) mask |= 8;
          if (tr >= iso) mask |= 4;
          if (br >= iso) mask |= 2;
          if (bl >= iso) mask |= 1;

          if (mask === 0 || mask === 15) continue;

          const x0 = gx * cellW;
          const y0 = gy * cellH;
          const interp = (a: number, b: number) =>
            Math.abs(b - a) < 1e-6 ? 0.5 : (iso - a) / (b - a);

          const topX = x0 + interp(tl, tr) * cellW;
          const rightY = y0 + interp(tr, br) * cellH;
          const bottomX = x0 + interp(bl, br) * cellW;
          const leftY = y0 + interp(tl, bl) * cellH;

          const seg = (ax: number, ay: number, bx: number, by: number) => {
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
          };

          switch (mask) {
            case 1:
            case 14:
              seg(x0, leftY, bottomX, y0 + cellH);
              break;
            case 2:
            case 13:
              seg(bottomX, y0 + cellH, x0 + cellW, rightY);
              break;
            case 3:
            case 12:
              seg(x0, leftY, x0 + cellW, rightY);
              break;
            case 4:
            case 11:
              seg(topX, y0, x0 + cellW, rightY);
              break;
            case 5:
              seg(x0, leftY, topX, y0);
              seg(bottomX, y0 + cellH, x0 + cellW, rightY);
              break;
            case 6:
            case 9:
              seg(topX, y0, bottomX, y0 + cellH);
              break;
            case 7:
            case 8:
              seg(x0, leftY, topX, y0);
              break;
            case 10:
              seg(x0, leftY, bottomX, y0 + cellH);
              seg(topX, y0, x0 + cellW, rightY);
              break;
          }
        }
      }
      ctx.stroke();
    }

    // Sonda de elevação sob o cursor
    let probeH: number | null = null;
    if (pointerRef.current) {
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const gx = (px / size.width) * (gridCols - 1);
      const gy = (py / size.height) * (gridRows - 1);
      probeH = sampleFbm(
        gx * scale + ox,
        gy * scale + oy,
        octaves,
        persistence,
        lacunarity,
        perm,
      );

      ctx.strokeStyle = "rgba(241, 243, 247, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 8, py);
      ctx.lineTo(px + 8, py);
      ctx.moveTo(px, py - 8);
      ctx.lineTo(px, py + 8);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = DEMO_PALETTE.accentAmber;
      ctx.fill();

      ctx.font = "11px var(--font-jetbrains-mono), monospace";
      ctx.fillStyle = DEMO_PALETTE.inkPrimary;
      const label = `h=${probeH.toFixed(2)}`;
      const lx = px + 10 > size.width - 58 ? px - 58 : px + 10;
      const ly = py - 8 < 16 ? py + 16 : py - 8;
      ctx.fillText(label, lx, ly);
    }

    ctx.restore();

    if (onTelemetry) {
      const now = performance.now();
      if (now - lastTelemetryRef.current > 120) {
        lastTelemetryRef.current = now;
        onTelemetry([
          { label: "oitavas", value: String(octaves) },
          { label: "pers", value: persistence.toFixed(2) },
          { label: "lac", value: lacunarity.toFixed(1) },
          ...(probeH !== null ? [{ label: "h", value: probeH.toFixed(2) }] : []),
        ]);
      }
    }
  }, [lacunarity, octaves, onTelemetry, perm, persistence, size]);

  useEffect(() => {
    offsetRef.current = { x: 0, y: 0 };
    renderFrame();
  }, [resetSignal, renderFrame]);

  useEffect(() => {
    renderFrame();
  }, [octaves, persistence, lacunarity, renderFrame]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      offsetRef.current.x += dt * 0.22;
      offsetRef.current.y += dt * 0.09;
      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, renderFrame]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    pointerRef.current = getCanvasPoint(e, canvas);
    if (!isPlaying) renderFrame();
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
    if (!isPlaying) renderFrame();
  };

  return (
    <div className="flex flex-col">
      <div
        ref={containerRef}
        className="relative h-[300px] sm:h-[340px] w-full bg-[#090A0D] overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label="Mapa topográfico gerado por ruído Perlin 2D e Fractal Brownian Motion com curvas de nível."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="fbm-octaves"
          label="Oitavas"
          min={1}
          max={6}
          step={1}
          value={octaves}
          displayValue={String(octaves)}
          onChange={setOctaves}
        />
        <DemoSlider
          id="fbm-persistence"
          label="Persistência"
          min={0.25}
          max={0.75}
          step={0.05}
          value={persistence}
          displayValue={persistence.toFixed(2)}
          onChange={setPersistence}
        />
        <DemoSegmented
          label="Lacunaridade"
          value={lacunarityStr}
          options={[
            { value: "1.8", label: "1.8" },
            { value: "2.0", label: "2.0" },
            { value: "2.4", label: "2.4" },
          ]}
          onChange={setLacunarityStr}
        />
      </DemoControlBar>
    </div>
  );
}
