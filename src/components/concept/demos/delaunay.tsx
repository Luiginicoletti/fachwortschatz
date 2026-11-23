"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clamp,
  createRng,
  drawTechnicalGrid,
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSlider, DemoToggle } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

interface Point2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Triangle {
  a: number;
  b: number;
  c: number;
  cx: number;
  cy: number;
  rSq: number;
  radius: number;
}

function makeTriangle(pts: { x: number; y: number }[], a: number, b: number, c: number): Triangle | null {
  const pa = pts[a];
  const pb = pts[b];
  const pc = pts[c];

  const ax = pa.x;
  const ay = pa.y;
  const bx = pb.x;
  const by = pb.y;
  const cx = pc.x;
  const cy = pc.y;

  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  if (Math.abs(d) < 1e-7) return null;

  const aSq = ax * ax + ay * ay;
  const bSq = bx * bx + by * by;
  const cSq = cx * cx + cy * cy;

  const ux = (aSq * (by - cy) + bSq * (cy - ay) + cSq * (ay - by)) / d;
  const uy = (aSq * (cx - bx) + bSq * (ax - cx) + cSq * (bx - ax)) / d;

  const dx = ux - ax;
  const dy = uy - ay;
  const rSq = dx * dx + dy * dy;

  return {
    a,
    b,
    c,
    cx: ux,
    cy: uy,
    rSq,
    radius: Math.sqrt(rSq),
  };
}

/**
 * Triangulação de Delaunay 2D exata via algoritmo incremental Bowyer-Watson.
 */
