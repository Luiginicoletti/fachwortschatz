"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clamp,
  drawTechnicalGrid,
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import { DemoControlBar, DemoSegmented, DemoSlider } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

type MaterialPreset = "agua" | "vidro" | "diamante" | "metal";

const PRESET_F0: Record<MaterialPreset, number> = {
  agua: 0.02,
  vidro: 0.04,
  diamante: 0.17,
  metal: 0.72,
};

function schlickFresnel(f0: number, cosTheta: number): number {
  const oneMinus = 1 - clamp(cosTheta, 0, 1);
  const pow5 = oneMinus * oneMinus * oneMinus * oneMinus * oneMinus;
  return f0 + (1 - f0) * pow5;
}

export function FresnelDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sphereBufferRef = useRef<HTMLCanvasElement | null>(null);
  const lastBufferKeyRef = useRef<string>("");
  const size = useCanvasSize(containerRef);

  const [f0, setF0] = useState(0.04);
  const [preset, setPreset] = useState<MaterialPreset>("vidro");

  const angleRef = useRef(64);
  const hoveringGraphRef = useRef(false);
  const lastTelemetryRef = useRef(0);

  const renderSphereTexture = useCallback((radiusPx: number, baseF0: number): HTMLCanvasElement => {
    const dim = Math.max(80, Math.round(radiusPx * 2 + 6));
    const key = `${dim}:${baseF0.toFixed(3)}`;

    if (!sphereBufferRef.current) {
      sphereBufferRef.current = document.createElement("canvas");
    }
    const buf = sphereBufferRef.current;
    if (lastBufferKeyRef.current === key && buf.width === dim) {
      return buf;
    }

    lastBufferKeyRef.current = key;
    buf.width = dim;
    buf.height = dim;
    const bctx = buf.getContext("2d");
    if (!bctx) return buf;

    const img = bctx.createImageData(dim, dim);
    const data = img.data;
    const half = dim * 0.5;
    const r = radiusPx;

    // Luz chave direcional sutil de estúdio (normalizada)
    const lx = -0.46;
    const ly = -0.58;
    const lz = 0.67;

    // Cor base dielétrica escura vs condutor metálico neutro
    const isConductor = baseF0 > 0.35;
    const baseR = isConductor ? 24 : 18;
    const baseG = isConductor ? 28 : 22;
    const baseB = isConductor ? 36 : 30;

    for (let py = 0; py < dim; py++) {
      const ny = (py + 0.5 - half) / r;
      for (let px = 0; px < dim; px++) {
        const nx = (px + 0.5 - half) / r;
        const r2 = nx * nx + ny * ny;
        const idx = (py * dim + px) * 4;

        if (r2 > 1) {
          data[idx + 3] = 0;
          continue;
        }

        const nz = Math.sqrt(Math.max(0, 1 - r2));
        // View vector V = (0, 0, 1) -> N·V = nz
        const fresnel = schlickFresnel(baseF0, nz);

        // Difuso Lambertiano contido
        const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);
        const diff = (1 - fresnel) * (0.18 + 0.42 * ndotl);

        // Reflexo de ambiente técnico (horizonte + softbox superior frio)
        const reflY = 2 * nz * ny; // aproximação do vetor refletido de V=(0,0,1)
        const envStudio = clamp(0.55 - reflY * 0.45, 0.15, 1.0);

        // Destaque especular Blinn-Phong
        const hx = lx;
        const hy = ly;
        const hz = lz + 1;
        const hLen = Math.hypot(hx, hy, hz);
        const ndoth = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
        const spec = Math.pow(ndoth, 42) * (0.35 + baseF0 * 0.65);

        // Antialiasing suave na silhueta da esfera
        const edgeAlpha = clamp((1 - Math.sqrt(r2)) * r * 1.35, 0, 1);

        const rCol =
          baseR * diff + fresnel * (112 * envStudio + 115) + spec * 210;
        const gCol =
          baseG * diff + fresnel * (148 * envStudio + 115) + spec * 225;
        const bCol =
          baseB * diff + fresnel * (205 * envStudio + 120) + spec * 245;

        data[idx] = clamp(Math.round(rCol), 0, 245);
        data[idx + 1] = clamp(Math.round(gCol), 0, 247);
        data[idx + 2] = clamp(Math.round(bCol), 0, 250);
        data[idx + 3] = Math.round(edgeAlpha * 255);
      }
    }

    bctx.putImageData(img, 0, 0);
    return buf;
  }, []);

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

    const splitX = Math.round(size.width * 0.44);
    const thetaDeg = angleRef.current;
    const thetaRad = (thetaDeg * Math.PI) / 180;
    const cosTheta = Math.cos(thetaRad);
    const reflectance = schlickFresnel(f0, cosTheta);

    ctx.save();

    // Divisor vertical hairline
    ctx.strokeStyle = DEMO_PALETTE.borderSubtle;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX + 0.5, 0);
    ctx.lineTo(splitX + 0.5, size.height);
    ctx.stroke();

    // === ESQUERDA: ESFERA SOMBREADA PROCEDURALMENTE ===
    const cx = splitX * 0.5;
    const cy = size.height * 0.5;
    const sphereR = Math.min(splitX * 0.34, size.height * 0.34, 96);

    const sphereTex = renderSphereTexture(sphereR, f0);
    ctx.drawImage(
      sphereTex,
      cx - sphereTex.width * 0.5,
      cy - sphereTex.height * 0.5,
    );

    // Contorno técnico sutil da esfera
    ctx.strokeStyle = "rgba(241, 243, 247, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, sphereR, 0, Math.PI * 2);
    ctx.stroke();

    // Anel de incidência θ sobre a projeção da esfera (raio projetado = R * sin(θ))
    const ringR = sphereR * Math.sin(thetaRad);
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "rgba(226, 168, 59, 0.72)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1, ringR), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Ponto de amostragem na circunferência do ângulo θ
    const probeX = cx + ringR;
    ctx.beginPath();
    ctx.arc(probeX, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = DEMO_PALETTE.accentAmber;
    ctx.fill();

    // Legenda técnica discreta sob a esfera
    ctx.font = "10px var(--font-jetbrains-mono), monospace";
    ctx.fillStyle = DEMO_PALETTE.inkMuted;
    ctx.textAlign = "center";
    ctx.fillText(`N·V = ${cosTheta.toFixed(2)}`, cx, cy + sphereR + 22);

    // === DIREITA: CURVA DE REFLETÂNCIA F(θ) VS θ ===
    const plotLeft = splitX + 40;
    const plotRight = size.width - 22;
    const plotTop = 30;
    const plotBottom = size.height - 38;
    const plotW = Math.max(80, plotRight - plotLeft);
    const plotH = Math.max(80, plotBottom - plotTop);

    // Eixos X e Y
    ctx.strokeStyle = "rgba(156, 163, 178, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotLeft, plotTop);
    ctx.lineTo(plotLeft, plotBottom);
    ctx.lineTo(plotRight, plotBottom);
    ctx.stroke();

    // Rótulos de grade do gráfico
    ctx.font = "10px var(--font-jetbrains-mono), monospace";
    ctx.fillStyle = DEMO_PALETTE.inkMuted;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const yTick of [0, 0.5, 1]) {
      const py = plotBottom - yTick * plotH;
      ctx.fillText(yTick.toFixed(1), plotLeft - 7, py);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (const degTick of [0, 30, 60, 90]) {
      const px = plotLeft + (degTick / 90) * plotW;
      ctx.fillText(`${degTick}°`, px, plotBottom + 8);
    }

    ctx.textAlign = "left";
    ctx.fillText("F(θ)", plotLeft + 6, plotTop - 16);

    // Linha de base F0
    const f0Y = plotBottom - f0 * plotH;
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "rgba(56, 185, 126, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotLeft, f0Y);
    ctx.lineTo(plotRight, f0Y);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = DEMO_PALETTE.accentGreen;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(`F₀=${f0.toFixed(2)}`, plotRight, f0Y - 3);

    // Área preenchida sutil sob a curva de Schlick
    ctx.beginPath();
    ctx.moveTo(plotLeft, plotBottom);
    for (let deg = 0; deg <= 90; deg += 1) {
      const px = plotLeft + (deg / 90) * plotW;
      const val = schlickFresnel(f0, Math.cos((deg * Math.PI) / 180));
      const py = plotBottom - val * plotH;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(plotRight, plotBottom);
    ctx.closePath();
    ctx.fillStyle = "rgba(107, 164, 255, 0.08)";
    ctx.fill();

    // Curva principal F(θ)
    ctx.beginPath();
    for (let deg = 0; deg <= 90; deg += 1) {
      const px = plotLeft + (deg / 90) * plotW;
      const val = schlickFresnel(f0, Math.cos((deg * Math.PI) / 180));
      const py = plotBottom - val * plotH;
      if (deg === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = DEMO_PALETTE.accentBlue;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Sonda ativa no ângulo θ
    const curX = plotLeft + (thetaDeg / 90) * plotW;
    const curY = plotBottom - reflectance * plotH;

    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = "rgba(226, 168, 59, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(curX, plotBottom);
    ctx.lineTo(curX, curY);
    ctx.lineTo(plotLeft, curY);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(curX, curY, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = DEMO_PALETTE.accentAmber;
    ctx.fill();

    // Readout no ponto
    ctx.font = "11px var(--font-jetbrains-mono), monospace";
    ctx.fillStyle = DEMO_PALETTE.inkPrimary;
    ctx.textAlign = curX > plotRight - 96 ? "right" : "left";
    ctx.textBaseline = "bottom";
    const textX = curX > plotRight - 96 ? curX - 8 : curX + 8;
    const textY = Math.max(plotTop + 14, curY - 6);
    ctx.fillText(
      `θ=${Math.round(thetaDeg)}° · F=${reflectance.toFixed(2)}`,
      textX,
      textY,
    );

    ctx.restore();

    if (onTelemetry) {
      const now = performance.now();
      if (now - lastTelemetryRef.current > 100) {
        lastTelemetryRef.current = now;
        onTelemetry([
          { label: "F₀", value: f0.toFixed(2) },
          { label: "θ", value: `${Math.round(thetaDeg)}°` },
          { label: "F(θ)", value: `${(reflectance * 100).toFixed(1)}%` },
        ]);
      }
    }
  }, [f0, onTelemetry, renderSphereTexture, size]);

  useEffect(() => {
    angleRef.current = 64;
    renderFrame();
  }, [resetSignal, renderFrame]);

  useEffect(() => {
    renderFrame();
  }, [f0, size, renderFrame]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    let dir = 1;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!hoveringGraphRef.current) {
        angleRef.current += dir * dt * 24;
        if (angleRef.current >= 89) {
          angleRef.current = 89;
          dir = -1;
        } else if (angleRef.current <= 2) {
          angleRef.current = 2;
          dir = 1;
        }
        renderFrame();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, renderFrame]);

  const handlePresetChange = (next: MaterialPreset) => {
    setPreset(next);
    setF0(PRESET_F0[next]);
  };

  const handleF0SliderChange = (next: number) => {
    setF0(next);
  };

  const scrubGraphAngle = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e, canvas);
    const splitX = size.width * 0.44;
    const plotLeft = splitX + 40;
    const plotRight = size.width - 22;
    if (pt.x >= splitX) {
      hoveringGraphRef.current = true;
      const ratio = clamp((pt.x - plotLeft) / Math.max(1, plotRight - plotLeft), 0, 1);
      angleRef.current = ratio * 90;
      renderFrame();
    } else {
      hoveringGraphRef.current = false;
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
          onPointerMove={scrubGraphAngle}
          onPointerDown={scrubGraphAngle}
          onPointerLeave={() => {
            hoveringGraphRef.current = false;
          }}
          role="img"
          aria-label="Visualizador interativo da equação de Schlick Fresnel com esfera procedural e curva de refletância."
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSlider
          id="fresnel-f0"
          label="Base F₀"
          min={0.02}
          max={0.85}
          step={0.01}
          value={f0}
          displayValue={f0.toFixed(2)}
          onChange={handleF0SliderChange}
        />
        <DemoSegmented
          label="Material"
          value={preset}
          options={[
            { value: "agua", label: "Água" },
            { value: "vidro", label: "Vidro" },
            { value: "diamante", label: "Diamante" },
            { value: "metal", label: "Metal" },
          ]}
          onChange={handlePresetChange}
        />
      </DemoControlBar>
    </div>
  );
}
