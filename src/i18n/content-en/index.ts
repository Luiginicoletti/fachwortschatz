import { CATEGORIES_EN } from "./categories-en";
import { CONCEPTS_EN_PART1 } from "./concepts-en-part1";
import { CONCEPTS_EN_PART2 } from "./concepts-en-part2";
import { CONCEPTS_EN_PART3 } from "./concepts-en-part3";
import { CONCEPTS_EN_PART4 } from "./concepts-en-part4";
import { CONCEPTS_EN_PART5 } from "./concepts-en-part5";
import { RECIPES_EN } from "./recipes-en";
import { RELATIONS_EN as RELATIONS_EN_BASE } from "./relations-en";
import { RELATIONS_EN_PART3 } from "./relations-en-part3";
import { RELATIONS_EN_PART4 } from "./relations-en-part4";
import { RELATIONS_EN_PART5 } from "./relations-en-part5";
import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN: Record<string, ConceptTranslationEn> = {
  ...CONCEPTS_EN_PART1,
  ...CONCEPTS_EN_PART2,
  ...CONCEPTS_EN_PART3,
  ...CONCEPTS_EN_PART4,
  ...CONCEPTS_EN_PART5,
};

export const RELATIONS_EN: Record<string, string> = {
  ...RELATIONS_EN_BASE,
  ...RELATIONS_EN_PART3,
  ...RELATIONS_EN_PART4,
  ...RELATIONS_EN_PART5,
};

export { CATEGORIES_EN, RECIPES_EN };
export type {
  CategoryTranslationEn,
  ConceptTranslationEn,
  RecipeTranslationEn,
} from "./types";
