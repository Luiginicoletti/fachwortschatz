import type { SeedConcept, SeedRelation } from "./types";
import { CONCEPTS_PART_1 } from "./concepts-part1";
import { CONCEPTS_PART_2 } from "./concepts-part2";
import { CONCEPTS_PART_3 } from "./concepts-part3";
import { CONCEPTS_PART_4 } from "./concepts-part4";
import { CONCEPTS_PART_5 } from "./concepts-part5";
import { SEED_RELATIONS as SEED_RELATIONS_BASE } from "./relations";
import { SEED_RELATIONS_PART_3 } from "./relations-part3";
import { SEED_RELATIONS_PART_4 } from "./relations-part4";
import { SEED_RELATIONS_PART_5 } from "./relations-part5";

export { SEED_CATEGORIES } from "./categories";
export { SEED_RECIPES } from "./recipes";

export const SEED_CONCEPTS: SeedConcept[] = [
  ...CONCEPTS_PART_1,
  ...CONCEPTS_PART_2,
  ...CONCEPTS_PART_3,
  ...CONCEPTS_PART_4,
  ...CONCEPTS_PART_5,
];

export const SEED_RELATIONS: SeedRelation[] = [
  ...SEED_RELATIONS_BASE,
  ...SEED_RELATIONS_PART_3,
  ...SEED_RELATIONS_PART_4,
  ...SEED_RELATIONS_PART_5,
];
