import { CATEGORIES_EN } from "./categories-en";
import { CONCEPTS_EN_PART1 } from "./concepts-en-part1";
import { CONCEPTS_EN_PART2 } from "./concepts-en-part2";
import { CONCEPTS_EN_PART3 } from "./concepts-en-part3";
import { CONCEPTS_EN_PART4 } from "./concepts-en-part4";
import { CONCEPTS_EN_PART5 } from "./concepts-en-part5";
import { CONCEPTS_EN_PART6 } from "./concepts-en-part6";
import { CONCEPTS_EN_PART7 } from "./concepts-en-part7";
import { CONCEPTS_EN_PART8 } from "./concepts-en-part8";
import { CONCEPTS_EN_PART9 } from "./concepts-en-part9";
import { CONCEPTS_EN_PART10 } from "./concepts-en-part10";
import { CONCEPTS_EN_PART11 } from "./concepts-en-part11";
import { CONCEPTS_EN_PART12 } from "./concepts-en-part12";
import { CONCEPTS_EN_PART13 } from "./concepts-en-part13";
import { CONCEPTS_EN_PART14 } from "./concepts-en-part14";
import { CONCEPTS_EN_PART15 } from "./concepts-en-part15";
import { CONCEPTS_EN_PART16 } from "./concepts-en-part16";
import { CONCEPTS_EN_PART17 } from "./concepts-en-part17";
import { CONCEPTS_EN_PART18 } from "./concepts-en-part18";
import { CONCEPTS_EN_PART19 } from "./concepts-en-part19";
import { RECIPES_EN } from "./recipes-en";
import { RELATIONS_EN as RELATIONS_EN_BASE } from "./relations-en";
import { RELATIONS_EN_PART3 } from "./relations-en-part3";
import { RELATIONS_EN_PART4 } from "./relations-en-part4";
import { RELATIONS_EN_PART5 } from "./relations-en-part5";
import { RELATIONS_EN_PART6 } from "./relations-en-part6";
import { RELATIONS_EN_PART7 } from "./relations-en-part7";
import { RELATIONS_EN_PART8 } from "./relations-en-part8";
import { RELATIONS_EN_PART9 } from "./relations-en-part9";
import { RELATIONS_EN_PART10 } from "./relations-en-part10";
import { RELATIONS_EN_PART11 } from "./relations-en-part11";
import { RELATIONS_EN_PART12 } from "./relations-en-part12";
import { RELATIONS_EN_PART13 } from "./relations-en-part13";
import { RELATIONS_EN_PART14 } from "./relations-en-part14";
import { RELATIONS_EN_PART15 } from "./relations-en-part15";
import { RELATIONS_EN_PART16 } from "./relations-en-part16";
import { RELATIONS_EN_PART17 } from "./relations-en-part17";
import { RELATIONS_EN_PART18 } from "./relations-en-part18";
import { RELATIONS_EN_PART19 } from "./relations-en-part19";
import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN: Record<string, ConceptTranslationEn> = {
  ...CONCEPTS_EN_PART1,
  ...CONCEPTS_EN_PART2,
  ...CONCEPTS_EN_PART3,
  ...CONCEPTS_EN_PART4,
  ...CONCEPTS_EN_PART5,
  ...CONCEPTS_EN_PART6,
  ...CONCEPTS_EN_PART7,
  ...CONCEPTS_EN_PART8,
  ...CONCEPTS_EN_PART9,
  ...CONCEPTS_EN_PART10,
  ...CONCEPTS_EN_PART11,
  ...CONCEPTS_EN_PART12,
  ...CONCEPTS_EN_PART13,
  ...CONCEPTS_EN_PART14,
  ...CONCEPTS_EN_PART15,
  ...CONCEPTS_EN_PART16,
  ...CONCEPTS_EN_PART17,
  ...CONCEPTS_EN_PART18,
  ...CONCEPTS_EN_PART19,
};

export const RELATIONS_EN: Record<string, string> = {
  ...RELATIONS_EN_BASE,
  ...RELATIONS_EN_PART3,
  ...RELATIONS_EN_PART4,
  ...RELATIONS_EN_PART5,
  ...RELATIONS_EN_PART6,
  ...RELATIONS_EN_PART7,
  ...RELATIONS_EN_PART8,
  ...RELATIONS_EN_PART9,
  ...RELATIONS_EN_PART10,
  ...RELATIONS_EN_PART11,
  ...RELATIONS_EN_PART12,
  ...RELATIONS_EN_PART13,
  ...RELATIONS_EN_PART14,
  ...RELATIONS_EN_PART15,
  ...RELATIONS_EN_PART16,
  ...RELATIONS_EN_PART17,
  ...RELATIONS_EN_PART18,
  ...RELATIONS_EN_PART19,
};

export { CATEGORIES_EN, RECIPES_EN };
export type {
  CategoryTranslationEn,
  ConceptTranslationEn,
  RecipeTranslationEn,
} from "./types";
