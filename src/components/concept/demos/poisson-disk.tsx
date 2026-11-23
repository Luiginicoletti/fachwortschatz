"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  drawTechnicalGrid,
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSlider, DemoToggle } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

interface SamplePoint {
  x: number;
  y: number;
  parentX: number | null;
  parentY: number | null;
}

interface BridsonState {
  radius: number;
  cellSize: number;
  cols: number;
  rows: number;
  grid: Int32Array;
  points: SamplePoint[];
  active: number[];
  seedX: number;
  seedY: number;
  done: boolean;
}

const MAX_CANDIDATES_K = 30;
const PADDING = 18;

function createBridsonState(
  width: number,
  height: number,
  radius: number,
  seedX: number,
  seedY: number,
): BridsonState {
  const cellSize = radius / Math.SQRT2;
  const cols = Math.max(1, Math.ceil(width / cellSize));
  const rows = Math.max(1, Math.ceil(height / cellSize));
  const grid = new Int32Array(cols * rows).fill(-1);

  const sx = Math.min(Math.max(seedX, PADDING), Math.max(PADDING, width - PADDING));
  const sy = Math.min(Math.max(seedY, PADDING), Math.max(PADDING, height - PADDING));

  const gx = Math.min(cols - 1, Math.max(0, Math.floor(sx / cellSize)));
  const gy = Math.min(rows - 1, Math.max(0, Math.floor(sy / cellSize)));
  grid[gy * cols + gx] = 0;

  return {
    radius,
    cellSize,
    cols,
    rows,
    grid,
    points: [{ x: sx, y: sy, parentX: null, parentY: null }],
    active: [0],
    seedX: sx,
    seedY: sy,
    done: false,
  };
}

/**
 * Executa um passo real do algoritmo de Bridson (2007).
 * Retorna true se inseriu uma nova amostra.
 */
function stepBridson(state: BridsonState, width: number, height: number): boolean {
  if (state.active.length === 0) {
    state.done = true;
    return false;
  }

  const activeIdx = Math.floor(Math.random() * state.active.length);
  const pointIdx = state.active[activeIdx];
  const origin = state.points[pointIdx];
  const r = state.radius;
  const rSq = r * r;

  for (let attempt = 0; attempt < MAX_CANDIDATES_K; attempt++) {
    const angle = Math.random() * Math.PI * 2;
    // Distribuição uniforme em área no anel [r, 2r]: sqrt(u * 3 + 1) * r
    const dist = Math.sqrt(Math.random() * 3 + 1) * r;
    const cx = origin.x + Math.cos(angle) * dist;
    const cy = origin.y + Math.sin(angle) * dist;

    if (
      cx < PADDING ||
      cx > width - PADDING ||
      cy < PADDING ||
      cy > height - PADDING
    ) {
      continue;
    }

    const gx = Math.floor(cx / state.cellSize);
    const gy = Math.floor(cy / state.cellSize);

    let valid = true;
    const minX = Math.max(0, gx - 2);
    const maxX = Math.min(state.cols - 1, gx + 2);
    const minY = Math.max(0, gy - 2);
    const maxY = Math.min(state.rows - 1, gy + 2);

    for (let ny = minY; ny <= maxY && valid; ny++) {
      for (let nx = minX; nx <= maxX; nx++) {
        const neighborIdx = state.grid[ny * state.cols + nx];
        if (neighborIdx !== -1) {
          const nb = state.points[neighborIdx];
          const dx = nb.x - cx;
          const dy = nb.y - cy;
          if (dx * dx + dy * dy < rSq) {
            valid = false;
            break;
          }
        }
      }
    }

    if (valid) {
      const newIndex = state.points.length;
      state.points.push({ x: cx, y: cy, parentX: origin.x, parentY: origin.y });
      state.grid[gy * state.cols + gx] = newIndex;
      state.active.push(newIndex);
      return true;
    }
  }

  // Nenhum candidato válido em k tentativas -> remove da fronteira ativa
  state.active[activeIdx] = state.active[state.active.length - 1];
  state.active.pop();
  if (state.active.length === 0) {
    state.done = true;
  }
  return false;
}

