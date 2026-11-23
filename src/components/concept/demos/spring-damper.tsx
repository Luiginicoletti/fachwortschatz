"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clamp,
  drawTechnicalGrid,
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSlider } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

interface SpringState {
  x: number; // deslocamento normalizado (-1 .. 1)
  v: number; // velocidade
  history: number[];
  dragging: boolean;
}

const HISTORY_LEN = 220;
const MASS = 1.0;

function rk4Step(x: number, v: number, k: number, c: number, dt: number): [number, number] {
  const accel = (pos: number, vel: number) => (-k * pos - c * vel) / MASS;

  const k1x = v;
  const k1v = accel(x, v);

  const k2x = v + 0.5 * dt * k1v;
  const k2v = accel(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v);

  const k3x = v + 0.5 * dt * k2v;
  const k3v = accel(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v);

  const k4x = v + dt * k3v;
  const k4v = accel(x + dt * k3x, v + dt * k3v);

  return [
    x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
    v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
  ];
}

function createPrebakedState(k: number, c: number, prefillCurve: boolean): SpringState {
  const history: number[] = [];
  if (prefillCurve) {
    let x = 0.82;
    let v = 0;
    for (let i = 0; i < HISTORY_LEN; i++) {
      history.push(x);
      for (let s = 0; s < 4; s++) {
        [x, v] = rk4Step(x, v, k, c, 1 / 240);
      }
    }
    return { x, v, history, dragging: false };
  }

  for (let i = 0; i < HISTORY_LEN; i++) history.push(0);
  history[HISTORY_LEN - 1] = 0.82;
  return { x: 0.82, v: 0, history, dragging: false };
}

