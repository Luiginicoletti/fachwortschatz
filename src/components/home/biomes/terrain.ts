import * as THREE from "three";
import { disposeObject, GLSL_NOISE } from "./shared";
import type { BiomeFactory } from "./types";

const CELLS = 104;
const BASE = -0.62;
const SEA = 0.3;

const TERRAIN_VERTEX = /* glsl */ `
uniform vec2 uOffset;
attribute float aSkirt;
attribute vec3 aSide;
varying float vRaw;
varying float vY;
varying float vSide;
varying vec3 vNormal;
varying vec2 vWorld;
${GLSL_NOISE}
float terrain(vec2 p) {
  float continent = fbm(p * 0.62);
  float ridge = 1.0 - abs(fbm(p * 1.25 + 31.7) * 2.0 - 1.0);
  float h = continent * 0.92 + ridge * ridge * 0.3 * smoothstep(0.4, 0.72, continent);
  return pow(h, 1.6) * 1.22;
}
void main() {
  vec2 q = position.xz + uOffset;
  float raw = terrain(q);
  float e = 0.025;
  float rawX = terrain(q + vec2(e, 0.0));
  float rawZ = terrain(q + vec2(0.0, e));
  float h = max(raw, ${SEA.toFixed(2)});
  float hx = max(rawX, ${SEA.toFixed(2)});
  float hz = max(rawZ, ${SEA.toFixed(2)});

  vec3 p = position;
  p.y = aSkirt > 0.5 ? -1.0 : ${BASE.toFixed(2)} + h;
  vNormal = length(aSide) > 0.5 ? aSide : normalize(vec3(h - hx, e, h - hz));
  vSide = length(aSide);
  vRaw = raw;
  vY = p.y;
  vWorld = q;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const TERRAIN_FRAGMENT = /* glsl */ `
