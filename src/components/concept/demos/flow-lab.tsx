"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import {
  getCanvasPoint,
  prepareHiDPICanvas,
  useCanvasSize,
} from "./canvas-utils";
import {
  DemoControlBar,
  DemoSegmented,
  DemoSlider,
  DemoToggle,
} from "./demo-controls";
import type { Mode, Settings } from "./flow/simulations";
import type { DemoComponentProps } from "./types";

const defaults: Settings = {
  rate: 440,
  gravity: 300,
  speed: 1,
  frequency: 1.65,
  warm: false,
  vectors: false,
};

function FlowLab({
  mode,
  isPlaying,
  resetSignal,
  onTelemetry,
  onAvailabilityChange,
}: DemoComponentProps & { mode: Mode }) {
  const en = useI18n().locale === "en";
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useCanvasSize(container);
  const [settings, setSettings] = useState(defaults);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retry, setRetry] = useState(0);
  const controls = useRef<{
    inject(x: number, y: number): void;
    update(value: Settings, playing: boolean): void;
    advance(): void;
  } | null>(null);
  const current = useRef({ settings, isPlaying });
  const frequency = settings.frequency;
  const particles = mode === "particle-system";
  const curl = mode === "curl-noise";

  useEffect(() => {
    current.current = { settings, isPlaying };
    controls.current?.update(settings, isPlaying);
  }, [settings, isPlaying]);

  useEffect(() => {
    onAvailabilityChange?.(status === "ready");
  }, [status, onAvailabilityChange]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let disposed = false,
      visible = false,
      started = false;
    let frame = 0;
    const dt = particles ? 1 / 60 : 1 / 30;
    let previous = 0,
      accumulated = 0,
      lastReport = -Infinity;
    function fail() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      controls.current = null;
      setStatus("error");
      onTelemetry?.([]);
    }
    async function load() {
      const { simulations } = await import("./flow/simulations");
      if (disposed || !element) return;
      const ctx = prepareHiDPICanvas(element, size);
      if (!ctx) return fail();
      const params = { ...current.current.settings };
      const simulation = simulations[mode](size.width, size.height, params);
      let playing = current.current.isPlaying;
      function draw(force = false) {
        simulation.draw(ctx!);
        const now = performance.now();
        if (force || (particles && now - lastReport > 200)) {
          lastReport = now;
          onTelemetry?.(simulation.info(en));
        }
      }
      function tick(now: number) {
        accumulated += previous ? Math.min(0.1, (now - previous) / 1000) : 0;
        previous = now;
        if (accumulated >= dt) {
          while (accumulated >= dt) {
            simulation.step(dt);
            accumulated -= dt;
          }
          draw();
        }
        frame = requestAnimationFrame(tick);
      }
      function update(value: Settings, play: boolean) {
        Object.assign(params, value);
        playing = play;
        if (visible && playing && !frame) frame = requestAnimationFrame(tick);
        if (!visible || !playing) {
          cancelAnimationFrame(frame);
          previous = frame = 0;
        }
        draw(true);
      }
      controls.current = {
        inject(x, y) {
          simulation.inject(x, y);
          draw(true);
        },
        advance() {
          simulation.step(dt);
          draw(true);
        },
        update,
      };
      update(params, playing);
      setStatus("ready");
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!started && visible) {
        started = true;
        load().catch(fail);
      } else
        controls.current?.update(
          current.current.settings,
          current.current.isPlaying,
        );
    });
    observer.observe(element);
    element.addEventListener("contextlost", fail);
    return () => {
      disposed = true;
      controls.current = null;
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener("contextlost", fail);
    };
  }, [size, retry, resetSignal, frequency, mode, en, particles, onTelemetry]);

  function change(patch: Partial<Settings>) {
    setSettings((prev) => ({ ...prev, ...patch }));
  }
  const action = particles
    ? en
      ? "Burst"
      : "Rajada"
    : curl
      ? en
        ? "Add tracers"
        : "Soltar traçadores"
      : en
        ? "Add ink"
        : "Pingar tinta";
  return (
    <>
      <div
        ref={container}
        className="relative h-[270px] sm:h-[340px] bg-[var(--bg-canvas)]"
      >
        <canvas
          ref={canvas}
          key={retry}
          aria-label={en ? "Interactive simulation" : "Simulação interativa"}
          className="block h-full w-full cursor-crosshair touch-pan-y"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            const { x, y } = getCanvasPoint(event, event.currentTarget);
            controls.current?.inject(x, y);
          }}
          onPointerMove={(event) => {
            if (
              !event.currentTarget.hasPointerCapture(event.pointerId) ||
              !event.isPrimary
            )
              return;
            const { x, y } = getCanvasPoint(event, event.currentTarget);
            if (x >= 0 && x < size.width && y >= 0 && y < size.height)
              controls.current?.inject(x, y);
          }}
        />
        {status !== "ready" && (
          <div
            role="status"
            className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-[var(--bg-canvas)] px-5 text-center text-sm text-[var(--text-secondary)]"
          >
            {status === "loading" ? (
              en ? (
                "Loading simulation…"
              ) : (
                "Carregando simulação…"
              )
            ) : (
              <>
                {en
                  ? "The simulation could not start."
                  : "Não foi possível iniciar a simulação."}
                <Button
                  onClick={() => {
                    setStatus("loading");
                    setRetry((n) => n + 1);
                  }}
                >
                  {en ? "Try again" : "Tentar novamente"}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      {status === "ready" && (
        <DemoControlBar className="gap-x-4">
          {particles ? (
            <>
              <DemoSlider
                id="flow-rate"
                label={en ? "Emission" : "Emissão"}
                value={settings.rate}
                min={0}
                max={700}
                step={20}
                displayValue={settings.rate + "/s"}
                onChange={(rate) => change({ rate })}
              />
              <DemoSlider
                id="flow-gravity"
                label={en ? "Gravity" : "Gravidade"}
                value={settings.gravity}
                min={0}
                max={600}
                step={20}
                displayValue={settings.gravity + " px/s²"}
                onChange={(gravity) => change({ gravity })}
              />
            </>
          ) : (
            <>
              <DemoSlider
                id="flow-speed"
                label={en ? "Speed" : "Velocidade"}
                value={settings.speed}
                min={0.25}
                max={2}
                step={0.25}
                displayValue={settings.speed + "×"}
                onChange={(speed) => change({ speed })}
              />
              {curl ? (
                <>
                  <DemoSlider
                    id="flow-frequency"
                    label={en ? "Frequency" : "Frequência"}
                    value={settings.frequency}
                    min={1}
                    max={4}
                    step={0.05}
                    displayValue={settings.frequency.toFixed(2)}
                    onChange={(frequency) => change({ frequency })}
                  />
                  <DemoToggle
                    label={en ? "Vectors" : "Vetores"}
                    pressed={settings.vectors}
                    onPressedChange={(vectors) => change({ vectors })}
                  />
                </>
              ) : (
                <DemoSegmented
                  label={en ? "Ink" : "Tinta"}
                  value={settings.warm ? "gold" : "blue"}
                  options={[
                    { label: en ? "Blue" : "Azul", value: "blue" },
                    { label: en ? "Amber" : "Âmbar", value: "gold" },
                  ]}
                  onChange={(value) => change({ warm: value === "gold" })}
                />
              )}
            </>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() =>
                controls.current?.inject(
                  size.width * 0.5,
                  size.height * (particles ? 0.86 : 0.5),
                )
              }
            >
              {action}
            </Button>
            {!isPlaying && (
              <Button size="sm" onClick={() => controls.current?.advance()}>
                {en ? "Step" : "Um passo"}
              </Button>
            )}
          </div>
        </DemoControlBar>
      )}
    </>
  );
}

export function ParticleSystemDemo(props: DemoComponentProps) {
  return <FlowLab {...props} mode="particle-system" />;
}
export function CurlNoiseDemo(props: DemoComponentProps) {
  return <FlowLab {...props} mode="curl-noise" />;
}
export function AdvectionDemo(props: DemoComponentProps) {
  return <FlowLab {...props} mode="advection" />;
}
