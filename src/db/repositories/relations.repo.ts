import { and, asc, eq, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categories, conceptRelations, concepts } from "@/db/schema";
import type { RelationType } from "@/domain/enums";
import type { CreateConceptRelationInput } from "@/domain/schemas";
import type { Category, GraphData, GraphEdge, GraphNode } from "@/domain/types";
import {
  DEFAULT_LOCALE,
  localizeGraphNode,
  localizeRelation,
  localizeRelationDescription,
  type Locale,
} from "@/i18n";
import { listCategories } from "./categories.repo";
import { isUuid } from "./concepts.repo";

export interface RelationConceptSummary {
  id: string;
  slug: string;
  name: string;
  ptName: string;
  categorySlug: string;
  categoryName: string;
  categoryAccentColor: string;
}

export interface EnrichedRelation {
  id: string;
  sourceConceptId: string;
  targetConceptId: string;
  relationType: RelationType;
  description: string;
  source: RelationConceptSummary;
  target: RelationConceptSummary;
}

export interface RelationListFilters {
  conceptId?: string;
  conceptSlug?: string;
  relationType?: RelationType;
  locale?: Locale;
}

export interface GraphDataFilters {
  category?: string;
  focusSlug?: string;
  depth?: number;
  relationTypes?: RelationType[];
  locale?: Locale;
}

export interface GraphResponseData extends GraphData {
  categories: Category[];
}

export async function listRelations(
  filters: RelationListFilters = {},
  locale?: Locale,
): Promise<EnrichedRelation[]> {
  const resolvedLocale = locale ?? filters.locale ?? DEFAULT_LOCALE;
  const sortLocale = resolvedLocale === "en" ? "en" : "pt-BR";
  let conceptIdFilter = filters.conceptId;

  if (!conceptIdFilter && filters.conceptSlug) {
    const [found] = await db
      .select({ id: concepts.id })
      .from(concepts)
      .where(eq(concepts.slug, filters.conceptSlug))
      .limit(1);

    if (!found) return [];
    conceptIdFilter = found.id;
  }

  const conditions: SQL[] = [];
  if (conceptIdFilter) {
    const cond = or(
      eq(conceptRelations.sourceConceptId, conceptIdFilter),
      eq(conceptRelations.targetConceptId, conceptIdFilter),
    );
    if (cond) conditions.push(cond);
  }
  if (filters.relationType) {
    conditions.push(eq(conceptRelations.relationType, filters.relationType));
  }

  const [relRows, conceptRows] = await Promise.all([
    db
      .select()
      .from(conceptRelations)
      .where(conditions.length > 0 ? and(...conditions) : undefined),
    db
      .select({
        id: concepts.id,
        slug: concepts.slug,
        name: concepts.name,
        ptName: concepts.ptName,
        categorySlug: categories.slug,
        categoryName: categories.name,
        categoryEnglishName: categories.englishName,
        categoryAccentColor: categories.accentColor,
      })
      .from(concepts)
      .innerJoin(categories, eq(categories.id, concepts.categoryId)),
  ]);

  const conceptMap = new Map(conceptRows.map((c) => [c.id, c]));

  const enriched: EnrichedRelation[] = [];
  for (const rel of relRows) {
    const sourceRow = conceptMap.get(rel.sourceConceptId);
    const targetRow = conceptMap.get(rel.targetConceptId);
    if (!sourceRow || !targetRow) continue;

    const source: RelationConceptSummary = {
      id: sourceRow.id,
      slug: sourceRow.slug,
      name: sourceRow.name,
      ptName: sourceRow.ptName,
      categorySlug: sourceRow.categorySlug,
      categoryName: sourceRow.categoryName,
      categoryAccentColor: sourceRow.categoryAccentColor,
    };
    const target: RelationConceptSummary = {
      id: targetRow.id,
      slug: targetRow.slug,
      name: targetRow.name,
      ptName: targetRow.ptName,
      categorySlug: targetRow.categorySlug,
      categoryName: targetRow.categoryName,
      categoryAccentColor: targetRow.categoryAccentColor,
    };

    enriched.push(
      localizeRelation(
        {
          id: rel.id,
          sourceConceptId: rel.sourceConceptId,
          targetConceptId: rel.targetConceptId,
          relationType: rel.relationType,
          description: rel.description,
          source,
          target,
        },
        resolvedLocale,
        {
          sourceSlug: sourceRow.slug,
          targetSlug: targetRow.slug,
          sourceCategoryEnglishName: sourceRow.categoryEnglishName,
          targetCategoryEnglishName: targetRow.categoryEnglishName,
        },
      ),
    );
  }

  enriched.sort((a, b) => {
    const srcCmp = a.source.name.localeCompare(b.source.name, sortLocale);
    if (srcCmp !== 0) return srcCmp;
    return a.target.name.localeCompare(b.target.name, sortLocale);
  });

  return enriched;
}

export async function createRelation(
  input: CreateConceptRelationInput,
): Promise<EnrichedRelation> {
  const [inserted] = await db
    .insert(conceptRelations)
    .values({
      sourceConceptId: input.sourceConceptId,
      targetConceptId: input.targetConceptId,
      relationType: input.relationType,
      description: input.description ?? "",
    })
    .returning();

  const allForSource = await listRelations({
    conceptId: inserted.sourceConceptId,
    relationType: inserted.relationType,
  });

  const found = allForSource.find((r) => r.id === inserted.id);
  if (!found) {
    throw new Error("Created relation could not be hydrated.");
  }
  return found;
}

export async function deleteRelation(id: string): Promise<boolean> {
  const [deleted] = await db
    .delete(conceptRelations)
    .where(eq(conceptRelations.id, id))
    .returning({ id: conceptRelations.id });

  return Boolean(deleted);
}