uniform float uTime;
varying float vRaw;
varying float vY;
varying float vSide;
varying vec3 vNormal;
varying vec2 vWorld;
${GLSL_NOISE}
void main() {
  vec3 n = normalize(vNormal);
  vec3 sun = normalize(vec3(0.55, 0.75, 0.4));
  float diffuse = max(dot(n, sun), 0.0);
  float sea = ${SEA.toFixed(2)};
  float surfaceY = ${BASE.toFixed(2)} + max(vRaw, sea);
  vec3 color;

  if (vSide > 0.5) {
    // Corte lateral: água acima do leito, estratos de solo abaixo.
    float bedY = ${BASE.toFixed(2)} + vRaw;
    if (vY > bedY) {
      float depth = clamp((surfaceY - vY) * 3.0, 0.0, 1.0);
      color = mix(vec3(0.12, 0.42, 0.56), vec3(0.03, 0.16, 0.30), depth);
    } else {
      float below = surfaceY - vY;
      float band = vnoise(vec2(vWorld.x * 3.0 + vWorld.y * 3.0, vY * 16.0));
      vec3 topsoil = vec3(0.22, 0.17, 0.12);
      vec3 clay = vec3(0.33, 0.22, 0.15);
      vec3 rock = vec3(0.20, 0.20, 0.22);
      color = mix(topsoil, clay, smoothstep(0.03, 0.14, below));
      color = mix(color, rock, smoothstep(0.22, 0.55, below + band * 0.12));
      color *= 0.8 + 0.3 * band;
    }
    color *= 0.55 + 0.45 * max(dot(n, sun), 0.0);
  } else if (vRaw < sea) {
    float depth = clamp((sea - vRaw) * 5.0, 0.0, 1.0);
    vec3 shallow = vec3(0.16, 0.50, 0.58);
    vec3 deep = vec3(0.04, 0.20, 0.38);
    color = mix(shallow, deep, depth);
    float ripple = vnoise(vWorld * 22.0 + vec2(uTime * 0.6, uTime * 0.4));
    color += vec3(0.35, 0.5, 0.55) * smoothstep(0.72, 0.95, ripple) * 0.35;
    color += vec3(0.8, 0.9, 0.9) * (1.0 - smoothstep(0.0, 0.08, depth)) * 0.35;
  } else {
    float above = vRaw - sea;
    float slope = 1.0 - n.y;
    float detail = vnoise(vWorld * 26.0);
    vec3 sand = vec3(0.66, 0.60, 0.42);
    vec3 grass = vec3(0.27, 0.45, 0.20);
    vec3 forest = vec3(0.15, 0.30, 0.16);
    vec3 rock = vec3(0.40, 0.38, 0.37);
    vec3 snow = vec3(0.93, 0.95, 0.97);
    color = mix(sand, grass, smoothstep(0.015, 0.05, above));
    color = mix(color, forest, smoothstep(0.12, 0.3, above + detail * 0.06));
    color = mix(color, rock, smoothstep(0.3, 0.46, above + slope * 0.5));
    color = mix(color, snow, smoothstep(0.5, 0.6, above - slope * 0.25 + detail * 0.04));
    color *= 0.9 + 0.2 * detail;
    color *= 0.42 + 0.78 * diffuse;

    // Curvas de nível, como numa carta topográfica.
    float interval = 0.06;
    float level = above / interval;
    float line = abs(fract(level - 0.5) - 0.5) / max(fwidth(level), 1e-4);
    color = mix(color, color * 0.6, (1.0 - smoothstep(0.0, 1.1, line)) * 0.4);
  }
  gl_FragColor = vec4(color, 1.0);
}
`;

function buildGeometry(): THREE.BufferGeometry {
  const side = CELLS + 1;
  const positions: number[] = [];
  const skirt: number[] = [];
  const sideNormals: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz < side; iz += 1) {
    for (let ix = 0; ix < side; ix += 1) {
      positions.push(-1 + (ix / CELLS) * 2, 0, -1 + (iz / CELLS) * 2);
      skirt.push(0);
      sideNormals.push(0, 0, 0);
    }
  }
  for (let iz = 0; iz < CELLS; iz += 1) {
    for (let ix = 0; ix < CELLS; ix += 1) {
      const a = iz * side + ix;
      const b = a + 1;
      const c = a + side;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const walls: Array<{
    normal: [number, number, number];
    at: (k: number) => [number, number];
  }> = [
    { normal: [0, 0, -1], at: (k) => [-1 + (k / CELLS) * 2, -1] },
    { normal: [1, 0, 0], at: (k) => [1, -1 + (k / CELLS) * 2] },
    { normal: [0, 0, 1], at: (k) => [-1 + (k / CELLS) * 2, 1] },
    { normal: [-1, 0, 0], at: (k) => [-1, -1 + (k / CELLS) * 2] },
  ];
  for (const wall of walls) {
    const start = positions.length / 3;
    for (let k = 0; k < side; k += 1) {
      const [x, z] = wall.at(k);
      positions.push(x, 0, z, x, -1, z);
      skirt.push(0, 1);
      sideNormals.push(...wall.normal, ...wall.normal);
      if (k < CELLS) {
        const a = start + k * 2;
        indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("aSkirt", new THREE.Float32BufferAttribute(skirt, 1));
  geometry.setAttribute(
    "aSide",
    new THREE.Float32BufferAttribute(sideNormals, 3),
  );
  geometry.setIndex(indices);
  return geometry;
}

export const createTerrain: BiomeFactory = (root) => {
  const uniforms = {
    uOffset: { value: new THREE.Vector2(3.7, 1.9) },
    uTime: { value: 0 },
  };
  const mesh = new THREE.Mesh(
    buildGeometry(),
    new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms,
      side: THREE.DoubleSide,
    }),
  );
  mesh.frustumCulled = false;
  root.add(mesh);

  let velocityX = 0.05;
  let velocityZ = 0.03;

  return {
    update(dt, time, pointer) {
      // O mundo desliza sob o cubo; o ponteiro escolhe a direção da viagem.
      const targetX = pointer.active ? pointer.x * 0.42 : 0.05;
      const targetZ = pointer.active ? -pointer.y * 0.42 : 0.03;
      const blend = 1 - Math.exp(-3 * dt);
      velocityX += (targetX - velocityX) * blend;
      velocityZ += (targetZ - velocityZ) * blend;
      uniforms.uOffset.value.x += velocityX * dt;
      uniforms.uOffset.value.y += velocityZ * dt;
      uniforms.uTime.value = time;
    },
    dispose() {
      root.remove(mesh);
      disposeObject(mesh);
    },
  };
};
