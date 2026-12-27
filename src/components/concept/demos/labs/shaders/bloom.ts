import type { ShaderLab } from "../lab-types";
import { CITY_SCENE, TONE_OPERATORS } from "./scenes";

const blur = (source: string, axis: string) => `
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float sigma = u_radius * uResolution.y / 100.0;
  vec3 sum = vec3(0.0);
  float weight = 0.0;
  for (int i = -20; i <= 20; i++) {
    float offset = float(i) / 20.0 * 2.6;
    float w = exp(-0.5 * offset * offset);
    sum += texture(${source}, uv + ${axis} * offset * sigma / uResolution).rgb * w;
    weight += w;
  }
  fragColor = vec4(sum / weight, 1.0);
}`;

export const bloomLab: ShaderLab = {
  kind: "shader",
  animated: false,
  maxDpr: 1.5,
  pointer: [0.5, 0.5],
  canvasLabel: {
    pt: "Cidade à noite com bloom nas luzes fortes",
    en: "City at dusk with bloom around the bright lights",
  },
  controls: [
    {
      kind: "range",
      key: "threshold",
      label: { pt: "Limiar", en: "Threshold" },
      min: 0,
      max: 8,
      step: 0.1,
      initial: 1.2,
      format: (value) => value.toFixed(1),
    },
    {
      kind: "range",
      key: "intensity",
      label: { pt: "Intensidade", en: "Intensity" },
      min: 0,
      max: 2,
      step: 0.05,
      initial: 0.7,
    },
    {
      kind: "range",
      key: "radius",
      label: { pt: "Raio", en: "Radius" },
      min: 0.5,
      max: 8,
      step: 0.1,
      initial: 3.2,
      format: (value) => `${value.toFixed(1)}%`,
    },
    {
      kind: "toggle",
      key: "only",
      label: { pt: "Ver só o bloom", en: "Bloom only" },
      initial: 0,
    },
  ],
  passes: [
    {
      scale: 1,
      fragment: `${CITY_SCENE}
void main() { fragColor = vec4(city(screen(gl_FragCoord.xy)), 1.0); }`,
    },
    {
      scale: 0.25,
      fragment: `
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 texel = 1.0 / vec2(textureSize(uPass0, 0));
  vec3 c = 0.25 * (texture(uPass0, uv + texel * vec2(-1, -1)).rgb + texture(uPass0, uv + texel * vec2(1, -1)).rgb
                 + texture(uPass0, uv + texel * vec2(-1, 1)).rgb + texture(uPass0, uv + texel * vec2(1, 1)).rgb);
  float peak = max(c.r, max(c.g, c.b));
  float keep = max(peak - u_threshold, 0.0) / max(peak, 1e-4);
  fragColor = vec4(c * keep, 1.0);
}`,
    },
    { scale: 0.25, fragment: blur("uPass1", "vec2(1.0, 0.0)") },
    { scale: 0.25, fragment: blur("uPass2", "vec2(0.0, 1.0)") },
  ],
  fragment: `
${TONE_OPERATORS}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 bloom = texture(uPass3, uv).rgb * u_intensity;
  vec3 col = u_only > 0.5 ? bloom : texture(uPass0, uv).rgb + bloom;
  fragColor = vec4(toSrgb(toneAces(col)), 1.0);
}`,
};
