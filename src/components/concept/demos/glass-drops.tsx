"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import { createRng, useCanvasSize } from "./canvas-utils";
import { DemoControlBar, DemoSlider } from "./demo-controls";
import { createGlassDrops } from "./glass/simulation";
import type { DemoComponentProps } from "./types";

const STEP = 1 / 120;

export function GlassDropsDemo({
  isPlaying,
  resetSignal,
  onTelemetry,
  onAvailabilityChange,
}: DemoComponentProps) {
  const en = useI18n().locale === "en";
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height, dpr } = useCanvasSize(container);
  const [radius, setRadius] = useState(8);
  const [stick, setStick] = useState(9);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retry, setRetry] = useState(0);
  const settings = useRef({ isPlaying, stick });
  const controls = useRef<{
    impact(x: number, y: number, r: number): void;
    reset(): void;
    wake(): void;
  } | null>(null);

  useEffect(() => {
    onAvailabilityChange?.(status === "ready");
  }, [onAvailabilityChange, status]);

  useEffect(() => {
    settings.current = { isPlaying, stick };
    controls.current?.wake();
  }, [isPlaying, stick]);

  useEffect(() => {
    controls.current?.reset();
  }, [resetSignal]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let disposed = false;
    let visible = false;
    let frame = 0;
    let previous = 0;
    let accumulated = 0;
    let lastReport = 0;
    let release: (() => void) | undefined;
    let drops: ReturnType<typeof createGlassDrops>;

    function fail() {
      if (disposed) return;
      controls.current = null;
      cancelAnimationFrame(frame);
      setStatus("error");
      onTelemetry?.([]);
    }

    async function load() {
      const { createGlassRenderer } = await import("./glass/renderer");
      if (disposed || !el) return;
      const renderer = createGlassRenderer(el, width, height, dpr);
      release = renderer.dispose;

      function draw(now: number, force = false) {
        renderer.draw(drops.write(renderer.data));
        if (force || now - lastReport > 200 || !drops.count) {
          onTelemetry?.([
            { label: en ? "Drops" : "Gotas", value: String(drops.count) },
            {
              label: en ? "Moving" : "Em movimento",
              value: String(drops.moving),
            },
          ]);
          lastReport = now;
        }
      }
      function wake() {
        if (!frame && visible && settings.current.isPlaying && drops.count) {
          frame = requestAnimationFrame(tick);
        }
      }
      function tick(now: number) {
        frame = 0;
        if (!visible || !settings.current.isPlaying) {
          previous = 0;
          return;
        }
        accumulated += previous
          ? Math.min(0.05, (now - previous) / 1000)
          : STEP;
        previous = now;
        while (accumulated >= STEP) {
          drops.step(STEP, settings.current.stick);
          accumulated -= STEP;
        }
        draw(now);
        wake();
      }
      function reset() {
        const random = createRng(41);
        drops = createGlassDrops(width, height, createRng(81));
        for (let i = 0; i < width / 7; i++) {
          drops.add(
            random() * width,
            random() * height,
            1.2 + random() ** 2 * 6,
          );
        }
        drops.impact(width * 0.64, height * 0.18, 13);
        drops.impact(width * 0.23, height * 0.37, 10);
        accumulated = previous = 0;
        draw(performance.now(), true);
        wake();
      }
      controls.current = {
        impact(x, y, r) {
          drops.impact(x, y, r);
          draw(performance.now(), true);
          wake();
        },
        reset,
        wake,
      };
      reset();
      setStatus("ready");
    }

    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      if (!started) {
        started = true;
        load().catch(fail);
      } else controls.current?.wake();
    });
    observer.observe(el);
    el.addEventListener("webglcontextlost", fail);
    return () => {
      disposed = true;
      observer.disconnect();
      el.removeEventListener("webglcontextlost", fail);
      controls.current = null;
      cancelAnimationFrame(frame);
      release?.();
    };
  }, [width, height, dpr, retry, en, onTelemetry]);

  return (
    <>
      <div
        ref={container}
        className="relative h-[280px] sm:h-[340px] bg-[var(--bg-canvas)]"
      >
        <canvas
          ref={canvas}
          key={retry}
          className="block w-full h-full cursor-crosshair touch-manipulation"
          aria-label={
            en ? "Water droplets on a window" : "Gotas de água sobre uma janela"
          }
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            controls.current?.impact(
              event.clientX - rect.left,
              event.clientY - rect.top,
              radius,
            );
          }}
        />
        {status !== "ready" && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)] p-5 text-center text-sm text-[var(--text-secondary)]"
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
                  ? "Could not start the simulation. Check WebGL 2 support."
                  : "A simulação não está disponível. Confira o suporte a WebGL 2."}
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
        <DemoControlBar>
          <DemoSlider
            id="glass-radius"
            label={en ? "Drop radius" : "Raio da gota"}
            value={radius}
            displayValue={radius + " px"}
            min={2}
            max={18}
            onChange={setRadius}
          />
          <DemoSlider
            id="glass-stick"
            label={en ? "Critical radius" : "Raio crítico"}
            value={stick}
            displayValue={stick + " px"}
            min={4}
            max={16}
            onChange={setStick}
          />
          <Button
            size="sm"
            onClick={() =>
              controls.current?.impact(width / 2, height / 4, radius)
            }
          >
            {en ? "Add drop" : "Adicionar gota"}
          </Button>
        </DemoControlBar>
      )}
    </>
  );
}
