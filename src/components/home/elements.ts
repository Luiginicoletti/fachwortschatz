import type { BiomeKey } from "./biomes/types";

export interface ElementDefinition {
  /** Chave do mini-bioma 3D e do rótulo em `t.home.elements`. */
  key: BiomeKey;
  /** Slug da tag usada como filtro (`?tag=`) na home e na Biblioteca. */
  tagSlug: string;
}

/**
 * Elementos em destaque na página inicial. Cada um corresponde a uma tag do
 * corpus e a um bioma em `./biomes`. A ordem é a ordem de exibição.
 */
export const HOME_ELEMENTS: readonly ElementDefinition[] = [
  { key: "water", tagSlug: "agua" },
  { key: "fire", tagSlug: "fogo" },
  { key: "terrain", tagSlug: "terrenos" },
  { key: "grass", tagSlug: "grama" },
  { key: "crowd", tagSlug: "multidao" },
  { key: "cloth", tagSlug: "tecido" },
  { key: "light", tagSlug: "luz" },
  { key: "particles", tagSlug: "particulas" },
];
