import type { ShaderLab } from "../lab-types";
import { TONE_OPERATORS } from "./scenes";

export const sdfShadowLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1.25,
  pointer: [0.74, 0.62],
  canvasLabel: {
    pt: "Formas simples com sombra suave e oclusão calculadas pelo campo de distância",
    en: "Simple shapes with soft shadows and occlusion computed from the distance field",
  },
  controls: [
    {
      kind: "choice",
      key: "view",
      label: { pt: "Ver", en: "View" },
      initial: 0,
      options: [
        { value: 0, label: { pt: "Tudo", en: "All" } },
        { value: 1, label: { pt: "Oclusão", en: "Occlusion" } },
        { value: 2, label: { pt: "Sombra", en: "Shadow" } },
      ],
    },
    {
      kind: "range",
      key: "softness",
      label: { pt: "Tamanho da luz", en: "Light size" },
      min: 0.01,
      max: 0.5,
      step: 0.01,
      initial: 0.14,
    },
    {
      kind: "range",
      key: "ao",
      label: { pt: "Oclusão", en: "Occlusion" },
      min: 0,
      max: 1.5,
      step: 0.05,
      initial: 1,
    },
  ],
  presets: {
    "ambient-occlusion": { view: 1 },
    "distance-field-ao": { view: 1 },
    "distance-field-shadows": { view: 0, softness: 0.2 },
  },
  fragment: `
${TONE_OPERATORS}

float boxDistance(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float capsuleDistance(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * saturate(dot(pa, ba) / dot(ba, ba))) - r;
}
/* x: distância assinada; y: material. */
vec2 map(vec3 p) {
  vec2 res = vec2(p.y, 0.0);
  float d = length(p - vec3(-0.95, 0.55, 0.35)) - 0.55;
  if (d < res.x) res = vec2(d, 1.0);
  vec3 q = p - vec3(0.55, 0.62, -0.45);
  q.xz = rotate(0.55) * q.xz;
  d = boxDistance(q, vec3(0.42, 0.62, 0.42), 0.06);
  if (d < res.x) res = vec2(d, 2.0);
  q = p - vec3(0.45, 0.17, 0.95);
  d = length(vec2(length(q.xz) - 0.40, q.y)) - 0.165;
  if (d < res.x) res = vec2(d, 3.0);
  d = capsuleDistance(p, vec3(-0.45, 0.16, -1.05), vec3(-0.62, 1.55, -1.05), 0.16);
  if (d < res.x) res = vec2(d, 4.0);
  return res;
}
vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0006;
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}
/* Quanto mais perto o raio passa de um objeto, mais escura a penumbra. */
float softShadow(vec3 ro, vec3 rd) {
  float lit = 1.0, t = 0.02;
  for (int i = 0; i < 64; i++) {
    float h = map(ro + rd * t).x;
    lit = min(lit, 0.5 + 0.5 * h / (u_softness * t));
    if (lit < 0.0 || t > 7.0) break;
    t += clamp(h, 0.012, 0.18);
  }
  lit = max(lit, 0.0);
  return lit * lit * (3.0 - 2.0 * lit);
}
/* Compara a distância esperada em campo aberto com a que o campo devolve. */
float occlusion(vec3 p, vec3 n) {
  float sum = 0.0, weight = 1.0;
  for (int i = 1; i <= 6; i++) {
    float h = 0.075 * float(i);
    sum += (h - map(p + n * h).x) * weight;
    weight *= 0.78;
  }
  return saturate(1.0 - 1.15 * u_ao * sum);
}
vec3 material(float id, vec3 p) {
  if (id < 0.5) { vec2 c = floor(p.xz * 1.6); return mix(vec3(0.27, 0.28, 0.31), vec3(0.36, 0.37, 0.40), mod(c.x + c.y, 2.0)); }
  if (id < 1.5) return vec3(0.72, 0.20, 0.13);
  if (id < 2.5) return vec3(0.62, 0.60, 0.55);
  if (id < 3.5) return vec3(0.88, 0.55, 0.12);
  return vec3(0.16, 0.38, 0.72);
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  float a = 0.35 + 0.22 * sin(uTime * 0.25);
  vec3 target = vec3(-0.08, 0.46, 0.0);
  vec3 ro = target + vec3(sin(a) * 4.1, 1.75, cos(a) * 4.1);
  vec3 f = normalize(target - ro), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f);
  vec3 rd = normalize(f * 2.25 + r * p.x + u * p.y);

  vec2 s = pointerScreen();
  vec3 sun = normalize(r * s.x * 1.25 + vec3(0.0, 0.42 + 0.85 * uPointer.y, 0.0) - vec3(f.x, 0.0, f.z) * 0.35);

  vec3 sky = mix(vec3(0.045, 0.052, 0.068), vec3(0.020, 0.024, 0.034), saturate(rd.y * 2.0 + 0.4));
  float t = 0.0;
  vec2 hit = vec2(1.0, -1.0);
  for (int i = 0; i < 110; i++) {
    hit = map(ro + rd * t);
    if (hit.x < 0.0006 * t || t > 16.0) break;
    t += hit.x;
  }
  vec3 col = sky;
  if (t < 16.0) {
    vec3 pos = ro + rd * t;
    vec3 n = normalAt(pos);
    float ao = occlusion(pos, n);
    float facing = max(dot(n, sun), 0.0);
    float shadow = facing > 0.0 ? softShadow(pos + n * 0.004, sun) : 0.0;
    if (u_view < 0.5) {
      vec3 base = material(hit.y, pos);
      float spec = pow(max(dot(n, normalize(sun - rd)), 0.0), 60.0) * 0.5;
      col = (base * facing + spec) * shadow * vec3(2.9, 2.6, 2.2);
      col += base * ao * mix(vec3(0.10, 0.09, 0.08), vec3(0.24, 0.30, 0.42), 0.5 + 0.5 * n.y);
    } else {
      col = vec3(u_view < 1.5 ? ao : shadow * step(0.0, facing)) * 0.8;
    }
    col = mix(col, sky, smoothstep(5.5, 13.0, t));
  }
  fragColor = vec4(toSrgb(u_view < 0.5 ? toneAces(col) : col), 1.0);
}`,
};