export async function getGraphData(
  filters: GraphDataFilters = {},
  locale?: Locale,
): Promise<GraphResponseData> {
  const resolvedLocale = locale ?? filters.locale ?? DEFAULT_LOCALE;
  const [allCategories, allConcepts, allRelations] = await Promise.all([
    listCategories(resolvedLocale),
    db
      .select({
        concept: concepts,
        category: categories,
      })
      .from(concepts)
      .innerJoin(categories, eq(categories.id, concepts.categoryId))
      .orderBy(asc(concepts.name)),
    db.select().from(conceptRelations),
  ]);

  const slugById = new Map(
    allConcepts.map((entry) => [entry.concept.id, entry.concept.slug]),
  );

  const relationTypeSet =
    filters.relationTypes && filters.relationTypes.length > 0
      ? new Set<RelationType>(filters.relationTypes)
      : null;

  const filteredRelations = relationTypeSet
    ? allRelations.filter((r) => relationTypeSet.has(r.relationType))
    : allRelations;

  // Build undirected adjacency list for BFS depth traversal
  const adjacency = new Map<string, Set<string>>();
  for (const rel of filteredRelations) {
    const srcNeighbors = adjacency.get(rel.sourceConceptId) ?? new Set<string>();
    srcNeighbors.add(rel.targetConceptId);
    adjacency.set(rel.sourceConceptId, srcNeighbors);

    const tgtNeighbors = adjacency.get(rel.targetConceptId) ?? new Set<string>();
    tgtNeighbors.add(rel.sourceConceptId);
    adjacency.set(rel.targetConceptId, tgtNeighbors);
  }

  let includedNodeIds: Set<string>;

  const expandByDepth = (seedIds: string[], maxDepth: number): Set<string> => {
    const visited = new Set<string>(seedIds);
    let frontier = [...seedIds];

    for (let step = 0; step < maxDepth; step += 1) {
      const nextFrontier: string[] = [];
      for (const nodeId of frontier) {
        const neighbors = adjacency.get(nodeId);
        if (!neighbors) continue;
        for (const neighborId of neighbors) {
          if (!visited.has(neighborId)) {
            visited.add(neighborId);
            nextFrontier.push(neighborId);
          }
        }
      }
      if (nextFrontier.length === 0) break;
      frontier = nextFrontier;
    }

    return visited;
  };

  if (filters.focusSlug) {
    const focusEntry = allConcepts.find(
      (entry) =>
        entry.concept.slug === filters.focusSlug ||
        entry.concept.id === filters.focusSlug,
    );

    if (!focusEntry) {
      return { nodes: [], edges: [], categories: allCategories };
    }

    const depth =
      typeof filters.depth === "number" && filters.depth >= 0
        ? Math.min(filters.depth, 6)
        : 2;
    includedNodeIds = expandByDepth([focusEntry.concept.id], depth);

    if (filters.category) {
      const categoryFilter = filters.category;
      const matchingCatIds = new Set(
        allConcepts
          .filter((entry) =>
            isUuid(categoryFilter)
              ? entry.category.id === categoryFilter
              : entry.category.slug === categoryFilter,
          )
          .map((entry) => entry.concept.id),
      );
      // Keep focus node plus category-matching neighbors
      includedNodeIds = new Set(
        Array.from(includedNodeIds).filter(
          (id) => id === focusEntry.concept.id || matchingCatIds.has(id),
        ),
      );
    }
  } else if (filters.category) {
    const categoryFilter = filters.category;
    const categorySeedIds = allConcepts
      .filter((entry) =>
        isUuid(categoryFilter)
          ? entry.category.id === categoryFilter
          : entry.category.slug === categoryFilter,
      )
      .map((entry) => entry.concept.id);

    if (
      typeof filters.depth === "number" &&
      filters.depth > 0 &&
      categorySeedIds.length > 0
    ) {
      includedNodeIds = expandByDepth(
        categorySeedIds,
        Math.min(filters.depth, 4),
      );
    } else {
      includedNodeIds = new Set(categorySeedIds);
    }
  } else {
    includedNodeIds = new Set(allConcepts.map((entry) => entry.concept.id));
  }

  const edges: GraphEdge[] = filteredRelations
    .filter(
      (rel) =>
        includedNodeIds.has(rel.sourceConceptId) &&
        includedNodeIds.has(rel.targetConceptId),
    )
    .map((rel) => {
      const sourceSlug = slugById.get(rel.sourceConceptId) ?? "";
      const targetSlug = slugById.get(rel.targetConceptId) ?? "";
      return {
        id: rel.id,
        source: rel.sourceConceptId,
        target: rel.targetConceptId,
        relationType: rel.relationType,
        description: localizeRelationDescription(
          sourceSlug,
          targetSlug,
          rel.relationType,
          rel.description,
          resolvedLocale,
          rel.id,
        ),
      };
    });

  const degreeById = new Map<string, number>();
  for (const edge of edges) {
    degreeById.set(edge.source, (degreeById.get(edge.source) ?? 0) + 1);
    degreeById.set(edge.target, (degreeById.get(edge.target) ?? 0) + 1);
  }

  const nodes: GraphNode[] = allConcepts
    .filter((entry) => includedNodeIds.has(entry.concept.id))
    .map(({ concept, category }) =>
      localizeGraphNode(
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
          masteryStatus: concept.masteryStatus,
          editorialStatus: concept.editorialStatus,
          isFavorite: concept.isFavorite,
          summary: concept.summary,
          degree: degreeById.get(concept.id) ?? 0,
        },
        resolvedLocale,
        category.englishName,
      ),
    );

  return {
    nodes,
    edges,
    categories: allCategories,
  };
}
