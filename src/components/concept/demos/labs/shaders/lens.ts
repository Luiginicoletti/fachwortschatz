import type { ShaderLab } from "../lab-types";
import { CITY_SCENE, TONE_OPERATORS } from "./scenes";

const NONE = { aberration: 0, distortion: 0, vignette: 0, grain: 0, grid: 0 };

export const lensLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1.5,
  pointer: [0.5, 0.5],
  canvasLabel: {
    pt: "Cidade vista por uma lente com defeitos ajustáveis",
    en: "City seen through a lens with adjustable flaws",
  },
  controls: [
    {
      kind: "range",
      key: "aberration",
      label: { pt: "Aberração", en: "Aberration" },
      min: 0,
      max: 1,
      step: 0.02,
      initial: 0.4,
    },
    {
      kind: "range",
      key: "distortion",
      label: { pt: "Distorção", en: "Distortion" },
      min: -1,
      max: 1,
      step: 0.02,
      initial: 0.2,
    },
    {
      kind: "range",
      key: "vignette",
      label: { pt: "Vinheta", en: "Vignette" },
      min: 0,
      max: 1,
      step: 0.02,
      initial: 0.5,
    },
    {
      kind: "range",
      key: "grain",
      label: { pt: "Grão", en: "Grain" },
      min: 0,
      max: 1,
      step: 0.02,
      initial: 0.3,
    },
    {
      kind: "toggle",
      key: "grid",
      label: { pt: "Grade reta", en: "Straight grid" },
      initial: 0,
    },
  ],
  presets: {
    "chromatic-aberration": { ...NONE, aberration: 0.7 },
    "lens-distortion": { ...NONE, distortion: 0.6, grid: 1 },
    vignette: { ...NONE, vignette: 0.8 },
    "film-grain": { ...NONE, grain: 0.7 },
  },
  fragment: `
${CITY_SCENE}
${TONE_OPERATORS}

vec3 sceneAt(vec2 p) {
  vec3 col = city(p);
  if (u_grid > 0.5) {
    vec2 g = abs(fract(p * 4.0 + 0.5) - 0.5) / 4.0;
    float line = 1.0 - smoothstep(0.0015, 0.005, min(g.x, g.y));
    col = mix(col, vec3(1.6), line * 0.75);
  }
  return col;
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  float corner = length(vec2(uResolution.x / uResolution.y, 1.0));
  float r2 = dot(p, p) / (corner * corner);

  /* Positivo afunda as bordas (barril); negativo as puxa para fora (almofada). */
  vec2 q = p * (1.0 + u_distortion * 0.55 * r2) / (1.0 + max(u_distortion, 0.0) * 0.18);

  vec3 sum = vec3(0.0), weight = vec3(0.0);
  const int TAPS = 9;
  for (int i = 0; i < TAPS; i++) {
    float t = float(i) / float(TAPS - 1);
    vec3 w = max(1.0 - abs(vec3(1.0, 0.5, 0.0) - t) * vec3(2.6), 0.0);
    sum += w * sceneAt(q * (1.0 + (t - 0.5) * u_aberration * 0.09 * r2));
    weight += w;
  }
  vec3 col = sum / weight;

  /* Queda natural de luz: cosseno do ângulo elevado à quarta. */
  float cosine = 1.0 / sqrt(1.0 + r2 * u_vignette * 3.2);
  col *= cosine * cosine * cosine * cosine;

  col = toSrgb(toneAces(col));
  float frame = floor(uTime * 24.0);
  float noise = hash13(vec3(floor(gl_FragCoord.xy), frame)) + hash13(vec3(floor(gl_FragCoord.xy), frame + 57.0)) - 1.0;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col += noise * u_grain * 0.34 * (1.0 - luma) * (0.25 + sqrt(luma));
  fragColor = vec4(col, 1.0);
}`,
};
