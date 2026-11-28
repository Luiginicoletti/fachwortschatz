import type { RelationType } from "@/domain/enums";
import type {
  Category,
  CompletenessFieldStatus,
  CompletenessReport,
  ConceptDetail,
  ConceptListItem,
  ConceptRelationNeighbor,
  GraphNode,
  PromptRecipe,
} from "@/domain/types";
import {
  CATEGORIES_EN,
  CONCEPTS_EN,
  RECIPES_EN,
  RELATIONS_EN,
} from "./content-en";
import { en } from "./dictionaries/en";
import type { Locale } from "./types";

function nonEmptyString(
  candidate: string | undefined | null,
  fallback: string,
): string {
  return candidate && candidate.trim().length > 0 ? candidate : fallback;
}

function nonEmptyArray(
  candidate: string[] | undefined | null,
  fallback: string[],
): string[] {
  return Array.isArray(candidate) && candidate.length > 0
    ? candidate
    : fallback;
}

export function localizeCategoryName(
  slug: string,
  ptName: string,
  englishName: string | undefined | null,
  locale: Locale,
): string {
  if (locale !== "en") return ptName;
  const overlay = CATEGORIES_EN[slug];
  if (overlay?.name && overlay.name.trim().length > 0) {
    return overlay.name;
  }
  if (englishName && englishName.trim().length > 0) {
    return englishName;
  }
  return ptName;
}

export function localizeCategory<
  T extends Pick<Category, "slug" | "name" | "englishName" | "description">,
>(cat: T, locale: Locale): T {
  if (locale !== "en") return cat;

  const overlay = CATEGORIES_EN[cat.slug];
  return {
    ...cat,
    name: localizeCategoryName(cat.slug, cat.name, cat.englishName, locale),
    description: nonEmptyString(overlay?.description, cat.description),
  };
}

export function localizeConceptListItem<T extends ConceptListItem>(
  item: T,
  locale: Locale,
  categoryEnglishName?: string | null,
): T {
  if (locale !== "en") return item;

  const overlay = CONCEPTS_EN[item.slug];
  return {
    ...item,
    categoryName: localizeCategoryName(
      item.categorySlug,
      item.categoryName,
      categoryEnglishName,
      locale,
    ),
    summary: nonEmptyString(overlay?.summary, item.summary),
    problemsSolved: nonEmptyArray(overlay?.problemsSolved, item.problemsSolved),
  };
}

export function localizeRelationDescription(
  sourceSlug: string,
  targetSlug: string,
  relationType: RelationType,
  originalDescription: string,
  locale: Locale,
  relationId?: string,
): string {
  if (locale !== "en") return originalDescription;

  const candidateKeys = [
    `${sourceSlug}::${relationType}::${targetSlug}`,
    `${sourceSlug}->${targetSlug}:${relationType}`,
    `${sourceSlug}:${targetSlug}:${relationType}`,
    `${sourceSlug}|${targetSlug}|${relationType}`,
    `${sourceSlug}__${targetSlug}__${relationType}`,
    `${sourceSlug}->${targetSlug}`,
    `${sourceSlug}:${targetSlug}`,
    ...(relationId ? [relationId] : []),
  ];

  for (const key of candidateKeys) {
    const translated = RELATIONS_EN[key];
    if (translated && translated.trim().length > 0) {
      return translated;
    }
  }

  return originalDescription;
}

export interface LocalizableRelation {
  id?: string;
  relationId?: string;
  relationType: RelationType;
  description: string;
  source?: {
    slug: string;
    categorySlug: string;
    categoryName: string;
  };
  target?: {
    slug: string;
    categorySlug: string;
    categoryName: string;
  };
}

export interface LocalizeRelationMeta {
  sourceSlug?: string;
  targetSlug?: string;
  sourceCategoryEnglishName?: string | null;
  targetCategoryEnglishName?: string | null;
}

export function localizeRelation<T extends LocalizableRelation>(
  rel: T,
  locale: Locale,
  meta?: LocalizeRelationMeta,
): T {
  if (locale !== "en") return rel;

  const sourceSlug = meta?.sourceSlug ?? rel.source?.slug;
  const targetSlug = meta?.targetSlug ?? rel.target?.slug;
  const relationId = rel.relationId ?? rel.id;

  const localizedDescription =
    sourceSlug && targetSlug
      ? localizeRelationDescription(
          sourceSlug,
          targetSlug,
          rel.relationType,
          rel.description,
          locale,
          relationId,
        )
      : rel.description;

  const next: T = {
    ...rel,
    description: localizedDescription,
  };

  if (rel.source) {
    next.source = {
      ...rel.source,
      categoryName: localizeCategoryName(
        rel.source.categorySlug,
        rel.source.categoryName,
        meta?.sourceCategoryEnglishName,
        locale,
      ),
    };
  }

  if (rel.target) {
    next.target = {
      ...rel.target,
      categoryName: localizeCategoryName(
        rel.target.categorySlug,
        rel.target.categoryName,
        meta?.targetCategoryEnglishName,
        locale,
      ),
    };
  }

  return next;
}