export function SpringDamperDemo({
  isPlaying,
  resetSignal,
  reducedMotion,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [stiffness, setStiffness] = useState(110);
  const [damping, setDamping] = useState(5.5);

  const stateRef = useRef<SpringState>(createPrebakedState(110, 5.5, true));
  const lastTelemetryRef = useRef(0);

  const emitTelemetry = useCallback(
    (s: SpringState, k: number, c: number, force = false) => {
      if (!onTelemetry) return;
      const now = performance.now();
      if (!force && now - lastTelemetryRef.current < 100) return;
      lastTelemetryRef.current = now;
      const zeta = c / (2 * Math.sqrt(k * MASS));
      const regime =
        Math.abs(zeta - 1) < 0.06
          ? "crítico"
          : zeta < 1
            ? "subamortecido"
            : "superamortecido";
      onTelemetry([
        { label: "ζ", value: `${zeta.toFixed(2)} (${regime})` },
        { label: "x", value: `${s.x >= 0 ? "+" : ""}${s.x.toFixed(2)}` },
      ]);
    },
    [onTelemetry],
  );

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDPICanvas(canvas, size);
    if (!ctx) return;

    drawTechnicalGrid(ctx, size.width, size.height, {
      step: 28,
      majorEvery: 4,
      bgColor: DEMO_PALETTE.bgCanvas,
    });

    const s = stateRef.current;
    const splitX = Math.round(size.width * 0.36);
    const eqY = size.height * 0.52;
    const maxAmpPx = Math.min(size.height * 0.32, 96);
    const massY = eqY + s.x * maxAmpPx;

    ctx.save();

    // Divisor vertical hairline entre esquemático e osciloscópio
    ctx.strokeStyle = DEMO_PALETTE.borderSubtle;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX + 0.5, 0);
    ctx.lineTo(splitX + 0.5, size.height);
    ctx.stroke();

    // === LADO ESQUERDO: ESQUEMÁTICO FÍSICO ===
    const anchorY = 30;
    const centerX = splitX * 0.5;
    const springX = centerX - 18;
    const damperX = centerX + 18;
    const massW = 68;
    const massH = 30;
    const massTop = massY - massH * 0.5;

    // Suporte fixo superior com hachuras
    ctx.strokeStyle = DEMO_PALETTE.inkSecondary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 38, anchorY);
    ctx.lineTo(centerX + 38, anchorY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(156, 163, 178, 0.38)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let hx = centerX - 34; hx <= centerX + 34; hx += 8) {
      ctx.moveTo(hx, anchorY);
      ctx.lineTo(hx + 5, anchorY - 7);
    }
    ctx.stroke();

    // Linha tracejada de equilíbrio x = 0
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "rgba(116, 124, 140, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, eqY);
    ctx.lineTo(splitX - 12, eqY);
    ctx.stroke();
    ctx.restore();

    // Mola (coil helicoidal precisa)
    const coils = 9;
    const springStart = anchorY + 10;
    const springEnd = Math.max(springStart + 24, massTop - 8);
    const coilStep = (springEnd - springStart) / coils;

    ctx.strokeStyle = DEMO_PALETTE.accentBlue;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(springX, anchorY);
    ctx.lineTo(springX, springStart);
    for (let i = 0; i < coils; i++) {
      const y1 = springStart + (i + 0.25) * coilStep;
      const y2 = springStart + (i + 0.75) * coilStep;
      ctx.lineTo(springX - 8, y1);
      ctx.lineTo(springX + 8, y2);
    }
    ctx.lineTo(springX, springEnd);
    ctx.lineTo(springX, massTop);
    ctx.stroke();

    // Amortecedor viscoso (dashpot)
    const cylTop = anchorY + 26;
    const cylBottom = eqY - 12;
    ctx.strokeStyle = DEMO_PALETTE.inkSecondary;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    // haste superior
    ctx.moveTo(damperX, anchorY);
    ctx.lineTo(damperX, cylTop);
    // cilindro
    ctx.moveTo(damperX - 8, cylTop);
    ctx.lineTo(damperX + 8, cylTop);
    ctx.moveTo(damperX - 8, cylTop);
    ctx.lineTo(damperX - 8, cylBottom);
    ctx.moveTo(damperX + 8, cylTop);
    ctx.lineTo(damperX + 8, cylBottom);
    // pistão conectado à massa
    const pistonY = clamp(massTop - 38, cylTop + 6, cylBottom - 4);
    ctx.moveTo(damperX - 5, pistonY);
    ctx.lineTo(damperX + 5, pistonY);
    ctx.moveTo(damperX, pistonY);
    ctx.lineTo(damperX, massTop);
    ctx.stroke();

    // Bloco da massa m
    ctx.fillStyle = s.dragging ? DEMO_PALETTE.surface3 : DEMO_PALETTE.surface2;
    ctx.strokeStyle = s.dragging ? DEMO_PALETTE.accentBlue : DEMO_PALETTE.inkPrimary;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(centerX - massW * 0.5, massTop, massW, massH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.font = "11px var(--font-jetbrains-mono), monospace";
    ctx.fillStyle = DEMO_PALETTE.inkPrimary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("m = 1.0", centerX, massY);

    // === LADO DIREITO: GRÁFICO x(t) ===
    const plotLeft = splitX + 22;
    const plotRight = size.width - 18;
    const plotW = Math.max(60, plotRight - plotLeft);

    // Eixo horizontal x = 0
    ctx.strokeStyle = "rgba(156, 163, 178, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotLeft, eqY);
    ctx.lineTo(plotRight, eqY);
    ctx.stroke();

    // Rótulos de eixo
    ctx.font = "10px var(--font-jetbrains-mono), monospace";
    ctx.fillStyle = DEMO_PALETTE.inkMuted;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("x(t)", plotLeft, 14);
    ctx.textAlign = "right";
    ctx.fillText("t →", plotRight, eqY + 6);

    // Curva de deslocamento
    ctx.strokeStyle = DEMO_PALETTE.accentBlue;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const len = s.history.length;
    for (let i = 0; i < len; i++) {
      const px = plotLeft + (i / (len - 1)) * plotW;
      const py = eqY + s.history[i] * maxAmpPx;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Ponto atual na extremidade direita do osciloscópio
    const latestY = eqY + s.history[len - 1] * maxAmpPx;
    ctx.beginPath();
    ctx.arc(plotRight, latestY, 3, 0, Math.PI * 2);
    ctx.fillStyle = DEMO_PALETTE.accentGreen;
    ctx.fill();

    ctx.restore();
    emitTelemetry(s, stiffness, damping);
  }, [damping, emitTelemetry, size, stiffness]);

  useEffect(() => {
    stateRef.current = createPrebakedState(
      stiffness,
      damping,
      reducedMotion || !isPlaying,
    );
    renderFrame();
    emitTelemetry(stateRef.current, stiffness, damping, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  useEffect(() => {
    renderFrame();
    emitTelemetry(stateRef.current, stiffness, damping, true);
  }, [stiffness, damping, size, renderFrame, emitTelemetry]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (!s.dragging) {
        const substeps = 6;
        const subDt = dt / substeps;
        for (let i = 0; i < substeps; i++) {
          [s.x, s.v] = rk4Step(s.x, s.v, stiffness, damping, subDt);
        }
        s.x = clamp(s.x, -1.35, 1.35);
      }

      s.history.shift();
      s.history.push(s.x);

      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [damping, isPlaying, renderFrame, stiffness]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    const splitX = size.width * 0.36;
    const eqY = size.height * 0.52;
    const maxAmpPx = Math.min(size.height * 0.32, 96);

    if (pt.x <= splitX) {
      stateRef.current.dragging = true;
      stateRef.current.x = clamp((pt.y - eqY) / maxAmpPx, -1.1, 1.1);
      stateRef.current.v = 0;
      canvas.setPointerCapture(e.pointerId);
      renderFrame();
    } else {
      // Impulso imediato ao clicar na área do osciloscópio
      const impulseDir = pt.y >= eqY ? 1 : -1;
      stateRef.current.v += impulseDir * 9.5;
      if (!isPlaying) {
        stateRef.current = createPrebakedState(stiffness, damping, true);
      }
      renderFrame();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !stateRef.current.dragging) return;
    const pt = getCanvasPoint(e, canvas);
    const eqY = size.height * 0.52;
    const maxAmpPx = Math.min(size.height * 0.32, 96);
    stateRef.current.x = clamp((pt.y - eqY) / maxAmpPx, -1.1, 1.1);
    stateRef.current.v = 0;
    if (!isPlaying) {
      stateRef.current.history.shift();
      stateRef.current.history.push(stateRef.current.x);
      renderFrame();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && stateRef.current.dragging && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    stateRef.current.dragging = false;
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
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="img"
          aria-label="Simulação física de mola-amortecedor com gráfico de deslocamento em tempo real."
          className="block h-full w-full cursor-ns-resize touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="spring-k"
          label="Rigidez k"
          min={20}
          max={240}
          step={5}
          value={stiffness}
          displayValue={`${stiffness} N/m`}
          onChange={setStiffness}
        />
        <DemoSlider
          id="spring-c"
          label="Amortec. c"
          min={0.5}
          max={36}
          step={0.5}
          value={damping}
          displayValue={damping.toFixed(1)}
          onChange={setDamping}
        />
      </DemoControlBar>
    </div>
  );
}
