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

interface SceneLayout {
  c1x: number;
  c1y: number;
  c1r: number;
  bx: number;
  by: number;
  bhw: number;
  bhh: number;
  br: number;
  c2x: number;
  c2y: number;
  c2r: number;
}

function getSceneLayout(width: number, height: number): SceneLayout {
  return {
    c1x: width * 0.56,
    c1y: height * 0.36,
    c1r: Math.min(width, height) * 0.145,
    bx: width * 0.67,
    by: height * 0.61,
    bhw: Math.min(width, height) * 0.15,
    bhh: Math.min(width, height) * 0.11,
    br: 10,
    c2x: width * 0.84,
    c2y: height * 0.34,
    c2r: Math.min(width, height) * 0.105,
  };
}

function sdCircle(px: number, py: number, cx: number, cy: number, r: number): number {
  return Math.hypot(px - cx, py - cy) - r;
}

function sdRoundedBox(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  r: number,
): number {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - r;
}

/**
 * Polynomial smooth minimum (Inigo Quilez) para união suave de SDFs.
 */
function smin(a: number, b: number, k: number): number {
  if (k <= 0.01) return Math.min(a, b);
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return b * (1 - h) + a * h - k * h * (1 - h);
}

function evalSceneSdf(x: number, y: number, layout: SceneLayout, smoothK: number): number {
  const d1 = sdCircle(x, y, layout.c1x, layout.c1y, layout.c1r);
  const d2 = sdRoundedBox(
    x,
    y,
    layout.bx,
    layout.by,
    layout.bhw,
    layout.bhh,
    layout.br,
  );
  const d3 = sdCircle(x, y, layout.c2x, layout.c2y, layout.c2r);
  const merged = smin(d1, d2, smoothK);
  return smin(merged, d3, smoothK * 0.7);
}

function evalSdfNormal(
  x: number,
  y: number,
  layout: SceneLayout,
  smoothK: number,
): [number, number] {
  const eps = 0.75;
  const gx =
    evalSceneSdf(x + eps, y, layout, smoothK) -
    evalSceneSdf(x - eps, y, layout, smoothK);
  const gy =
    evalSceneSdf(x, y + eps, layout, smoothK) -
    evalSceneSdf(x, y - eps, layout, smoothK);
  const len = Math.hypot(gx, gy) || 1;
  return [gx / len, gy / len];
}

