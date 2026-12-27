import { DEMO_PALETTE } from "../../types";
import { drawTechnicalGrid } from "../../canvas-utils";
import type { CanvasLab } from "../lab-types";

interface Joint {
  x: number;
  y: number;
}

/** Coloca `point` à distância `length` de `anchor`, na direção em que já estava. */
function reach(point: Joint, anchor: Joint, length: number): Joint {
  const dx = point.x - anchor.x;
  const dy = point.y - anchor.y;
  const distance = Math.hypot(dx, dy) || 1;
  return {
    x: anchor.x + (dx / distance) * length,
    y: anchor.y + (dy / distance) * length,
  };
}

export const inverseKinematicsLab: CanvasLab = {
  kind: "canvas",
  pointer: [0.62, 0.62],
  canvasLabel: {
    pt: "Braço articulado que alcança o cursor",
    en: "Jointed arm that reaches for the cursor",
  },
  controls: [
    {
      kind: "range",
      key: "bones",
      label: { pt: "Ossos", en: "Bones" },
      min: 2,
      max: 10,
      step: 1,
      initial: 4,
      format: String,
    },
    {
      kind: "range",
      key: "iterations",
      label: { pt: "Iterações", en: "Iterations" },
      min: 1,
      max: 12,
      step: 1,
      initial: 8,
      format: String,
    },
    {
      kind: "toggle",
      key: "circles",
      label: { pt: "Alcance", en: "Reach" },
      initial: 1,
    },
  ],
  create(width, height) {
    const base = { x: width / 2, y: height * 0.86 };
    const span = Math.min(width * 0.46, height * 0.74);
    let joints: Joint[] = [];
    let target: Joint = { x: width * 0.72, y: height * 0.3 };
    let error = 0;

    function build(bones: number) {
      joints = Array.from({ length: bones + 1 }, (_, index) => ({
        x: base.x + Math.sin(index * 0.5) * 8,
        y: base.y - (span * index) / bones,
      }));
    }

    return {
      step(dt, values, pointer) {
        const bones = values.bones;
        if (joints.length !== bones + 1) build(bones);
        const length = span / bones;
        const follow = 1 - Math.exp(-dt * 14);
        target = {
          x: target.x + (pointer.x * width - target.x) * follow,
          y: target.y + ((1 - pointer.y) * height - target.y) * follow,
        };

        // FABRIK: da ponta para a base, depois da base para a ponta.
        for (let pass = 0; pass < values.iterations; pass += 1) {
          joints[bones] = { ...target };
          for (let i = bones - 1; i >= 0; i -= 1) {
            joints[i] = reach(joints[i], joints[i + 1], length);
          }
          joints[0] = { ...base };
          for (let i = 1; i <= bones; i += 1) {
            joints[i] = reach(joints[i], joints[i - 1], length);
          }
        }
        const tip = joints[bones];
        error = Math.hypot(tip.x - target.x, tip.y - target.y);
      },
      draw(ctx, values) {
        drawTechnicalGrid(ctx, width, height);
        if (joints.length === 0) build(values.bones);
        if (values.circles) {
          ctx.strokeStyle = DEMO_PALETTE.accentBlueLine;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.arc(base.x, base.y, span, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.lineCap = "round";
        joints.slice(1).forEach((joint, index) => {
          const from = joints[index];
          const thickness = 20 - (index / joints.length) * 13;
          ctx.strokeStyle = DEMO_PALETTE.surface3;
          ctx.lineWidth = thickness + 3;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(joint.x, joint.y);
          ctx.stroke();
          ctx.strokeStyle = index % 2 ? "#3D64A6" : DEMO_PALETTE.accentBlue;
          ctx.lineWidth = thickness;
          ctx.stroke();
        });
        joints.forEach((joint, index) => {
          ctx.fillStyle = DEMO_PALETTE.bgCanvas;
          ctx.strokeStyle = DEMO_PALETTE.inkPrimary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(joint.x, joint.y, index === 0 ? 8 : 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        const reached = error < 2;
        ctx.strokeStyle = reached
          ? DEMO_PALETTE.accentGreen
          : DEMO_PALETTE.accentAmber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(target.x, target.y, 12, 0, Math.PI * 2);
        ctx.moveTo(target.x - 18, target.y);
        ctx.lineTo(target.x - 6, target.y);
        ctx.moveTo(target.x + 6, target.y);
        ctx.lineTo(target.x + 18, target.y);
        ctx.stroke();
      },
      telemetry: (en) => [
        {
          label: en ? "Distance to target" : "Distância até o alvo",
          value: `${error.toFixed(0)} px`,
        },
      ],
    };
  },
};
