import type * as THREE from "three";

export type BiomeKey =
  | "water"
  | "fire"
  | "terrain"
  | "grass"
  | "crowd"
  | "cloth"
  | "light"
  | "particles";

/** Ponteiro do card já convertido para o espaço local do cubo (-1..1). */
export interface BiomePointer {
  active: boolean;
  /** Coordenadas normalizadas do card, -1..1, y para cima. */
  x: number;
  y: number;
  origin: THREE.Vector3;
  direction: THREE.Vector3;
}

export interface BiomeEnv {
  /** Pixels de tela por unidade de mundo a 1 unidade de distância (para gl_PointSize). */
  pointScale: { value: number };
  /** Movimento reduzido: o bioma deve nascer em um estado apresentável. */
  reducedMotion: boolean;
}

export interface Biome {
  update(dt: number, time: number, pointer: BiomePointer): void;
  dispose(): void;
}

export type BiomeFactory = (root: THREE.Group, env: BiomeEnv) => Biome;
