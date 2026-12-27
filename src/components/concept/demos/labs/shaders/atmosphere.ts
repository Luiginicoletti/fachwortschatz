import type { ShaderLab } from "../lab-types";
import { TONE_OPERATORS } from "./scenes";

const HORIZON = 0.24;

export const atmosphereLab: ShaderLab = {
  kind: "shader",
  animated: false,
  maxDpr: 1,
  pointer: [0.34, 0.285],
  canvasLabel: {
    pt: "Céu calculado por espalhamento de luz, com o sol na posição do cursor",
    en: "Sky computed from light scattering, with the sun at the cursor",
  },
  controls: [
    {
      kind: "range",
      key: "rayleigh",
      label: { pt: "Ar (Rayleigh)", en: "Air (Rayleigh)" },
      min: 0,
      max: 4,
      step: 0.05,
      initial: 1,
      format: (value) => `${value.toFixed(2)}×`,
    },
    {
      kind: "range",
      key: "mie",
      label: { pt: "Névoa seca (Mie)", en: "Haze (Mie)" },
      min: 0,
      max: 10,
      step: 0.1,
      initial: 1,
      format: (value) => `${value.toFixed(1)}×`,
    },
    {
      kind: "range",
      key: "exposure",
      label: { pt: "Exposição", en: "Exposure" },
      min: -2,
      max: 4,
      step: 0.1,
      initial: 0,
      format: (value) => `${value > 0 ? "+" : ""}${value.toFixed(1)} EV`,
    },
  ],
  presets: {
    "rayleigh-scattering": { mie: 0 },
    "mie-scattering": { mie: 5 },
  },
  telemetry: (_values, pointer, en) => {
    const elevation =
      (Math.atan2((pointer.y - HORIZON) * 2, 1.5) * 180) / Math.PI;
    return [
      {
        label: en ? "Sun height" : "Altura do sol",
        value: `${elevation.toFixed(0)}°`,
      },
    ];
  },
  fragment: `
${TONE_OPERATORS}
const float GROUND = 6360e3;
const float TOP = 6420e3;
const vec3 RAYLEIGH = vec3(5.802e-6, 13.558e-6, 33.1e-6);
const float MIE = 3.996e-6;
const vec3 OZONE = vec3(0.650e-6, 1.881e-6, 0.085e-6);
const float G = 0.80;

vec2 sphereHits(vec3 ro, vec3 rd, float radius) {
  float b = dot(ro, rd);
  float h = b * b - dot(ro, ro) + radius * radius;
  if (h < 0.0) return vec2(1e9, -1e9);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}
/* Densidade relativa de ar, aerossol e ozônio na altitude. */
vec3 density(float altitude) {
  return vec3(exp(-altitude / 8000.0), exp(-altitude / 1200.0), max(0.0, 1.0 - abs(altitude - 25000.0) / 15000.0));
}
vec3 extinction(vec3 depth) {
  return exp(-(RAYLEIGH * u_rayleigh * depth.x + MIE * 1.11 * u_mie * depth.y + OZONE * depth.z));
}
vec3 sunDepth(vec3 p, vec3 sun) {
  float far = sphereHits(p, sun, TOP).y;
  const int STEPS = 12;
  vec3 sum = vec3(0.0);
  float previous = 0.0;
  /* Passos curtos perto do ponto, onde o ar é mais denso. */
  for (int i = 0; i < STEPS; i++) {
    float k = (float(i) + 1.0) / float(STEPS);
    float next = far * k * k;
    float altitude = length(p + sun * 0.5 * (previous + next)) - GROUND;
    if (altitude < -200.0) return vec3(1e9);
    sum += density(max(altitude, 0.0)) * (next - previous);
    previous = next;
  }
  return sum;
}
/* view só define o ângulo até o sol; rd é o caminho percorrido. */
vec3 scatter(vec3 rd, vec3 view, vec3 sun, float limit, out vec3 transmittance) {
  vec3 ro = vec3(0.0, GROUND + 300.0, 0.0);
  float far = min(sphereHits(ro, rd, TOP).y, limit);
  vec2 ground = sphereHits(ro, rd, GROUND);
  if (ground.x > 0.0) far = min(far, ground.x);
  const int STEPS = 28;
  vec3 depth = vec3(0.0), rayleigh = vec3(0.0), mie = vec3(0.0);
  float previous = 0.0;
  for (int i = 0; i < STEPS; i++) {
    float next = far * pow((float(i) + 1.0) / float(STEPS), 1.8);
    float ds = next - previous;
    vec3 p = ro + rd * (previous + ds * 0.5);
    previous = next;
    vec3 here = density(max(length(p) - GROUND, 0.0)) * ds;
    depth += here;
    vec3 light = extinction(depth + sunDepth(p, sun));
    rayleigh += here.x * light;
    mie += here.y * light;
  }
  transmittance = extinction(depth);
  float mu = dot(view, sun);
  float phaseR = 3.0 / (16.0 * PI) * (1.0 + mu * mu);
  float phaseM = 3.0 / (8.0 * PI) * (1.0 - G * G) * (1.0 + mu * mu) / ((2.0 + G * G) * pow(1.0 + G * G - 2.0 * G * mu, 1.5));
  return 22.0 * (rayleigh * RAYLEIGH * u_rayleigh * phaseR + mie * MIE * u_mie * phaseM);
}
float ridge(float x, float seed) {
  float h = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { h += a * noise2(vec2(x, seed)); x *= 2.1; a *= 0.5; }
  return h;
}

vec3 viewRay(vec2 uv) {
  return normalize(vec3((uv.x - 0.5) * 2.0 * uResolution.x / uResolution.y, (uv.y - ${HORIZON.toFixed(2)}) * 2.0, -1.5));
}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 rd = viewRay(uv);
  vec3 sun = viewRay(uPointer);
  vec3 through;
  vec3 col;
  float x = (uv.x - 0.5) * uResolution.x / uResolution.y;

  float limit = 1e9;
  float shade = 0.0;
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    float line = ${HORIZON.toFixed(2)} - 0.05 - 0.055 * f + (0.24 - 0.05 * f) * (ridge(x * (1.6 + f * 0.7) + f * 9.0, f + 2.0) - 0.36);
    if (uv.y < line) { limit = 42000.0 / pow(3.2, f); shade = 1.0; }
  }
  if (shade > 0.5) {
    vec3 flat_ = normalize(vec3(rd.x, 0.0, rd.z));
    col = scatter(flat_, rd, sun, limit, through);
    vec3 day = extinction(sunDepth(vec3(0.0, GROUND + 300.0, 0.0), sun));
    col += through * vec3(0.030, 0.045, 0.028) * (day * max(sun.y, 0.0) * 6.0 + 0.004);
  } else {
    col = scatter(rd, rd, sun, 1e9, through);
    float disc = smoothstep(cos(0.022), cos(0.019), dot(rd, sun));
    col += through * disc * 60.0 * step(0.0, rd.y);
  }
  col = toneAgx(col * exp2(u_exposure) * 0.9);
  col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.28);
  fragColor = vec4(toSrgb(col) + (interleavedNoise(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`,
};
