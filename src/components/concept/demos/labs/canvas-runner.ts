import { prepareHiDPICanvas, type CanvasSize } from "../canvas-utils";
import type { CanvasLab, LabRunner } from "./lab-types";

const STEP = 1 / 120;

export function createCanvasRunner(
  canvas: HTMLCanvasElement,
  lab: CanvasLab,
  size: CanvasSize,
): LabRunner {
  const context = prepareHiDPICanvas(canvas, size);
  if (!context) throw new Error("Canvas 2D unavailable");
  const simulation = lab.create(size.width, size.height);
  let accumulated = 0;

  return {
    frame(dt, values, pointer) {
      accumulated += Math.min(dt, 0.1);
      while (accumulated >= STEP) {
        simulation.step(STEP, values, pointer);
        accumulated -= STEP;
      }
      simulation.draw(context, values);
    },
    press: (x, y, values) => simulation.press?.(x, y, values),
    release: () => simulation.release?.(),
    telemetry: simulation.telemetry && ((en) => simulation.telemetry!(en)),
    dispose() {},
  };
}
