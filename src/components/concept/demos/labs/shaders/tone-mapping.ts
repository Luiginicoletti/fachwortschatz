import type { ShaderLab } from "../lab-types";
import { CITY_SCENE, TONE_OPERATORS } from "./scenes";

const OPERATORS = ["Reinhard", "Hable", "ACES", "AgX"];

export const toneMappingLab: ShaderLab = {
  kind: "shader",
  animated: false,
  maxDpr: 2,
  pointer: [0.36, 0.5],
  canvasLabel: {
    pt: "Cidade em HDR: à esquerda sem tone mapping, à direita com o operador escolhido",
    en: "HDR city: no tone mapping on the left, the chosen operator on the right",
  },
  controls: [
    {
      kind: "choice",
      key: "operator",
      label: { pt: "Operador", en: "Operator" },
      initial: 3,
      options: OPERATORS.map((name, index) => ({
        value: index + 1,
        label: { pt: name, en: name },
      })),
    },
    {
      kind: "range",
      key: "ev",
      label: { pt: "Exposição", en: "Exposure" },
      min: -4,
      max: 4,
      step: 0.1,
      initial: 0.6,
      format: (value) => `${value > 0 ? "+" : ""}${value.toFixed(1)} EV`,
    },
    {
      kind: "toggle",
      key: "curve",
      label: { pt: "Curva", en: "Curve" },
      initial: 1,
    },
  ],
  presets: {
    "filmic-tone-curve": { operator: 2 },
    aces: { operator: 3 },
    agx: { operator: 4 },
    "hdr-rendering": { operator: 3, ev: 1.6 },
  },
  fragment: `
${CITY_SCENE}
${TONE_OPERATORS}

/* Curva em um painel: entrada em stops (log2), saída de 0 a 1. */
vec4 curvePanel(vec2 pixel) {
  float unit = uResolution.y / 380.0;
  vec2 size = vec2(168.0, 104.0) * unit;
  vec2 origin = vec2(uResolution.x - size.x - 14.0 * unit, 14.0 * unit);
  vec2 q = (pixel - origin) / size;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec4(0.0);
  vec3 col = vec3(0.012, 0.014, 0.020);
  float stops = mix(-7.0, 6.0, q.x);
  col += vec3(0.05) * (1.0 - smoothstep(0.0, 1.5, abs(stops - 0.0) * size.x / 13.0));
  float px = 1.0 / size.y;
  float step_ = 13.0 / size.x;
  for (int i = 0; i < 2; i++) {
    float id = i == 0 ? 0.0 : u_operator;
    float a = toSrgb(toneMap(vec3(exp2(stops)), id)).g * 0.88 + 0.06;
    float b = toSrgb(toneMap(vec3(exp2(stops + step_)), id)).g * 0.88 + 0.06;
    float distance_ = max(min(a, b) - q.y, q.y - max(a, b));
    float line = 1.0 - smoothstep(0.6 * px, 2.0 * px, distance_);
    col = mix(col, i == 0 ? vec3(0.20, 0.21, 0.24) : vec3(0.15, 0.37, 1.0), line);
  }
  return vec4(col, 0.92);
}

void main() {
  vec3 hdr = city(screen(gl_FragCoord.xy)) * exp2(u_ev);
  float divider = uPointer.x * uResolution.x;
  vec3 col = toneMap(hdr, gl_FragCoord.x < divider ? 0.0 : u_operator);
  col = mix(col, vec3(0.9), 1.0 - smoothstep(0.6, 1.6, abs(gl_FragCoord.x - divider)));
  if (u_curve > 0.5) {
    vec4 panel = curvePanel(gl_FragCoord.xy);
    col = mix(col, panel.rgb, panel.a);
  }
  fragColor = vec4(toSrgb(col), 1.0);
}`,
  telemetry: (values, _pointer, en) => [
    { label: en ? "Left" : "Esquerda", value: en ? "clipped" : "cortado em 1" },
    {
      label: en ? "Right" : "Direita",
      value: OPERATORS[values.operator - 1] ?? "",
    },
  ],
};
