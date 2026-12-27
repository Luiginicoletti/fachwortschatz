import type { ShaderLab } from "../lab-types";
import { TONE_OPERATORS } from "./scenes";

export const lightShaftsLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1,
  pointer: [0.26, 0.6],
  canvasLabel: {
    pt: "Raios de sol entrando por janelas em uma sala com névoa",
    en: "Sun shafts entering a foggy room through windows",
  },
  controls: [
    {
      kind: "range",
      key: "density",
      label: { pt: "Densidade", en: "Density" },
      min: 0,
      max: 1,
      step: 0.02,
      initial: 0.4,
    },
    {
      kind: "range",
      key: "anisotropy",
      label: { pt: "Anisotropia g", en: "Anisotropy g" },
      min: -0.5,
      max: 0.9,
      step: 0.02,
      initial: 0.44,
    },
    {
      kind: "range",
      key: "steps",
      label: { pt: "Passos", en: "Steps" },
      min: 4,
      max: 64,
      step: 4,
      initial: 48,
      format: (value) => String(value),
    },
  ],
  fragment: `
${TONE_OPERATORS}

/* 1 dentro do vidro. A borda amolece com a distância porque o sol tem tamanho. */
float windowMask(vec2 q, float blur) {
  float cell = clamp(floor(q.x / 1.7 + 0.5), -1.0, 1.0);
  vec2 local = vec2(q.x - cell * 1.7, q.y);
  float arch = local.y > 2.7 ? length(local - vec2(0.0, 2.7)) : abs(local.x);
  float inside = 1.0 - smoothstep(0.48 - blur, 0.48 + blur, arch);
  inside *= smoothstep(0.75 - blur, 0.75 + blur, local.y);
  float bar = min(abs(local.x), min(abs(local.y - 1.45), abs(local.y - 2.15)));
  return inside * smoothstep(0.026 - blur * 0.5, 0.034 + blur, bar);
}
/* Luz do sol que chega ao ponto: segue até a parede e vê se passa pela janela. */
float sunlight(vec3 p, vec3 sun) {
  float t = -p.z / sun.z;
  return windowMask((p + sun * t).xy, 0.004 + 0.012 * t);
}
float henyeyGreenstein(float mu, float g) {
  return (1.0 - g * g) / (4.0 * PI * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  vec3 ro = vec3(1.55, 1.30, 5.3);
  vec3 f = normalize(vec3(-0.15, 1.72, 0.0) - ro), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f);
  vec3 rd = normalize(f * 1.75 + r * p.x + u * p.y);
  vec3 sun = normalize(vec3((uPointer.x - 0.5) * 2.3, 0.18 + 0.95 * uPointer.y, -1.0));

  /* A sala é uma caixa; a parede das janelas é z = 0. */
  vec3 lower = vec3(-3.3, 0.0, 0.0), upper = vec3(3.3, 4.1, 9.0);
  vec3 exits = max((lower - ro) / rd, (upper - ro) / rd);
  float t = min(exits.x, min(exits.y, exits.z));
  vec3 hit = ro + rd * t;

  vec3 base = vec3(0.19, 0.17, 0.155), n;
  if (t == exits.y) {
    n = vec3(0, rd.y < 0.0 ? 1 : -1, 0);
    float plank = abs(fract(hit.x * 1.6) - 0.5);
    if (rd.y < 0.0) base = vec3(0.24, 0.155, 0.095) * (0.75 + 0.4 * noise2(vec2(floor(hit.x * 1.6) * 7.0, hit.z * 1.3))) * (1.0 - 0.6 * smoothstep(0.475, 0.495, plank));
  } else if (t == exits.x) {
    n = vec3(rd.x < 0.0 ? 1 : -1, 0, 0);
  } else {
    n = vec3(0, 0, 1);
  }
  vec3 sunColor = vec3(15.0, 11.4, 7.6);
  float direct = n.z > 0.5 ? 0.0 : sunlight(hit + n * 0.01, sun) * max(dot(n, sun), 0.0);
  vec3 col = base * (direct * sunColor * 0.42 + vec3(0.085, 0.098, 0.130));
  if (n.z > 0.5) {
    float glass = windowMask(hit.xy, 0.004);
    vec3 sky = mix(vec3(1.5, 1.35, 1.15), vec3(0.62, 0.95, 1.55), smoothstep(0.5, 3.4, hit.y));
    sky += sunColor * 2.2 * pow(max(dot(rd, sun), 0.0), 420.0);
    col = mix(col, sky, glass);
  }

  float sigma = u_density * 0.42;
  float phase = henyeyGreenstein(dot(rd, sun), u_anisotropy);
  int steps = int(u_steps);
  float ds = t / float(steps);
  float jitter = interleavedNoise(gl_FragCoord.xy);
  float through = 1.0;
  vec3 fog = vec3(0.0);
  for (int i = 0; i < steps; i++) {
    vec3 q = ro + rd * (float(i) + jitter) * ds;
    float local = sigma * (0.45 + 1.1 * noise3(q * 1.5 + vec3(uTime * 0.10, -uTime * 0.05, uTime * 0.07)));
    float slice = exp(-local * ds);
    vec3 light = sunColor * sunlight(q, sun) * phase + vec3(0.050, 0.062, 0.088);
    fog += through * (1.0 - slice) * light;
    through *= slice;
  }
  col = col * through + fog;
  fragColor = vec4(toSrgb(toneAces(col * 1.35)), 1.0);
}`,
};
