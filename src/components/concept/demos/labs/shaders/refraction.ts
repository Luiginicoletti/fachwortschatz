import type { ShaderLab } from "../lab-types";
import { CITY_SCENE, STUDIO_LIGHT, TONE_OPERATORS } from "./scenes";

export const refractionLab: ShaderLab = {
  kind: "shader",
  animated: false,
  maxDpr: 1.5,
  pointer: [0.55, 0.55],
  canvasLabel: {
    pt: "Esfera de vidro que inverte a cidade ao fundo",
    en: "Glass sphere that inverts the city behind it",
  },
  controls: [
    {
      kind: "range",
      key: "ior",
      label: { pt: "Índice n", en: "Index n" },
      min: 1,
      max: 2.42,
      step: 0.01,
      initial: 1.5,
    },
    {
      kind: "range",
      key: "dispersion",
      label: { pt: "Dispersão", en: "Dispersion" },
      min: 0,
      max: 1,
      step: 0.05,
      initial: 0.25,
    },
    {
      kind: "range",
      key: "roughness",
      label: { pt: "Rugosidade", en: "Roughness" },
      min: 0,
      max: 1,
      step: 0.02,
      initial: 0,
    },
  ],
  presets: { transmission: { roughness: 0.18, dispersion: 0 } },
  telemetry: (values, _pointer, en) => {
    const material =
      [
        { n: 1.0, pt: "ar", en: "air" },
        { n: 1.31, pt: "gelo", en: "ice" },
        { n: 1.33, pt: "água", en: "water" },
        { n: 1.5, pt: "vidro", en: "glass" },
        { n: 1.77, pt: "safira", en: "sapphire" },
        { n: 2.42, pt: "diamante", en: "diamond" },
      ].find((item) => Math.abs(item.n - values.ior) < 0.011) ?? null;
    return [
      {
        label: "n",
        value: material
          ? `${values.ior.toFixed(2)} (${en ? material.en : material.pt})`
          : values.ior.toFixed(2),
      },
    ];
  },
  fragment: `
${CITY_SCENE}
${STUDIO_LIGHT}
${TONE_OPERATORS}
const float BACKDROP = -2.4;

/* Fundo a uma distância fixa: o raio encontra o plano da cidade. */
vec3 backdrop(vec3 ro, vec3 rd) {
  if (rd.z > -0.02) return vec3(0.018, 0.022, 0.034);
  vec3 q = ro + rd * (BACKDROP - ro.z) / rd.z;
  return city(q.xy * 0.62) * 0.8;
}
float fresnelDielectric(float cosI, float n) {
  float cosT = sqrt(max(1.0 - (1.0 - cosI * cosI) / (n * n), 0.0));
  float s = (cosI - n * cosT) / (cosI + n * cosT);
  float p = (n * cosI - cosT) / (n * cosI + cosT);
  return 0.5 * (s * s + p * p);
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  vec3 ro = vec3(0.0, 0.0, 4.2);
  vec3 rd = normalize(vec3(p * 0.245, -1.0));
  vec3 center = vec3(pointerScreen() * vec2(0.92, 0.55), 0.0);
  const float radius = 0.72;

  vec3 oc = ro - center;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + radius * radius;
  vec3 col = backdrop(ro, rd);
  if (h > 0.0) {
    vec3 enter = ro + rd * (-b - sqrt(h));
    vec3 n = (enter - center) / radius;
    float spin = interleavedNoise(gl_FragCoord.xy);
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    const int SAMPLES = 20;
    for (int i = 0; i < SAMPLES; i++) {
      float wave = (float(i) + 0.5) / float(SAMPLES);
      /* Azul (wave = 1) desvia mais que o vermelho (wave = 0). */
      vec3 w = max(1.0 - abs(vec3(0.0, 0.5, 1.0) - wave) * 2.4, 0.0);
      float ior = max(u_ior + (wave - 0.5) * u_dispersion * 0.22 * (u_ior - 1.0) * 2.0, 1.0);
      float a = float(i) * 2.39996 + spin * TAU;
      float spread = sqrt(fract(float(i) * 0.61803 + spin)) * u_roughness * u_roughness * 0.55;
      vec3 tangent = normalize(cross(n, vec3(0.31, 0.95, 0.07)));
      vec3 micro = normalize(n + (tangent * cos(a) + cross(n, tangent) * sin(a)) * spread);
      vec3 inside = refract(rd, micro, 1.0 / ior);
      float chord = -2.0 * dot(inside, enter - center);
      vec3 leave = enter + inside * max(chord, 0.0);
      vec3 outside = refract(inside, -(leave - center) / radius, ior);
      if (dot(outside, outside) < 0.5) outside = reflect(inside, -(leave - center) / radius);
      sum += w * backdrop(leave, outside);
      weight += w;
    }
    float f = fresnelDielectric(max(dot(-rd, n), 0.0), u_ior);
    vec3 lit = sum / weight * (1.0 - f) * (1.0 - f) + studio(reflect(rd, n), u_roughness) * f * 1.4;
    col = mix(col, lit, saturate(sqrt(h) * uResolution.y * 0.12));
  }
  fragColor = vec4(toSrgb(toneAces(col)), 1.0);
}`,
};
