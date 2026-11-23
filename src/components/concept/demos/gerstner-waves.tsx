"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  drawTechnicalGrid,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSlider } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

const WAVELENGTH = 210;
const K = (Math.PI * 2) / WAVELENGTH;
const GRAVITY = 190;
const OMEGA = Math.sqrt(GRAVITY * K);

export function GerstnerWavesDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [amplitude, setAmplitude] = useState(28);
  const [steepness, setSteepness] = useState(0.72);

  const phaseRef = useRef(0.6);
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

    const t = phaseRef.current;
    const baseY = size.height * 0.44;
    // Garante ausência de auto-interseção (Q_eff <= 0.94 / (k*A))
    const maxSafeHorizontal = 0.94 / K;
    const horizAmp = Math.min(amplitude * steepness, maxSafeHorizontal * steepness);

    ctx.save();

    // Linha de referência do nível médio (repouso)
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(116, 124, 140, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(size.width, baseY);
    ctx.stroke();
    ctx.restore();

    // Curva senoidal pura para comparação visual com a crista aguda de Gerstner
    if (steepness > 0.05) {
      ctx.save();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = "rgba(156, 163, 178, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= size.width; x += 4) {
        const y = baseY - amplitude * Math.cos(K * x - OMEGA * t);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Camadas sub-superficiais com decaimento exponencial e^(-k*d)
    const depths = [42, 86, 134];
    for (let di = 0; di < depths.length; di++) {
      const d = depths[di];
      const decay = Math.exp(-K * d);
      const aLayer = amplitude * decay;
      const hLayer = horizAmp * decay;
      const yLayer = baseY + d;
      if (yLayer > size.height - 10) continue;

      ctx.strokeStyle = `rgba(107, 164, 255, ${0.24 - di * 0.06})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x0 = -40; x0 <= size.width + 40; x0 += 6) {
        const phi = K * x0 - OMEGA * t;
        const px = x0 - hLayer * Math.sin(phi);
        const py = yLayer - aLayer * Math.cos(phi);
        if (x0 === -40) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Perfil principal da superfície trocoide + preenchimento sutil
    ctx.beginPath();
    let started = false;
    for (let x0 = -48; x0 <= size.width + 48; x0 += 3) {
      const phi = K * x0 - OMEGA * t;
      const px = x0 - horizAmp * Math.sin(phi);
      const py = baseY - amplitude * Math.cos(phi);
      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }

    ctx.strokeStyle = DEMO_PALETTE.accentBlue;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Preenchimento técnico extremamente contido abaixo da superfície
    ctx.lineTo(size.width + 48, size.height);
    ctx.lineTo(-48, size.height);
    ctx.closePath();
    ctx.fillStyle = "rgba(107, 164, 255, 0.055)";
    ctx.fill();

    // Órbitas circulares das partículas na superfície e em profundidade
    const particleSpacing = Math.max(54, Math.floor(size.width / 10));
    const orbitDepths = [0, 56, 114];

    for (let odIdx = 0; odIdx < orbitDepths.length; odIdx++) {
      const d = orbitDepths[odIdx];
      const yRest = baseY + d;
      if (yRest > size.height - 18) continue;

      const decay = Math.exp(-K * d);
      const rY = amplitude * decay;
      const rX = horizAmp * decay;
      const isSurface = odIdx === 0;

      for (let x0 = particleSpacing * 0.5; x0 < size.width - 12; x0 += particleSpacing) {
        const phi = K * x0 - OMEGA * t;
        const px = x0 - rX * Math.sin(phi);
        const py = yRest - rY * Math.cos(phi);

        // Órbita (elipse se steepness < 1, círculo quando steepness = 1)
        ctx.strokeStyle = isSurface
          ? "rgba(56, 185, 126, 0.34)"
          : "rgba(156, 163, 178, 0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(x0, yRest, Math.max(0.5, rX), Math.max(0.5, rY), 0, 0, Math.PI * 2);
        ctx.stroke();

        // Raio vetor (posição de repouso -> posição instantânea)
        ctx.strokeStyle = isSurface
          ? "rgba(56, 185, 126, 0.6)"
          : "rgba(156, 163, 178, 0.25)";
        ctx.beginPath();
        ctx.moveTo(x0, yRest);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Centro de repouso
        ctx.fillStyle = "rgba(156, 163, 178, 0.45)";
        ctx.beginPath();
        ctx.arc(x0, yRest, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Partícula deslocada
        ctx.fillStyle = isSurface ? DEMO_PALETTE.accentGreen : DEMO_PALETTE.inkSecondary;
        ctx.beginPath();
        ctx.arc(px, py, isSurface ? 3 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    if (onTelemetry) {
      const now = performance.now();
      if (now - lastTelemetryRef.current > 140) {
        lastTelemetryRef.current = now;
        onTelemetry([
          { label: "A", value: `${amplitude}px` },
          { label: "Q", value: steepness.toFixed(2) },
          { label: "ω", value: `${OMEGA.toFixed(2)} rad/s` },
        ]);
      }
    }
  }, [amplitude, onTelemetry, size, steepness]);

  useEffect(() => {
    phaseRef.current = 0.6;
    renderFrame();
  }, [resetSignal, renderFrame]);

  useEffect(() => {
    renderFrame();
  }, [amplitude, steepness, size, renderFrame]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phaseRef.current += dt;
      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, renderFrame]);

  return (
    <div className="flex flex-col">
      <div
        ref={containerRef}
        className="relative h-[300px] sm:h-[340px] w-full bg-[#090A0D] overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Simulação 2D de ondas de Gerstner exibindo cristas agudas e órbitas circulares das partículas."
          className="block h-full w-full"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="gerstner-amp"
          label="Amplitude A"
          min={10}
          max={44}
          step={1}
          value={amplitude}
          displayValue={`${amplitude}px`}
          onChange={setAmplitude}
        />
        <DemoSlider
          id="gerstner-steepness"
          label="Steepness Q"
          min={0}
          max={0.95}
          step={0.05}
          value={steepness}
          displayValue={steepness.toFixed(2)}
          onChange={setSteepness}
        />
      </DemoControlBar>
    </div>
  );
}
