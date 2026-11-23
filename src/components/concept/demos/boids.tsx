"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createRng,
  drawTechnicalGrid,
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSegmented, DemoSlider } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const BOID_COUNT = 64;
const MAX_SPEED = 148;
const MIN_SPEED = 56;
const MAX_FORCE = 260;

function createBoids(width: number, height: number, seed: number): Boid[] {
  const rng = createRng(seed);
  const margin = 32;
  const boids: Boid[] = [];
  for (let i = 0; i < BOID_COUNT; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 80 + rng() * 55;
    boids.push({
      x: margin + rng() * Math.max(40, width - margin * 2),
      y: margin + rng() * Math.max(40, height - margin * 2),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }
  return boids;
}

function limitVec(x: number, y: number, max: number): [number, number] {
  const magSq = x * x + y * y;
  if (magSq > max * max && magSq > 1e-9) {
    const scale = max / Math.sqrt(magSq);
    return [x * scale, y * scale];
  }
  return [x, y];
}

export function BoidsDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [perceptionRadius, setPerceptionRadius] = useState(56);
  const [cursorMode, setCursorMode] = useState<"obstacle" | "attractor">("obstacle");

  const boidsRef = useRef<Boid[]>([]);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastTelemetryRef = useRef(0);

  const renderFrame = useCallback(
    (neighborCount: number, avgSpeed: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDPICanvas(canvas, size);
      if (!ctx) return;

      drawTechnicalGrid(ctx, size.width, size.height, {
        step: 32,
        majorEvery: 4,
        bgColor: DEMO_PALETTE.bgCanvas,
      });

      const boids = boidsRef.current;
      const r = perceptionRadius;
      const rSq = r * r;

      ctx.save();

      // Campo do cursor (obstáculo ou atrator)
      const ptr = pointerRef.current;
      if (ptr) {
        const fieldRadius = Math.max(44, r * 1.15);
        const isObstacle = cursorMode === "obstacle";
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isObstacle
          ? "rgba(224, 108, 117, 0.55)"
          : "rgba(56, 185, 126, 0.55)";
        ctx.fillStyle = isObstacle
          ? "rgba(224, 108, 117, 0.06)"
          : "rgba(56, 185, 126, 0.06)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, fieldRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isObstacle ? DEMO_PALETTE.accentRed : DEMO_PALETTE.accentGreen;
        ctx.fill();
      }

      // Agente focal #0: raio de percepção e links de vizinhança
      if (boids.length > 0) {
        const lead = boids[0];
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(107, 164, 255, 0.34)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(lead.x, lead.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Raio de separação interno
        ctx.strokeStyle = "rgba(226, 168, 59, 0.28)";
        ctx.beginPath();
        ctx.arc(lead.x, lead.y, r * 0.42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = "rgba(107, 164, 255, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 1; i < boids.length; i++) {
          const b = boids[i];
          const dx = b.x - lead.x;
          const dy = b.y - lead.y;
          if (dx * dx + dy * dy <= rSq) {
            ctx.moveTo(lead.x, lead.y);
            ctx.lineTo(b.x, b.y);
          }
        }
        ctx.stroke();
      }

      // Desenha todos os boids como setas geométricas minimalistas
      for (let i = 0; i < boids.length; i++) {
        const b = boids[i];
        const angle = Math.atan2(b.vy, b.vx);
        const isLead = i === 0;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.moveTo(6.5, 0);
        ctx.lineTo(-4.5, -3.2);
        ctx.lineTo(-2.5, 0);
        ctx.lineTo(-4.5, 3.2);
        ctx.closePath();

        ctx.fillStyle = isLead ? DEMO_PALETTE.accentBlue : "rgba(241, 243, 247, 0.88)";
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      if (onTelemetry) {
        const now = performance.now();
        if (now - lastTelemetryRef.current > 150) {
          lastTelemetryRef.current = now;
          onTelemetry([
            { label: "agentes", value: String(boids.length) },
            { label: "vizinhos(#0)", value: String(neighborCount) },
            { label: "vel", value: `${Math.round(avgSpeed)}px/s` },
          ]);
        }
      }
    },
    [cursorMode, onTelemetry, perceptionRadius, size],
  );

  useEffect(() => {
    boidsRef.current = createBoids(
      size.width,
      size.height,
      8831 + resetSignal * 419,
    );
    renderFrame(0, 105);
  }, [resetSignal, size.width, size.height, renderFrame]);

  useEffect(() => {
    if (!isPlaying) {
      renderFrame(0, 105);
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;

      const boids = boidsRef.current;
      const r = perceptionRadius;
      const rSq = r * r;
      const sepR = r * 0.44;
      const sepRSq = sepR * sepR;
      const ptr = pointerRef.current;
      const ptrRadius = Math.max(48, r * 1.35);

      const axArr = new Float32Array(boids.length);
      const ayArr = new Float32Array(boids.length);
      let leadNeighbors = 0;

      for (let i = 0; i < boids.length; i++) {
        const bi = boids[i];
        let sepX = 0;
        let sepY = 0;
        let sepCount = 0;

        let aliX = 0;
        let aliY = 0;
        let cohX = 0;
        let cohY = 0;
        let neighbors = 0;

        for (let j = 0; j < boids.length; j++) {
          if (i === j) continue;
          const bj = boids[j];
          const dx = bj.x - bi.x;
          const dy = bj.y - bi.y;
          const dSq = dx * dx + dy * dy;

          if (dSq > 1e-6 && dSq < rSq) {
            neighbors++;
            aliX += bj.vx;
            aliY += bj.vy;
            cohX += bj.x;
            cohY += bj.y;

            if (dSq < sepRSq) {
              const inv = 1 / Math.sqrt(dSq);
              sepX -= dx * inv * inv;
              sepY -= dy * inv * inv;
              sepCount++;
            }
          }
        }

        if (i === 0) leadNeighbors = neighbors;

        let fx = 0;
        let fy = 0;

        if (sepCount > 0) {
          const [sx, sy] = limitVec(sepX * 2200, sepY * 2200, MAX_FORCE * 1.4);
          fx += sx * 1.55;
          fy += sy * 1.55;
        }

        if (neighbors > 0) {
          // Alinhamento
          const desiredAliX = aliX / neighbors;
          const desiredAliY = aliY / neighbors;
          const [alx, aly] = limitVec(
            desiredAliX - bi.vx,
            desiredAliY - bi.vy,
            MAX_FORCE,
          );
          fx += alx * 1.05;
          fy += aly * 1.05;

          // Coesão
          const centerX = cohX / neighbors - bi.x;
          const centerY = cohY / neighbors - bi.y;
          const [cx, cy] = limitVec(centerX * 2.2 - bi.vx * 0.4, centerY * 2.2 - bi.vy * 0.4, MAX_FORCE);
          fx += cx * 0.85;
          fy += cy * 0.85;
        }

        // Interação com o cursor (obstáculo ou atrator)
        if (ptr) {
          const dx = ptr.x - bi.x;
          const dy = ptr.y - bi.y;
          const d = Math.hypot(dx, dy);
          if (d > 1 && d < ptrRadius) {
            const weight = 1 - d / ptrRadius;
            const dir = cursorMode === "attractor" ? 1 : -1;
            fx += (dx / d) * dir * MAX_FORCE * 2.4 * weight;
            fy += (dy / d) * dir * MAX_FORCE * 2.4 * weight;
          }
        }

        // Contenção suave nas bordas do canvas
        const edgeMargin = 38;
        const turnForce = 320;
        if (bi.x < edgeMargin) fx += turnForce * ((edgeMargin - bi.x) / edgeMargin);
        else if (bi.x > size.width - edgeMargin)
          fx -= turnForce * ((bi.x - (size.width - edgeMargin)) / edgeMargin);
        if (bi.y < edgeMargin) fy += turnForce * ((edgeMargin - bi.y) / edgeMargin);
        else if (bi.y > size.height - edgeMargin)
          fy -= turnForce * ((bi.y - (size.height - edgeMargin)) / edgeMargin);

        axArr[i] = fx;
        ayArr[i] = fy;
      }

      let speedSum = 0;
      for (let i = 0; i < boids.length; i++) {
        const b = boids[i];
        b.vx += axArr[i] * dt;
        b.vy += ayArr[i] * dt;

        const speed = Math.hypot(b.vx, b.vy);
        if (speed > MAX_SPEED) {
          b.vx = (b.vx / speed) * MAX_SPEED;
          b.vy = (b.vy / speed) * MAX_SPEED;
          speedSum += MAX_SPEED;
        } else if (speed < MIN_SPEED && speed > 1e-4) {
          b.vx = (b.vx / speed) * MIN_SPEED;
          b.vy = (b.vy / speed) * MIN_SPEED;
          speedSum += MIN_SPEED;
        } else {
          speedSum += speed;
        }

        b.x = Math.min(size.width - 4, Math.max(4, b.x + b.vx * dt));
        b.y = Math.min(size.height - 4, Math.max(4, b.y + b.vy * dt));
      }

      renderFrame(leadNeighbors, boids.length > 0 ? speedSum / boids.length : 0);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [cursorMode, isPlaying, perceptionRadius, renderFrame, size.height, size.width]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    pointerRef.current = getCanvasPoint(e, canvas);
    if (!isPlaying) renderFrame(0, 105);
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
    if (!isPlaying) renderFrame(0, 105);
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
          aria-label="Simulação de cardume Boids com separação, alinhamento e coesão."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="boids-radius"
          label="Raio R"
          min={28}
          max={96}
          step={2}
          value={perceptionRadius}
          displayValue={`${perceptionRadius}px`}
          onChange={setPerceptionRadius}
        />
        <DemoSegmented
          label="Cursor"
          value={cursorMode}
          options={[
            { value: "obstacle", label: "Obstáculo" },
            { value: "attractor", label: "Atrator" },
          ]}
          onChange={setCursorMode}
        />
      </DemoControlBar>
    </div>
  );
}