export function PoissonDiskDemo({
  isPlaying,
  resetSignal,
  reducedMotion,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [radius, setRadius] = useState(26);
  const [showDisks, setShowDisks] = useState(true);

  const stateRef = useRef<BridsonState | null>(null);
  const lastTelemetryRef = useRef(0);

  const emitTelemetry = useCallback(
    (s: BridsonState, force = false) => {
      if (!onTelemetry) return;
      const now = performance.now();
      if (!force && now - lastTelemetryRef.current < 120) return;
      lastTelemetryRef.current = now;
      onTelemetry([
        { label: "amostras", value: String(s.points.length) },
        { label: "ativos", value: String(s.active.length) },
        { label: "r", value: `${s.radius}px` },
      ]);
    },
    [onTelemetry],
  );

  const renderCanvas = useCallback(
    (s: BridsonState) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDPICanvas(canvas, size);
      if (!ctx) return;

      drawTechnicalGrid(ctx, size.width, size.height, {
        step: Math.max(20, Math.round(s.cellSize)),
        majorEvery: 4,
      });

      const activeSet = new Set(s.active);

      // Conexões discretas de árvore de amostragem (origem -> amostra)
      ctx.save();
      ctx.strokeStyle = "rgba(156, 163, 178, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < s.points.length; i++) {
        const pt = s.points[i];
        if (pt.parentX !== null && pt.parentY !== null) {
          ctx.moveTo(pt.parentX, pt.parentY);
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();

      // Discos de empacotamento (r/2 — tangentes sem sobreposição) e zonas de exclusão (r nos ativos)
      if (showDisks) {
        ctx.strokeStyle = "rgba(56, 185, 126, 0.24)";
        ctx.lineWidth = 1;
        for (let i = 0; i < s.points.length; i++) {
          const pt = s.points[i];
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, s.radius * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Anel de exclusão r nos pontos da fronteira ativa
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(107, 164, 255, 0.34)";
        for (let i = 0; i < s.active.length; i++) {
          const pt = s.points[s.active[i]];
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, s.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // Pontos aceitos vs fronteira ativa
      for (let i = 0; i < s.points.length; i++) {
        const pt = s.points[i];
        const isActive = activeSet.has(i);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, i === 0 ? 3.5 : isActive ? 3 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle =
          i === 0
            ? DEMO_PALETTE.accentAmber
            : isActive
              ? DEMO_PALETTE.accentBlue
              : DEMO_PALETTE.inkPrimary;
        ctx.fill();
      }

      // Mira técnica no seed inicial
      ctx.strokeStyle = DEMO_PALETTE.accentAmber;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(s.seedX, s.seedY, 7, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    },
    [showDisks, size],
  );

  const initSimulation = useCallback(
    (seedX?: number, seedY?: number, prefill = false) => {
      const sx = seedX ?? size.width * 0.5;
      const sy = seedY ?? size.height * 0.5;
      const next = createBridsonState(size.width, size.height, radius, sx, sy);
      if (prefill) {
        let guard = 0;
        while (!next.done && guard < 4000) {
          stepBridson(next, size.width, size.height);
          guard++;
        }
      }
      stateRef.current = next;
      renderCanvas(next);
      emitTelemetry(next, true);
    },
    [emitTelemetry, radius, renderCanvas, size.height, size.width],
  );

  // Reinicializa quando muda tamanho, raio ou resetSignal
  useEffect(() => {
    initSimulation(undefined, undefined, reducedMotion || !isPlaying);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, radius, resetSignal]);

  // Re-renderiza imediatamente ao alternar showDisks
  useEffect(() => {
    if (stateRef.current) {
      renderCanvas(stateRef.current);
    }
  }, [showDisks, renderCanvas]);

  // Loop de crescimento progressivo Bridson
  useEffect(() => {
    if (!isPlaying) return;

    // Se já terminou (ex: pré-preenchido em modo pausado e usuário clicou Play), reinicia do seed atual
    if (stateRef.current?.done) {
      const prev = stateRef.current;
      stateRef.current = createBridsonState(
        size.width,
        size.height,
        radius,
        prev.seedX,
        prev.seedY,
      );
    }

    let rafId = 0;
    const tick = () => {
      const s = stateRef.current;
      if (s && !s.done) {
        // 3 passos por frame para ritmo legível e orgânico
        for (let k = 0; k < 3 && !s.done; k++) {
          stepBridson(s, size.width, size.height);
        }
        renderCanvas(s);
        emitTelemetry(s, s.done);
      }
      if (s && !s.done) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [emitTelemetry, isPlaying, radius, renderCanvas, size.height, size.width]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    initSimulation(pt.x, pt.y, !isPlaying);
  };

  return (
    <div className="flex flex-col">
      <div
        ref={containerRef}
        className="relative h-[300px] sm:h-[340px] w-full bg-[#090A0D] overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          role="img"
          aria-label="Simulação interativa de Bridson Poisson Disk Sampling. Clique para escolher um novo ponto semente."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="poisson-radius"
          label="Raio r"
          min={16}
          max={46}
          step={1}
          value={radius}
          displayValue={`${radius}px`}
          onChange={setRadius}
        />
        <DemoToggle
          label="Discos de exclusão"
          pressed={showDisks}
          onPressedChange={setShowDisks}
        />
      </DemoControlBar>
    </div>
  );
}
