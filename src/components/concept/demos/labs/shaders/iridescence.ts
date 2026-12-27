import type { ShaderLab } from "../lab-types";
import { STUDIO_LIGHT, TONE_OPERATORS } from "./scenes";

export const iridescenceLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1.5,
  pointer: [0.36, 0.72],
  canvasLabel: {
    pt: "Bolha de sabão cujas cores mudam com a espessura do filme",
    en: "Soap bubble whose colors change with film thickness",
  },
  controls: [
    {
      kind: "range",
      key: "thickness",
      label: { pt: "Espessura", en: "Thickness" },
      min: 20,
      max: 900,
      step: 5,
      initial: 380,
      format: (value) => `${value} nm`,
    },
    {
      kind: "range",
      key: "variation",
      label: { pt: "Variação", en: "Variation" },
      min: 0,
      max: 1,
      step: 0.02,
      initial: 0.5,
    },
    {
      kind: "range",
      key: "ior",
      label: { pt: "Índice n", en: "Index n" },
      min: 1.1,
      max: 2.2,
      step: 0.01,
      initial: 1.33,
    },
  ],
  fragment: `
${STUDIO_LIGHT}
${TONE_OPERATORS}

float fresnelFilm(float cosI, float cosT, float n) {
  float s = (cosI - n * cosT) / (cosI + n * cosT);
  float p = (n * cosI - cosT) / (n * cosI + cosT);
  return 0.5 * (s * s + p * p);
}
/* Interferência entre o reflexo da frente e o do fundo do filme. O da frente
   inverte a fase, por isso um filme muito fino quase não reflete (fica preto). */
vec3 filmReflectance(float cosI, float nanometers, float n) {
  float cosT = sqrt(max(1.0 - (1.0 - cosI * cosI) / (n * n), 0.0));
  float r = fresnelFilm(cosI, cosT, n);
  float path = 2.0 * n * nanometers * cosT;
  const vec3 center = vec3(612.0, 549.0, 465.0);
  vec3 sum = vec3(0.0);
  float weight = 0.0;
  for (int i = -3; i <= 3; i++) {
    float o = float(i) / 3.0;
    float w = exp(-2.0 * o * o);
    vec3 phase = TAU * path / (center + o * 42.0);
    sum += w * 2.0 * r * (1.0 - cos(phase));
    weight += w;
  }
  return min(sum / weight, 1.0);
}

vec3 environment(vec3 d) {
  vec3 col = studio(d, 0.04);
  col += vec3(3.2, 2.9, 2.6) * softbox(d, normalize(vec3(pointerScreen() * vec2(0.9, 1.0), 0.65)), vec2(0.22), 0.03);
  return col + vec3(0.10, 0.11, 0.14) * smoothstep(-0.2, 0.9, -d.y);
}
float filmThickness(vec3 n, float seed) {
  vec3 q = n * 1.5 + seed;
  q += 1.1 * vec3(noise3(q + uTime * 0.12), noise3(q + 7.0 - uTime * 0.10), noise3(q + 13.0));
  float swirl = noise3(q * vec3(1.6, 3.2, 1.6)) - 0.5;
  /* A gravidade escorre o líquido: o topo afina e a base engrossa. */
  return u_thickness * max(1.0 + u_variation * (-0.62 * n.y + 1.0 * swirl), 0.02);
}

vec3 bubble(vec3 col, vec3 ro, vec3 rd, vec3 center, float radius, float seed) {
  vec3 oc = ro - center;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + radius * radius;
  if (h <= 0.0) return col;
  h = sqrt(h);
  float edge = saturate(h / radius * 9.0);
  vec3 back = (oc + rd * (-b + h)) / radius;
  vec3 front = (oc + rd * (-b - h)) / radius;
  vec3 rBack = filmReflectance(max(dot(rd, back), 0.0), filmThickness(back, seed), u_ior);
  vec3 rFront = filmReflectance(max(dot(-rd, front), 0.0), filmThickness(front, seed), u_ior);
  vec3 lit = col * (1.0 - rBack) + rBack * environment(reflect(rd, -back));
  lit = lit * (1.0 - rFront) + rFront * environment(reflect(rd, front)) * 1.6;
  return mix(col, lit, edge);
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  vec3 ro = vec3(0.0, 0.0, 5.0);
  vec3 rd = normalize(vec3(p * 0.30, -1.0));
  vec3 col = mix(vec3(0.030, 0.036, 0.052), vec3(0.008, 0.010, 0.016), saturate(length(p) * 0.6));
  float t = uTime * 0.5;
  col = bubble(col, ro, rd, vec3(1.85, 0.55 + 0.05 * sin(t + 1.0), -1.2), 0.62, 4.0);
  col = bubble(col, ro, rd, vec3(-1.85, -0.62 + 0.05 * sin(t * 1.2), -0.8), 0.44, 9.0);
  col = bubble(col, ro, rd, vec3(0.0, 0.03 * sin(t * 0.8), 0.0), 1.12, 1.0);
  fragColor = vec4(toSrgb(toneAces(col * 2.1)), 1.0);
}`,
};
