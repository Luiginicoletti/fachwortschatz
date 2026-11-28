import * as THREE from "three";
import { createSlab, damp, disposeObject } from "./shared";
import type { BiomeFactory } from "./types";

const GROUND = -0.72;
const ARC_RADIUS = 0.98;

const DAY_SKY = new THREE.Color(0xc4d4ee);
const DUSK_SKY = new THREE.Color(0xff9a66);
const NIGHT_SKY = new THREE.Color(0x1b2550);
const NOON_SUN = new THREE.Color(0xfff4e0);
const LOW_SUN = new THREE.Color(0xff8a3c);
const MOON = new THREE.Color(0x8fa8ff);

export const createLight: BiomeFactory = (root, env) => {
  const group = new THREE.Group();
  root.add(group);

  const slab = createSlab({
    top: GROUND,
    color: 0xcfc9bf,
    roughness: 0.92,
    receiveShadow: true,
  });
  group.add(slab);

  const plaster = new THREE.MeshStandardMaterial({
    color: 0xe2ddd3,
    roughness: 0.85,
  });
  const add = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Pequeno conjunto arquitetônico: o que importa é a sombra que ele projeta.
  const column = add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.95, 24), plaster),
  );
  column.position.set(-0.42, GROUND + 0.475, -0.18);
  const capital = add(
    new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.26), plaster),
  );
  capital.position.set(-0.42, GROUND + 0.98, -0.18);

  const block = add(
    new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.36), plaster),
  );
  block.position.set(0.4, GROUND + 0.23, -0.3);
  block.rotation.y = 0.42;

  const sphere = add(
    new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 20), plaster),
  );
  sphere.position.set(0.22, GROUND + 0.19, 0.42);

  const arch = add(
    new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 14, 40, Math.PI), plaster),
  );
  arch.position.set(-0.38, GROUND, 0.46);
  arch.rotation.y = 0.5;

  const sky = new THREE.HemisphereLight(DAY_SKY, 0x9c8f7f, 1.2);
  const sun = new THREE.DirectionalLight(NOON_SUN, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -1.6;
  sun.shadow.camera.right = 1.6;
  sun.shadow.camera.top = 1.6;
  sun.shadow.camera.bottom = -1.6;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 9;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3;
  group.add(sky, sun, sun.target);
  sun.target.position.set(0, GROUND, 0);

  // Astro visível percorrendo o arco no fundo do cubo.
  const bodyMaterial = new THREE.MeshBasicMaterial({ color: 0xfff1c9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), bodyMaterial);
  group.add(body);

  const direction = new THREE.Vector3();
  const sunColor = new THREE.Color();
  const skyColor = new THREE.Color();
  let phase = env.reducedMotion ? 0.72 : 0.5;

  function apply(): void {
    // phase 0..π é dia (nascente → poente); π..2π é noite com a lua.
    const cycle = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const isDay = cycle < Math.PI;
    const angle = isDay ? cycle : cycle - Math.PI;
    const elevation = Math.sin(angle);
    const horizon = THREE.MathUtils.smoothstep(elevation, 0.02, 0.28);

    // Contraluz: o arco passa pelo fundo do cubo, então as sombras caem para
    // a frente e varrem o piso de um lado ao outro ao longo do dia.
    direction.set(Math.cos(angle) * 1.1, elevation * 0.82, -0.55).normalize();
    sun.position.copy(direction).multiplyScalar(4).add(sun.target.position);

    if (isDay) {
      sunColor.copy(LOW_SUN).lerp(NOON_SUN, THREE.MathUtils.smoothstep(elevation, 0.1, 0.75));
      skyColor.copy(DUSK_SKY).lerp(DAY_SKY, THREE.MathUtils.smoothstep(elevation, 0.05, 0.6));
      sun.intensity = 3.4 * horizon;
      sky.intensity = 0.55 + 0.75 * horizon;
      bodyMaterial.color.copy(sunColor).lerp(NOON_SUN, 0.5);
    } else {
      sunColor.copy(MOON);
      skyColor.copy(NIGHT_SKY);
      sun.intensity = 1.1 * horizon;
      sky.intensity = 0.5;
      bodyMaterial.color.set(0xdfe6ff);
    }
    sun.color.copy(sunColor);
    sky.color.copy(skyColor);

    body.position.set(
      Math.cos(angle) * ARC_RADIUS * 0.92,
      GROUND + elevation * ARC_RADIUS * 1.45,
      -0.82,
    );
    body.scale.setScalar(isDay ? 1 : 0.72);
    body.visible = elevation > 0.04;
  }

  apply();

  return {
    update(dt, _time, pointer) {
      if (pointer.active) {
        // O ponteiro escolhe a hora do dia, do nascer ao pôr do sol.
        const target = THREE.MathUtils.mapLinear(pointer.x, -1, 1, 2.9, 0.24);
        const cycle = phase % (Math.PI * 2);
        phase = damp(cycle > Math.PI ? target : cycle, target, 6, dt);
      } else {
        const cycle = phase % (Math.PI * 2);
        // A noite passa mais depressa que o dia.
        phase += dt * (cycle < Math.PI ? 0.3 : 0.75);
      }
      apply();
    },
    dispose() {
      root.remove(group);
      sun.shadow.map?.dispose();
      disposeObject(group);
    },
  };
};
