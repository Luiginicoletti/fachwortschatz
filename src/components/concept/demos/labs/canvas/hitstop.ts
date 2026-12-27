import { createRng, drawTechnicalGrid } from "../../canvas-utils";
import { DEMO_PALETTE } from "../../types";
import type { CanvasLab } from "../lab-types";

const SWING_S = 0.34;
/** Fração do golpe em que a arma encosta no alvo. */
const CONTACT = 0.45;
const AUTO_INTERVAL_S = 1.7;

export const hitstopLab: CanvasLab = {
  kind: "canvas",
  pointer: [0.5, 0.5],
  canvasLabel: {
    pt: "Golpe em um boneco com pausa de impacto ajustável",
    en: "Strike on a dummy with adjustable hitstop",
  },
  controls: [
    {
      kind: "range",
      key: "freeze",
      label: { pt: "Pausa", en: "Freeze" },
      min: 0,
      max: 260,
      step: 10,
      initial: 110,
      format: (value) => `${value} ms`,
    },
    {
      kind: "range",
      key: "shake",
      label: { pt: "Tremor", en: "Shake" },
      min: 0,
      max: 24,
      step: 1,
      initial: 9,
      format: (value) => `${value} px`,
    },
    {
      kind: "toggle",
      key: "flash",
      label: { pt: "Quadro de impacto", en: "Impact frame" },
      initial: 0,
    },
  ],
  presets: {
    hitstop: { freeze: 110, shake: 6, flash: 0 },
    "impact-frame": { freeze: 90, shake: 6, flash: 1 },
    "camera-shake": { freeze: 0, shake: 18, flash: 0 },
  },
  telemetry: (values, _pointer, en) => [
    {
      label: en ? "Frozen frames at 60 fps" : "Quadros parados a 60 fps",
      value: String(Math.round((values.freeze / 1000) * 60)),
    },
  ],
  create(width, height) {
    const random = createRng(7);
    const ground = height * 0.8;
    const unit = Math.min(height / 380, width / 620);
    const heroX = width * 0.5 - 105 * unit;
    const dummyX = width * 0.5 + 78 * unit;
    let swing = -1;
    let hasHit = false;
    let freeze = 0;
    let flash = 0;
    let trauma = 0;
    let sinceSwing = AUTO_INTERVAL_S - 0.5;
    let lean = 0;
    let leanSpeed = 0;
    let shakeTime = 0;
    let sparks: { x: number; y: number; vx: number; vy: number; life: number }[] =
      [];

    function strike() {
      swing = 0;
      hasHit = false;
      sinceSwing = 0;
    }

    return {
      step(dt, values) {
        // O tremor segue o relógio real; a pausa congela só o jogo.
        shakeTime += dt;
        trauma = Math.max(0, trauma - dt * 2.6);
        flash = Math.max(0, flash - dt);
        if (freeze > 0) {
          freeze -= dt;
          return;
        }
        sinceSwing += dt;
        if (swing < 0 && sinceSwing > AUTO_INTERVAL_S) strike();
        if (swing >= 0) {
          swing += dt / SWING_S;
          if (!hasHit && swing >= CONTACT) {
            hasHit = true;
            swing = CONTACT;
            freeze = values.freeze / 1000;
            trauma = 1;
            flash = values.flash ? 0.05 : 0;
            leanSpeed += 9;
            const x = dummyX - 22 * unit;
            const y = ground - 92 * unit;
            sparks = Array.from({ length: 26 }, () => {
              const angle = -0.9 + random() * 1.8;
              const speed = (160 + random() * 460) * unit;
              return {
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 90 * unit,
                life: 0.25 + random() * 0.4,
              };
            });
          }
          if (swing > 1) swing = -1;
        }
        leanSpeed += (-lean * 130 - leanSpeed * 7) * dt;
        lean += leanSpeed * dt;
        for (const spark of sparks) {
          spark.vy += 900 * unit * dt;
          spark.x += spark.vx * dt;
          spark.y += spark.vy * dt;
          spark.life -= dt;
        }
        sparks = sparks.filter((spark) => spark.life > 0);
      },
      draw(ctx, values) {
        const inverted = flash > 0;
        const ink = inverted ? DEMO_PALETTE.bgCanvas : DEMO_PALETTE.inkPrimary;
        const strength = trauma * trauma * values.shake;
        const offsetX = Math.sin(shakeTime * 91) * strength;
        const offsetY = Math.cos(shakeTime * 113) * strength * 0.7;

        if (inverted) {
          ctx.fillStyle = DEMO_PALETTE.inkPrimary;
          ctx.fillRect(0, 0, width, height);
        } else {
          drawTechnicalGrid(ctx, width, height);
        }
        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.strokeStyle = inverted ? ink : DEMO_PALETTE.inkMuted;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-40, ground);
        ctx.lineTo(width + 40, ground);
        ctx.stroke();

        const phase = swing < 0 ? 0 : swing;
        const eased =
          phase < CONTACT
            ? Math.pow(phase / CONTACT, 3)
            : 1 + (1 - Math.pow(1 - (phase - CONTACT) / (1 - CONTACT), 2)) * 0.45;
        const active = swing >= 0;
        const angle = active ? -2.35 + eased * 2.2 : -2.35;
        const lunge = active ? Math.min(1, eased) * 26 * unit : 0;

        // Herói
        const hipX = heroX + lunge;
        const hipY = ground - 58 * unit;
        const shoulderX = hipX + (6 + lunge * 0.3) * unit;
        const shoulderY = hipY - 58 * unit;
        ctx.strokeStyle = inverted ? ink : DEMO_PALETTE.accentBlue;
        ctx.lineWidth = 13 * unit;
        ctx.beginPath();
        ctx.moveTo(heroX - 20 * unit, ground - 6 * unit);
        ctx.lineTo(hipX, hipY);
        ctx.lineTo(hipX + 26 * unit, ground - 6 * unit);
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(shoulderX, shoulderY);
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(shoulderX + 4 * unit, shoulderY - 24 * unit, 15 * unit, 0, Math.PI * 2);
        ctx.fill();

        const handX = shoulderX + Math.cos(angle) * 42 * unit;
        const handY = shoulderY + Math.sin(angle) * 42 * unit;
        const tipX = shoulderX + Math.cos(angle) * 150 * unit;
        const tipY = shoulderY + Math.sin(angle) * 150 * unit;
        if (active && phase > 0.12) {
          ctx.strokeStyle = inverted ? ink : "rgba(241,243,247,0.20)";
          ctx.lineWidth = 34 * unit;
          ctx.beginPath();
          ctx.arc(shoulderX, shoulderY, 128 * unit, Math.max(-2.35, angle - 0.95), angle);
          ctx.stroke();
        }
        ctx.strokeStyle = inverted ? ink : DEMO_PALETTE.accentBlue;
        ctx.lineWidth = 11 * unit;
        ctx.beginPath();
        ctx.moveTo(shoulderX, shoulderY);
        ctx.lineTo(handX, handY);
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6 * unit;
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Boneco
        ctx.save();
        ctx.translate(dummyX, ground);
        ctx.rotate(Math.max(-0.7, Math.min(0.7, lean)));
        ctx.strokeStyle = inverted ? ink : "#A87A4B";
        ctx.lineWidth = 9 * unit;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -118 * unit);
        ctx.moveTo(-34 * unit, -92 * unit);
        ctx.lineTo(34 * unit, -92 * unit);
        ctx.stroke();
        ctx.fillStyle = inverted ? ink : "#C99A63";
        ctx.beginPath();
        ctx.roundRect(-21 * unit, -104 * unit, 42 * unit, 58 * unit, 10 * unit);
        ctx.arc(0, -128 * unit, 18 * unit, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        for (const spark of sparks) {
          ctx.strokeStyle = inverted ? ink : DEMO_PALETTE.accentAmber;
          ctx.globalAlpha = Math.min(1, spark.life * 4);
          ctx.lineWidth = 2.5 * unit;
          ctx.beginPath();
          ctx.moveTo(spark.x, spark.y);
          ctx.lineTo(spark.x - spark.vx * 0.028, spark.y - spark.vy * 0.028);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      },
      press: strike,
    };
  },
};
