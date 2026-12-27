import { DEMO_PALETTE } from "../../types";
import type { CanvasLab } from "../lab-types";

const COLUMNS = 26;
const ROWS = 17;
/** Prendedores mais juntos que o tecido: a sobra forma as dobras. */
const PIN_SPACING = 0.84;
/** Esticado além disso, o fio arrebenta. */
const TEAR_RATIO = 3.2;

export const clothLab: CanvasLab = {
  kind: "canvas",
  pointer: [0.5, 0.04],
  canvasLabel: {
    pt: "Tecido preso no topo que balança e pode ser puxado",
    en: "Cloth pinned at the top that sways and can be pulled",
  },
  controls: [
    {
      kind: "range",
      key: "iterations",
      label: { pt: "Rigidez (iterações)", en: "Stiffness (iterations)" },
      min: 1,
      max: 20,
      step: 1,
      initial: 8,
      format: String,
    },
    {
      kind: "range",
      key: "gravity",
      label: { pt: "Gravidade", en: "Gravity" },
      min: 0,
      max: 1600,
      step: 50,
      initial: 700,
      format: String,
    },
    {
      kind: "range",
      key: "wind",
      label: { pt: "Vento", en: "Wind" },
      min: 0,
      max: 600,
      step: 10,
      initial: 180,
      format: String,
    },
    {
      kind: "toggle",
      key: "mesh",
      label: { pt: "Ver a malha", en: "Show mesh" },
      initial: 0,
    },
  ],
  presets: {
    "verlet-integration": { mesh: 1, iterations: 5, wind: 60 },
  },
  create(width, height) {
    const gap = Math.min((width * 0.74) / (COLUMNS - 1), (height * 0.68) / (ROWS - 1));
    const span = gap * PIN_SPACING * (COLUMNS - 1);
    const left = (width - span) / 2;
    const top = height * 0.09;
    const count = COLUMNS * ROWS;
    const x = new Float32Array(count);
    const y = new Float32Array(count);
    const px = new Float32Array(count);
    const py = new Float32Array(count);
    const pinned = new Uint8Array(count);
    const links: { a: number; b: number; whole: boolean }[] = [];
    const right = new Int32Array(count).fill(-1);
    const down = new Int32Array(count).fill(-1);
    let grabbed = -1;
    let time = 0;
    let broken = 0;

    for (let row = 0; row < ROWS; row += 1) {
      for (let column = 0; column < COLUMNS; column += 1) {
        const i = row * COLUMNS + column;
        x[i] = px[i] = left + column * gap * PIN_SPACING;
        y[i] = py[i] = top + row * gap;
        pinned[i] = row === 0 && column % 5 === 0 ? 1 : 0;
        if (column > 0) {
          right[i - 1] = links.push({ a: i - 1, b: i, whole: true }) - 1;
        }
        if (row > 0) {
          down[i - COLUMNS] =
            links.push({ a: i - COLUMNS, b: i, whole: true }) - 1;
        }
      }
    }

    return {
      step(dt, values, pointer) {
        time += dt;
        for (let i = 0; i < count; i += 1) {
          if (pinned[i]) continue;
          const gust =
            values.wind *
            (0.55 + Math.sin(time * 1.3 + y[i] * 0.012) * 0.6) *
            Math.sin(time * 2.1 + x[i] * 0.018);
          // Verlet: a velocidade é a diferença entre a posição atual e a anterior.
          const nextX = x[i] + (x[i] - px[i]) * 0.995 + gust * dt * dt;
          const nextY = y[i] + (y[i] - py[i]) * 0.995 + values.gravity * dt * dt;
          px[i] = x[i];
          py[i] = y[i];
          x[i] = nextX;
          y[i] = nextY;
        }
        for (let pass = 0; pass < values.iterations; pass += 1) {
          if (grabbed >= 0) {
            x[grabbed] = pointer.x * width;
            y[grabbed] = (1 - pointer.y) * height;
          }
          for (const link of links) {
            if (!link.whole) continue;
            const { a, b } = link;
            const dx = x[b] - x[a];
            const dy = y[b] - y[a];
            const distance = Math.hypot(dx, dy) || 1e-3;
            if (distance > gap * TEAR_RATIO) {
              link.whole = false;
              broken += 1;
              continue;
            }
            // Pano resiste a esticar, não a encolher: a sobra vira dobra.
            if (distance <= gap) continue;
            const wa = pinned[a] || a === grabbed ? 0 : 1;
            const wb = pinned[b] || b === grabbed ? 0 : 1;
            if (wa + wb === 0) continue;
            const push = (distance - gap) / distance / (wa + wb);
            x[a] += dx * push * wa;
            y[a] += dy * push * wa;
            x[b] -= dx * push * wb;
            y[b] -= dy * push * wb;
          }
        }
      },
      draw(ctx, values) {
        ctx.fillStyle = DEMO_PALETTE.bgCanvas;
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(left - 18, top - 3);
        ctx.lineTo(left + span + 18, top - 3);
        ctx.stroke();

        if (!values.mesh) {
          for (let row = 0; row < ROWS - 1; row += 1) {
            for (let column = 0; column < COLUMNS - 1; column += 1) {
              const a = row * COLUMNS + column;
              const b = a + 1;
              const c = a + COLUMNS;
              const d = c + 1;
              if (
                !links[right[a]].whole ||
                !links[down[a]].whole ||
                !links[right[c]].whole ||
                !links[down[b]].whole
              )
                continue;
              // Dobra comprime a célula na horizontal: usa isso como sombreamento.
              const fold = (x[b] - x[a] + (x[d] - x[c])) / (2 * gap);
              const skew = (y[b] - y[a] + (y[d] - y[c])) / (2 * gap);
              const light = Math.max(
                0.16,
                Math.min(1, 0.32 + fold * 0.42 - skew * 0.55),
              );
              const stripe = Math.floor(column / 5) % 2 === 0;
              const [r, g, blue] = stripe ? [224, 74, 66] : [240, 232, 220];
              ctx.fillStyle = `rgb(${r * light},${g * light},${blue * light})`;
              ctx.strokeStyle = ctx.fillStyle;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(x[a], y[a]);
              ctx.lineTo(x[b], y[b]);
              ctx.lineTo(x[d], y[d]);
              ctx.lineTo(x[c], y[c]);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          }
        } else {
          ctx.lineWidth = 1;
          for (const { a, b, whole } of links) {
            if (!whole) continue;
            const strain = Math.hypot(x[b] - x[a], y[b] - y[a]) / gap - 1;
            ctx.strokeStyle =
              strain > 0.25
                ? DEMO_PALETTE.accentRed
                : strain > 0.08
                  ? DEMO_PALETTE.accentAmber
                  : DEMO_PALETTE.accentBlueLine;
            ctx.beginPath();
            ctx.moveTo(x[a], y[a]);
            ctx.lineTo(x[b], y[b]);
            ctx.stroke();
          }
          ctx.fillStyle = DEMO_PALETTE.inkPrimary;
          for (let i = 0; i < count; i += 1) {
            ctx.fillRect(x[i] - 1.2, y[i] - 1.2, 2.4, 2.4);
          }
        }
        ctx.fillStyle = DEMO_PALETTE.inkPrimary;
        for (let i = 0; i < COLUMNS; i += 1) {
          if (!pinned[i]) continue;
          ctx.beginPath();
          ctx.arc(x[i], y[i], 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      press(pressX, pressY) {
        let best = gap * 2.5;
        grabbed = -1;
        for (let i = 0; i < count; i += 1) {
          const distance = Math.hypot(x[i] - pressX, y[i] - pressY);
          if (distance < best && !pinned[i]) {
            best = distance;
            grabbed = i;
          }
        }
      },
      release() {
        grabbed = -1;
      },
      telemetry: (en) => [
        { label: en ? "Points" : "Pontos", value: String(count) },
        { label: en ? "Torn threads" : "Fios rompidos", value: String(broken) },
      ],
    };
  },
};
