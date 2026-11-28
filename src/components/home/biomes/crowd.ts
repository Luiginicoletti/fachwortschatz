import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createRandom, damp, disposeObject, hitPlaneZ } from "./shared";
import type { BiomeFactory } from "./types";

const ROWS = 8;
const PER_ROW = 27;
const STEP_DEPTH = 0.2;
const STEP_HEIGHT = 0.165;
const FRONT_Z = 0.62;
const FIRST_TOP = -0.86;

const SHIRTS = [0xe9edf2, 0xe9edf2, 0x2f7d54, 0x2f7d54, 0x2f7d54, 0x1f5c3d, 0xd9b44a];
const SKINS = [0xf0c9a5, 0xd9a47c, 0xb07a52, 0x7c4f33, 0x5a3a26];

const FAN_VERTEX = /* glsl */ `
uniform float uTime;
uniform vec2 uWave;
attribute vec3 aRaised;
attribute float aPart;
attribute vec3 aSeat;
attribute vec3 aShirt;
attribute vec3 aSkin;
attribute float aSeed;
varying vec3 vColor;
varying vec3 vNormal;
void main() {
  // A "ola": quem está perto da frente da onda levanta os braços e pula.
  float offset = (aSeat.x - uWave.x) / 0.3;
  float excitement = exp(-offset * offset) * uWave.y;
  float idle = 0.5 + 0.5 * sin(uTime * (3.0 + aSeed * 3.0) + aSeed * 40.0);

  float raise = clamp(excitement + idle * idle * 0.18 * step(0.7, aSeed), 0.0, 1.0);
  vec3 p = mix(position, aRaised, raise);
  p.y += excitement * 0.12 + idle * 0.006;
  p += aSeat;

  vColor = aPart < 0.5 ? aShirt : aSkin;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const FAN_FRAGMENT = /* glsl */ `