function bowyerWatson(inputPoints: { x: number; y: number }[]): Triangle[] {
  const n = inputPoints.length;
  if (n < 3) return [];

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of inputPoints) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  const dx = Math.max(1, maxX - minX);
  const dy = Math.max(1, maxY - minY);
  const deltaMax = Math.max(dx, dy);
  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;

  // Super-triângulo abrangendo todos os vértices com folga
  const pts: { x: number; y: number }[] = [
    ...inputPoints,
    { x: midX - 20 * deltaMax, y: midY - deltaMax },
    { x: midX, y: midY + 20 * deltaMax },
    { x: midX + 20 * deltaMax, y: midY - deltaMax },
  ];

  const st0 = n;
  const st1 = n + 1;
  const st2 = n + 2;

  const superTri = makeTriangle(pts, st0, st1, st2);
  if (!superTri) return [];

  let triangles: Triangle[] = [superTri];

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const badTriangles: Triangle[] = [];
    const goodTriangles: Triangle[] = [];

    for (const tri of triangles) {
      const distSq = (p.x - tri.cx) ** 2 + (p.y - tri.cy) ** 2;
      if (distSq <= tri.rSq + 1e-6) {
        badTriangles.push(tri);
      } else {
        goodTriangles.push(tri);
      }
    }

    // Extrai arestas de fronteira da cavidade poligonal (compartilhadas por exatamente 1 badTriangle)
    const edgeCounts = new Map<string, { u: number; v: number; count: number }>();
    const addEdge = (u: number, v: number) => {
      const lo = Math.min(u, v);
      const hi = Math.max(u, v);
      const key = `${lo}:${hi}`;
      const existing = edgeCounts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        edgeCounts.set(key, { u, v, count: 1 });
      }
    };

    for (const tri of badTriangles) {
      addEdge(tri.a, tri.b);
      addEdge(tri.b, tri.c);
      addEdge(tri.c, tri.a);
    }

    for (const edge of edgeCounts.values()) {
      if (edge.count === 1) {
        const nextTri = makeTriangle(pts, edge.u, edge.v, i);
        if (nextTri) goodTriangles.push(nextTri);
      }
    }

    triangles = goodTriangles;
  }

  // Remove triângulos conectados ao super-triângulo
  return triangles.filter(
    (t) =>
      t.a < n && t.b < n && t.c < n,
  );
}

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const denom = dot00 * dot11 - dot01 * dot01;
  if (Math.abs(denom) < 1e-9) return false;
  const inv = 1 / denom;
  const u = (dot11 * dot02 - dot01 * dot12) * inv;
  const v = (dot00 * dot12 - dot01 * dot02) * inv;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function createInitialPoints(
  count: number,
  width: number,
  height: number,
  seed: number,
): Point2D[] {
  const rng = createRng(seed);
  const margin = 32;
  const pts: Point2D[] = [];

  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 10 + rng() * 14;
    pts.push({
      x: margin + rng() * Math.max(40, width - margin * 2),
      y: margin + rng() * Math.max(40, height - margin * 2),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }
  return pts;
}

export function DelaunayDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [initialCount, setInitialCount] = useState(16);
  const [showCircumcircles, setShowCircumcircles] = useState(true);

  const pointsRef = useRef<Point2D[]>([]);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastTelemetryRef = useRef(0);

  const emitTelemetry = useCallback(
    (vCount: number, tCount: number, force = false) => {
      if (!onTelemetry) return;
      const now = performance.now();
      if (!force && now - lastTelemetryRef.current < 140) return;
      lastTelemetryRef.current = now;
      onTelemetry([
        { label: "vértices", value: String(vCount) },
        { label: "triângulos", value: String(tCount) },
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

    const pts = pointsRef.current;
    const triangles = bowyerWatson(pts);

    // Encontra triângulo sob o cursor
    let hoveredTriIdx = -1;
    const ptr = pointerRef.current;
    if (ptr) {
      for (let i = 0; i < triangles.length; i++) {
        const t = triangles[i];
        const a = pts[t.a];
        const b = pts[t.b];
        const c = pts[t.c];
        if (pointInTriangle(ptr.x, ptr.y, a.x, a.y, b.x, b.y, c.x, c.y)) {
          hoveredTriIdx = i;
          break;
        }
      }
    }

    ctx.save();

    // Circuncírculos vazios (todos muito sutis quando toggle ativo)
    if (showCircumcircles) {
      ctx.strokeStyle = "rgba(107, 164, 255, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i < triangles.length; i++) {
        if (i === hoveredTriIdx) continue;
        const t = triangles[i];
        if (t.radius > Math.max(size.width, size.height) * 1.4) continue;
        ctx.beginPath();
        ctx.arc(t.cx, t.cy, t.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Malha de triângulos
    for (let i = 0; i < triangles.length; i++) {
      const t = triangles[i];
      const a = pts[t.a];
      const b = pts[t.b];
      const c = pts[t.c];
      const isHovered = i === hoveredTriIdx;

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();

      if (isHovered) {
        ctx.fillStyle = "rgba(107, 164, 255, 0.11)";
        ctx.fill();
      }

      ctx.strokeStyle = isHovered
        ? DEMO_PALETTE.accentBlue
        : "rgba(156, 163, 178, 0.36)";
      ctx.lineWidth = isHovered ? 1.5 : 1;
      ctx.stroke();
    }

    // Destaque do circuncírculo inspecionado (ou do triângulo central se sem hover e toggle ligado)
    const inspectedIdx =
      hoveredTriIdx !== -1
        ? hoveredTriIdx
        : showCircumcircles && triangles.length > 0
          ? Math.floor(triangles.length / 2)
          : -1;

    if (inspectedIdx !== -1) {
      const t = triangles[inspectedIdx];
      if (t.radius < Math.max(size.width, size.height) * 1.6) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = DEMO_PALETTE.accentBlue;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(t.cx, t.cy, t.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Raio do circuncentro até vértice A
        const pa = pts[t.a];
        ctx.strokeStyle = "rgba(226, 168, 59, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(t.cx, t.cy);
        ctx.lineTo(pa.x, pa.y);
        ctx.stroke();

        // Circuncentro
        ctx.beginPath();
        ctx.arc(t.cx, t.cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = DEMO_PALETTE.accentAmber;
        ctx.fill();
      }
    }

    // Vértices
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = DEMO_PALETTE.inkPrimary;
      ctx.fill();
    }

    ctx.restore();
    emitTelemetry(pts.length, triangles.length);
  }, [emitTelemetry, showCircumcircles, size]);

  useEffect(() => {
    pointsRef.current = createInitialPoints(
      initialCount,
      size.width,
      size.height,
      7919 + resetSignal * 313 + initialCount * 17,
    );
    renderFrame();
  }, [initialCount, resetSignal, size.width, size.height, renderFrame]);

  useEffect(() => {
    renderFrame();
  }, [showCircumcircles, renderFrame]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const margin = 20;

      for (const p of pointsRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < margin) {
          p.x = margin;
          p.vx = Math.abs(p.vx);
        } else if (p.x > size.width - margin) {
          p.x = size.width - margin;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y < margin) {
          p.y = margin;
          p.vy = Math.abs(p.vy);
        } else if (p.y > size.height - margin) {
          p.y = size.height - margin;
          p.vy = -Math.abs(p.vy);
        }
      }

      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, renderFrame, size.height, size.width]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    if (pointsRef.current.length >= 48) return;

    const angle = Math.random() * Math.PI * 2;
    pointsRef.current.push({
      x: clamp(pt.x, 14, size.width - 14),
      y: clamp(pt.y, 14, size.height - 14),
      vx: Math.cos(angle) * 14,
      vy: Math.sin(angle) * 14,
    });
    renderFrame();
  };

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
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label="Triangulação de Delaunay interativa usando Bowyer-Watson. Clique para inserir pontos."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="delaunay-points"
          label="Pontos"
          min={8}
          max={28}
          step={1}
          value={initialCount}
          displayValue={String(initialCount)}
          onChange={setInitialCount}
        />
        <DemoToggle
          label="Circuncírculos vazios"
          pressed={showCircumcircles}
          onPressedChange={setShowCircumcircles}
        />
      </DemoControlBar>
    </div>
  );
}
