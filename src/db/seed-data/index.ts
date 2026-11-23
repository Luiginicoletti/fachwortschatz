import type { SeedConcept } from "./types";
import { CONCEPTS_PART_1 } from "./concepts-part1";
import { CONCEPTS_PART_2 } from "./concepts-part2";

export { SEED_CATEGORIES } from "./categories";
export { SEED_RELATIONS } from "./relations";
export { SEED_RECIPES } from "./recipes";

export const SEED_CONCEPTS: SeedConcept[] = [
  ...CONCEPTS_PART_1,
  ...CONCEPTS_PART_2,
];