varying vec3 vColor;
varying vec3 vNormal;
void main() {
  vec3 n = normalize(vNormal);
  vec3 sun = normalize(vec3(0.35, 0.8, 0.5));
  float light = 0.5 + 0.5 * max(dot(n, sun), 0.0) + 0.12 * max(-n.z, 0.0);
  gl_FragColor = vec4(vColor * light, 1.0);
}
`;

function tagged(
  geometry: THREE.BufferGeometry,
  part: number,
  raise?: (x: number, y: number, z: number) => [number, number, number],
): THREE.BufferGeometry {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const positions = source.getAttribute("position");
  const raised = new Float32Array(positions.count * 3);
  const parts = new Float32Array(positions.count).fill(part);
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    raised.set(raise ? raise(x, y, z) : [x, y, z], i * 3);
  }
  source.deleteAttribute("uv");
  source.setAttribute("aRaised", new THREE.BufferAttribute(raised, 3));
  source.setAttribute("aPart", new THREE.BufferAttribute(parts, 1));
  return source;
}

function buildFan(): THREE.BufferGeometry {
  const body = new THREE.CapsuleGeometry(0.026, 0.05, 2, 8);
  body.translate(0, 0.051, 0);
  const head = new THREE.SphereGeometry(0.021, 8, 6);
  head.translate(0, 0.123, 0);

  const shoulderY = 0.088;
  const armLength = 0.058;
  const makeArm = (direction: number) => {
    const arm = new THREE.CapsuleGeometry(0.0085, armLength, 2, 5);
    // Braço abaixado ao lado do corpo; `raise` gira em torno do ombro.
    arm.translate(direction * 0.034, shoulderY - armLength / 2, 0);
    return tagged(arm, 1, (x, y, z) => {
      const localY = y - shoulderY;
      return [
        x + direction * 0.012 * (-localY / armLength),
        shoulderY - localY,
        z,
      ];
    });
  };

  const merged = mergeGeometries([
    tagged(body, 0),
    tagged(head, 1),
    makeArm(-1),
    makeArm(1),
  ]);
  if (!merged) throw new Error("Falha ao montar a geometria do torcedor.");
  return merged;
}

export const createCrowd: BiomeFactory = (root) => {
  const group = new THREE.Group();
  root.add(group);
  const random = createRandom(5);

  const fill = new THREE.HemisphereLight(0xcfe0ff, 0x16181d, 1.0);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.0);
  key.position.set(1.0, 2.6, 2.0);
  group.add(fill, key);

  // Degraus da arquibancada, subindo para o fundo.
  const concrete = new THREE.MeshStandardMaterial({
    color: 0x3a3d45,
    roughness: 0.95,
  });
  for (let row = 0; row < ROWS; row += 1) {
    const top = FIRST_TOP + row * STEP_HEIGHT;
    const height = top + 1;
    const backEdge = -1;
    const frontEdge = FRONT_Z - row * STEP_DEPTH;
    const depth = frontEdge - backEdge;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2, height, depth),
      concrete,
    );
    step.position.set(0, -1 + height / 2, backEdge + depth / 2);
    group.add(step);
  }

  // Faixa de gramado em frente à arquibancada.
  const pitch = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.06, 1 - FRONT_Z),
    new THREE.MeshStandardMaterial({ color: 0x2e6b34, roughness: 1 }),
  );
  pitch.position.set(0, -0.97, FRONT_Z + (1 - FRONT_Z) / 2);
  group.add(pitch);

  const count = ROWS * PER_ROW;
  const seats = new Float32Array(count * 3);
  const shirts = new Float32Array(count * 3);
  const skins = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const color = new THREE.Color();
  for (let row = 0; row < ROWS; row += 1) {
    for (let i = 0; i < PER_ROW; i += 1) {
      const index = row * PER_ROW + i;
      const stagger = row % 2 === 0 ? 0 : 0.5;
      const x =
        -0.93 + ((i + stagger) / PER_ROW) * 1.86 + (random() - 0.5) * 0.012;
      const y = FIRST_TOP + row * STEP_HEIGHT;
      const z = FRONT_Z - row * STEP_DEPTH - STEP_DEPTH * 0.5;
      seats.set([x, y, z + (random() - 0.5) * 0.03], index * 3);

      color.setHex(SHIRTS[Math.floor(random() * SHIRTS.length)]);
      shirts.set([color.r, color.g, color.b], index * 3);
      color.setHex(SKINS[Math.floor(random() * SKINS.length)]);
      skins.set([color.r, color.g, color.b], index * 3);
      seeds[index] = random();
    }
  }

  const fan = buildFan();
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", fan.getAttribute("position"));
  geometry.setAttribute("normal", fan.getAttribute("normal"));
  geometry.setAttribute("aRaised", fan.getAttribute("aRaised"));
  geometry.setAttribute("aPart", fan.getAttribute("aPart"));
  geometry.setAttribute("aSeat", new THREE.InstancedBufferAttribute(seats, 3));
  geometry.setAttribute(
    "aShirt",
    new THREE.InstancedBufferAttribute(shirts, 3),
  );
  geometry.setAttribute("aSkin", new THREE.InstancedBufferAttribute(skins, 3));
  geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
  geometry.instanceCount = count;

  const uniforms = {
    uTime: { value: 0 },
    uWave: { value: new THREE.Vector2(-2, 0) },
  };
  const fans = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: FAN_VERTEX,
      fragmentShader: FAN_FRAGMENT,
      uniforms,
    }),
  );
  fans.frustumCulled = false;
  group.add(fans);

  const hit = new THREE.Vector3();
  let waveX = -2;
  let amplitude = 0;
  let sweep = -1.6;

  return {
    update(dt, time, pointer) {
      if (pointer.active && hitPlaneZ(pointer, -0.1, hit)) {
        // A onda segue o ponteiro.
        waveX = damp(waveX, THREE.MathUtils.clamp(hit.x, -1.1, 1.1), 12, dt);
        amplitude = damp(amplitude, 1, 8, dt);
        sweep = waveX;
      } else {
        // Sem ponteiro, a torcida faz a onda sozinha de tempos em tempos.
        sweep += dt * 0.95;
        if (sweep > 3.4) sweep = -1.6;
        waveX = sweep;
        amplitude = damp(amplitude, 1, 4, dt);
      }
      uniforms.uWave.value.set(waveX, amplitude);
      uniforms.uTime.value = time;
    },
    dispose() {
      root.remove(group);
      fan.dispose();
      disposeObject(group);
    },
  };
};
