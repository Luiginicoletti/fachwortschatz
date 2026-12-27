import {
  getCorpus,
  listConceptsWithCategory,
  type CategoryRow,
  type ConceptReferenceRow,
  type ConceptRow,
  type ConceptWithCategory,
  type TagRow,
} from "@/content/corpus";
import { getConceptImageSrc } from "@/content/data/concept-images";
import { getConceptThemeKey } from "@/content/data/themes";
import { calculateCompleteness } from "@/domain/completeness";
import {
  COMPLEXITY_META,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
} from "@/domain/enums";
import type {
  Category,
  Concept,
  ConceptDetail,
  ConceptListItem,
  ConceptReference,
  ConceptRelationNeighbor,
  Tag,
} from "@/domain/types";
import {
  DEFAULT_LOCALE,
  localizeConceptDetail,
  localizeConceptListItem,
  type Locale,
} from "@/i18n";
import { CATEGORIES_EN, CONCEPTS_EN } from "@/i18n/content-en";

function normalizeForMatch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export type ConceptSortOption =
  | "relevance"
  | "alpha"
  | "recent"
  | "complexity"
  | "name"
  | "updated"
  | "completeness";

export interface ConceptListFilters {
  q?: string;
  category?: string;
  type?: ConceptType;
  complexity?: ComplexityLevel;
  editorialStatus?: EditorialStatus;
  tag?: string;
  sort?: ConceptSortOption;
  limit?: number;
  offset?: number;
  locale?: Locale;
}

export interface ConceptListResult {
  items: ConceptListItem[];
  total: number;
  limit: number;
  offset: number;
}

function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    englishName: row.englishName,
    description: row.description,
    accentColor: row.accentColor,
    icon: row.icon,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapTagRow(row: TagRow): Tag {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    color: row.color,
  };
}

function mapReferenceRow(row: ConceptReferenceRow): ConceptReference {
  return {
    id: row.id,
    conceptId: row.conceptId,
    title: row.title,
    url: row.url,
    kind: row.kind,
    sourceName: row.sourceName,
    verified: row.verified,
  };
}

