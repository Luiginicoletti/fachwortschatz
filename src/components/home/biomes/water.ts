import * as THREE from "three";
import { createRandom, disposeObject, hitPlaneY } from "./shared";
import type { BiomeFactory } from "./types";

const CELLS = 52;
const SIDE = CELLS + 1;
const LEVEL = 0.18;
const FLOOR = -1;
const STEP = 1 / 60;

const SURFACE_VERTEX = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vViewDir;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const SURFACE_FRAGMENT = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vViewDir;
void main() {
  vec3 n = normalize(vWorldNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(vViewDir);
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 r = reflect(-v, n);
  vec3 sky = mix(vec3(0.10, 0.16, 0.24), vec3(0.74, 0.88, 1.0), smoothstep(-0.15, 0.9, r.y));
  vec3 body = mix(vec3(0.03, 0.30, 0.44), vec3(0.10, 0.56, 0.62), n.y * n.y);
  vec3 sun = normalize(vec3(0.35, 0.8, 0.45));
  float spec = pow(max(dot(r, sun), 0.0), 140.0);
  vec3 color = mix(body, sky, fresnel) + vec3(1.0, 0.96, 0.88) * spec * 1.6;
  gl_FragColor = vec4(color, mix(0.74, 0.96, fresnel));
}
`;

const WALL_VERTEX = /* glsl */ `
varying float vDepth;
void main() {
  vDepth = clamp((${LEVEL.toFixed(2)} - position.y) / ${(LEVEL - FLOOR).toFixed(2)}, 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const WALL_FRAGMENT = /* glsl */ `
varying float vDepth;
void main() {
  vec3 shallow = vec3(0.10, 0.52, 0.62);
  vec3 deep = vec3(0.02, 0.14, 0.30);
  vec3 color = mix(shallow, deep, smoothstep(0.0, 1.0, vDepth));
  float rim = 1.0 - smoothstep(0.0, 0.035, vDepth);
  color += vec3(0.5, 0.75, 0.85) * rim * 0.5;
  gl_FragColor = vec4(color, 0.42 + 0.2 * vDepth);
}
`;

const FLOOR_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Cáusticas baseadas no padrão clássico de "water turbulence" iterado.
const FLOOR_FRAGMENT = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
const float TAU = 6.28318530718;
void main() {
  float time = uTime * 0.45 + 23.0;
  vec2 p = mod(vUv * TAU * 1.5, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  float caustic = pow(abs(c), 8.0);
  vec3 sand = vec3(0.20, 0.27, 0.30);
  float vignette = smoothstep(0.75, 0.2, length(vUv - 0.5));
  vec3 color = sand * (0.55 + 0.45 * vignette) + vec3(0.55, 0.85, 0.9) * caustic * 0.55;
  gl_FragColor = vec4(color, 1.0);
}
`;

export const createWater: BiomeFactory = (root, env) => {
  const group = new THREE.Group();
  root.add(group);
  const random = createRandom(7);

  const height = new Float32Array(SIDE * SIDE);
  const velocity = new Float32Array(SIDE * SIDE);

  // Superfície
  const surfaceGeometry = new THREE.PlaneGeometry(2, 2, CELLS, CELLS);
  surfaceGeometry.rotateX(-Math.PI / 2);
  const surfacePositions = surfaceGeometry.getAttribute(
    "position",
  ) as THREE.BufferAttribute;
  const surfaceNormals = surfaceGeometry.getAttribute(
    "normal",
  ) as THREE.BufferAttribute;
  surfacePositions.setUsage(THREE.DynamicDrawUsage);
  surfaceNormals.setUsage(THREE.DynamicDrawUsage);

  const surface = new THREE.Mesh(
    surfaceGeometry,
    new THREE.ShaderMaterial({
      vertexShader: SURFACE_VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  surface.renderOrder = 3;
  surface.frustumCulled = false;
  group.add(surface);

  // Paredes do volume de água: o topo acompanha a borda da superfície.
  const wallVertexCount = SIDE * 2 * 4;
  const wallPositions = new Float32Array(wallVertexCount * 3);
  const wallIndices: number[] = [];
  const wallTopRefs = new Int32Array(SIDE * 4);
  let cursor = 0;
  for (let side = 0; side < 4; side += 1) {
    for (let k = 0; k < SIDE; k += 1) {
      let ix = k;
      let iz = 0;
      if (side === 1) {
        ix = CELLS;
        iz = k;
      } else if (side === 2) {
        ix = k;
        iz = CELLS;
      } else if (side === 3) {
        ix = 0;
        iz = k;
      }
      const x = -1 + (ix / CELLS) * 2;
      const z = -1 + (iz / CELLS) * 2;
      wallTopRefs[side * SIDE + k] = iz * SIDE + ix;
      wallPositions.set([x, LEVEL, z, x, FLOOR, z], cursor * 3);
      if (k < CELLS) {
        const a = cursor;
        wallIndices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
      cursor += 2;
    }
  }
  const wallGeometry = new THREE.BufferGeometry();
  const wallAttribute = new THREE.BufferAttribute(wallPositions, 3);
  wallAttribute.setUsage(THREE.DynamicDrawUsage);
  wallGeometry.setAttribute("position", wallAttribute);
  wallGeometry.setIndex(wallIndices);
  const walls = new THREE.Mesh(
    wallGeometry,
    new THREE.ShaderMaterial({
      vertexShader: WALL_VERTEX,
      fragmentShader: WALL_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  walls.renderOrder = 2;
  walls.frustumCulled = false;
  group.add(walls);

  // Fundo com cáusticas
  const floorUniforms = { uTime: { value: 0 } };
  const floorGeometry = new THREE.PlaneGeometry(2, 2);
  floorGeometry.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(
    floorGeometry,
    new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERTEX,
      fragmentShader: FLOOR_FRAGMENT,
      uniforms: floorUniforms,
    }),
  );
  floor.position.y = FLOOR + 0.002;
  group.add(floor);

  // Pedras no fundo dão referência de profundidade.
  const rockMaterial = new THREE.MeshBasicMaterial({ color: 0x1d3140 });
  const rockGeometry = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 6; i += 1) {
    const rock = new THREE.Mesh(rockGeometry, rockMaterial);
    const size = 0.08 + random() * 0.12;
    rock.scale.set(size, size * 0.7, size * 0.9);
    rock.position.set(
      (random() * 2 - 1) * 0.75,
      FLOOR + size * 0.4,
      (random() * 2 - 1) * 0.75,
    );
    rock.rotation.set(random() * 3, random() * 3, random() * 3);
    group.add(rock);
  }

  function disturb(x: number, z: number, strength: number): void {
    const cx = ((x + 1) / 2) * CELLS;
    const cz = ((z + 1) / 2) * CELLS;
    const radius = 3;
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const ix = Math.round(cx) + dx;
        const iz = Math.round(cz) + dz;
        if (ix < 1 || iz < 1 || ix >= CELLS || iz >= CELLS) continue;
        const falloff = Math.exp(-(dx * dx + dz * dz) / 3.2);
        velocity[iz * SIDE + ix] -= strength * falloff;
      }
    }
  }

  function simulate(): void {
    for (let iz = 0; iz < SIDE; iz += 1) {
      const up = iz > 0 ? iz - 1 : iz;
      const down = iz < CELLS ? iz + 1 : iz;
      for (let ix = 0; ix < SIDE; ix += 1) {
        const left = ix > 0 ? ix - 1 : ix;
        const right = ix < CELLS ? ix + 1 : ix;
        const index = iz * SIDE + ix;
        const average =
          (height[iz * SIDE + left] +
            height[iz * SIDE + right] +
            height[up * SIDE + ix] +
            height[down * SIDE + ix]) *
          0.25;
        velocity[index] = (velocity[index] + (average - height[index]) * 0.9) * 0.988;
      }
    }
    for (let i = 0; i < height.length; i += 1) {
      height[i] += velocity[i];
    }
  }

  function swell(x: number, z: number, time: number): number {
    return (
      Math.sin(x * 3.1 + time * 1.25) * 0.022 +
      Math.sin(z * 2.3 - time * 0.95 + x * 1.4) * 0.018 +
      Math.sin((x + z) * 5.2 + time * 1.9) * 0.008
    );
  }

  const display = new Float32Array(SIDE * SIDE);

  function writeGeometry(time: number): void {
    for (let iz = 0; iz < SIDE; iz += 1) {
      const z = -1 + (iz / CELLS) * 2;
      for (let ix = 0; ix < SIDE; ix += 1) {
        const x = -1 + (ix / CELLS) * 2;
        const index = iz * SIDE + ix;
        const value = LEVEL + height[index] + swell(x, z, time);
        display[index] = value;
        surfacePositions.setY(index, value);
      }
    }

    const cell = 2 / CELLS;
    for (let iz = 0; iz < SIDE; iz += 1) {
      const up = iz > 0 ? iz - 1 : iz;
      const down = iz < CELLS ? iz + 1 : iz;
      for (let ix = 0; ix < SIDE; ix += 1) {
        const left = ix > 0 ? ix - 1 : ix;
        const right = ix < CELLS ? ix + 1 : ix;
        const dx =
          (display[iz * SIDE + right] - display[iz * SIDE + left]) /
          ((right - left) * cell);
        const dz =
          (display[down * SIDE + ix] - display[up * SIDE + ix]) /
          ((down - up) * cell);
        // Inclinação exagerada: ondas pequenas ainda produzem brilho legível.
        const nx = -dx * 2.2;
        const nz = -dz * 2.2;
        const inv = 1 / Math.hypot(nx, 1, nz);
        surfaceNormals.setXYZ(iz * SIDE + ix, nx * inv, inv, nz * inv);
      }
    }

    for (let i = 0; i < wallTopRefs.length; i += 1) {
      wallPositions[i * 6 + 1] = display[wallTopRefs[i]];
    }

    surfacePositions.needsUpdate = true;
    surfaceNormals.needsUpdate = true;
    wallAttribute.needsUpdate = true;
  }

  const hit = new THREE.Vector3();
  const lastHit = new THREE.Vector3();
  let hadHit = false;
  let accumulator = 0;
  let nextDrop = 0.6;

  if (env.reducedMotion) {
    disturb(0.2, -0.1, 0.05);
    disturb(-0.45, 0.4, 0.03);
  }

  return {
    update(dt, time, pointer) {
      if (pointer.active && hitPlaneY(pointer, LEVEL, hit)) {
        const inside = Math.abs(hit.x) < 0.96 && Math.abs(hit.z) < 0.96;
        if (inside) {
          const moved = hadHit ? hit.distanceTo(lastHit) : 0.05;
          if (moved > 0.004) {
            disturb(hit.x, hit.z, Math.min(0.03, 0.006 + moved * 0.18));
          }
          lastHit.copy(hit);
          hadHit = true;
        } else {
          hadHit = false;
        }
      } else {
        hadHit = false;
      }

      nextDrop -= dt;
      if (nextDrop <= 0 && dt > 0) {
        disturb(
          (random() * 2 - 1) * 0.8,
          (random() * 2 - 1) * 0.8,
          0.018 + random() * 0.02,
        );
        nextDrop = pointer.active ? 2.6 : 0.9 + random() * 1.4;
      }

      accumulator = Math.min(accumulator + dt, STEP * 3);
      while (accumulator >= STEP) {
        simulate();
        accumulator -= STEP;
      }

      floorUniforms.uTime.value = time;
      writeGeometry(time);
    },
    dispose() {
      root.remove(group);
      disposeObject(group);
    },
  };
};