function localizeCompletenessField(
  field: CompletenessFieldStatus,
): CompletenessFieldStatus {
  const fieldMeta = en.enums.completenessFields[field.key];
  const groupLabel = en.enums.completenessGroups[field.group];
  const reason = field.filled
    ? `${fieldMeta.label} documented.`
    : `Missing ${fieldMeta.label.toLowerCase()}.`;

  return {
    ...field,
    label: fieldMeta.label,
    groupLabel,
    researchHint: fieldMeta.researchHint,
    reason,
  };
}

export function localizeCompleteness(
  report: CompletenessReport,
  locale: Locale,
): CompletenessReport {
  if (locale !== "en") return report;

  const fields = report.fields.map(localizeCompletenessField);
  return {
    ...report,
    fields,
    filledFields: fields.filter((f) => f.filled),
    pendingFields: fields.filter((f) => !f.filled),
    groups: report.groups.map((g) => ({
      ...g,
      label: en.enums.completenessGroups[g.group],
    })),
  };
}

export function localizeConceptRelationNeighbor(
  rel: ConceptRelationNeighbor,
  conceptSlug: string,
  locale: Locale,
  neighborCategoryEnglishName?: string | null,
): ConceptRelationNeighbor {
  if (locale !== "en") return rel;

  const sourceSlug =
    rel.direction === "outgoing" ? conceptSlug : rel.concept.slug;
  const targetSlug =
    rel.direction === "outgoing" ? rel.concept.slug : conceptSlug;
  const neighborOverlay = CONCEPTS_EN[rel.concept.slug];

  return {
    ...rel,
    description: localizeRelationDescription(
      sourceSlug,
      targetSlug,
      rel.relationType,
      rel.description,
      locale,
      rel.relationId,
    ),
    concept: {
      ...rel.concept,
      categoryName: localizeCategoryName(
        rel.concept.categorySlug,
        rel.concept.categoryName,
        neighborCategoryEnglishName,
        locale,
      ),
      summary: nonEmptyString(neighborOverlay?.summary, rel.concept.summary),
    },
  };
}

export function localizeConceptDetail(
  detail: ConceptDetail,
  locale: Locale,
  categoryEnglishBySlug?: ReadonlyMap<string, string>,
): ConceptDetail {
  if (locale !== "en") return detail;

  const overlay = CONCEPTS_EN[detail.slug];
  return {
    ...detail,
    summary: nonEmptyString(overlay?.summary, detail.summary),
    technicalExplanation: nonEmptyString(
      overlay?.technicalExplanation,
      detail.technicalExplanation,
    ),
    howItWorks: nonEmptyString(overlay?.howItWorks, detail.howItWorks),
    problemsSolved: nonEmptyArray(
      overlay?.problemsSolved,
      detail.problemsSolved,
    ),
    whenToUse: nonEmptyArray(overlay?.whenToUse, detail.whenToUse),
    whenNotToUse: nonEmptyArray(overlay?.whenNotToUse, detail.whenNotToUse),
    advantages: nonEmptyArray(overlay?.advantages, detail.advantages),
    limitations: nonEmptyArray(overlay?.limitations, detail.limitations),
    applications: nonEmptyArray(overlay?.applications, detail.applications),
    aiBasicPrompt: nonEmptyString(overlay?.aiBasicPrompt, detail.aiBasicPrompt),
    aiAdvancedPrompt: nonEmptyString(
      overlay?.aiAdvancedPrompt,
      detail.aiAdvancedPrompt,
    ),
    aiCaveats: nonEmptyArray(overlay?.aiCaveats, detail.aiCaveats),
    category: localizeCategory(detail.category, locale),
    relations: detail.relations.map((rel) =>
      localizeConceptRelationNeighbor(
        rel,
        detail.slug,
        locale,
        categoryEnglishBySlug?.get(rel.concept.categorySlug),
      ),
    ),
    completeness: localizeCompleteness(detail.completeness, locale),
  };
}

export function localizeGraphNode(
  node: GraphNode,
  locale: Locale,
  categoryEnglishName?: string | null,
): GraphNode {
  if (locale !== "en") return node;

  const overlay = CONCEPTS_EN[node.slug];
  return {
    ...node,
    categoryName: localizeCategoryName(
      node.categorySlug,
      node.categoryName,
      categoryEnglishName,
      locale,
    ),
    summary: nonEmptyString(overlay?.summary, node.summary),
  };
}

export function localizeRecipe(
  recipe: PromptRecipe,
  locale: Locale,
): PromptRecipe {
  if (locale !== "en") return recipe;

  const overlay = RECIPES_EN[recipe.slug];
  if (!overlay) return recipe;

  return {
    ...recipe,
    title: nonEmptyString(overlay.title, recipe.title),
    goal: nonEmptyString(overlay.goal, recipe.goal),
    extraConstraints: nonEmptyString(
      overlay.extraConstraints,
      recipe.extraConstraints,
    ),
  };
}
