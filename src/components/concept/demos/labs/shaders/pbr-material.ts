import type { ShaderLab } from "../lab-types";
import { STUDIO_LIGHT, TONE_OPERATORS } from "./scenes";

export const pbrMaterialLab: ShaderLab = {
  kind: "shader",
  animated: false,
  maxDpr: 2,
  pointer: [0.7, 0.78],
  canvasLabel: {
    pt: "Esfera com material PBR iluminada pelo cursor",
    en: "Sphere with a PBR material lit by the cursor",
  },
  controls: [
    {
      kind: "range",
      key: "roughness",
      label: { pt: "Rugosidade", en: "Roughness" },
      min: 0.04,
      max: 1,
      step: 0.01,
      initial: 0.28,
    },
    {
      kind: "range",
      key: "metalness",
      label: { pt: "Metal", en: "Metalness" },
      min: 0,
      max: 1,
      step: 0.01,
      initial: 1,
    },
    {
      kind: "choice",
      key: "color",
      label: { pt: "Cor base", en: "Base color" },
      initial: 0,
      options: [
        { value: 0, label: { pt: "Ouro", en: "Gold" } },
        { value: 1, label: { pt: "Cobre", en: "Copper" } },
        { value: 2, label: { pt: "Vermelho", en: "Red" } },
        { value: 3, label: { pt: "Cinza", en: "Gray" } },
      ],
    },
  ],
  presets: {
    "specular-highlights": { metalness: 0, color: 2, roughness: 0.22 },
    "ggx-microfacet-brdf": { metalness: 1, color: 3, roughness: 0.42 },
    "metalness-roughness-workflow": { metalness: 1, color: 1, roughness: 0.3 },
  },
  fragment: `
${STUDIO_LIGHT}
${TONE_OPERATORS}

vec3 baseColor() {
  if (u_color < 0.5) return vec3(1.000, 0.766, 0.336);
  if (u_color < 1.5) return vec3(0.955, 0.638, 0.538);
  if (u_color < 2.5) return vec3(0.620, 0.026, 0.030);
  return vec3(0.560, 0.570, 0.580);
}

/* Distribuição de microfacetas GGX (Trowbridge-Reitz). */
float distributionGgx(float nh, float alpha) {
  float a2 = alpha * alpha;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d);
}
/* Sombreamento e mascaramento de Smith, já dividido por 4 (n·l)(n·v). */
float visibilitySmith(float nl, float nv, float alpha) {
  float a2 = alpha * alpha;
  float v = nl * sqrt(nv * nv * (1.0 - a2) + a2);
  float l = nv * sqrt(nl * nl * (1.0 - a2) + a2);
  return 0.5 / max(v + l, 1e-5);
}
vec3 fresnelSchlick(float vh, vec3 f0) { return f0 + (1.0 - f0) * pow(1.0 - vh, 5.0); }

/* Integral ambiente do BRDF especular (ajuste de Karis). */
vec3 environmentBrdf(vec3 f0, float roughness, float nv) {
  vec4 r = roughness * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}

vec3 shade(vec3 p, vec3 n, vec3 v, vec3 lamp) {
  vec3 base = baseColor();
  vec3 f0 = mix(vec3(0.04), base, u_metalness);
  vec3 diffuse = base * (1.0 - u_metalness);
  float alpha = u_roughness * u_roughness;
  float nv = max(dot(n, v), 1e-3);

  vec3 toLamp = lamp - p;
  vec3 l = normalize(toLamp);
  vec3 h = normalize(l + v);
  float nl = max(dot(n, l), 0.0);
  vec3 f = fresnelSchlick(max(dot(v, h), 0.0), f0);
  vec3 specular = distributionGgx(max(dot(n, h), 0.0), alpha) * visibilitySmith(nl, nv, alpha) * f;
  vec3 col = (diffuse / PI * (1.0 - f) + specular) * nl * vec3(46.0, 43.0, 39.0) / dot(toLamp, toLamp);

  float horizon = mix(0.35, 1.0, smoothstep(-0.9, 0.5, n.y));
  col += diffuse * studio(n, 1.0) * horizon;
  col += environmentBrdf(f0, u_roughness, nv) * studio(reflect(-v, n), u_roughness) * horizon;
  return col;
}

void main() {
  vec2 p = screen(gl_FragCoord.xy);
  vec3 ro = vec3(0.0, 0.25, 4.6);
  vec3 rd = normalize(vec3(p.x * 0.33, p.y * 0.33 - 0.055, -1.0));
  vec3 lamp = vec3(pointerScreen() * vec2(1.9, 2.1) + vec2(0.0, 0.35), 2.7);

  vec3 col = mix(vec3(0.020, 0.023, 0.030), vec3(0.048, 0.055, 0.070), exp(-dot(p, p) * 0.7));
  float b = dot(ro, rd);
  float discriminant = b * b - dot(ro, ro) + 1.0;
  float ground = rd.y < 0.0 ? (-1.0 - ro.y) / rd.y : 1e5;

  if (ground < 30.0) {
    vec3 q = ro + rd * ground;
    float d2 = dot(q, q);
    float occlusion = 1.0 - saturate(-q.y / (d2 * sqrt(d2)) * 1.0);
    vec3 l = normalize(lamp - q);
    float along = max(dot(-q, l), 0.0);
    float shadow = smoothstep(0.86, 1.22, length(-q - l * along));
    vec3 floor_ = vec3(0.070, 0.076, 0.090) * (0.30 + 1.3 * shadow * max(l.y, 0.0)) * occlusion;
    col = mix(floor_, col, smoothstep(4.0, 11.0, ground));
  }
  if (discriminant > 0.0) {
    vec3 hit = ro + rd * (-b - sqrt(discriminant));
    vec3 lit = shade(hit, normalize(hit), -rd, lamp);
    float edge = saturate(sqrt(discriminant) * uResolution.y * 0.16);
    col = mix(col, lit, edge);
  }
  vec2 lampScreen = pointerScreen();
  col += vec3(1.0, 0.92, 0.75) * 0.0012 / (dot(p - lampScreen, p - lampScreen) + 0.0012);
  fragColor = vec4(toSrgb(toneAces(col)), 1.0);
}`,
};
