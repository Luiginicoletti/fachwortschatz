import type { ShaderLab } from "../lab-types";
import { TONE_OPERATORS } from "./scenes";

export const cloudsLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1,
  pointer: [0.72, 0.62],
  canvasLabel: {
    pt: "Nuvens volumétricas com o sol na posição do cursor",
    en: "Volumetric clouds with the sun at the cursor",
  },
  controls: [
    {
      kind: "range",
      key: "coverage",
      label: { pt: "Cobertura", en: "Coverage" },
      min: 0.1,
      max: 0.9,
      step: 0.01,
      initial: 0.5,
      format: (value) => `${Math.round(value * 100)}%`,
    },
    {
      kind: "range",
      key: "density",
      label: { pt: "Densidade", en: "Density" },
      min: 0.2,
      max: 3,
      step: 0.05,
      initial: 1.3,
    },
    {
      kind: "range",
      key: "wind",
      label: { pt: "Vento", en: "Wind" },
      min: 0,
      max: 3,
      step: 0.05,
      initial: 0.7,
    },
  ],
  fragment: `
${TONE_OPERATORS}
const float BASE = 1.6;
const float CEILING = 3.7;

float cloudDensity(vec3 p, int octaves) {
  float level = (p.y - BASE) / (CEILING - BASE);
  if (level <= 0.0 || level >= 1.0) return 0.0;
  vec3 q = p * 0.84 + vec3(uTime * u_wind * 0.10, 0.0, uTime * u_wind * 0.05);
  float sum = 0.0, amplitude = 0.5, total = 0.0;
  for (int i = 0; i < octaves; i++) {
    sum += amplitude * noise3(q);
    total += amplitude;
    q = q * 2.17 + vec3(3.1, uTime * u_wind * 0.03, 1.7);
    amplitude *= 0.5;
  }
  /* Base chata e topo arredondado, como em um cumulus. */
  float profile = smoothstep(0.0, 0.14, level) * (1.0 - smoothstep(0.35, 1.0, level));
  float threshold = mix(0.74, 0.30, u_coverage);
  return saturate((sum / total - threshold) * 5.0 * profile - (1.0 - profile) * 0.25) * u_density;
}
float phaseFunction(float mu, float g) {
  return (1.0 - g * g) / (4.0 * PI * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
}
vec3 skyColor(vec3 rd, vec3 sun) {
  float low = exp(-max(rd.y, 0.0) * 4.0);
  float evening = 1.0 - smoothstep(0.05, 0.55, sun.y);
  vec3 col = mix(vec3(0.085, 0.22, 0.52), mix(vec3(0.44, 0.60, 0.78), vec3(0.90, 0.46, 0.22), evening), low);
  float mu = max(dot(rd, sun), 0.0);
  return col + vec3(1.0, 0.72, 0.42) * 0.35 * pow(mu, 12.0);
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  vec3 ro = vec3(0.0, 0.2, 0.0);
  vec2 s = pointerScreen();
  vec3 rd = normalize(vec3(p.x, p.y + 1.02, -1.75));
  vec3 sun = normalize(vec3(s.x, max(s.y + 1.02, 0.06), -1.75));
  vec3 col = skyColor(rd, sun);
  col += vec3(9.0, 6.6, 4.0) * (1.0 - smoothstep(0.050, 0.060, length(p - s)));

  if (rd.y > 0.02) {
    float near = (BASE - ro.y) / rd.y, far = (CEILING - ro.y) / rd.y;
    far = min(far, near + 9.0);
    const int STEPS = 56;
    float ds = (far - near) / float(STEPS);
    float t = near + ds * interleavedNoise(gl_FragCoord.xy);
    float mu = dot(rd, sun);
    float phase = mix(phaseFunction(mu, 0.62), phaseFunction(mu, -0.18), 0.42);
    float evening = 1.0 - smoothstep(0.05, 0.55, sun.y);
    vec3 sunColor = mix(vec3(13.0, 12.2, 11.0), vec3(15.0, 7.6, 3.4), evening);
    vec3 ambient = mix(vec3(0.34, 0.44, 0.60), vec3(0.34, 0.27, 0.34), evening);
    float through = 1.0;
    vec3 light = vec3(0.0);
    for (int i = 0; i < STEPS; i++) {
      vec3 q = ro + rd * t;
      float d = cloudDensity(q, 5);
      if (d > 0.002) {
        /* Quanto de nuvem há entre este ponto e o sol. */
        float blocked = 0.0;
        for (int j = 1; j <= 4; j++) {
          float reach = 0.09 * float(j * j);
          blocked += cloudDensity(q + sun * reach, 3) * 0.09 * float(2 * j - 1);
        }
        /* O segundo termo aproxima a luz que rebate várias vezes dentro da nuvem. */
        float energy = exp(-blocked * 3.4) + 0.32 * exp(-blocked * 0.85);
        float height = saturate((q.y - BASE) / (CEILING - BASE));
        vec3 glow = sunColor * energy * phase + ambient * (0.30 + 0.85 * height);
        float slice = exp(-d * ds * 3.0);
        light += through * (1.0 - slice) * glow;
        through *= slice;
        if (through < 0.015) break;
      }
      t += ds;
    }
    float haze = exp(-near * 0.030);
    col = mix(col, col * through + light, haze * smoothstep(0.02, 0.12, rd.y));
  }
  fragColor = vec4(toSrgb(toneAces(col * 0.95)), 1.0);
}`,
};
