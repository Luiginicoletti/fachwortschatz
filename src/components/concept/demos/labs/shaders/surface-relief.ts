import type { ShaderLab } from "../lab-types";
import { TONE_OPERATORS } from "./scenes";

export const surfaceReliefLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1.5,
  pointer: [0.68, 0.62],
  canvasLabel: {
    pt: "Parede de tijolos plana que ganha relevo aparente conforme a técnica",
    en: "Flat brick wall that gains apparent relief depending on the technique",
  },
  controls: [
    {
      kind: "choice",
      key: "mode",
      label: { pt: "Técnica", en: "Technique" },
      initial: 1,
      options: [
        { value: 0, label: { pt: "Só cor", en: "Color only" } },
        { value: 1, label: { pt: "Normal", en: "Normal" } },
        { value: 2, label: { pt: "Parallax", en: "Parallax" } },
        { value: 3, label: { pt: "Oclusão", en: "Occlusion" } },
      ],
    },
    {
      kind: "range",
      key: "depth",
      label: { pt: "Profundidade", en: "Depth" },
      min: 0,
      max: 0.16,
      step: 0.005,
      initial: 0.07,
      format: (value) => value.toFixed(3),
    },
    {
      kind: "range",
      key: "tilt",
      label: { pt: "Ângulo da vista", en: "View angle" },
      min: 18,
      max: 80,
      step: 1,
      initial: 42,
      format: (value) => `${value}°`,
    },
  ],
  presets: {
    "normal-mapping": { mode: 1 },
    "parallax-mapping": { mode: 2 },
    "parallax-occlusion-mapping": { mode: 3, depth: 0.09, tilt: 34 },
    "height-maps": { mode: 3, depth: 0.09 },
  },
  fragment: `
${TONE_OPERATORS}

vec4 brick(vec2 uv) {
  vec2 q = uv * vec2(2.2, 5.2);
  q.x += 0.5 * mod(floor(q.y), 2.0) + 0.06 * hash12(vec2(floor(q.y), 2.0));
  vec2 id = floor(q), f = fract(q);
  vec2 edge = min(f, 1.0 - f) / vec2(2.2, 5.2);
  float inside = min(edge.x, edge.y) + (noise2(uv * 26.0) - 0.5) * 0.010;
  return vec4(id, smoothstep(0.012, 0.042, inside), hash12(id));
}
/* Altura de 0 (rejunte) a 1 (face do tijolo). */
float height(vec2 uv) {
  vec4 b = brick(uv);
  float rough = noise2(uv * 34.0) * 0.6 + noise2(uv * 90.0) * 0.4;
  return saturate(b.z * (0.74 + 0.16 * b.w + 0.16 * rough) + (1.0 - b.z) * 0.10 * rough);
}
vec3 albedo(vec2 uv) {
  vec4 b = brick(uv);
  vec3 clay = mix(vec3(0.36, 0.105, 0.055), vec3(0.56, 0.21, 0.11), b.w) * (0.72 + 0.5 * noise2(uv * 40.0));
  return mix(vec3(0.27, 0.25, 0.23), clay, b.z);
}
vec3 surfaceNormal(vec2 uv) {
  const vec2 e = vec2(0.004, 0.0);
  vec2 slope = vec2(height(uv + e.xy) - height(uv - e.xy), height(uv + e.yx) - height(uv - e.yx)) / (2.0 * e.x);
  return normalize(vec3(-slope * u_depth, 1.0));
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  float tilt = radians(u_tilt);
  float orbit = 0.45 * sin(uTime * 0.45);

  /* Espaço tangente: a parede é o plano z = 0 e a normal aponta para +z. */
  vec3 forward = -vec3(sin(orbit) * cos(tilt), -cos(orbit) * cos(tilt), sin(tilt));
  vec3 right = normalize(cross(forward, vec3(0, 0, 1)));
  vec3 up = cross(right, forward);
  vec3 ro = -forward * 2.5;
  vec3 rd = normalize(forward * 2.1 + right * p.x + up * p.y);
  vec3 lamp = vec3(0.0);
  {
    vec2 s = pointerScreen();
    vec3 lr = normalize(forward * 2.1 + right * s.x + up * s.y);
    lamp = lr.z < -0.02 ? ro - lr * ro.z / lr.z : vec3(0.0, 1.5, 0.0);
    lamp.xy = clamp(lamp.xy, -2.6, 2.6);
    lamp.z = 0.42;
  }

  vec3 col = vec3(0.012, 0.014, 0.018);
  if (rd.z < -1e-3) {
    vec2 uv = (ro - rd * ro.z / rd.z).xy;
    float travel = length(uv);
    vec2 slide = rd.xy / -rd.z * u_depth;
    float level = 1.0;

    if (u_mode > 1.5 && u_mode < 2.5) {
      uv += slide * (1.0 - height(uv));
    } else if (u_mode > 2.5) {
      const int STEPS = 48;
      float layer = 1.0 / float(STEPS);
      float previous = 0.0;
      for (int i = 0; i <= STEPS; i++) {
        float ray = 1.0 - float(i) * layer;
        float gap = height(uv + slide * float(i) * layer) - ray;
        if (gap >= 0.0) {
          float t = i == 0 ? 0.0 : float(i) - gap / max(gap - previous, 1e-4);
          level = 1.0 - t * layer;
          uv += slide * t * layer;
          break;
        }
        previous = gap;
      }
    }

    vec3 n = u_mode < 0.5 ? vec3(0, 0, 1) : surfaceNormal(uv);
    vec3 toLamp = lamp - vec3(uv, (level - 1.0) * u_depth);
    vec3 l = normalize(toLamp);
    float shadow = 1.0;
    if (u_mode > 2.5) {
      for (int i = 1; i <= 20; i++) {
        float s = float(i) / 20.0;
        float ray = mix(level, 1.0, s);
        vec2 q = uv + l.xy / max(l.z, 0.08) * u_depth * (ray - level);
        shadow = min(shadow, 1.0 - saturate((height(q) - ray - 0.02) * 7.0));
      }
    }
    vec3 h = normalize(l - rd);
    float falloff = 1.0 / (0.30 + dot(toLamp, toLamp));
    vec3 base = albedo(uv);
    col = base * 0.09 * mix(1.0, 0.55 + 0.45 * height(uv), step(0.5, u_mode));
    col += (base * max(dot(n, l), 0.0) * 2.6 + pow(max(dot(n, h), 0.0), 34.0) * 0.35) * falloff * shadow * vec3(1.0, 0.90, 0.76);
    col = mix(col, vec3(0.012, 0.014, 0.018), smoothstep(1.9, 4.4, travel));
  }
  vec2 s = p - pointerScreen();
  col += vec3(1.0, 0.86, 0.58) * 0.0010 / (dot(s, s) + 0.0010);
  fragColor = vec4(toSrgb(toneAces(col * 1.5)), 1.0);
}`,
};
