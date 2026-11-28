import {
  COMPLEXITY_LEVELS,
  COMPLEXITY_META,
  CONCEPT_TYPES,
  EDITORIAL_STATUSES,
  EDITORIAL_STATUS_META,
  MASTERY_STATUSES,
  MASTERY_STATUS_META,
  REFERENCE_KINDS,
  RELATION_TYPES,
  RELATION_TYPE_META,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
  type MasteryStatus,
  type ReferenceKind,
  type RelationType,
} from "@/domain/enums";
import { en } from "./dictionaries/en";
import { pt, type Dictionary, type EnumMetaDictionary } from "./dictionaries/pt";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  SUPPORTED_LOCALES,
  isLocale,
  resolveLocale,
  type Locale,
} from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = {
  pt,
  en,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export interface LocalizedEnumLabels {
  conceptType: Record<
    ConceptType,
    { label: string; shortLabel: string; description: string }
  >;
  complexity: Record<
    ComplexityLevel,
    { label: string; level: 1 | 2 | 3; color: string }
  >;
  editorialStatus: Record<
    EditorialStatus,
    { label: string; color: string; description: string }
  >;
  masteryStatus: Record<
    MasteryStatus,
    { label: string; color: string; order: number }
  >;
  relationType: Record<
    RelationType,
    { label: string; inverseLabel: string; color: string; dashed: boolean }
  >;
  referenceKind: Record<ReferenceKind, { label: string }>;
  completenessGroups: EnumMetaDictionary["completenessGroups"];
  completenessTiers: EnumMetaDictionary["completenessTiers"];
  completenessFields: EnumMetaDictionary["completenessFields"];
}

function buildEnumLabels(locale: Locale): LocalizedEnumLabels {
  const dict = getDictionary(locale).enums;

  const conceptType = Object.fromEntries(
    CONCEPT_TYPES.map((key) => [key, dict.conceptType[key]]),
  ) as LocalizedEnumLabels["conceptType"];

  const complexity = Object.fromEntries(
    COMPLEXITY_LEVELS.map((key) => [
      key,
      {
        ...COMPLEXITY_META[key],
        label: dict.complexity[key],
      },
    ]),
  ) as LocalizedEnumLabels["complexity"];

  const editorialStatus = Object.fromEntries(
    EDITORIAL_STATUSES.map((key) => [
      key,
      {
        ...EDITORIAL_STATUS_META[key],
        label: dict.editorialStatus[key].label,
        description: dict.editorialStatus[key].description,
      },
    ]),
  ) as LocalizedEnumLabels["editorialStatus"];

  const masteryStatus = Object.fromEntries(
    MASTERY_STATUSES.map((key) => [
      key,
      {
        ...MASTERY_STATUS_META[key],
        label: dict.masteryStatus[key],
      },
    ]),
  ) as LocalizedEnumLabels["masteryStatus"];

  const relationType = Object.fromEntries(
    RELATION_TYPES.map((key) => [
      key,
      {
        ...RELATION_TYPE_META[key],
        label: dict.relationType[key].label,
        inverseLabel: dict.relationType[key].inverseLabel,
      },
    ]),
  ) as LocalizedEnumLabels["relationType"];

  const referenceKind = Object.fromEntries(
    REFERENCE_KINDS.map((key) => [key, { label: dict.referenceKind[key] }]),
  ) as LocalizedEnumLabels["referenceKind"];

  return {
    conceptType,
    complexity,
    editorialStatus,
    masteryStatus,
    relationType,
    referenceKind,
    completenessGroups: dict.completenessGroups,
    completenessTiers: dict.completenessTiers,
    completenessFields: dict.completenessFields,
  };
}

const ENUM_LABELS_CACHE: Record<Locale, LocalizedEnumLabels> = {
  pt: buildEnumLabels("pt"),
  en: buildEnumLabels("en"),
};

export function getEnumLabels(
  locale: Locale = DEFAULT_LOCALE,
): LocalizedEnumLabels {
  return ENUM_LABELS_CACHE[locale] ?? ENUM_LABELS_CACHE[DEFAULT_LOCALE];
}

export {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  SUPPORTED_LOCALES,
  en,
  isLocale,
  pt,
  resolveLocale,
  type Dictionary,
  type EnumMetaDictionary,
  type Locale,
};

export {
  localizeCategory,
  localizeCategoryName,
  localizeCompleteness,
  localizeConceptDetail,
  localizeConceptListItem,
  localizeConceptRelationNeighbor,
  localizeGraphNode,
  localizeRecipe,
  localizeRelation,
  localizeRelationDescription,
} from "./localize";
