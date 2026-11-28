import * as THREE from "three";
import {
  addStudioLights,
  createSlab,
  disposeObject,
  offsetFromRay,
} from "./shared";
import type { Biome, BiomeFactory } from "./types";

const COLS = 30;
const ROWS = 20;
const WIDTH = 1.56;
const HEIGHT = 1.12;
const TOP = 0.74;
const STEP = 1 / 60;
const ITERATIONS = 5;
const PIN_EVERY = 5;
const POINTER_RADIUS = 0.26;
const PUSH = 0.0065;

interface Constraint {
  a: number;
  b: number;
  rest: number;
}

function createStripeTexture(): THREE.DataTexture {
  // Listras nítidas com amostragem "nearest": 10 colunas, duas cores.
  const stripes = 10;
  const data = new Uint8Array(stripes * 4);
  const crimson = [196, 44, 58];
  const ivory = [236, 232, 222];
  for (let i = 0; i < stripes; i += 1) {
    const [r, g, b] = i % 2 === 0 ? crimson : ivory;
    data.set([r, g, b, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, stripes, 1, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

export const createCloth: BiomeFactory = (root, env) => {
  const group = new THREE.Group();
  root.add(group);

  addStudioLights(group, 1);
  group.add(createSlab({ top: -0.86, color: 0x1d1f25 }));

  // Estrutura: travessão e dois postes.
  const metal = new THREE.MeshStandardMaterial({
    color: 0x8d94a3,
    roughness: 0.45,
    metalness: 0.6,
  });
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, WIDTH + 0.22, 10),
    metal,
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, TOP + 0.02, 0);
  group.add(bar);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.024, TOP + 0.02 + 0.86, 10),
      metal,
    );
    post.position.set(side * (WIDTH / 2 + 0.09), (TOP + 0.02 - 0.86) / 2, 0);
    group.add(post);
  }

  const count = COLS * ROWS;
  const position = new Float32Array(count * 3);
  const previous = new Float32Array(count * 3);
  const pinned = new Uint8Array(count);
  const spacingX = WIDTH / (COLS - 1);
  const spacingY = HEIGHT / (ROWS - 1);

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const index = row * COLS + col;
      const x = -WIDTH / 2 + col * spacingX;
      const y = TOP - row * spacingY;
      // Pequena ondulação inicial para o pano não nascer perfeitamente plano.
      const z = Math.sin(col * 0.7) * 0.01 * row;
      position.set([x, y, z], index * 3);
      previous.set([x, y, z], index * 3);
      if (row === 0 && (col % PIN_EVERY === 0 || col === COLS - 1)) {
        pinned[index] = 1;
      }
    }
  }

  const constraints: Constraint[] = [];
  const link = (a: number, b: number) => {
    const dx = position[a * 3] - position[b * 3];
    const dy = position[a * 3 + 1] - position[b * 3 + 1];
    constraints.push({ a, b, rest: Math.hypot(dx, dy) });
  };
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const index = row * COLS + col;
      if (col < COLS - 1) link(index, index + 1);
      if (row < ROWS - 1) link(index, index + COLS);
      if (col < COLS - 1 && row < ROWS - 1) {
        link(index, index + COLS + 1);
        link(index + 1, index + COLS);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(position, 3);
  positionAttribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", positionAttribute);
  const uvs = new Float32Array(count * 2);
  const indices: number[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const index = row * COLS + col;
      uvs.set([col / (COLS - 1), 1 - row / (ROWS - 1)], index * 2);
      if (col < COLS - 1 && row < ROWS - 1) {
        indices.push(index, index + COLS, index + 1);
        indices.push(index + 1, index + COLS, index + COLS + 1);
      }
    }
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const cloth = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      map: createStripeTexture(),
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0,
    }),
  );
  cloth.frustumCulled = false;
  group.add(cloth);

  const point = new THREE.Vector3();
  const away = new THREE.Vector3();

  function step(time: number, pointerActive: boolean, pointer: Parameters<Biome["update"]>[2]): void {
    const dt2 = STEP * STEP;
    const gust =
      0.9 +
      0.6 * Math.sin(time * 0.9) +
      0.35 * Math.sin(time * 2.3 + 1.1);

    for (let i = 0; i < count; i += 1) {
      if (pinned[i]) continue;
      const o = i * 3;
      const x = position[o];
      const y = position[o + 1];
      const z = position[o + 2];
      const windZ =
        gust * (1.1 + Math.sin(x * 3.2 + time * 2.4) * 0.8 + Math.sin(y * 4.1 - time * 1.7) * 0.5);
      const windX = 0.35 * Math.sin(time * 0.6 + y * 2.0);

      const nextX = x + (x - previous[o]) * 0.985 + windX * dt2;
      const nextY = y + (y - previous[o + 1]) * 0.985 - 6.2 * dt2;
      const nextZ = z + (z - previous[o + 2]) * 0.985 + windZ * dt2;
      previous[o] = x;
      previous[o + 1] = y;
      previous[o + 2] = z;
      position[o] = nextX;
      position[o + 1] = nextY;
      position[o + 2] = nextZ;
    }

    for (let iteration = 0; iteration < ITERATIONS; iteration += 1) {
      for (const constraint of constraints) {
        const a = constraint.a * 3;
        const b = constraint.b * 3;
        const dx = position[b] - position[a];
        const dy = position[b + 1] - position[a + 1];
        const dz = position[b + 2] - position[a + 2];
        const distance = Math.hypot(dx, dy, dz) || 1e-6;
        const correction = (distance - constraint.rest) / distance;
        const pinA = pinned[constraint.a];
        const pinB = pinned[constraint.b];
        if (pinA && pinB) continue;
        const shareA = pinA ? 0 : pinB ? 1 : 0.5;
        const shareB = pinB ? 0 : pinA ? 1 : 0.5;
        position[a] += dx * correction * shareA;
        position[a + 1] += dy * correction * shareA;
        position[a + 2] += dz * correction * shareA;
        position[b] -= dx * correction * shareB;
        position[b + 1] -= dy * correction * shareB;
        position[b + 2] -= dz * correction * shareB;
      }

    }

    for (let i = 0; i < count; i += 1) {
      // O pano não passa por cima do travessão.
      const y = i * 3 + 1;
      if (position[y] > TOP) position[y] = TOP;
    }

    if (!pointerActive) return;
    // O ponteiro é um cilindro ao longo do raio de visão que empurra o pano.
    for (let i = 0; i < count; i += 1) {
      if (pinned[i]) continue;
      const o = i * 3;
      point.set(position[o], position[o + 1], position[o + 2]);
      offsetFromRay(pointer, point, away);
      const distance = away.length();
      if (distance >= POINTER_RADIUS) continue;
      const depth = (POINTER_RADIUS - distance) / POINTER_RADIUS;
      if (distance > 1e-4) away.multiplyScalar(1 / distance);
      else away.set(0, 0, 1);
      const push = depth * PUSH;
      position[o] += (away.x * 0.4 + pointer.direction.x * 0.6) * push;
      position[o + 1] += (away.y * 0.4 + pointer.direction.y * 0.6) * push;
      position[o + 2] += (away.z * 0.4 + pointer.direction.z * 0.6) * push;
    }
  }

  let accumulator = 0;
  let simulated = 0;

  if (!env.reducedMotion) {
    // Pré-roda a simulação para o pano já aparecer pendurado e em movimento.
    const idle = {
      active: false,
      x: 0,
      y: 0,
      origin: new THREE.Vector3(),
      direction: new THREE.Vector3(0, 0, -1),
    };
    for (let i = 0; i < 80; i += 1) {
      simulated += STEP;
      step(simulated, false, idle);
    }
  }

  return {
    update(dt, _time, pointer) {
      accumulator = Math.min(accumulator + dt, STEP * 3);
      let stepped = false;
      while (accumulator >= STEP) {
        simulated += STEP;
        step(simulated, pointer.active, pointer);
        accumulator -= STEP;
        stepped = true;
      }
      if (!stepped) return;
      positionAttribute.needsUpdate = true;
      geometry.computeVertexNormals();
    },
    dispose() {
      root.remove(group);
      disposeObject(group);
    },
  };
};
