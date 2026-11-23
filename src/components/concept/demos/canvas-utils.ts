"use client";

import { useEffect, useState, type RefObject } from "react";
import { DEMO_PALETTE } from "./types";

export interface CanvasSize {
  width: number;
  height: number;
  dpr: number;
}

/**
 * Detecta prefers-reduced-motion de forma segura para SSR/hydration.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

/**
 * Observa o container do canvas e fornece dimensões CSS + devicePixelRatio estáveis.
 */
export function useCanvasSize(
  containerRef: RefObject<HTMLElement | null>,
  maxDpr = 2,
): CanvasSize {
  const [size, setSize] = useState<CanvasSize>({ width: 640, height: 340, dpr: 1 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.max(240, Math.floor(rect.width));
      const height = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      setSize((prev) =>
        prev.width === width && prev.height === height && prev.dpr === dpr
          ? prev
          : { width, height, dpr },
      );
    };

    measure();

    const observer = new ResizeObserver(() => measure());
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, maxDpr]);

  return size;
}

/**
 * Configura backing store HiDPI do canvas e retorna o contexto 2D escalado em CSS pixels.
 */
export function prepareHiDPICanvas(
  canvas: HTMLCanvasElement,
  size: CanvasSize,
): CanvasRenderingContext2D | null {
  const targetW = Math.max(1, Math.round(size.width * size.dpr));
  const targetH = Math.max(1, Math.round(size.height * size.dpr));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
  return ctx;
}

/**
 * Desenha fundo técnico escuro e grid hairline sutil conforme STYLEGUIDE.md.
 */
export function drawTechnicalGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: {
    step?: number;
    majorEvery?: number;
    bgColor?: string;
    showCrosshairs?: boolean;
  } = {},
): void {
  const {
    step = 28,
    majorEvery = 4,
    bgColor = DEMO_PALETTE.bgCanvas,
    showCrosshairs = false,
  } = options;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.lineWidth = 1;

  // Linhas menores
  ctx.beginPath();
  ctx.strokeStyle = DEMO_PALETTE.gridMinor;
  for (let x = step; x < width; x += step) {
    const px = Math.floor(x) + 0.5;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
  }
  for (let y = step; y < height; y += step) {
    const py = Math.floor(y) + 0.5;
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
  }
  ctx.stroke();

  // Linhas maiores
  if (majorEvery > 0) {
    const majorStep = step * majorEvery;
    ctx.beginPath();
    ctx.strokeStyle = DEMO_PALETTE.gridMajor;
    for (let x = majorStep; x < width; x += majorStep) {
      const px = Math.floor(x) + 0.5;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
    }
    for (let y = majorStep; y < height; y += majorStep) {
      const py = Math.floor(y) + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
    }
    ctx.stroke();
  }

  if (showCrosshairs) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    const majorStep = step * Math.max(1, majorEvery);
    ctx.beginPath();
    for (let x = majorStep; x < width; x += majorStep) {
      for (let y = majorStep; y < height; y += majorStep) {
        const px = Math.floor(x) + 0.5;
        const py = Math.floor(y) + 0.5;
        ctx.moveTo(px - 3, py);
        ctx.lineTo(px + 3, py);
        ctx.moveTo(px, py - 3);
        ctx.lineTo(px, py + 3);
      }
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Converte coordenadas de PointerEvent / MouseEvent para CSS pixels relativos ao canvas.
 */
export function getCanvasPoint(
  event: { clientX: number; clientY: number },
  canvas: HTMLCanvasElement,
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

/**
 * Clamp numérico utilitário.
 */
export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/**
 * PRNG determinístico rápido (Mulberry32) para seeds consistentes no reset.
 */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
