import type { ShaderLab } from "../lab-types";

export const domainWarpingLab: ShaderLab = {
  kind: "shader",
  animated: true,
  maxDpr: 1.25,
  pointer: [0.5, 0.5],
  canvasLabel: {
    pt: "Ruído que se deforma com outro ruído, formando veios de mármore",
    en: "Noise distorted by other noise, forming marble-like veins",
  },
  controls: [
    {
      kind: "choice",
      key: "level",
      label: { pt: "Camadas", en: "Layers" },
      initial: 2,
      options: [
        { value: 0, label: { pt: "Só ruído", en: "Noise only" } },
        { value: 1, label: { pt: "1", en: "1" } },
        { value: 2, label: { pt: "2", en: "2" } },
      ],
    },
    {
      kind: "range",
      key: "warp",
      label: { pt: "Força", en: "Strength" },
      min: 0,
      max: 6,
      step: 0.1,
      initial: 4,
      format: (value) => value.toFixed(1),
    },
    {
      kind: "range",
      key: "scale",
      label: { pt: "Escala", en: "Scale" },
      min: 0.8,
      max: 5,
      step: 0.1,
      initial: 1.3,
      format: (value) => value.toFixed(1),
    },
  ],
  fragment: `
float fbm(vec2 p) {
  float sum = 0.0, amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amplitude * noise2(p);
    p = rotate(0.64) * p * 2.03 + 17.1;
    amplitude *= 0.5;
  }
  return sum / 0.96875;
}
void main() {
  vec2 screenPoint = screen(gl_FragCoord.xy);
  vec2 p = screenPoint * u_scale + 6.0;
  /* O cursor empurra o domínio ao redor dele. */
  vec2 away = screenPoint - pointerScreen();
  p += away * 0.55 * exp(-dot(away, away) * 5.0);

  float t = uTime * 0.06;
  vec2 q = vec2(0.0), r = vec2(0.0);
  vec2 sampleAt = p;
  if (u_level > 0.5) {
    q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t)) - 0.5;
    sampleAt = p + u_warp * q;
  }
  if (u_level > 1.5) {
    r = vec2(fbm(p + u_warp * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + u_warp * q + vec2(8.3, 2.8) - t)) - 0.5;
    sampleAt = p + u_warp * r;
  }
  float f = fbm(sampleAt);

  vec3 col = mix(vec3(0.006, 0.016, 0.050), vec3(0.62, 0.66, 0.68), smoothstep(0.24, 0.90, f));
  col = mix(col, vec3(0.020, 0.150, 0.400), smoothstep(0.05, 0.62, length(q) * 2.2) * 0.80);
  col = mix(col, vec3(0.90, 0.36, 0.090), smoothstep(0.10, 0.42, abs(r.y)) * 0.85);
  col *= 0.22 + 1.25 * smoothstep(0.20, 0.78, f);
  fragColor = vec4(toSrgb(col), 1.0);
}`,
};
