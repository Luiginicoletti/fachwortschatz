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

interface Vec2 {
  x: number;
  y: number;
}

interface VoronoiSite {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * Recorta um polígono convexo pelo semiplano (p - mid) · dir <= 0
 * usando Sutherland-Hodgman exato.
 */
function clipPolygonHalfPlane(
  polygon: Vec2[],
  midX: number,
  midY: number,
  dirX: number,
  dirY: number,
): Vec2[] {
  if (polygon.length === 0) return polygon;
  const output: Vec2[] = [];
  const n = polygon.length;

  const evalDist = (p: Vec2) => (p.x - midX) * dirX + (p.y - midY) * dirY;

  let prev = polygon[n - 1];
  let prevD = evalDist(prev);

  for (let i = 0; i < n; i++) {
    const curr = polygon[i];
    const currD = evalDist(curr);
    const currInside = currD <= 0;
    const prevInside = prevD <= 0;

    if (currInside !== prevInside) {
      const denom = prevD - currD;
      if (Math.abs(denom) > 1e-9) {
        const t = prevD / denom;
        output.push({
          x: prev.x + t * (curr.x - prev.x),
          y: prev.y + t * (curr.y - prev.y),
        });
      }
    }

    if (currInside) {
      output.push(curr);
    }

    prev = curr;
    prevD = currD;
  }

  return output;
}

/**
 * Calcula o centroide geométrico exato de um polígono simples (fórmula de Gauss / shoelace).
 */
function computeCentroid(polygon: Vec2[]): Vec2 | null {
  const n = polygon.length;
  if (n < 3) return null;

  let twiceArea = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < n; i++) {
    const p0 = polygon[i];
    const p1 = polygon[(i + 1) % n];
    const cross = p0.x * p1.y - p1.x * p0.y;
    twiceArea += cross;
    cx += (p0.x + p1.x) * cross;
    cy += (p0.y + p1.y) * cross;
  }

  if (Math.abs(twiceArea) < 1e-6) return null;
  const inv = 1 / (3 * twiceArea);
  return { x: cx * inv, y: cy * inv };
}

function computeVoronoiCells(
  sites: VoronoiSite[],
  width: number,
  height: number,
): { polygon: Vec2[]; centroid: Vec2 | null }[] {
  const pad = 1;
  const bounds: Vec2[] = [
    { x: pad, y: pad },
    { x: width - pad, y: pad },
    { x: width - pad, y: height - pad },
    { x: pad, y: height - pad },
  ];

  return sites.map((site, i) => {
    let poly = bounds;
    for (let j = 0; j < sites.length; j++) {
      if (i === j) continue;
      const other = sites[j];
      const midX = (site.x + other.x) * 0.5;
      const midY = (site.y + other.y) * 0.5;
      const dirX = other.x - site.x;
      const dirY = other.y - site.y;
      poly = clipPolygonHalfPlane(poly, midX, midY, dirX, dirY);
      if (poly.length < 3) break;
    }
    return { polygon: poly, centroid: computeCentroid(poly) };
  });
}

function generateInitialSites(
  count: number,
  width: number,
  height: number,
  seed: number,
): VoronoiSite[] {
  const rng = createRng(seed);
  const margin = 28;
  const sites: VoronoiSite[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 14 + rng() * 18;
    sites.push({
      x: margin + rng() * Math.max(40, width - margin * 2),
      y: margin + rng() * Math.max(40, height - margin * 2),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    });
  }
  return sites;
}

