import * as THREE from "three";
import {
  ADDITIVE_ON_TRANSPARENT,
  GLSL_GLOW_ALPHA,
  createRandom,
  disposeObject,
  offsetFromRay,
} from "./shared";
import type { Biome, BiomeFactory } from "./types";

const COUNT = 5200;
const BOUND = 0.94;
const SCALE = 2.6;
const SPEED = 0.34;
const TAIL = 0.16;

const STREAK_VERTEX = /* glsl */ `
attribute vec3 color;
varying vec3 vColor;
void main() {
  vColor = color;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const STREAK_FRAGMENT = /* glsl */ `
varying vec3 vColor;
${GLSL_GLOW_ALPHA}
void main() {
  gl_FragColor = glow(vColor);
}
`;

export const createParticles: BiomeFactory = (root, env) => {
  const random = createRandom(33);

  const position = new Float32Array(COUNT * 3);
  const life = new Float32Array(COUNT);
  // Cada partícula é um traço: cabeça brilhante, cauda transparente.
  const segments = new Float32Array(COUNT * 6);
  const colors = new Float32Array(COUNT * 6);

  const respawn = (i: number) => {
    position[i * 3] = (random() * 2 - 1) * BOUND;
    position[i * 3 + 1] = (random() * 2 - 1) * BOUND;
    position[i * 3 + 2] = (random() * 2 - 1) * BOUND;
    life[i] = 2 + random() * 5;
  };
  for (let i = 0; i < COUNT; i += 1) respawn(i);

  const geometry = new THREE.BufferGeometry();
  const segmentAttribute = new THREE.BufferAttribute(segments, 3);
  const colorAttribute = new THREE.BufferAttribute(colors, 3);
  segmentAttribute.setUsage(THREE.DynamicDrawUsage);
  colorAttribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", segmentAttribute);
  geometry.setAttribute("color", colorAttribute);

  const lines = new THREE.LineSegments(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: STREAK_VERTEX,
      fragmentShader: STREAK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      ...ADDITIVE_ON_TRANSPARENT,
    }),
  );
  lines.frustumCulled = false;
  lines.renderOrder = 5;
  root.add(lines);

  const point = new THREE.Vector3();
  const away = new THREE.Vector3();
  const swirl = new THREE.Vector3();

  function advance(dt: number, time: number, pointer: Parameters<Biome["update"]>[2]): void {
    const phaseA = time * 0.21;
    const phaseB = time * 0.17 + 1.3;
    const phaseC = time * 0.13 + 2.1;

    for (let i = 0; i < COUNT; i += 1) {
      const o = i * 3;
      const x = position[o];
      const y = position[o + 1];
      const z = position[o + 2];

      // Escoamento ABC (Arnold–Beltrami–Childress): livre de divergência,
      // então as partículas circulam sem se acumular nem abrir vazios.
      const sx = x * SCALE;
      const sy = y * SCALE;
      const sz = z * SCALE;
      let vx = Math.sin(sz + phaseA) + 0.8 * Math.cos(sy + phaseC);
      let vy = 0.9 * Math.sin(sx + phaseB) + Math.cos(sz + phaseA);
      let vz = 0.8 * Math.sin(sy + phaseC) + 0.9 * Math.cos(sx + phaseB);
      vx *= SPEED;
      vy *= SPEED;
      vz *= SPEED;

      if (pointer.active) {
        // O ponteiro vira um vórtice: puxa para o eixo do raio e faz girar.
        point.set(x, y, z);
        offsetFromRay(pointer, point, away);
        const distance = away.length();
        const influence = Math.exp(-(distance * distance) / 0.16);
        swirl.crossVectors(pointer.direction, away);
        vx += (swirl.x * 4.2 - away.x * 1.4) * influence;
        vy += (swirl.y * 4.2 - away.y * 1.4) * influence;
        vz += (swirl.z * 4.2 - away.z * 1.4) * influence;
      }

      const nx = x + vx * dt;
      const ny = y + vy * dt;
      const nz = z + vz * dt;
      position[o] = nx;
      position[o + 1] = ny;
      position[o + 2] = nz;
      life[i] -= dt;

      const outside =
        Math.abs(nx) > BOUND || Math.abs(ny) > BOUND || Math.abs(nz) > BOUND;
      if (outside || life[i] <= 0) {
        respawn(i);
      }

      const speed = Math.hypot(vx, vy, vz);
      const s = i * 6;
      segments[s] = position[o];
      segments[s + 1] = position[o + 1];
      segments[s + 2] = position[o + 2];
      if (outside || life[i] > 6.9) {
        segments[s + 3] = segments[s];
        segments[s + 4] = segments[s + 1];
        segments[s + 5] = segments[s + 2];
      } else {
        const reach = Math.min(TAIL, 0.2 / Math.max(speed, 1e-3));
        segments[s + 3] = position[o] - vx * reach;
        segments[s + 4] = position[o + 1] - vy * reach;
        segments[s + 5] = position[o + 2] - vz * reach;
      }

      // Cor pela velocidade: âmbar lento → rosa rápido; nasce e morre em fade.
      const heat = Math.min(1, speed / 1.1);
      const fade = Math.min(1, life[i] * 1.5) * 0.5;
      colors[s] = (0.95 + 0.05 * heat) * fade;
      colors[s + 1] = (0.66 - 0.42 * heat) * fade;
      colors[s + 2] = (0.22 + 0.5 * heat) * fade;
      colors[s + 3] = 0;
      colors[s + 4] = 0;
      colors[s + 5] = 0;
    }
    segmentAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
  }

  if (!env.reducedMotion) {
    const idle = {
      active: false,
      x: 0,
      y: 0,
      origin: new THREE.Vector3(),
      direction: new THREE.Vector3(0, 0, -1),
    };
    for (let i = 0; i < 30; i += 1) advance(1 / 30, i / 30, idle);
  }

  return {
    update(dt, time, pointer) {
      if (dt <= 0) return;
      advance(dt, time, pointer);
    },
    dispose() {
      root.remove(lines);
      disposeObject(lines);
    },
  };
};
