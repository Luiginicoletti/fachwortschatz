import type { ShaderLab } from "../lab-types";
import { TONE_OPERATORS } from "./scenes";

const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];

export const depthOfFieldLab: ShaderLab = {
  kind: "shader",
  animated: false,
  maxDpr: 1.5,
  pointer: [0.44, 0.38],
  canvasLabel: {
    pt: "Esferas em distâncias diferentes vistas por uma lente com abertura ajustável",
    en: "Spheres at different distances seen through a lens with adjustable aperture",
  },
  controls: [
    {
      kind: "range",
      key: "stop",
      label: { pt: "Abertura", en: "Aperture" },
      min: 0,
      max: STOPS.length - 1,
      step: 1,
      initial: 1,
      format: (value) => `f/${STOPS[value]}`,
    },
    {
      kind: "choice",
      key: "blades",
      label: { pt: "Diafragma", en: "Diaphragm" },
      initial: 0,
      options: [
        { value: 0, label: { pt: "Redondo", en: "Round" } },
        { value: 6, label: { pt: "6 lâminas", en: "6 blades" } },
      ],
    },
  ],
  presets: { bokeh: { stop: 0, blades: 6 } },
  fragment: `
${TONE_OPERATORS}
const vec3 EYE = vec3(0.0, 1.05, 4.6);

float hitSphere(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 oc = ro - c;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + r * r;
  if (h < 0.0) return 1e5;
  float t = -b - sqrt(h);
  return t > 0.01 ? t : 1e5;
}
vec3 ballAt(int i) {
  float f = float(i);
  return vec3(-1.75 + f * 0.92, 0.5, 2.1 - f * 1.75);
}
vec3 ballColor(int i) {
  if (i == 0) return vec3(0.80, 0.16, 0.10);
  if (i == 1) return vec3(0.90, 0.52, 0.10);
  if (i == 2) return vec3(0.16, 0.52, 0.30);
  if (i == 3) return vec3(0.12, 0.34, 0.78);
  return vec3(0.46, 0.22, 0.66);
}
vec3 bulbAt(int i) {
  float f = float(i);
  return vec3(-12.4 + f * 1.65, 1.7 + 1.35 * sin(f * 2.4) + 0.4 * cos(f * 5.1), -9.5 - 2.0 * hash12(vec2(f, 3.0)));
}

vec3 trace(vec3 ro, vec3 rd) {
  const vec3 sun = normalize(vec3(-0.55, 0.9, 0.6));
  float best = 1e5;
  int ball = -1;
  for (int i = 0; i < 5; i++) {
    float t = hitSphere(ro, rd, ballAt(i), 0.5);
    if (t < best) { best = t; ball = i; }
  }
  float ground = rd.y < 0.0 ? -ro.y / rd.y : 1e5;
  vec3 col = mix(vec3(0.030, 0.026, 0.050), vec3(0.006, 0.010, 0.024), saturate(rd.y * 3.0));
  if (ground < best && ground < 40.0) {
    vec3 p = ro + rd * ground;
    vec2 tile = floor(p.xz * 1.25);
    float checker = mod(tile.x + tile.y, 2.0);
    float shade = 1.0;
    for (int i = 0; i < 5; i++) {
      vec3 c = ballAt(i) - p;
      float along = dot(c, sun);
      float off = length(c - sun * along);
      if (along > 0.0) shade *= mix(0.25, 1.0, smoothstep(0.40, 0.60, off));
      shade *= 1.0 - 0.25 / (0.6 + dot(c, c) * 1.6);
    }
    vec3 lit = mix(vec3(0.050, 0.052, 0.062), vec3(0.24, 0.23, 0.22), checker) * (0.10 + 0.95 * shade);
    col = mix(lit, col, smoothstep(6.0, 22.0, ground));
    return col;
  }
  if (ball >= 0) {
    vec3 p = ro + rd * best;
    vec3 n = (p - ballAt(ball)) / 0.5;
    float diffuse = max(dot(n, sun), 0.0);
    float spec = pow(max(dot(n, normalize(sun - rd)), 0.0), 90.0);
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 4.0);
    return ballColor(ball) * (0.07 + 0.95 * diffuse + 0.10 * max(n.y, 0.0)) + spec * 2.6 + rim * vec3(0.10, 0.13, 0.22);
  }
  return col;
}
bool blocked(vec3 ro, vec3 target) {
  vec3 rd = normalize(target - ro);
  for (int i = 0; i < 5; i++) if (hitSphere(ro, rd, ballAt(i), 0.5) < 1e4) return true;
  return false;
}

/* Raio do diafragma no ângulo dado: 1 no redondo, polígono com lâminas. */
float apertureRadius(float angle) {
  if (u_blades < 0.5) return 1.0;
  float sector = TAU / u_blades;
  return cos(sector * 0.5) / cos(mod(angle, sector) - sector * 0.5);
}
/* Lâmpadas são pequenas demais para amostrar: calcula direto quanto da lente
   enxerga cada uma. Fora de foco, isso desenha o próprio diafragma. */
vec3 bulbs(vec3 target, float radius) {
  const float SIZE = 0.075;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    vec3 bulb = bulbAt(i);
    float k = (EYE.z - bulb.z) / (EYE.z - target.z) - 1.0;
    vec2 center = mix(EYE.xy, target.xy, k + 1.0) - bulb.xy;
    float spread = abs(k) * radius;
    float angle = atan(center.y * sign(k), center.x * sign(k));
    float shape = spread > SIZE ? apertureRadius(angle) : 1.0;
    float reach = length(center) / shape;
    float seen = min(1.0, SIZE * SIZE / max(spread * spread, 1e-6));
    float coverage = 1.0 - smoothstep(abs(spread - SIZE), spread + SIZE, reach);
    if (coverage <= 0.0) continue;
    vec2 lens = clamp(center / (abs(k) > 1e-3 ? k : 1e3), -radius, radius);
    if (blocked(EYE + vec3(lens, 0.0), bulb)) continue;
    float tint = step(0.62, hash12(vec2(float(i), 8.0)));
    sum += mix(vec3(1.0, 0.50, 0.16), vec3(0.36, 0.66, 1.0), tint) * 20.0 * seen * coverage;
  }
  return sum;
}

vec3 direction(vec2 p) { return normalize(vec3(p.x * 0.52, p.y * 0.52 - 0.10, -1.0)); }

/* Distância, no eixo da câmera, do que está sob o cursor: é onde se foca. */
float focusDistance() {
  vec3 rd = direction(pointerScreen());
  float t = rd.y < 0.0 ? -EYE.y / rd.y : 1e5;
  for (int i = 0; i < 5; i++) t = min(t, hitSphere(EYE, rd, ballAt(i), 0.5));
  return min(t * -rd.z, 14.0);
}
float stopNumber() { return pow(2.0, (u_stop + 1.0) * 0.5); }

void main() {
  vec3 rd = direction(screen(gl_FragCoord.xy));
  float focus = focusDistance();
  vec3 target = EYE + rd * focus / -rd.z;
  float radius = 0.40 / stopNumber();
  float spin = interleavedNoise(gl_FragCoord.xy);
  const int SAMPLES = 72;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < SAMPLES; i++) {
    float r = sqrt((float(i) + fract(spin * 7.31)) / float(SAMPLES));
    float a = float(i) * 2.39996323 + spin * TAU;
    vec3 eye = EYE + vec3(cos(a), sin(a), 0.0) * r * radius * apertureRadius(a);
    sum += trace(eye, normalize(target - eye));
  }
  vec3 col = toSrgb(toneAces((sum / float(SAMPLES) + bulbs(target, radius)) * 1.25));
  vec2 mark = abs(gl_FragCoord.xy - uPointer * uResolution) * 380.0 / uResolution.y;
  float box = max(mark.x, mark.y);
  float corner = step(5.0, min(mark.x, mark.y));
  col = mix(col, vec3(1.0, 0.86, 0.30), corner * (1.0 - smoothstep(0.6, 1.4, abs(box - 13.0))));
  fragColor = vec4(col, 1.0);
}`,
};
