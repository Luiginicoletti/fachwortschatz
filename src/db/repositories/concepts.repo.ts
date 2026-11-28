import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  conceptNotes,
  conceptReferences,
  conceptRelations,
  concepts,
  conceptTags,
  tags,
  type CategoryRow,
  type ConceptNoteRow,
  type ConceptReferenceRow,
  type ConceptRow,
  type TagRow,
} from "@/db/schema";
import { calculateCompleteness } from "@/domain/completeness";
import {
  COMPLEXITY_META,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
  type MasteryStatus,
} from "@/domain/enums";
import type {
  CreateConceptInput,
  CreateConceptReferenceInput,
  UpdateConceptInput,
} from "@/domain/schemas";
import type {
  Category,
  Concept,
  ConceptDetail,
  ConceptListItem,
  ConceptNote,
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
import { pickTagColor, slugifyTagName } from "./tags.repo";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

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
  | "views"
  | "completeness";

export interface ConceptListFilters {
  q?: string;
  category?: string;
  type?: ConceptType;
  complexity?: ComplexityLevel;
  mastery?: MasteryStatus;
  editorialStatus?: EditorialStatus;
  favorite?: boolean;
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

export interface ConceptLearningUpdateInput {
  isFavorite?: boolean;
  masteryStatus?: MasteryStatus;
  recordView?: boolean;
  incrementView?: boolean;
  noteContent?: string;
  personalExamples?: string;
  note?: {
    content?: string;
    personalExamples?: string;
  };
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

function mapNoteRow(row: ConceptNoteRow): ConceptNote {
  return {
    id: row.id,
    conceptId: row.conceptId,
    content: row.content,
    personalExamples: row.personalExamples,
    updatedAt: row.updatedAt,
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
    problemsSolved: row.problemsSolved ?? [],
    whenToUse: row.whenToUse ?? [],
    whenNotToUse: row.whenNotToUse ?? [],
    advantages: row.advantages ?? [],
    limitations: row.limitations ?? [],
    applications: row.applications ?? [],
    technologies: row.technologies ?? [],
    libraries: row.libraries ?? [],
    languages: row.languages ?? [],
    codeExample: row.codeExample,
    codeLanguage: row.codeLanguage,
    visualDemoKey: row.visualDemoKey,
    aiBasicPrompt: row.aiBasicPrompt,
    aiAdvancedPrompt: row.aiAdvancedPrompt,
    aiKeywords: row.aiKeywords ?? [],
    aiCaveats: row.aiCaveats ?? [],
    isFavorite: row.isFavorite,
    masteryStatus: row.masteryStatus,
    viewCount: row.viewCount,
    lastViewedAt: row.lastViewedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function hydrateConceptListItems(
  rows: Array<{ concept: ConceptRow; category: CategoryRow }>,
  locale: Locale = DEFAULT_LOCALE,
): Promise<ConceptListItem[]> {
  if (rows.length === 0) return [];

  const conceptIds = rows.map((r) => r.concept.id);

  const [tagLinks, refCounts, outgoingCounts, incomingCounts] =
    await Promise.all([
      db
        .select({
          conceptId: conceptTags.conceptId,
          tag: tags,
        })
        .from(conceptTags)
        .innerJoin(tags, eq(tags.id, conceptTags.tagId))
        .where(inArray(conceptTags.conceptId, conceptIds))
        .orderBy(asc(tags.name)),
      db
        .select({
          conceptId: conceptReferences.conceptId,
          total: count(conceptReferences.id),
          verified: sql<number>`count(*) filter (where ${conceptReferences.verified} = true)`,
        })
        .from(conceptReferences)
        .where(inArray(conceptReferences.conceptId, conceptIds))
        .groupBy(conceptReferences.conceptId),
      db
        .select({
          conceptId: conceptRelations.sourceConceptId,
          total: count(conceptRelations.id),
        })
        .from(conceptRelations)
        .where(inArray(conceptRelations.sourceConceptId, conceptIds))
        .groupBy(conceptRelations.sourceConceptId),
      db
        .select({
          conceptId: conceptRelations.targetConceptId,
          total: count(conceptRelations.id),
        })
        .from(conceptRelations)
        .where(inArray(conceptRelations.targetConceptId, conceptIds))
        .groupBy(conceptRelations.targetConceptId),
    ]);

  const tagsByConcept = new Map<string, Tag[]>();
  for (const link of tagLinks) {
    const list = tagsByConcept.get(link.conceptId) ?? [];
    list.push(mapTagRow(link.tag));
    tagsByConcept.set(link.conceptId, list);
  }

  const refCountByConcept = new Map<
    string,
    { total: number; verified: number }
  >();
  for (const row of refCounts) {
    refCountByConcept.set(row.conceptId, {
      total: Number(row.total),
      verified: Number(row.verified),
    });
  }

  const relCountByConcept = new Map<string, number>();
  for (const row of outgoingCounts) {
    relCountByConcept.set(
      row.conceptId,
      (relCountByConcept.get(row.conceptId) ?? 0) + Number(row.total),
    );
  }
  for (const row of incomingCounts) {
    relCountByConcept.set(
      row.conceptId,
      (relCountByConcept.get(row.conceptId) ?? 0) + Number(row.total),
    );
  }

  return rows.map(({ concept, category }) => {
    const conceptTagList = tagsByConcept.get(concept.id) ?? [];
    const refStats = refCountByConcept.get(concept.id) ?? {
      total: 0,
      verified: 0,
    };
    const relationsCount = relCountByConcept.get(concept.id) ?? 0;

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
      referencesCount: refStats.total,
      verifiedReferencesCount: refStats.verified,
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
        problemsSolved: concept.problemsSolved ?? [],
        technologies: concept.technologies ?? [],
        languages: concept.languages ?? [],
        visualDemoKey: concept.visualDemoKey,
        isFavorite: concept.isFavorite,
        masteryStatus: concept.masteryStatus,
        viewCount: concept.viewCount,
        lastViewedAt: concept.lastViewedAt,
        updatedAt: concept.updatedAt,
        tags: conceptTagList,
        completenessPercentage: completeness.percentage,
      },
      locale,
      category.englishName,
    );
  });
}

function scoreConceptForQuery(
  row: { concept: ConceptRow; category: CategoryRow },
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
  const conditions: SQL[] = [];

  if (filters.category) {
    if (isUuid(filters.category)) {
      conditions.push(eq(concepts.categoryId, filters.category));
    } else {
      conditions.push(eq(categories.slug, filters.category));
    }
  }

  if (filters.type) {
    conditions.push(eq(concepts.conceptType, filters.type));
  }

  if (filters.complexity) {
    conditions.push(eq(concepts.complexity, filters.complexity));
  }

  if (filters.mastery) {
    conditions.push(eq(concepts.masteryStatus, filters.mastery));
  }

  if (filters.editorialStatus) {
    conditions.push(eq(concepts.editorialStatus, filters.editorialStatus));
  }

  if (typeof filters.favorite === "boolean") {
    conditions.push(eq(concepts.isFavorite, filters.favorite));
  }

  if (filters.tag) {
    const tagCondition = isUuid(filters.tag)
      ? eq(tags.id, filters.tag)
      : eq(tags.slug, filters.tag);

    const matchedConceptIds = await db
      .select({ conceptId: conceptTags.conceptId })
      .from(conceptTags)
      .innerJoin(tags, eq(tags.id, conceptTags.tagId))
      .where(tagCondition);

    if (matchedConceptIds.length === 0) {
      return {
        items: [],
        total: 0,
        limit: filters.limit ?? 100,
        offset: filters.offset ?? 0,
      };
    }

    conditions.push(
      inArray(
        concepts.id,
        matchedConceptIds.map((r) => r.conceptId),
      ),
    );
  }

  const rows = await db
    .select({
      concept: concepts,
      category: categories,
    })
    .from(concepts)
    .innerJoin(categories, eq(categories.id, concepts.categoryId))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(concepts.name));

  const hydrated = await hydrateConceptListItems(rows, resolvedLocale);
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
    return { item, relevance };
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
        if (b.item.viewCount !== a.item.viewCount) {
          return b.item.viewCount - a.item.viewCount;
        }
        return a.item.name.localeCompare(b.item.name, sortLocale);
      }
      case "recent":
      case "updated": {
        const aTime = new Date(a.item.updatedAt).getTime();
        const bTime = new Date(b.item.updatedAt).getTime();
        if (bTime !== aTime) return bTime - aTime;
        return a.item.name.localeCompare(b.item.name, sortLocale);
      }
      case "complexity": {
        const diff =
          COMPLEXITY_META[a.item.complexity].level -
          COMPLEXITY_META[b.item.complexity].level;
        if (diff !== 0) return diff;
        return a.item.name.localeCompare(b.item.name, sortLocale);
      }
      case "views": {
        if (b.item.viewCount !== a.item.viewCount) {
          return b.item.viewCount - a.item.viewCount;
        }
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

async function buildConceptDetail(
  conceptRow: ConceptRow,
  categoryRow: CategoryRow,
  locale: Locale = DEFAULT_LOCALE,
): Promise<ConceptDetail> {
  const sortLocale = locale === "en" ? "en" : "pt-BR";
  const [tagRows, referenceRows, noteRows, relationRows] = await Promise.all([
    db
      .select({ tag: tags })
      .from(conceptTags)
      .innerJoin(tags, eq(tags.id, conceptTags.tagId))
      .where(eq(conceptTags.conceptId, conceptRow.id))
      .orderBy(asc(tags.name)),
    db
      .select()
      .from(conceptReferences)
      .where(eq(conceptReferences.conceptId, conceptRow.id))
      .orderBy(desc(conceptReferences.verified), asc(conceptReferences.title)),
    db
      .select()
      .from(conceptNotes)
      .where(eq(conceptNotes.conceptId, conceptRow.id))
      .limit(1),
    db
      .select()
      .from(conceptRelations)
      .where(
        or(
          eq(conceptRelations.sourceConceptId, conceptRow.id),
          eq(conceptRelations.targetConceptId, conceptRow.id),
        ),
      ),
  ]);

  const neighborIds = Array.from(
    new Set(
      relationRows.map((rel) =>
        rel.sourceConceptId === conceptRow.id
          ? rel.targetConceptId
          : rel.sourceConceptId,
      ),
    ),
  );

  const neighborMap = new Map<
    string,
    { concept: ConceptRow; category: CategoryRow }
  >();
  const categoryEnglishBySlug = new Map<string, string>([
    [categoryRow.slug, categoryRow.englishName],
  ]);

  if (neighborIds.length > 0) {
    const neighborRows = await db
      .select({
        concept: concepts,
        category: categories,
      })
      .from(concepts)
      .innerJoin(categories, eq(categories.id, concepts.categoryId))
      .where(inArray(concepts.id, neighborIds));

    for (const row of neighborRows) {
      neighborMap.set(row.concept.id, row);
      categoryEnglishBySlug.set(row.category.slug, row.category.englishName);
    }
  }

  const relations: ConceptRelationNeighbor[] = [];
  for (const rel of relationRows) {
    const isOutgoing = rel.sourceConceptId === conceptRow.id;
    const neighborId = isOutgoing ? rel.targetConceptId : rel.sourceConceptId;
    const neighbor = neighborMap.get(neighborId);
    if (!neighbor) continue;

    relations.push({
      relationId: rel.id,
      direction: isOutgoing ? "outgoing" : "incoming",
      relationType: rel.relationType,
      description: rel.description,
      concept: {
        id: neighbor.concept.id,
        slug: neighbor.concept.slug,
        name: neighbor.concept.name,
        ptName: neighbor.concept.ptName,
        acronym: neighbor.concept.acronym,
        conceptType: neighbor.concept.conceptType,
        complexity: neighbor.concept.complexity,
        categorySlug: neighbor.category.slug,
        categoryName: neighbor.category.name,
        categoryAccentColor: neighbor.category.accentColor,
        summary: neighbor.concept.summary,
      },
    });
  }

  relations.sort((a, b) => {
    const order = ["prerequisite", "used_with", "complementary", "alternative", "related"];
    const diff = order.indexOf(a.relationType) - order.indexOf(b.relationType);
    if (diff !== 0) return diff;
    return a.concept.name.localeCompare(b.concept.name, sortLocale);
  });

  const mappedTags = tagRows.map((r) => mapTagRow(r.tag));
  const mappedReferences = referenceRows.map(mapReferenceRow);
  const mappedNote = noteRows[0] ? mapNoteRow(noteRows[0]) : null;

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
      note: mappedNote,
      relations,
      completeness,
    },
    locale,
    categoryEnglishBySlug,
  );
}

export async function getConceptBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<ConceptDetail | null> {
  const [row] = await db
    .select({
      concept: concepts,
      category: categories,
    })
    .from(concepts)
    .innerJoin(categories, eq(categories.id, concepts.categoryId))
    .where(isUuid(slug) ? eq(concepts.id, slug) : eq(concepts.slug, slug))
    .limit(1);

  if (!row) return null;
  return buildConceptDetail(row.concept, row.category, locale);
}

export async function getConceptsBySlugs(
  slugs: string[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<ConceptDetail[]> {
  if (slugs.length === 0) return [];
  const uniqueSlugs = Array.from(new Set(slugs));

  const rows = await db
    .select({
      concept: concepts,
      category: categories,
    })
    .from(concepts)
    .innerJoin(categories, eq(categories.id, concepts.categoryId))
    .where(inArray(concepts.slug, uniqueSlugs));

  const details = await Promise.all(
    rows.map((row) => buildConceptDetail(row.concept, row.category, locale)),
  );

  const bySlug = new Map(details.map((d) => [d.slug, d]));
  return uniqueSlugs
    .map((s) => bySlug.get(s))
    .filter((d): d is ConceptDetail => d !== undefined);
}

export async function createConcept(
  input: CreateConceptInput,
): Promise<ConceptDetail> {
  const createdSlug = await db.transaction(async (tx) => {
    const [inserted] = await tx
      .insert(concepts)
      .values({
        slug: input.slug,
        name: input.name,
        ptName: input.ptName ?? "",
        acronym: input.acronym ?? null,
        categoryId: input.categoryId,
        conceptType: input.conceptType ?? "tecnica",
        complexity: input.complexity ?? "intermediario",
        editorialStatus: input.editorialStatus ?? "rascunho",
        summary: input.summary ?? "",
        technicalExplanation: input.technicalExplanation ?? "",
        howItWorks: input.howItWorks ?? "",
        problemsSolved: input.problemsSolved ?? [],
        whenToUse: input.whenToUse ?? [],
        whenNotToUse: input.whenNotToUse ?? [],
        advantages: input.advantages ?? [],
        limitations: input.limitations ?? [],
        applications: input.applications ?? [],
        technologies: input.technologies ?? [],
        libraries: input.libraries ?? [],
        languages: input.languages ?? [],
        codeExample: input.codeExample ?? null,
        codeLanguage: input.codeLanguage ?? null,
        visualDemoKey: input.visualDemoKey ?? null,
        aiBasicPrompt: input.aiBasicPrompt ?? "",
        aiAdvancedPrompt: input.aiAdvancedPrompt ?? "",
        aiKeywords: input.aiKeywords ?? [],
        aiCaveats: input.aiCaveats ?? [],
        isFavorite: input.isFavorite ?? false,
        masteryStatus: input.masteryStatus ?? "nao_estudado",
      })
      .returning({ id: concepts.id, slug: concepts.slug });

    const resolvedTagIds = new Set<string>(input.tagIds ?? []);

    if (input.tagSlugs && input.tagSlugs.length > 0) {
      const normalizedSlugs = Array.from(
        new Set(input.tagSlugs.map((s) => slugifyTagName(s)).filter(Boolean)),
      );
      if (normalizedSlugs.length > 0) {
        const existingTags = await tx
          .select()
          .from(tags)
          .where(inArray(tags.slug, normalizedSlugs));

        const existingMap = new Map(existingTags.map((t) => [t.slug, t.id]));
        const missing = normalizedSlugs.filter((s) => !existingMap.has(s));

        if (missing.length > 0) {
          const insertedTags = await tx
            .insert(tags)
            .values(
              missing.map((slug) => ({
                slug,
                name: slug,
                color: pickTagColor(slug),
              })),
            )
            .onConflictDoNothing()
            .returning();

          for (const t of insertedTags) {
            existingMap.set(t.slug, t.id);
          }
        }

        for (const slug of normalizedSlugs) {
          const tagId = existingMap.get(slug);
          if (tagId) resolvedTagIds.add(tagId);
        }
      }
    }

    if (resolvedTagIds.size > 0) {
      await tx
        .insert(conceptTags)
        .values(
          Array.from(resolvedTagIds).map((tagId) => ({
            conceptId: inserted.id,
            tagId,
          })),
        )
        .onConflictDoNothing();
    }

    if (input.references && input.references.length > 0) {
      await tx
        .insert(conceptReferences)
        .values(
          input.references.map((ref) => ({
            conceptId: inserted.id,
            title: ref.title,
            url: ref.url,
            kind: ref.kind ?? "docs",
            sourceName: ref.sourceName ?? "",
            verified: ref.verified ?? false,
          })),
        )
        .onConflictDoNothing();
    }

    return inserted.slug;
  });

  const detail = await getConceptBySlug(createdSlug);
  if (!detail) {
    throw new Error(`Failed to reload created concept "${createdSlug}".`);
  }
  return detail;
}

export async function updateConcept(
  slugOrId: string,
  input: UpdateConceptInput,
): Promise<ConceptDetail | null> {
  const existing = await db
    .select({ id: concepts.id, slug: concepts.slug })
    .from(concepts)
    .where(isUuid(slugOrId) ? eq(concepts.id, slugOrId) : eq(concepts.slug, slugOrId))
    .limit(1);

  if (!existing[0]) return null;
  const conceptId = existing[0].id;

  const updatedSlug = await db.transaction(async (tx) => {
    const updatePayload: Partial<typeof concepts.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (input.slug !== undefined) updatePayload.slug = input.slug;
    if (input.name !== undefined) updatePayload.name = input.name;
    if (input.ptName !== undefined) updatePayload.ptName = input.ptName;
    if (input.acronym !== undefined) updatePayload.acronym = input.acronym;
    if (input.categoryId !== undefined) updatePayload.categoryId = input.categoryId;
    if (input.conceptType !== undefined) updatePayload.conceptType = input.conceptType;
    if (input.complexity !== undefined) updatePayload.complexity = input.complexity;
    if (input.editorialStatus !== undefined)
      updatePayload.editorialStatus = input.editorialStatus;
    if (input.summary !== undefined) updatePayload.summary = input.summary;
    if (input.technicalExplanation !== undefined)
      updatePayload.technicalExplanation = input.technicalExplanation;
    if (input.howItWorks !== undefined) updatePayload.howItWorks = input.howItWorks;
    if (input.problemsSolved !== undefined)
      updatePayload.problemsSolved = input.problemsSolved;
    if (input.whenToUse !== undefined) updatePayload.whenToUse = input.whenToUse;
    if (input.whenNotToUse !== undefined)
      updatePayload.whenNotToUse = input.whenNotToUse;
    if (input.advantages !== undefined) updatePayload.advantages = input.advantages;
    if (input.limitations !== undefined) updatePayload.limitations = input.limitations;
    if (input.applications !== undefined)
      updatePayload.applications = input.applications;
    if (input.technologies !== undefined)
      updatePayload.technologies = input.technologies;
    if (input.libraries !== undefined) updatePayload.libraries = input.libraries;
    if (input.languages !== undefined) updatePayload.languages = input.languages;
    if (input.codeExample !== undefined) updatePayload.codeExample = input.codeExample;
    if (input.codeLanguage !== undefined)
      updatePayload.codeLanguage = input.codeLanguage;
    if (input.visualDemoKey !== undefined)
      updatePayload.visualDemoKey = input.visualDemoKey;
    if (input.aiBasicPrompt !== undefined)
      updatePayload.aiBasicPrompt = input.aiBasicPrompt;
    if (input.aiAdvancedPrompt !== undefined)
      updatePayload.aiAdvancedPrompt = input.aiAdvancedPrompt;
    if (input.aiKeywords !== undefined) updatePayload.aiKeywords = input.aiKeywords;
    if (input.aiCaveats !== undefined) updatePayload.aiCaveats = input.aiCaveats;
    if (input.isFavorite !== undefined) updatePayload.isFavorite = input.isFavorite;
    if (input.masteryStatus !== undefined)
      updatePayload.masteryStatus = input.masteryStatus;

    const [updated] = await tx
      .update(concepts)
      .set(updatePayload)
      .where(eq(concepts.id, conceptId))
      .returning({ slug: concepts.slug });

    if (input.tagIds !== undefined || input.tagSlugs !== undefined) {
      const resolvedTagIds = new Set<string>(input.tagIds ?? []);

      if (input.tagSlugs && input.tagSlugs.length > 0) {
        const normalizedSlugs = Array.from(
          new Set(input.tagSlugs.map((s) => slugifyTagName(s)).filter(Boolean)),
        );
        if (normalizedSlugs.length > 0) {
          const existingTags = await tx
            .select()
            .from(tags)
            .where(inArray(tags.slug, normalizedSlugs));

          const existingMap = new Map(existingTags.map((t) => [t.slug, t.id]));
          const missing = normalizedSlugs.filter((s) => !existingMap.has(s));

          if (missing.length > 0) {
            const insertedTags = await tx
              .insert(tags)
              .values(
                missing.map((slug) => ({
                  slug,
                  name: slug,
                  color: pickTagColor(slug),
                })),
              )
              .onConflictDoNothing()
              .returning();
            for (const t of insertedTags) {
              existingMap.set(t.slug, t.id);
            }
          }

          for (const slug of normalizedSlugs) {
            const tagId = existingMap.get(slug);
            if (tagId) resolvedTagIds.add(tagId);
          }
        }
      }

      await tx
        .delete(conceptTags)
        .where(eq(conceptTags.conceptId, conceptId));

      if (resolvedTagIds.size > 0) {
        await tx
          .insert(conceptTags)
          .values(
            Array.from(resolvedTagIds).map((tagId) => ({
              conceptId,
              tagId,
            })),
          )
          .onConflictDoNothing();
      }
    }

    if (input.references !== undefined) {
      await tx
        .delete(conceptReferences)
        .where(eq(conceptReferences.conceptId, conceptId));

      if (input.references.length > 0) {
        await tx
          .insert(conceptReferences)
          .values(
            input.references.map((ref) => ({
              conceptId,
              title: ref.title,
              url: ref.url,
              kind: ref.kind ?? "docs",
              sourceName: ref.sourceName ?? "",
              verified: ref.verified ?? false,
            })),
          )
          .onConflictDoNothing();
      }
    }

    return updated.slug;
  });

  return getConceptBySlug(updatedSlug);
}

export async function deleteConcept(slugOrId: string): Promise<boolean> {
  const [deleted] = await db
    .delete(concepts)
    .where(isUuid(slugOrId) ? eq(concepts.id, slugOrId) : eq(concepts.slug, slugOrId))
    .returning({ id: concepts.id });

  return Boolean(deleted);
}

export async function updateConceptLearning(
  slug: string,
  input: ConceptLearningUpdateInput,
): Promise<ConceptDetail | null> {
  const [existing] = await db
    .select({ id: concepts.id, slug: concepts.slug })
    .from(concepts)
    .where(isUuid(slug) ? eq(concepts.id, slug) : eq(concepts.slug, slug))
    .limit(1);

  if (!existing) return null;

  await db.transaction(async (tx) => {
    const shouldRecordView = Boolean(input.recordView || input.incrementView);
    const hasConceptMutation =
      input.isFavorite !== undefined ||
      input.masteryStatus !== undefined ||
      shouldRecordView;

    if (hasConceptMutation) {
      const now = new Date();
      const setFields: Record<string, unknown> = {
        updatedAt: now,
      };
      if (input.isFavorite !== undefined) {
        setFields.isFavorite = input.isFavorite;
      }
      if (input.masteryStatus !== undefined) {
        setFields.masteryStatus = input.masteryStatus;
      }
      if (shouldRecordView) {
        setFields.viewCount = sql`${concepts.viewCount} + 1`;
        setFields.lastViewedAt = now;
      }

      await tx
        .update(concepts)
        .set(setFields)
        .where(eq(concepts.id, existing.id));
    }

    const noteContent =
      input.noteContent !== undefined ? input.noteContent : input.note?.content;
    const personalExamples =
      input.personalExamples !== undefined
        ? input.personalExamples
        : input.note?.personalExamples;

    if (noteContent !== undefined || personalExamples !== undefined) {
      const [currentNote] = await tx
        .select()
        .from(conceptNotes)
        .where(eq(conceptNotes.conceptId, existing.id))
        .limit(1);

      const nextContent = noteContent ?? currentNote?.content ?? "";
      const nextExamples =
        personalExamples ?? currentNote?.personalExamples ?? "";

      await tx
        .insert(conceptNotes)
        .values({
          conceptId: existing.id,
          content: nextContent,
          personalExamples: nextExamples,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: conceptNotes.conceptId,
          set: {
            content: nextContent,
            personalExamples: nextExamples,
            updatedAt: new Date(),
          },
        });
    }
  });

  return getConceptBySlug(existing.slug);
}

export async function addConceptReference(
  slug: string,
  input: CreateConceptReferenceInput,
): Promise<ConceptReference | null> {
  const [concept] = await db
    .select({ id: concepts.id })
    .from(concepts)
    .where(isUuid(slug) ? eq(concepts.id, slug) : eq(concepts.slug, slug))
    .limit(1);

  if (!concept) return null;

  const [inserted] = await db
    .insert(conceptReferences)
    .values({
      conceptId: concept.id,
      title: input.title,
      url: input.url,
      kind: input.kind ?? "docs",
      sourceName: input.sourceName ?? "",
      verified: input.verified ?? false,
    })
    .returning();

  return mapReferenceRow(inserted);
}

export async function deleteConceptReference(
  slug: string,
  referenceId: string,
): Promise<boolean> {
  const [concept] = await db
    .select({ id: concepts.id })
    .from(concepts)
    .where(isUuid(slug) ? eq(concepts.id, slug) : eq(concepts.slug, slug))
    .limit(1);

  if (!concept) return false;

  const [deleted] = await db
    .delete(conceptReferences)
    .where(
      and(
        eq(conceptReferences.id, referenceId),
        eq(conceptReferences.conceptId, concept.id),
      ),
    )
    .returning({ id: conceptReferences.id });

  return Boolean(deleted);
}
