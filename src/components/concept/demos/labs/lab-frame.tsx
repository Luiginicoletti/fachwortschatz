"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useI18n } from "@/i18n/provider";
import { useCanvasSize } from "../canvas-utils";
import {
  DemoControlBar,
  DemoSegmented,
  DemoSlider,
  DemoToggle,
} from "../demo-controls";
import type { DemoComponentProps } from "../types";
import { LabStatus } from "./lab-status";
import type { Lab, LabPointer, LabRunner, LabValues } from "./lab-types";

const REPORT_INTERVAL_MS = 200;

function initialValues(lab: Lab, conceptSlug?: string): LabValues {
  return {
    ...Object.fromEntries(
      lab.controls.map((control) => [control.key, control.initial]),
    ),
    ...(conceptSlug ? lab.presets?.[conceptSlug] : undefined),
  };
}

async function createRunner(
  canvas: HTMLCanvasElement,
  lab: Lab,
  size: { width: number; height: number; dpr: number },
): Promise<() => LabRunner> {
  if (lab.kind === "shader") {
    const { createShaderRunner } = await import("./shader-runner");
    return () => createShaderRunner(canvas, lab, size);
  }
  const { createCanvasRunner } = await import("./canvas-runner");
  return () => createCanvasRunner(canvas, lab, size);
}

/**
 * Moldura comum dos labs: cuida de tamanho, cursor, pausa, visibilidade, erro e
 * controles. Cada lab só descreve os parâmetros e o que desenhar.
 */
export function LabFrame({
  lab,
  isPlaying,
  resetSignal,
  conceptSlug,
  onTelemetry,
  onAvailabilityChange,
}: DemoComponentProps & { lab: Lab }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runnerRef = useRef<LabRunner | null>(null);
  const redrawRef = useRef<() => void>(() => {});
  const pointerRef = useRef<LabPointer>({
    x: lab.pointer[0],
    y: lab.pointer[1],
    down: false,
  });
  const size = useCanvasSize(containerRef);
  const { width, height, dpr } = size;
  const [values, setValues] = useState(() => initialValues(lab, conceptSlug));
  const [handledReset, setHandledReset] = useState(resetSignal);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const latestRef = useRef({ values, isPlaying });

  if (handledReset !== resetSignal) {
    setHandledReset(resetSignal);
    setValues(initialValues(lab, conceptSlug));
  }

  useEffect(() => {
    latestRef.current = { values, isPlaying };
    redrawRef.current();
  }, [values, isPlaying]);

  useEffect(() => {
    onAvailabilityChange?.(status !== "error");
  }, [status, onAvailabilityChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let started = false;
    let visible = false;
    let frame = 0;
    let previous = 0;
    let lastReport = -Infinity;
    pointerRef.current = { x: lab.pointer[0], y: lab.pointer[1], down: false };

    const isRunning = () =>
      latestRef.current.isPlaying && (lab.kind === "canvas" || lab.animated);

    function report(now: number, force: boolean) {
      if (!force && now - lastReport < REPORT_INTERVAL_MS) return;
      lastReport = now;
      const items =
        runnerRef.current?.telemetry?.(en) ??
        lab.telemetry?.(latestRef.current.values, pointerRef.current, en);
      if (items) onTelemetry?.(items);
    }

    function tick(now: number) {
      frame = 0;
      const runner = runnerRef.current;
      if (!runner || !visible) return;
      const running = isRunning();
      const dt = running && previous ? (now - previous) / 1000 : 0;
      previous = running ? now : 0;
      runner.frame(dt, latestRef.current.values, pointerRef.current);
      report(now, !running);
      if (running) frame = requestAnimationFrame(tick);
    }
    function redraw() {
      if (!frame && visible && runnerRef.current) {
        frame = requestAnimationFrame(tick);
      }
    }
    function fail() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      runnerRef.current = null;
      setStatus("error");
      onTelemetry?.([]);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        previous = 0;
        return;
      }
      if (started) {
        redraw();
        return;
      }
      started = true;
      createRunner(canvas, lab, { width, height, dpr })
        .then((start) => {
          if (disposed) return;
          runnerRef.current = start();
          setStatus("ready");
          redraw();
        })
        .catch((error: unknown) => {
          if (process.env.NODE_ENV === "development") console.error(error);
          fail();
        });
    });
    redrawRef.current = redraw;
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", fail);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", fail);
      runnerRef.current?.dispose();
      runnerRef.current = null;
      redrawRef.current = () => {};
    };
  }, [lab, width, height, dpr, retry, resetSignal, en, onTelemetry]);

  const movePointer = useCallback((event: ReactPointerEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = 1 - (event.clientY - rect.top) / rect.height;
    pointerRef.current.x = Math.min(1, Math.max(0, x));
    pointerRef.current.y = Math.min(1, Math.max(0, y));
    redrawRef.current();
  }, []);

  const release = useCallback(() => {
    if (!pointerRef.current.down) return;
    pointerRef.current.down = false;
    runnerRef.current?.release?.();
    redrawRef.current();
  }, []);

  const text = (label: { pt: string; en: string }) => label[locale];
  const setValue = (key: string, value: number) =>
    setValues((current) => ({ ...current, [key]: value }));

  return (
    <>
      <div
        ref={containerRef}
        className="relative h-[290px] sm:h-[380px] bg-[var(--bg-canvas)]"
      >
        <canvas
          ref={canvasRef}
          key={retry}
          role="img"
          aria-label={text(lab.canvasLabel)}
          className="block h-full w-full cursor-crosshair touch-pan-y"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            movePointer(event);
            pointerRef.current.down = true;
            const { x, y } = pointerRef.current;
            runnerRef.current?.press?.(
              x * width,
              (1 - y) * height,
              latestRef.current.values,
            );
          }}
          onPointerMove={(event) => {
            if (event.isPrimary) movePointer(event);
          }}
          onPointerUp={release}
          onPointerCancel={release}
        />
        {status !== "ready" ? (
          <LabStatus
            failed={status === "error"}
            onRetry={() => {
              setStatus("loading");
              setRetry((count) => count + 1);
            }}
          />
        ) : null}
      </div>

      {status !== "error" ? (
        <DemoControlBar className="gap-x-4">
          {lab.controls.map((control) => {
            const value = values[control.key];
            if (control.kind === "range") {
              return (
                <DemoSlider
                  key={control.key}
                  id={`lab-${control.key}`}
                  label={text(control.label)}
                  value={value}
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  displayValue={control.format?.(value) ?? value.toFixed(2)}
                  onChange={(next) => setValue(control.key, next)}
                />
              );
            }
            if (control.kind === "choice") {
              return (
                <DemoSegmented
                  key={control.key}
                  label={text(control.label)}
                  value={String(value)}
                  options={control.options.map((option) => ({
                    value: String(option.value),
                    label: text(option.label),
                  }))}
                  onChange={(next) => setValue(control.key, Number(next))}
                />
              );
            }
            return (
              <DemoToggle
                key={control.key}
                label={text(control.label)}
                pressed={value === 1}
                onPressedChange={(on) => setValue(control.key, on ? 1 : 0)}
              />
            );
          })}
        </DemoControlBar>
      ) : null}
    </>
  );
}
