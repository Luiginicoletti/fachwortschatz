import * as THREE from "three";
import {
  createRandom,
  createSlab,
  damp,
  disposeObject,
  hitPlaneY,
} from "./shared";
import type { BiomeFactory } from "./types";

const BLADES = 9000;
const SEGMENTS = 5;
const GROUND = -0.62;

const GRASS_VERTEX = /* glsl */ `
uniform float uTime;
uniform vec3 uPointer;
attribute vec2 aOffset;
attribute vec4 aParams;
varying float vT;
varying float vTint;
varying float vLight;
void main() {
  float t = position.y;
  float bladeHeight = aParams.x;
  float angle = aParams.y;
  vec2 facing = vec2(cos(angle), sin(angle));

  // Rajadas: ondas que atravessam o gramado em diagonais diferentes.
  float gust = sin(aOffset.x * 2.3 + aOffset.y * 1.1 + uTime * 1.9)
             + 0.6 * sin(aOffset.y * 3.4 - aOffset.x * 0.8 + uTime * 1.3)
             + 0.35 * sin((aOffset.x + aOffset.y) * 7.0 + uTime * 3.1 + aParams.z * 6.28);
  vec2 bend = vec2(0.82, 0.57) * (0.16 + 0.13 * gust);

  // O ponteiro abre uma clareira empurrando as lâminas para fora.
  vec2 away = aOffset - uPointer.xy;
  float dist = length(away);
  float push = uPointer.z * smoothstep(0.7, 0.05, dist);
  bend += (away / max(dist, 1e-3)) * push * 1.7;

  // A lâmina dobra como um arco de comprimento constante: sem isso, um
  // empurrão forte esticaria a grama para fora do canteiro.
  float bendLength = length(bend);
  vec2 bendDir = bend / max(bendLength, 1e-4);
  float theta = min(bendLength * 1.15, 1.38) * t;
  float reach = bladeHeight * t;
  vec3 p;
  p.xz = aOffset + facing * position.x * 0.02 * (1.0 - t * 0.88) + bendDir * sin(theta) * reach;
  p.y = ${GROUND.toFixed(2)} + cos(theta) * reach;

  vec3 normal = normalize(vec3(-facing.y, 0.35 + bendLength, facing.x));
  vec3 sun = normalize(vec3(0.5, 0.8, 0.35));
  vLight = 0.55 + 0.45 * abs(dot(normal, sun));
  vT = t;
  vTint = aParams.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const GRASS_FRAGMENT = /* glsl */ `
varying float vT;
varying float vTint;
varying float vLight;
void main() {
  vec3 rootColor = vec3(0.04, 0.13, 0.05);
  vec3 midColor = mix(vec3(0.16, 0.42, 0.13), vec3(0.24, 0.47, 0.12), vTint);
  vec3 tipColor = mix(vec3(0.50, 0.72, 0.24), vec3(0.72, 0.76, 0.30), vTint);
  vec3 color = mix(rootColor, midColor, smoothstep(0.0, 0.45, vT));
  color = mix(color, tipColor, smoothstep(0.45, 1.0, vT));
  color *= vLight * (0.55 + 0.45 * vT);
  gl_FragColor = vec4(color, 1.0);
}
`;

function buildBlade(): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= SEGMENTS; i += 1) {
    const t = i / SEGMENTS;
    positions.push(-1, t, 0, 1, t, 0);
    if (i < SEGMENTS) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setIndex(indices);
  return geometry;
}

export const createGrass: BiomeFactory = (root) => {
  const group = new THREE.Group();
  root.add(group);
  const random = createRandom(11);

  const slab = createSlab({ top: GROUND, color: 0x2a2018 });
  const fill = new THREE.HemisphereLight(0xbfd4ff, 0x1a140f, 1.1);
  const key = new THREE.DirectionalLight(0xfff0d8, 1.6);
  key.position.set(1.2, 2.4, 1.6);
  group.add(slab, fill, key);

  // Grade com jitter: cobertura uniforme sem linhas visíveis.
  const perSide = Math.ceil(Math.sqrt(BLADES));
  const count = perSide * perSide;
  const offsets = new Float32Array(count * 2);
  const params = new Float32Array(count * 4);
  const span = 1.9;
  const cell = span / perSide;
  for (let iz = 0; iz < perSide; iz += 1) {
    for (let ix = 0; ix < perSide; ix += 1) {
      const index = iz * perSide + ix;
      const x = -span / 2 + (ix + random()) * cell;
      const z = -span / 2 + (iz + random()) * cell;
      offsets.set([x, z], index * 2);
      // Manchas de altura dão relevo ao gramado.
      const patch = 0.5 + 0.5 * Math.sin(x * 3.1 + 1.7) * Math.cos(z * 2.7 - 0.4);
      const bladeHeight = 0.34 + patch * 0.3 + random() * 0.2;
      params.set(
        [bladeHeight, random() * Math.PI * 2, random(), random()],
        index * 4,
      );
    }
  }

  const blade = buildBlade();
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", blade.getAttribute("position"));
  geometry.setIndex(blade.getIndex());
  geometry.setAttribute(
    "aOffset",
    new THREE.InstancedBufferAttribute(offsets, 2),
  );
  geometry.setAttribute(
    "aParams",
    new THREE.InstancedBufferAttribute(params, 4),
  );
  geometry.instanceCount = count;

  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector3(0, 0, 0) },
  };
  const field = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: GRASS_VERTEX,
      fragmentShader: GRASS_FRAGMENT,
      uniforms,
      side: THREE.DoubleSide,
    }),
  );
  field.frustumCulled = false;
  group.add(field);

  const hit = new THREE.Vector3();
  let strength = 0;

  return {
    update(dt, time, pointer) {
      let target = 0;
      if (pointer.active && hitPlaneY(pointer, GROUND + 0.3, hit)) {
        if (Math.abs(hit.x) < 1.2 && Math.abs(hit.z) < 1.2) {
          uniforms.uPointer.value.x = hit.x;
          uniforms.uPointer.value.y = hit.z;
          target = 1;
        }
      }
      strength = damp(strength, target, target > strength ? 10 : 2.5, dt);
      uniforms.uPointer.value.z = strength;
      uniforms.uTime.value = time;
    },
    dispose() {
      root.remove(group);
      disposeObject(group);
    },
  };
};