function mapConceptBase(row: ConceptRow): Concept {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    ptName: row.ptName,
    acronym: row.acronym,
    categoryId: row.categoryId,
    conceptType: row.conceptType,
    complexity: row.complexity,
    editorialStatus: row.editorialStatus,
    summary: row.summary,
    technicalExplanation: row.technicalExplanation,
    howItWorks: row.howItWorks,
    problemsSolved: row.problemsSolved,
    whenToUse: row.whenToUse,
    whenNotToUse: row.whenNotToUse,
    advantages: row.advantages,
    limitations: row.limitations,
    applications: row.applications,
    technologies: row.technologies,
    libraries: row.libraries,
    languages: row.languages,
    codeExample: row.codeExample,
    codeLanguage: row.codeLanguage,
    visualDemoKey: row.visualDemoKey,
    aiBasicPrompt: row.aiBasicPrompt,
    aiAdvancedPrompt: row.aiAdvancedPrompt,
    aiKeywords: row.aiKeywords,
    aiCaveats: row.aiCaveats,
    isFavorite: row.isFavorite,
    masteryStatus: row.masteryStatus,
    viewCount: row.viewCount,
    lastViewedAt: row.lastViewedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** Monta os itens de listagem (tags, completude, contagens) a partir do corpus. */
export function hydrateConceptListItems(
  rows: ConceptWithCategory[],
  locale: Locale = DEFAULT_LOCALE,
): ConceptListItem[] {
  const corpus = getCorpus();

  return rows.map(({ concept, category }) => {
    const conceptTagList = (corpus.tagsByConcept.get(concept.id) ?? []).map(
      mapTagRow,
    );
    const references = corpus.referencesByConcept.get(concept.id) ?? [];
    const relationsCount = (corpus.relationsByConcept.get(concept.id) ?? [])
      .length;

    const completeness = calculateCompleteness({
      ptName: concept.ptName,
      summary: concept.summary,
      technicalExplanation: concept.technicalExplanation,
      howItWorks: concept.howItWorks,
      problemsSolved: concept.problemsSolved,
      whenToUse: concept.whenToUse,
      whenNotToUse: concept.whenNotToUse,
      advantages: concept.advantages,
      limitations: concept.limitations,
      applications: concept.applications,
      technologies: concept.technologies,
      libraries: concept.libraries,
      languages: concept.languages,
      codeExample: concept.codeExample,
      codeLanguage: concept.codeLanguage,
      aiBasicPrompt: concept.aiBasicPrompt,
      aiAdvancedPrompt: concept.aiAdvancedPrompt,
      aiKeywords: concept.aiKeywords,
      aiCaveats: concept.aiCaveats,
      tagsCount: conceptTagList.length,
      referencesCount: references.length,
      verifiedReferencesCount: references.filter((ref) => ref.verified).length,
      relationsCount,
    });

    return localizeConceptListItem(
      {
        id: concept.id,
        slug: concept.slug,
        name: concept.name,
        ptName: concept.ptName,
        acronym: concept.acronym,
        categoryId: concept.categoryId,
        categorySlug: category.slug,
        categoryName: category.name,
        categoryAccentColor: category.accentColor,
        conceptType: concept.conceptType,
        complexity: concept.complexity,
        editorialStatus: concept.editorialStatus,
        summary: concept.summary,
        problemsSolved: concept.problemsSolved,
        technologies: concept.technologies,
        languages: concept.languages,
        visualDemoKey: concept.visualDemoKey,
        isFavorite: concept.isFavorite,
        masteryStatus: concept.masteryStatus,
        viewCount: concept.viewCount,
        lastViewedAt: concept.lastViewedAt,
        updatedAt: concept.updatedAt,
        tags: conceptTagList,
        completenessPercentage: completeness.percentage,
        themeKey: getConceptThemeKey(concept.slug),
        imageSrc: getConceptImageSrc(concept.slug),
      },
      locale,
      category.englishName,
    );
  });
}

function scoreConceptForQuery(
  row: ConceptWithCategory,
  item: ConceptListItem,
  normalizedQuery: string,
  tokens: string[],
): number {
  const { concept, category } = row;
  const enOverlay = CONCEPTS_EN[concept.slug];
  const catEnOverlay = CATEGORIES_EN[category.slug];

  const name = normalizeForMatch(concept.name);
  const ptName = normalizeForMatch(concept.ptName);
  const acronym = normalizeForMatch(concept.acronym ?? "");
  const slug = normalizeForMatch(concept.slug);
  const summary = normalizeForMatch(
    `${concept.summary} ${enOverlay?.summary ?? ""}`,
  );
  const explanation = normalizeForMatch(
    `${concept.technicalExplanation} ${enOverlay?.technicalExplanation ?? ""}`,
  );
  const problems = normalizeForMatch(
    [...(concept.problemsSolved ?? []), ...(enOverlay?.problemsSolved ?? [])].join(" "),
  );
  const technologies = normalizeForMatch((concept.technologies ?? []).join(" "));
  const keywords = normalizeForMatch((concept.aiKeywords ?? []).join(" "));
  const tagText = normalizeForMatch(
    item.tags.map((t) => `${t.name} ${t.slug}`).join(" "),
  );
  const categoryText = normalizeForMatch(
    `${category.name} ${category.englishName} ${catEnOverlay?.name ?? ""} ${category.slug}`,
  );

  let score = 0;

  if (name === normalizedQuery || acronym === normalizedQuery || slug === normalizedQuery) {
    score += 120;
  } else if (name.startsWith(normalizedQuery) || ptName.startsWith(normalizedQuery)) {
    score += 80;
  } else if (name.includes(normalizedQuery) || ptName.includes(normalizedQuery)) {
    score += 55;
  }

  if (problems.includes(normalizedQuery)) score += 45;
  if (summary.includes(normalizedQuery)) score += 35;
  if (keywords.includes(normalizedQuery)) score += 30;
  if (technologies.includes(normalizedQuery)) score += 25;
  if (tagText.includes(normalizedQuery)) score += 25;
  if (categoryText.includes(normalizedQuery)) score += 15;
  if (explanation.includes(normalizedQuery)) score += 12;

  for (const token of tokens) {
    if (token.length < 2) continue;
    if (name.includes(token)) score += 18;
    if (acronym === token) score += 25;
    if (ptName.includes(token)) score += 14;
    if (slug.includes(token)) score += 12;
    if (problems.includes(token)) score += 14;
    if (summary.includes(token)) score += 9;
    if (keywords.includes(token)) score += 10;
    if (technologies.includes(token)) score += 8;
    if (tagText.includes(token)) score += 10;
    if (categoryText.includes(token)) score += 5;
    if (explanation.includes(token)) score += 4;
  }

  return score;
}

export async function listConcepts(
  filters: ConceptListFilters = {},
  locale?: Locale,
): Promise<ConceptListResult> {
  const resolvedLocale = locale ?? filters.locale ?? DEFAULT_LOCALE;
  const sortLocale = resolvedLocale === "en" ? "en" : "pt-BR";
  const corpus = getCorpus();

  const taggedIds = filters.tag
    ? new Set(corpus.conceptIdsByTag.get(filters.tag) ?? [])
    : null;

  const rows = listConceptsWithCategory().filter(({ concept, category }) => {
    if (filters.category && category.slug !== filters.category) return false;
    if (filters.type && concept.conceptType !== filters.type) return false;
    if (filters.complexity && concept.complexity !== filters.complexity) {
      return false;
    }
    if (
      filters.editorialStatus &&
      concept.editorialStatus !== filters.editorialStatus
    ) {
      return false;
    }
    if (taggedIds && !taggedIds.has(concept.id)) return false;
    return true;
  });

  const hydrated = hydrateConceptListItems(rows, resolvedLocale);
  const rowById = new Map(rows.map((r) => [r.concept.id, r]));

  const normalizedQuery = filters.q ? normalizeForMatch(filters.q) : "";
  const queryTokens = normalizedQuery
    ? normalizedQuery.split(/\s+/).filter(Boolean)
    : [];

  let scoredItems = hydrated.map((item) => {
    const rawRow = rowById.get(item.id)!;
    const relevance = normalizedQuery
      ? scoreConceptForQuery(rawRow, item, normalizedQuery, queryTokens)
      : 0;
    return { item, relevance, order: rawRow.concept.order };
  });

  if (normalizedQuery) {
    scoredItems = scoredItems.filter((entry) => entry.relevance > 0);
  }

  const sortMode: ConceptSortOption =
    filters.sort ?? (normalizedQuery ? "relevance" : "alpha");

  scoredItems.sort((a, b) => {
    switch (sortMode) {
      case "relevance": {
        if (b.relevance !== a.relevance) return b.relevance - a.relevance;
        return a.item.name.localeCompare(b.item.name, sortLocale);
      }
      case "recent":
      case "updated":
        // Sem banco não há carimbo por registro: "recente" é a ordem de
        // entrada no corpus, do mais novo para o mais antigo.
        return b.order - a.order;
      case "complexity": {
        const diff =
          COMPLEXITY_META[a.item.complexity].level -
          COMPLEXITY_META[b.item.complexity].level;
        if (diff !== 0) return diff;
        return a.item.name.localeCompare(b.item.name, sortLocale);
      }
      case "completeness": {
        if (b.item.completenessPercentage !== a.item.completenessPercentage) {
          return b.item.completenessPercentage - a.item.completenessPercentage;
        }
        return a.item.name.localeCompare(b.item.name, sortLocale);
      }
      case "alpha":
      case "name":
      default:
        return a.item.name.localeCompare(b.item.name, sortLocale);
    }
  });

  const total = scoredItems.length;
  const limit = Math.min(Math.max(filters.limit ?? 100, 1), 500);
  const offset = Math.max(filters.offset ?? 0, 0);
  const paged = scoredItems.slice(offset, offset + limit).map((e) => e.item);

  return {
    items: paged,
    total,
    limit,
    offset,
  };
}

const RELATION_TYPE_ORDER = [
  "prerequisite",
  "used_with",
  "complementary",
  "alternative",
  "related",
];

function buildConceptDetail(
  conceptRow: ConceptRow,
  categoryRow: CategoryRow,
  locale: Locale = DEFAULT_LOCALE,
): ConceptDetail {
  const corpus = getCorpus();
  const sortLocale = locale === "en" ? "en" : "pt-BR";
  const categoryEnglishBySlug = new Map<string, string>([
    [categoryRow.slug, categoryRow.englishName],
  ]);

  const relations: ConceptRelationNeighbor[] = [];
  for (const rel of corpus.relationsByConcept.get(conceptRow.id) ?? []) {
    const isOutgoing = rel.sourceConceptId === conceptRow.id;
    const neighborId = isOutgoing ? rel.targetConceptId : rel.sourceConceptId;
    const neighbor = corpus.conceptById.get(neighborId);
    const neighborCategory = neighbor
      ? corpus.categoryById.get(neighbor.categoryId)
      : undefined;
    if (!neighbor || !neighborCategory) continue;
    categoryEnglishBySlug.set(
      neighborCategory.slug,
      neighborCategory.englishName,
    );

    relations.push({
      relationId: rel.id,
      direction: isOutgoing ? "outgoing" : "incoming",
      relationType: rel.relationType,
      description: rel.description,
      concept: {
        id: neighbor.id,
        slug: neighbor.slug,
        name: neighbor.name,
        ptName: neighbor.ptName,
        acronym: neighbor.acronym,
        conceptType: neighbor.conceptType,
        complexity: neighbor.complexity,
        categorySlug: neighborCategory.slug,
        categoryName: neighborCategory.name,
        categoryAccentColor: neighborCategory.accentColor,
        summary: neighbor.summary,
      },
    });
  }

  relations.sort((a, b) => {
    const diff =
      RELATION_TYPE_ORDER.indexOf(a.relationType) -
      RELATION_TYPE_ORDER.indexOf(b.relationType);
    if (diff !== 0) return diff;
    return a.concept.name.localeCompare(b.concept.name, sortLocale);
  });

  const mappedTags = (corpus.tagsByConcept.get(conceptRow.id) ?? []).map(
    mapTagRow,
  );
  const mappedReferences = [
    ...(corpus.referencesByConcept.get(conceptRow.id) ?? []),
  ]
    .sort((a, b) => {
      if (a.verified !== b.verified) return a.verified ? -1 : 1;
      return a.title.localeCompare(b.title, sortLocale);
    })
    .map(mapReferenceRow);

  const completeness = calculateCompleteness({
    ptName: conceptRow.ptName,
    summary: conceptRow.summary,
    technicalExplanation: conceptRow.technicalExplanation,
    howItWorks: conceptRow.howItWorks,
    problemsSolved: conceptRow.problemsSolved,
    whenToUse: conceptRow.whenToUse,
    whenNotToUse: conceptRow.whenNotToUse,
    advantages: conceptRow.advantages,
    limitations: conceptRow.limitations,
    applications: conceptRow.applications,
    technologies: conceptRow.technologies,
    libraries: conceptRow.libraries,
    languages: conceptRow.languages,
    codeExample: conceptRow.codeExample,
    codeLanguage: conceptRow.codeLanguage,
    aiBasicPrompt: conceptRow.aiBasicPrompt,
    aiAdvancedPrompt: conceptRow.aiAdvancedPrompt,
    aiKeywords: conceptRow.aiKeywords,
    aiCaveats: conceptRow.aiCaveats,
    tags: mappedTags,
    references: mappedReferences,
    relations,
  });

  return localizeConceptDetail(
    {
      ...mapConceptBase(conceptRow),
      category: mapCategoryRow(categoryRow),
      tags: mappedTags,
      references: mappedReferences,
      note: null,
      relations,
      completeness,
      imageSrc: getConceptImageSrc(conceptRow.slug),
    },
    locale,
    categoryEnglishBySlug,
  );
}

export async function getConceptBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<ConceptDetail | null> {
  const corpus = getCorpus();
  const concept = corpus.conceptById.get(slug);
  const category = concept
    ? corpus.categoryById.get(concept.categoryId)
    : undefined;
  if (!concept || !category) return null;
  return buildConceptDetail(concept, category, locale);
}

export async function getConceptsBySlugs(
  slugs: string[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<ConceptDetail[]> {
  const details: ConceptDetail[] = [];
  for (const slug of new Set(slugs)) {
    const detail = await getConceptBySlug(slug, locale);
    if (detail) details.push(detail);
  }
  return details;
}

/** Slugs de todos os conceitos, para sitemap e geração estática. */
export function listConceptSlugs(): string[] {
  return getCorpus().concepts.map((concept) => concept.slug);
}

/** Linha enxuta por conceito, ordenada por categoria e nome (Prompt Builder). */
export function listConceptCatalogRows() {
  return listConceptsWithCategory()
    .sort(
      (a, b) =>
        a.category.sortOrder - b.category.sortOrder ||
        a.concept.name.localeCompare(b.concept.name),
    )
    .map(({ concept, category }) => ({
      id: concept.id,
      slug: concept.slug,
      name: concept.name,
      ptName: concept.ptName,
      acronym: concept.acronym,
      categoryId: concept.categoryId,
      categorySlug: category.slug,
      categoryName: category.name,
      categoryEnglishName: category.englishName,
      categoryAccentColor: category.accentColor,
      conceptType: concept.conceptType,
      complexity: concept.complexity,
      editorialStatus: concept.editorialStatus,
      masteryStatus: concept.masteryStatus,
      isFavorite: concept.isFavorite,
      summary: concept.summary,
      technologies: concept.technologies,
      aiKeywords: concept.aiKeywords,
    }));
}
