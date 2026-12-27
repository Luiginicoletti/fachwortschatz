import { drawTechnicalGrid } from "../../canvas-utils";
import { DEMO_PALETTE } from "../../types";
import type { CanvasLab } from "../lab-types";

interface Point {
  x: number;
  y: number;
}

const GRAB_RADIUS = 26;
const SAMPLES = 28;

/**
 * Trecho entre `p1` e `p2` pelo esquema de Barry-Goldman. `alpha` define o
 * espaçamento dos nós: 0 uniforme, 0,5 centrípeta, 1 cordal.
 */
function segment(
  [p0, p1, p2, p3]: readonly Point[],
  alpha: number,
  u: number,
): Point {
  const knot = (t: number, a: Point, b: Point) =>
    t + Math.max(1e-4, Math.pow(Math.hypot(b.x - a.x, b.y - a.y), alpha));
  const t0 = 0;
  const t1 = knot(t0, p0, p1);
  const t2 = knot(t1, p1, p2);
  const t3 = knot(t2, p2, p3);
  const t = t1 + (t2 - t1) * u;
  const mix = (a: Point, b: Point, ta: number, tb: number): Point => {
    const k = (t - ta) / (tb - ta);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  };
  const a1 = mix(p0, p1, t0, t1);
  const a2 = mix(p1, p2, t1, t2);
  const a3 = mix(p2, p3, t2, t3);
  return mix(mix(a1, a2, t0, t2), mix(a2, a3, t1, t3), t1, t2);
}

export const catmullRomLab: CanvasLab = {
  kind: "canvas",
  pointer: [0.5, 0.5],
  canvasLabel: {
    pt: "Curva suave que passa por todos os pontos arrastáveis",
    en: "Smooth curve that passes through every draggable point",
  },
  controls: [
    {
      kind: "choice",
      key: "alpha",
      label: { pt: "Variante", en: "Variant" },
      initial: 0.5,
      options: [
        { value: 0, label: { pt: "Uniforme", en: "Uniform" } },
        { value: 0.5, label: { pt: "Centrípeta", en: "Centripetal" } },
        { value: 1, label: { pt: "Cordal", en: "Chordal" } },
      ],
    },
    {
      kind: "range",
      key: "speed",
      label: { pt: "Velocidade", en: "Speed" },
      min: 0,
      max: 3,
      step: 0.1,
      initial: 1,
      format: (value) => `${value.toFixed(1)}×`,
    },
    {
      kind: "toggle",
      key: "compare",
      label: { pt: "Comparar as três", en: "Compare all three" },
      initial: 0,
    },
  ],
  create(width, height) {
    const points: Point[] = (
      [
        [0.09, 0.62],
        [0.25, 0.24],
        [0.33, 0.3],
        [0.5, 0.78],
        [0.66, 0.26],
        [0.74, 0.7],
        [0.91, 0.36],
      ] as const
    ).map(([x, y]) => ({ x: x * width, y: y * height }));
    let dragged = -1;
    let travel = 0;

    const neighborhood = (index: number): Point[] => {
      const first = points[0];
      const last = points[points.length - 1];
      const mirror = (a: Point, b: Point) => ({
        x: 2 * a.x - b.x,
        y: 2 * a.y - b.y,
      });
      return [
        points[index - 1] ?? mirror(first, points[1]),
        points[index],
        points[index + 1],
        points[index + 2] ?? mirror(last, points[points.length - 2]),
      ];
    };
    const at = (position: number, alpha: number): Point => {
      const index = Math.min(points.length - 2, Math.floor(position));
      return segment(neighborhood(index), alpha, position - index);
    };
    function trace(ctx: CanvasRenderingContext2D, alpha: number) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i <= (points.length - 1) * SAMPLES; i += 1) {
        const point = at(i / SAMPLES, alpha);
        ctx.lineTo(point.x, point.y);
      }
      ctx.stroke();
    }

    return {
      step(dt, values, pointer) {
        travel = (travel + dt * values.speed * 0.9) % (points.length - 1);
        if (dragged >= 0) {
          points[dragged] = {
            x: pointer.x * width,
            y: (1 - pointer.y) * height,
          };
        }
      },
      draw(ctx, values) {
        drawTechnicalGrid(ctx, width, height);
        ctx.strokeStyle = DEMO_PALETTE.gridMajor;
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        points.forEach((point, index) =>
          index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y),
        );
        ctx.stroke();
        ctx.setLineDash([]);

        if (values.compare) {
          ctx.lineWidth = 1.8;
          for (const [alpha, color] of [
            [0, DEMO_PALETTE.accentRed],
            [0.5, DEMO_PALETTE.accentBlue],
            [1, DEMO_PALETTE.accentAmber],
          ] as const) {
            if (alpha === values.alpha) continue;
            ctx.strokeStyle = color;
            ctx.globalAlpha = 0.55;
            trace(ctx, alpha);
          }
          ctx.globalAlpha = 1;
        }
        ctx.lineWidth = 3.5;
        ctx.strokeStyle =
          values.alpha === 0
            ? DEMO_PALETTE.accentRed
            : values.alpha === 1
              ? DEMO_PALETTE.accentAmber
              : DEMO_PALETTE.accentBlue;
        trace(ctx, values.alpha);

        for (const point of points) {
          ctx.fillStyle = DEMO_PALETTE.bgCanvas;
          ctx.strokeStyle = DEMO_PALETTE.inkPrimary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(point.x, point.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        const rider = at(travel, values.alpha);
        ctx.fillStyle = DEMO_PALETTE.accentGreen;
        ctx.beginPath();
        ctx.arc(rider.x, rider.y, 6, 0, Math.PI * 2);
        ctx.fill();
      },
      press(x, y) {
        dragged = points.findIndex(
          (point) => Math.hypot(point.x - x, point.y - y) < GRAB_RADIUS,
        );
      },
      release() {
        dragged = -1;
      },
    };
  },
};