export function SdfRaymarchDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [maxSteps, setMaxSteps] = useState(20);
  const [smoothK, setSmoothK] = useState(20);

  const originRef = useRef<{ x: number; y: number }>({ x: 84, y: 170 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const autoAngleRef = useRef(-0.18);
  const draggingOriginRef = useRef(false);
  const lastTelemetryRef = useRef(0);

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

    const layout = getSceneLayout(size.width, size.height);
    const origin = originRef.current;

    // Direção do raio: aponta para o cursor ou varre suavemente no modo automático
    let dirX = Math.cos(autoAngleRef.current);
    let dirY = Math.sin(autoAngleRef.current);
    if (targetRef.current) {
      const dx = targetRef.current.x - origin.x;
      const dy = targetRef.current.y - origin.y;
      const len = Math.hypot(dx, dy);
      if (len > 4) {
        dirX = dx / len;
        dirY = dy / len;
      }
    }

    ctx.save();

    // Renderiza campo SDF (interior + isolinhas de distância via Marching Squares leve)
    const cols = 76;
    const rows = 42;
    const cellW = size.width / (cols - 1);
    const cellH = size.height / (rows - 1);
    const field = new Float32Array(cols * rows);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        field[r * cols + c] = evalSceneSdf(c * cellW, r * cellH, layout, smoothK);
      }
    }

    // Preenchimento sutil dos sólidos (d < 0)
    ctx.fillStyle = "rgba(21, 24, 32, 0.92)";
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const dCenter = field[r * cols + c];
        if (dCenter < -2) {
          ctx.fillRect(c * cellW, r * cellH, cellW + 0.6, cellH + 0.6);
        }
      }
    }

    // Isolinhas do SDF: d = 0 (superfície exata) + anéis positivos (24, 48, 72)
    const isoLevels = [
      { iso: 72, color: "rgba(255, 255, 255, 0.045)", width: 1 },
      { iso: 48, color: "rgba(255, 255, 255, 0.06)", width: 1 },
      { iso: 24, color: "rgba(255, 255, 255, 0.08)", width: 1 },
      { iso: 0, color: DEMO_PALETTE.inkPrimary, width: 1.5 },
    ];

    for (const level of isoLevels) {
      ctx.beginPath();
      ctx.strokeStyle = level.color;
      ctx.lineWidth = level.width;
      const iso = level.iso;

      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const tl = field[r * cols + c];
          const tr = field[r * cols + c + 1];
          const br = field[(r + 1) * cols + c + 1];
          const bl = field[(r + 1) * cols + c];

          let mask = 0;
          if (tl >= iso) mask |= 8;
          if (tr >= iso) mask |= 4;
          if (br >= iso) mask |= 2;
          if (bl >= iso) mask |= 1;
          if (mask === 0 || mask === 15) continue;

          const x0 = c * cellW;
          const y0 = r * cellH;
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

    // === SPHERE TRACING (RAY MARCHING) ===
    const steps: { x: number; y: number; r: number }[] = [];
    let tDist = 0;
    let hit = false;
    let hitX = origin.x;
    let hitY = origin.y;
    const maxDist = Math.hypot(size.width, size.height);

    for (let i = 0; i < maxSteps; i++) {
      const px = origin.x + dirX * tDist;
      const py = origin.y + dirY * tDist;
      const d = evalSceneSdf(px, py, layout, smoothK);

      if (d < 0.8) {
        hit = true;
        hitX = px;
        hitY = py;
        break;
      }

      steps.push({ x: px, y: py, r: d });
      tDist += d;

      if (tDist > maxDist || px < -40 || px > size.width + 40 || py < -40 || py > size.height + 40) {
        hitX = origin.x + dirX * Math.min(tDist, maxDist);
        hitY = origin.y + dirY * Math.min(tDist, maxDist);
        break;
      }
    }

    if (!hit && steps.length > 0) {
      hitX = origin.x + dirX * tDist;
      hitY = origin.y + dirY * tDist;
    }

    // Linha de direção completa bem sutil
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(107, 164, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(origin.x + dirX * maxDist, origin.y + dirY * maxDist);
    ctx.stroke();
    ctx.restore();

    // Círculos de distância segura (step circles)
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      ctx.beginPath();
      ctx.arc(st.x, st.y, Math.max(0.5, st.r), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(107, 164, 255, 0.035)";
      ctx.fill();
      ctx.strokeStyle = "rgba(107, 164, 255, 0.44)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Segmento percorrido pelo raio
    ctx.strokeStyle = DEMO_PALETTE.accentBlue;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(hitX, hitY);
    ctx.stroke();

    // Centros dos passos
    for (let i = 1; i < steps.length; i++) {
      ctx.beginPath();
      ctx.arc(steps[i].x, steps[i].y, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = DEMO_PALETTE.accentAmber;
      ctx.fill();
    }

    // Ponto de colisão + vetor normal ∇SDF
    if (hit) {
      const [nx, ny] = evalSdfNormal(hitX, hitY, layout, smoothK);
      ctx.strokeStyle = DEMO_PALETTE.accentGreen;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hitX, hitY);
      ctx.lineTo(hitX + nx * 24, hitY + ny * 24);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hitX, hitY, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = DEMO_PALETTE.accentGreen;
      ctx.fill();
    }

    // Origem do raio (emissor arrastável)
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 7, 0, Math.PI * 2);
    ctx.strokeStyle = DEMO_PALETTE.inkPrimary;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = DEMO_PALETTE.inkPrimary;
    ctx.fill();

    ctx.font = "10px var(--font-jetbrains-mono), monospace";
    ctx.fillStyle = DEMO_PALETTE.inkSecondary;
    ctx.fillText("O", origin.x - 14, origin.y - 9);

    ctx.restore();

    if (onTelemetry) {
      const now = performance.now();
      if (now - lastTelemetryRef.current > 100) {
        lastTelemetryRef.current = now;
        onTelemetry([
          { label: "passos", value: `${steps.length}/${maxSteps}` },
          { label: "dist", value: `${Math.round(tDist)}px` },
          { label: "status", value: hit ? "HIT" : "MISS" },
        ]);
      }
    }
  }, [maxSteps, onTelemetry, size, smoothK]);

  useEffect(() => {
    originRef.current = { x: Math.max(54, size.width * 0.14), y: size.height * 0.52 };
    targetRef.current = null;
    autoAngleRef.current = -0.16;
    renderFrame();
  }, [resetSignal, size.height, size.width, renderFrame]);

  useEffect(() => {
    renderFrame();
  }, [maxSteps, smoothK, renderFrame]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!targetRef.current) {
        elapsed += dt;
        autoAngleRef.current = Math.sin(elapsed * 0.72) * 0.58;
        renderFrame();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, renderFrame]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    const o = originRef.current;
    if (Math.hypot(pt.x - o.x, pt.y - o.y) <= 18) {
      draggingOriginRef.current = true;
      canvas.setPointerCapture(e.pointerId);
    } else {
      targetRef.current = pt;
      renderFrame();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    if (draggingOriginRef.current) {
      originRef.current = {
        x: clamp(pt.x, 18, size.width - 18),
        y: clamp(pt.y, 18, size.height - 18),
      };
      renderFrame();
      return;
    }
    targetRef.current = pt;
    renderFrame();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && draggingOriginRef.current && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    draggingOriginRef.current = false;
  };

  const handlePointerLeave = () => {
    if (!draggingOriginRef.current) {
      targetRef.current = null;
    }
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
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label="Visualizador de Signed Distance Field com Sphere Tracing. Mova o cursor para direcionar o raio."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="sdf-steps"
          label="Passos máx"
          min={4}
          max={32}
          step={1}
          value={maxSteps}
          displayValue={String(maxSteps)}
          onChange={setMaxSteps}
        />
        <DemoSlider
          id="sdf-smooth"
          label="Suavidade k"
          min={0}
          max={40}
          step={2}
          value={smoothK}
          displayValue={`${smoothK}px`}
          onChange={setSmoothK}
        />
      </DemoControlBar>
    </div>
  );
}