export function VoronoiDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [siteCount, setSiteCount] = useState(14);
  const [lloydMode, setLloydMode] = useState(false);

  const sitesRef = useRef<VoronoiSite[]>([]);
  const draggingIdxRef = useRef<number | null>(null);
  const hoveredIdxRef = useRef<number | null>(null);
  const lastTelemetryRef = useRef(0);

  const emitTelemetry = useCallback(
    (count: number, avgOffset: number, force = false) => {
      if (!onTelemetry) return;
      const now = performance.now();
      if (!force && now - lastTelemetryRef.current < 140) return;
      lastTelemetryRef.current = now;
      onTelemetry([
        { label: "sites", value: String(count) },
        { label: "desvio", value: `${avgOffset.toFixed(1)}px` },
        { label: "modo", value: lloydMode ? "Lloyd" : "livre" },
      ]);
    },
    [lloydMode, onTelemetry],
  );

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDPICanvas(canvas, size);
    if (!ctx) return;

    drawTechnicalGrid(ctx, size.width, size.height, {
      step: 32,
      majorEvery: 4,
      bgColor: DEMO_PALETTE.bgCanvas,
    });

    const sites = sitesRef.current;
    const cells = computeVoronoiCells(sites, size.width, size.height);
    const activeIdx = draggingIdxRef.current ?? hoveredIdxRef.current;

    let totalOffset = 0;

    ctx.save();
    for (let i = 0; i < cells.length; i++) {
      const { polygon, centroid } = cells[i];
      if (polygon.length < 3) continue;

      const isActive = i === activeIdx;

      ctx.beginPath();
      ctx.moveTo(polygon[0].x, polygon[0].y);
      for (let k = 1; k < polygon.length; k++) {
        ctx.lineTo(polygon[k].x, polygon[k].y);
      }
      ctx.closePath();

      // Sutil variação de luminância por célula sem cores saturadas
      const shade = 12 + ((i * 7) % 5);
      ctx.fillStyle = isActive
        ? "rgba(107, 164, 255, 0.11)"
        : `rgba(${shade + 12}, ${shade + 16}, ${shade + 24}, 0.42)`;
      ctx.fill();

      ctx.strokeStyle = isActive
        ? DEMO_PALETTE.accentBlue
        : "rgba(156, 163, 178, 0.32)";
      ctx.lineWidth = isActive ? 1.5 : 1;
      ctx.stroke();

      // Centroide + linha tracejada até o site
      if (centroid) {
        const site = sites[i];
        totalOffset += Math.hypot(centroid.x - site.x, centroid.y - site.y);

        ctx.save();
        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = "rgba(56, 185, 126, 0.38)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(site.x, site.y);
        ctx.lineTo(centroid.x, centroid.y);
        ctx.stroke();
        ctx.restore();

        // Cruz minimalista no centroide
        ctx.strokeStyle = DEMO_PALETTE.accentGreen;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(centroid.x - 3, centroid.y);
        ctx.lineTo(centroid.x + 3, centroid.y);
        ctx.moveTo(centroid.x, centroid.y - 3);
        ctx.lineTo(centroid.x, centroid.y + 3);
        ctx.stroke();
      }
    }

    // Desenha os sites por cima
    for (let i = 0; i < sites.length; i++) {
      const s = sites[i];
      const isActive = i === activeIdx;

      if (isActive) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
        ctx.strokeStyle = DEMO_PALETTE.accentBlue;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(s.x, s.y, isActive ? 3.5 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? DEMO_PALETTE.accentBlue : DEMO_PALETTE.inkPrimary;
      ctx.fill();
    }
    ctx.restore();

    emitTelemetry(sites.length, sites.length > 0 ? totalOffset / sites.length : 0);
  }, [emitTelemetry, size]);

  // Inicialização / reset / resize
  useEffect(() => {
    sitesRef.current = generateInitialSites(
      siteCount,
      size.width,
      size.height,
      104729 + resetSignal * 997 + siteCount * 31,
    );
    draggingIdxRef.current = null;
    renderFrame();
  }, [resetSignal, siteCount, size.width, size.height, renderFrame]);

  // Loop de animação (deriva suave ou relaxação de Lloyd)
  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sites = sitesRef.current;
      const margin = 16;

      if (lloydMode) {
        const cells = computeVoronoiCells(sites, size.width, size.height);
        for (let i = 0; i < sites.length; i++) {
          if (i === draggingIdxRef.current) continue;
          const c = cells[i].centroid;
          if (!c) continue;
          sites[i].x += (c.x - sites[i].x) * Math.min(1, dt * 2.8);
          sites[i].y += (c.y - sites[i].y) * Math.min(1, dt * 2.8);
        }
      } else {
        for (let i = 0; i < sites.length; i++) {
          if (i === draggingIdxRef.current) continue;
          const s = sites[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;

          if (s.x < margin) {
            s.x = margin;
            s.vx = Math.abs(s.vx);
          } else if (s.x > size.width - margin) {
            s.x = size.width - margin;
            s.vx = -Math.abs(s.vx);
          }
          if (s.y < margin) {
            s.y = margin;
            s.vy = Math.abs(s.vy);
          } else if (s.y > size.height - margin) {
            s.y = size.height - margin;
            s.vy = -Math.abs(s.vy);
          }
        }
      }

      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, lloydMode, renderFrame, size.height, size.width]);

  const findNearestSite = (x: number, y: number): { index: number; dist: number } => {
    let bestIdx = -1;
    let bestDist = Infinity;
    const sites = sitesRef.current;
    for (let i = 0; i < sites.length; i++) {
      const d = Math.hypot(sites[i].x - x, sites[i].y - y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return { index: bestIdx, dist: bestDist };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    const nearest = findNearestSite(pt.x, pt.y);

    if (nearest.index !== -1 && nearest.dist <= 20) {
      draggingIdxRef.current = nearest.index;
      canvas.setPointerCapture(e.pointerId);
      renderFrame();
    } else if (sitesRef.current.length < 32) {
      const angle = Math.random() * Math.PI * 2;
      sitesRef.current.push({
        x: clamp(pt.x, 12, size.width - 12),
        y: clamp(pt.y, 12, size.height - 12),
        vx: Math.cos(angle) * 18,
        vy: Math.sin(angle) * 18,
      });
      draggingIdxRef.current = sitesRef.current.length - 1;
      canvas.setPointerCapture(e.pointerId);
      renderFrame();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);

    if (draggingIdxRef.current !== null) {
      const s = sitesRef.current[draggingIdxRef.current];
      if (s) {
        s.x = clamp(pt.x, 10, size.width - 10);
        s.y = clamp(pt.y, 10, size.height - 10);
        renderFrame();
      }
      return;
    }

    const nearest = findNearestSite(pt.x, pt.y);
    const nextHover = nearest.index !== -1 ? nearest.index : null;
    if (nextHover !== hoveredIdxRef.current) {
      hoveredIdxRef.current = nextHover;
      if (!isPlaying) renderFrame();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && draggingIdxRef.current !== null && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    draggingIdxRef.current = null;
    if (!isPlaying) renderFrame();
  };

  const handlePointerLeave = () => {
    if (draggingIdxRef.current === null) {
      hoveredIdxRef.current = null;
      if (!isPlaying) renderFrame();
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
          aria-label="Diagrama de Voronoi interativo. Arraste sites ou clique para adicionar novos."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="voronoi-sites"
          label="Sites"
          min={6}
          max={24}
          step={1}
          value={siteCount}
          displayValue={String(siteCount)}
          onChange={setSiteCount}
        />
        <DemoToggle
          label="Relaxação de Lloyd"
          pressed={lloydMode}
          onPressedChange={setLloydMode}
        />
      </DemoControlBar>
    </div>
  );
}
