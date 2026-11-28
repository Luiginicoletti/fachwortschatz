import * as THREE from "three";
import type { BiomePointer } from "./types";

/** Ruído de valor + fBm sem dependência de sin(), estável entre GPUs. */
export const GLSL_NOISE = /* glsl */ `
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * vnoise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    amp *= 0.5;
  }
  return sum;
}
`;

/**
 * Blending aditivo para o canvas transparente da grade.
 *
 * O canvas usa alfa pré-multiplicado, então cada pixel precisa de alfa >= cor.
 * Somar só o RGB (alfa 0) deixa a cor "inválida": o Chromium ainda a mostra,
 * mas o Safari descarta, e o brilho some onde não há nada opaco atrás. Somar
 * alfa 1 no quad inteiro escurece o card. A saída correta é o shader emitir
 * alfa = maior canal da cor (ver `GLSL_GLOW_ALPHA`) e somar cor e alfa.
 */
export const ADDITIVE_ON_TRANSPARENT = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

/** `glow(color)` devolve a cor já com o alfa que o blending acima espera. */
export const GLSL_GLOW_ALPHA = /* glsl */ `
vec4 glow(vec3 color) {
  return vec4(color, max(color.r, max(color.g, color.b)));
}
`;

/** Gerador determinístico (mulberry32) para layouts reproduzíveis. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Arestas do cubo de vidro que contém cada bioma. */
export function createVitrine(): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2, 2, 2));
  const material = new THREE.LineBasicMaterial({
    color: 0xdfe6f2,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(edges, material);
  lines.renderOrder = 20;
  return lines;
}

export interface SlabOptions {
  top: number;
  color: number;
  roughness?: number;
  receiveShadow?: boolean;
}

/** Base sólida do cubo, do fundo (-1) até `top`. */
export function createSlab(options: SlabOptions): THREE.Mesh {
  const height = options.top + 1;
  const geometry = new THREE.BoxGeometry(2, height, 2);
  const material = new THREE.MeshStandardMaterial({
    color: options.color,
    roughness: options.roughness ?? 0.95,
    metalness: 0,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = -1 + height / 2;
  mesh.receiveShadow = options.receiveShadow ?? false;
  return mesh;
}

/** Luz padrão de estúdio para biomas com materiais nativos do three. */
export function addStudioLights(
  root: THREE.Group,
  intensity = 1,
): { key: THREE.DirectionalLight; fill: THREE.HemisphereLight } {
  const fill = new THREE.HemisphereLight(0xcfe0ff, 0x1a1c22, 0.9 * intensity);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.4 * intensity);
  key.position.set(1.4, 2.6, 1.8);
  root.add(fill, key);
  return { key, fill };
}

const scratch = new THREE.Vector3();

/** Interseção do raio do ponteiro com o plano horizontal y = planeY. */
export function hitPlaneY(
  pointer: BiomePointer,
  planeY: number,
  out: THREE.Vector3,
): boolean {
  const dy = pointer.direction.y;
  if (Math.abs(dy) < 1e-5) return false;
  const t = (planeY - pointer.origin.y) / dy;
  if (t <= 0) return false;
  out.copy(pointer.direction).multiplyScalar(t).add(pointer.origin);
  return true;
}

/** Interseção do raio do ponteiro com o plano vertical z = planeZ. */
export function hitPlaneZ(
  pointer: BiomePointer,
  planeZ: number,
  out: THREE.Vector3,
): boolean {
  const dz = pointer.direction.z;
  if (Math.abs(dz) < 1e-5) return false;
  const t = (planeZ - pointer.origin.z) / dz;
  if (t <= 0) return false;
  out.copy(pointer.direction).multiplyScalar(t).add(pointer.origin);
  return true;
}

/** Vetor do ponto mais próximo do raio até `point` (perpendicular ao raio). */
export function offsetFromRay(
  pointer: BiomePointer,
  point: THREE.Vector3,
  out: THREE.Vector3,
): THREE.Vector3 {
  scratch.copy(point).sub(pointer.origin);
  const along = scratch.dot(pointer.direction);
  out.copy(pointer.direction).multiplyScalar(-along).add(scratch);
  return out;
}

export function disposeObject(object: THREE.Object3D): void {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material as
      | THREE.Material
      | THREE.Material[]
      | undefined;
    if (Array.isArray(material)) {
      for (const entry of material) disposeMaterial(entry);
    } else if (material) {
      disposeMaterial(material);
    }
  });
}

function disposeMaterial(material: THREE.Material): void {
  const withMap = material as THREE.Material & { map?: THREE.Texture | null };
  if (withMap.map) withMap.map.dispose();
  material.dispose();
}

export function damp(
  current: number,
  target: number,
  lambda: number,
  dt: number,
): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
