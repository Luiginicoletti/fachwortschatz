/** Cidade ao entardecer em HDR linear: janelas, letreiros e sol bem acima de 1. */
export const CITY_SCENE = `
const float CITY_WATERLINE = -0.42;

vec3 cityAbove(vec2 p) {
  vec3 col = mix(vec3(0.42, 0.15, 0.10), vec3(0.018, 0.030, 0.085), smoothstep(-0.35, 0.75, p.y));
  float sun = length(p - vec2(-0.74, 0.50));
  col += vec3(1.0, 0.42, 0.14) * 0.05 / (sun * sun + 0.06);
  col = mix(col, vec3(26.0, 13.0, 5.0), 1.0 - smoothstep(0.115, 0.122, sun));

  for (int layer = 0; layer < 3; layer++) {
    float depth = float(layer);
    float x = p.x * (4.2 - depth * 0.7) + depth * 17.3 + 40.0;
    float id = floor(x);
    float fx = fract(x);
    float seed = hash12(vec2(id, depth * 9.1));
    float top = -0.30 + (0.74 - depth * 0.22) * (0.25 + 0.75 * seed);
    float gap = 0.03 + 0.05 * hash12(vec2(id, depth + 4.0));
    if (p.y < top && fx > gap && fx < 1.0 - gap) {
      vec3 wall = mix(vec3(0.060, 0.045, 0.070), vec3(0.010, 0.012, 0.022), depth * 0.5);
      vec2 grid = vec2((fx - gap) / (1.0 - 2.0 * gap) * (4.0 + floor(seed * 3.0)), (top - p.y) * (30.0 - depth * 6.0));
      vec2 cell = floor(grid);
      vec2 f = fract(grid);
      float pane = step(0.22, f.x) * step(f.x, 0.80) * step(0.28, f.y) * step(f.y, 0.78);
      float lamp = hash12(cell + vec2(id * 7.1, depth * 31.0));
      vec3 tint = mix(vec3(1.0, 0.62, 0.26), vec3(0.55, 0.80, 1.0), step(0.86, hash12(cell + id)));
      col = wall + tint * pane * step(0.60, lamp) * mix(0.8, 6.5, pow(hash12(cell * 1.7 + id), 3.0));
    }
  }

  vec2 sign = abs(p - vec2(0.58, -0.05));
  float frame = max(sign.x - 0.20, sign.y - 0.085);
  col = mix(col, vec3(0.012, 0.010, 0.020), step(frame, 0.014));
  col += vec3(11.0, 1.1, 5.2) * (1.0 - smoothstep(0.004, 0.010, abs(frame)));
  float bars = max(sign.x - 0.13, abs(sign.y - 0.028) - 0.008);
  col += vec3(0.8, 7.5, 10.0) * (1.0 - smoothstep(0.0, 0.006, bars));
  return col;
}

vec3 city(vec2 p) {
  if (p.y >= CITY_WATERLINE) return cityAbove(p);
  float depth = CITY_WATERLINE - p.y;
  float wave = noise2(vec2(p.x * 5.0, depth * 60.0)) - 0.5;
  vec2 mirrored = vec2(p.x + wave * (0.012 + depth * 0.10), CITY_WATERLINE + depth * 1.15);
  return cityAbove(mirrored) * mix(0.55, 0.16, saturate(depth * 1.6)) * vec3(0.72, 0.82, 1.0);
}
`;

/** Operadores de tone mapping: HDR linear de entrada, linear de 0 a 1 na saída. */
export const TONE_OPERATORS = `
vec3 toneReinhard(vec3 c) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return c / (1.0 + l);
}

float hable(float x) {
  return (x * (0.15 * x + 0.05) + 0.004) / (x * (0.15 * x + 0.50) + 0.06) - 0.02 / 0.30;
}
vec3 toneHable(vec3 c) {
  vec3 x = c * 2.0;
  return vec3(hable(x.r), hable(x.g), hable(x.b)) / hable(11.2);
}

/* Ajuste de Stephen Hill para o RRT + ODT do ACES 1.0. */
vec3 toneAces(vec3 c) {
  const mat3 toAp1 = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 toSrgbLinear = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  vec3 v = toAp1 * c;
  v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  return saturate(toSrgbLinear * v);
}

/* AgX: curva sigmoide em log2 (aproximação polinomial de Benjamin Wrensch). */
vec3 toneAgx(vec3 c) {
  const mat3 inset = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
                          0.0784335999999992, 0.878468636469772, 0.0784336,
                          0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outset = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
                           -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
                           -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  vec3 v = clamp(log2(max(inset * c, 1e-10)), -12.47393, 4.026069);
  v = (v + 12.47393) / 16.5;
  vec3 v2 = v * v, v4 = v2 * v2;
  v = 15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + 0.4298 * v2 + 0.1191 * v - 0.00232;
  return pow(saturate(outset * v), vec3(2.2));
}

vec3 toneMap(vec3 c, float operatorId) {
  if (operatorId < 0.5) return saturate(c);
  if (operatorId < 1.5) return toneReinhard(c);
  if (operatorId < 2.5) return toneHable(c);
  if (operatorId < 3.5) return toneAces(c);
  return toneAgx(c);
}
`;

/** Estúdio com duas softboxes, com nitidez que cai conforme a rugosidade. */
export const STUDIO_LIGHT = `
float softbox(vec3 d, vec3 dir, vec2 halfSize, float blur) {
  vec3 right = normalize(cross(vec3(0, 1, 0), dir));
  vec3 up = cross(dir, right);
  float z = dot(d, dir);
  if (z <= 0.0) return 0.0;
  vec2 q = abs(vec2(dot(d, right), dot(d, up)) / z);
  vec2 edge = 1.0 - smoothstep(halfSize - blur, halfSize + blur, q);
  vec2 spread = halfSize / (halfSize + blur);
  return edge.x * edge.y * spread.x * spread.y;
}
vec3 studio(vec3 d, float roughness) {
  float blur = 0.015 + roughness * 0.75;
  vec3 col = mix(vec3(0.075, 0.072, 0.070), vec3(0.46, 0.47, 0.50), smoothstep(-0.45 - blur, 0.95 + blur, d.y));
  col += vec3(3.4, 3.2, 2.9) * softbox(d, normalize(vec3(-0.75, 0.62, 0.45)), vec2(0.30, 0.52), blur);
  col += vec3(2.2, 2.6, 3.3) * softbox(d, normalize(vec3(0.95, 0.25, 0.10)), vec2(0.16, 0.75), blur);
  col += vec3(1.5, 1.45, 1.4) * softbox(d, normalize(vec3(0.15, 1.0, -0.25)), vec2(0.75, 0.45), blur);
  return col;
}
`;
