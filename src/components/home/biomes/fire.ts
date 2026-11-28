import * as THREE from "three";
import {
  ADDITIVE_ON_TRANSPARENT,
  GLSL_GLOW_ALPHA,
  createRandom,
  createSlab,
  damp,
  disposeObject,
  hitPlaneY,
} from "./shared";
import type { BiomeFactory } from "./types";

const FLAME_COUNT = 520;
const EMBER_COUNT = 70;
const GROUND = -0.78;

const FLAME_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPointScale;
uniform vec2 uWind;
attribute vec4 aSeed;
attribute float aKind;
varying float vLife;
varying float vKind;
varying float vHeat;
void main() {
  float ember = aKind;
  float speed = mix(mix(0.55, 0.95, aSeed.y), mix(0.16, 0.3, aSeed.y), ember);
  float life = fract(uTime * speed + aSeed.x);
  float angle = aSeed.w * 6.2831853;
  float radius = mix(0.3, 0.2, ember) * sqrt(aSeed.z);
  vec3 p = vec3(cos(angle) * radius, 0.0, sin(angle) * radius);

  // A chama converge para o eixo enquanto sobe; a brasa se espalha.
  float converge = 1.0 - smoothstep(0.0, 0.75, life) * 0.86;
  p.xz *= mix(converge, 1.0 + life * 1.6, ember);

  float sway = mix(0.07, 0.2, ember);
  p.x += sin(life * 9.0 + uTime * 3.1 + aSeed.x * 40.0) * sway * life;
  p.z += cos(life * 8.0 + uTime * 2.7 + aSeed.y * 40.0) * sway * life;

  float rise = mix(mix(0.75, 1.35, aSeed.y), mix(1.2, 1.7, aSeed.z), ember);
  p.y = ${GROUND.toFixed(2)} + 0.06 + life * rise;
  p.xz += uWind * life * life * mix(1.0, 1.5, ember);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = mix(mix(0.42, 0.07, life) * (0.55 + 0.75 * aSeed.z), 0.03, ember);
  gl_PointSize = size * uPointScale / -mv.z;
  vLife = life;
  vKind = ember;
  vHeat = aSeed.z;
}
`;

const FLAME_FRAGMENT = /* glsl */ `
${GLSL_GLOW_ALPHA}
varying float vLife;
varying float vKind;
varying float vHeat;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float soft = pow(max(1.0 - d, 0.0), 1.6);

  vec3 hot = vec3(1.0, 0.86, 0.52);
  vec3 mid = vec3(1.0, 0.42, 0.07);
  vec3 cool = vec3(0.62, 0.08, 0.02);
  vec3 color = mix(hot, mid, smoothstep(0.0, 0.38, vLife));
  color = mix(color, cool, smoothstep(0.38, 0.9, vLife));

  float fade = smoothstep(0.0, 0.07, vLife) * (1.0 - smoothstep(0.5, 1.0, vLife));
  float flame = soft * fade * 0.15;

  float twinkle = 0.6 + 0.4 * sin(vLife * 60.0 + vHeat * 30.0);
  float emberFade = smoothstep(0.0, 0.1, vLife) * (1.0 - smoothstep(0.6, 1.0, vLife));
  float ember = pow(max(1.0 - d, 0.0), 0.8) * emberFade * twinkle * 0.95;
  vec3 emberColor = vec3(1.0, 0.6, 0.2);

  vec3 outColor = mix(color * flame, emberColor * ember, vKind);
  gl_FragColor = glow(outColor);
}
`;

export const createFire: BiomeFactory = (root, env) => {
  const group = new THREE.Group();
  root.add(group);
  const random = createRandom(21);

  group.add(createSlab({ top: GROUND, color: 0x24211f }));

  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x55514d,
    roughness: 0.9,
    flatShading: true,
  });
  const stoneGeometry = new THREE.DodecahedronGeometry(1, 0);
  const stoneCount = 11;
  for (let i = 0; i < stoneCount; i += 1) {
    const stone = new THREE.Mesh(stoneGeometry, stoneMaterial);
    const angle = (i / stoneCount) * Math.PI * 2 + random() * 0.2;
    const size = 0.085 + random() * 0.04;
    stone.scale.set(size, size * 0.75, size);
    stone.position.set(
      Math.cos(angle) * 0.5,
      GROUND + size * 0.4,
      Math.sin(angle) * 0.5,
    );
    stone.rotation.set(random() * 3, random() * 3, random() * 3);
    group.add(stone);
  }

  const logMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a2618,
    roughness: 1,
  });
  const logGeometry = new THREE.CylinderGeometry(0.045, 0.055, 0.62, 7);
  const logCount = 6;
  for (let i = 0; i < logCount; i += 1) {
    const log = new THREE.Mesh(logGeometry, logMaterial);
    const angle = (i / logCount) * Math.PI * 2 + 0.3;
    log.position.set(
      Math.cos(angle) * 0.17,
      GROUND + 0.21,
      Math.sin(angle) * 0.17,
    );
    // Toras inclinadas para o centro, em formato de tenda.
    log.rotation.set(0, -angle, 0, "YXZ");
    log.rotateZ(0.72);
    group.add(log);
  }

  const glow = new THREE.PointLight(0xff7a2a, 3.2, 4, 1.6);
  glow.position.set(0, GROUND + 0.38, 0);
  const ambient = new THREE.HemisphereLight(0x33405c, 0x120c0a, 0.55);
  group.add(glow, ambient);

  const total = FLAME_COUNT + EMBER_COUNT;
  const seeds = new Float32Array(total * 4);
  const kinds = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    seeds.set([random(), random(), random(), random()], i * 4);
    kinds[i] = i < FLAME_COUNT ? 0 : 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(total * 3), 3),
  );
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  geometry.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPointScale: env.pointScale,
    uWind: { value: new THREE.Vector2() },
  };
  const flames = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: FLAME_VERTEX,
      fragmentShader: FLAME_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      ...ADDITIVE_ON_TRANSPARENT,
    }),
  );
  flames.frustumCulled = false;
  flames.renderOrder = 5;
  group.add(flames);

  const hit = new THREE.Vector3();
  let windX = 0;
  let windZ = 0;

  return {
    update(dt, time, pointer) {
      let targetX = Math.sin(time * 0.7) * 0.07;
      let targetZ = Math.cos(time * 0.53) * 0.05;
      if (pointer.active && hitPlaneY(pointer, -0.1, hit)) {
        const length = Math.hypot(hit.x, hit.z);
        const scale = length > 0.9 ? 0.9 / length : 1;
        targetX = hit.x * scale * 0.6;
        targetZ = hit.z * scale * 0.6;
      }
      windX = damp(windX, targetX, 3.5, dt);
      windZ = damp(windZ, targetZ, 3.5, dt);
      uniforms.uWind.value.set(windX, windZ);
      uniforms.uTime.value = time;

      const flicker =
        0.8 +
        0.14 * Math.sin(time * 11.3) +
        0.1 * Math.sin(time * 23.7 + 1.3) +
        0.06 * Math.sin(time * 5.1);
      glow.intensity = 3.2 * flicker;
      glow.position.x = windX * 0.25;
      glow.position.z = windZ * 0.25;
    },
    dispose() {
      root.remove(group);
      disposeObject(group);
    },
  };
};
